import argparse
import asyncio
import json
import logging
import os

from dotenv import load_dotenv

# Suppress DEBUG logs from pipecat LLM that dump full context (system + conversation) to logs
logging.getLogger("pipecat.services.openai.base_llm").setLevel(logging.INFO)

# LiveKit imports
import httpx
from livekit import api
from livekit.api import TwirpError
from loguru import logger
from openai import AsyncAzureOpenAI, DefaultAsyncHttpxClient

# Pipecat imports
from pipecat.adapters.schemas.function_schema import FunctionSchema
from pipecat.audio.vad.silero import SileroVADAnalyzer
from pipecat.audio.vad.vad_analyzer import VADParams
from pipecat.frames.frames import (
    EndFrame,
    Frame,
    InterimTranscriptionFrame,
    InterruptionFrame,
    LLMMessagesAppendFrame,
    StartFrame,
    TranscriptionFrame,
    TTSSpeakFrame,
)
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.runner import PipelineRunner
from pipecat.pipeline.task import PipelineParams, PipelineTask
from pipecat.processors.aggregators.llm_context import LLMContext
from pipecat.processors.aggregators.llm_response_universal import (
    LLMContextAggregatorPair,
    LLMUserAggregatorParams,
)
from pipecat.processors.audio.audio_buffer_processor import AudioBufferProcessor
from pipecat.processors.frame_processor import FrameDirection, FrameProcessor
from pipecat.services.deepgram.flux.stt import DeepgramFluxSTTService
from pipecat.services.deepgram.stt import DeepgramSTTService, LiveOptions
from pipecat.services.deepgram.tts import DeepgramTTSService
from pipecat.services.elevenlabs.tts import ElevenLabsTTSService
from pipecat.services.llm_service import FunctionCallParams
from pipecat.services.openai.llm import OpenAILLMService
from pipecat.transports.livekit.transport import LiveKitParams, LiveKitTransport
from pipecat.turns.user_mute import (
    FunctionCallUserMuteStrategy,
    MuteUntilFirstBotCompleteUserMuteStrategy,
)

try:
    from pipecat.audio.interruptions.min_words_interruption_strategy import (
        MinWordsInterruptionStrategy,
    )

    _HAS_MIN_WORDS_STRATEGY = True
except ImportError:
    MinWordsInterruptionStrategy = None
    _HAS_MIN_WORDS_STRATEGY = False

# Handler imports
from src.handlers.api import ApiHandler
from src.handlers.redis import RedisDB, RedisManager
from src.processors.empty_utterance_watchdog import EmptyUtteranceWatchdog
from src.processors.tts_text_processor import TTSTextProcessor
from src.processors.human_presence_gate import HumanPresenceGate
from src.processors.human_presence_evaluator import (
    resolve_listen_timeout_goodbye,
    resolve_voicemail_goodbye,
)
from src.constants.human_presence_gate_constants import (
    CALL_PHASE_CONVERSATION,
    CALL_PHASE_LISTENING,
    HPG_ENABLED,
    HPG_LISTEN_TIMEOUT_SEC,
    HPG_VM_GOODBYE_HANGUP_DELAY_SEC,
)

# Utils imports
from src.utils.utils import function_handler
from src.utils.call_status import report_call_status
from src.services.session import Session

load_dotenv()

# MY_NEW_BRAND: LiveKit webhook verification and voice transport fail closed without owner-generated credentials.
for required_name in ("LIVEKIT_API_KEY", "LIVEKIT_API_SECRET"):
    if not os.getenv(required_name, "").strip():
        raise RuntimeError(f"{required_name} is required and must not be blank")

verifier = api.TokenVerifier()
webhook_receiver = api.WebhookReceiver(verifier)

redis_manager = RedisManager()

# ── LiveKit ────────────────────────────────────────────────────────────────────
# MY_NEW_BRAND: Media transport defaults only to the self-hosted LiveKit service; set LIVEKIT_WS_URL to override.
url = os.getenv("LIVEKIT_WS_URL", "ws://livekit:1124")

# ── Azure / OpenAI ─────────────────────────────────────────────────────────────
azure_openai_endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
azure_openai_deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT")
azure_openai_api_key = os.getenv("AZURE_OPENAI_API_KEY")
azure_openai_api_version = (
    os.getenv("OPENAI_API_VERSION")
    or os.getenv("AZURE_OPENAI_API_VERSION")
    or "2024-02-15-preview"
)
openai_api_key = os.getenv("OPENAI_API_KEY")
openai_model = os.getenv("OPENAI_MODEL") or "gpt-4o"

# ── Deepgram / ElevenLabs ──────────────────────────────────────────────────────
deepgram_key = os.getenv("DEEPGRAM_API_KEY")
elevenlabs_key = os.getenv("ELEVEN_LABS_API_KEY")
elevenlabs_model_id = os.getenv("ELEVEN_LABS_MODEL_ID")

# Fallback only when call config does not provide a voice (e.g. no Redis config)
_default_voice_id = os.getenv("VOICE_ID", "aura-2-arcas-en")

# --- Voice pipeline (task.md): robust to bg noise, quick re-ask. Use .env to override; if not set, default is always used. ---
# Three layers: (1) VAD (2) STT endpointing Nova/Flux (3) Empty-utterance watchdog.
# Flux is used only when the agent STT model name contains "flux" (e.g. flux-general-en).
# Nova models use language from STT config (languageCode in Redis).
# If Flux is off but model still says "flux", fall back to this model. Example: "nova-2".
NON_FLUX_FALLBACK_MODEL = "nova-2"
# Interruptions (barge-in): if True, user can interrupt the agent by speaking real words.
# Default off: agent finishes speaking, then listens (avoids PSTN interrupt/LiveKit races).
# Set ENABLE_BARGE_IN=true to re-enable mid-speech barge-in.
ENABLE_BARGE_IN = os.getenv("ENABLE_BARGE_IN", "false").lower() in ("true", "1", "yes")
# Minimum words to count as a real interruption (filters breath/cough/noise).
# Example: 5 means the user must speak a clear short phrase to interrupt.
BARGE_IN_MIN_WORDS = int(os.getenv("BARGE_IN_MIN_WORDS", "5"))
# VAD: how long the caller must be quiet before we treat their turn as ended.
# Example: after "My DOB is June 3rd, 1985" and 1.0s silence, we stop listening and respond.
vad_start_secs = float(os.getenv("VAD_START_SECS", "0.05"))
vad_stop_secs = float(os.getenv("VAD_STOP_SECS", "1.0"))
# VAD: minimum loudness to count as speech. Higher = ignore more background noise.
# Example: ignore typing/microphone hiss while asking for ZIP code.
vad_min_volume = float(os.getenv("VAD_MIN_VOLUME", "0.50"))
# VAD: confidence needed to label audio as speech. Higher = less sensitive.
# Example: avoid treating TV/radio as a real answer during eligibility questions.
vad_confidence = float(os.getenv("VAD_CONFIDENCE", "0.70"))
# STT (Nova only): endpointing speed. Lower = faster stop, higher = more tolerant to pauses.
# Example: if callers pause while spelling a last name, increase this slightly.
stt_endpointing_ms = int(os.getenv("STT_ENDPOINTING_MS", "350"))
# STT (Nova only): max time to wait before forcing an utterance end in noise.
# Example: if a caller trails off after "My address is...", this ends the turn reliably.
utterance_end_ms = int(os.getenv("UTTERANCE_END_MS", "1200"))
# STT (Flux only): max time to wait for end-of-turn.
# Example: in longer answers ("I lost coverage last month because..."), raise if cutting off.
flux_eot_timeout_ms = int(os.getenv("FLUX_EOT_TIMEOUT_MS", "1000"))
# STT (Flux only): confidence threshold to accept end-of-turn. Higher = stricter.
# Example: if the agent responds too early during plan comparison, raise this.
flux_eot_threshold = float(os.getenv("FLUX_EOT_THRESHOLD", "0.65"))
# Watchdog: if user makes noise but no words are recognized, end the turn after this.
# Example: cough or "uh" while discussing premiums shouldn't stall the call.
empty_utterance_ms = int(os.getenv("EMPTY_UTTERANCE_MS", "900"))
# Watchdog: after we got text, end the turn if user goes silent for this long.
# Example: user says "Yes" then goes quiet; we move to the next question.
post_text_silence_ms = int(os.getenv("POST_TEXT_SILENCE_MS", "900"))
# Watchdog: hard cap on any single user turn (prevents long hangs).
# Example: if a caller is on hold or distracted, we don't wait forever.
max_turn_ms = int(os.getenv("MAX_TURN_MS", "8000"))
# Debounce: ignore tiny blips before treating speech as started.
# Example: keypad click or mic pop should not start a new answer.
speech_start_debounce_ms = int(os.getenv("SPEECH_START_DEBOUNCE_MS", "200"))
# Idle re-ask: if user is silent this long, ask again.
# Example: after asking "What is your ZIP code?", wait ~10s then repeat the question.
user_idle_timeout_secs = float(os.getenv("USER_IDLE_TIMEOUT_SECS", "6.0"))
# Hard call cap: terminate call if total duration exceeds this timeout.
# Set to 0 or negative to disable.
max_call_duration_secs = float(os.getenv("MAX_CALL_DURATION_SECS", "900"))
# Idle safety: after N idle re-asks with no user speech, end the call to avoid runaway recordings.
# Set to -1 to disable the cap.
max_idle_reasks = int(os.getenv("MAX_IDLE_REASKS", "3"))
# Interruption re-ask: if the agent was interrupted, repeat the last question after this delay.
# Example: user says "wait" and goes quiet; ask again after ~7.5s.
interrupt_reask_secs = float(os.getenv("INTERRUPT_REASK_SECS", "0"))

bot_identity = "pipecat-bot"

# ── AzureOpenAI LLM wrapper ────────────────────────────────────────────────────


class AzureOpenAILLMService(OpenAILLMService):
    def __init__(
        self,
        *,
        azure_endpoint: str,
        api_version: str,
        **kwargs,
    ):
        self._azure_endpoint = azure_endpoint
        self._api_version = api_version
        super().__init__(**kwargs)

    def create_client(self, api_key=None, **kwargs):
        return AsyncAzureOpenAI(
            api_key=api_key,
            azure_endpoint=self._azure_endpoint,
            api_version=self._api_version,
            http_client=DefaultAsyncHttpxClient(
                limits=httpx.Limits(
                    max_keepalive_connections=100,
                    max_connections=1000,
                    keepalive_expiry=None,
                )
            ),
        )


# ── Helpers ────────────────────────────────────────────────────────────────────


def get_token(room_name: str) -> str:
    return (
        api.AccessToken()
        .with_identity(bot_identity)
        .with_grants(api.VideoGrants(room_join=True, room=room_name))
        .to_jwt()
    )


def _normalize_e164(number: str, field_name: str) -> str:
    value = (number or "").strip().replace(" ", "")
    if not value:
        raise ValueError(f"{field_name} is required")
    digits = "".join(ch for ch in value if ch.isdigit())
    if len(digits) < 8:
        raise ValueError(f"{field_name} must be a valid +E.164 number")
    return f"+{digits}"


def _participant_identity_from_event_arg(participant) -> str:
    if participant is None:
        return ""
    if isinstance(participant, str):
        return participant
    for attr in ("identity", "participant_identity", "name", "sid"):
        value = getattr(participant, attr, None)
        if value:
            return str(value)
    return str(participant)


# ── Handoff silence gate ───────────────────────────────────────────────────────


class HandoffSilenceGate(FrameProcessor):
    """Suppresses bot speech during handoff while keeping all media/control frames flowing."""

    def __init__(self, is_handoff_active, **kwargs):
        super().__init__(**kwargs)
        self._is_handoff_active = is_handoff_active

    async def process_frame(self, frame: Frame, direction: FrameDirection) -> None:
        await super().process_frame(frame, direction)

        if self._is_handoff_active():
            frame_name = frame.__class__.__name__

            if isinstance(frame, TTSSpeakFrame):
                logger.debug("🔇 Suppressing TTSSpeakFrame in handoff mode")
                return

            if "Text" in frame_name or "Transcription" in frame_name:
                logger.debug(
                    "🔇 Suppressing {} in handoff mode (direction={})",
                    frame_name,
                    direction,
                )
                return

        await self.push_frame(frame, direction)


class UserSpeechTracker(FrameProcessor):
    """Tracks real user transcript text so idle retry counters can be reset."""

    def __init__(self, *, on_user_text):
        super().__init__()
        self._on_user_text = on_user_text

    def _check_started(self, frame):
        """Allow pushing frames before StartFrame so we don't block when STT sends audio first."""
        return True

    async def process_frame(self, frame: Frame, direction: FrameDirection) -> None:
        await super().process_frame(frame, direction)

        if isinstance(frame, (TranscriptionFrame, InterimTranscriptionFrame)):
            text = (getattr(frame, "text", None) or "").strip()
            if text:
                self._on_user_text()

        await self.push_frame(frame, direction)


# ── LiveKit room / SIP service ─────────────────────────────────────────────────


class LiveKitRoomService:
    """Service wrapper for all LiveKit room/SIP management calls."""

    def __init__(self, livekit_url: str | None = None):
        self.livekit_url = livekit_url or os.getenv("LIVEKIT_URL", "")

    async def create_handoff(self, room_name: str):
        """Dial a human agent into the current LiveKit room via SIP."""
        participant_identity = "human-agent"
        participant_name = os.getenv("SIP_PARTICIPANT_NAME", "Human Agent")

        sip_call_to = _normalize_e164(os.getenv("SIP_CALL_TO", None), "SIP_CALL_TO")
        sip_number = _normalize_e164(os.getenv("SIP_NUMBER", None), "SIP_NUMBER")
        sip_trunk_id = os.getenv("SIP_TRUNK_ID", None)

        async with api.LiveKitAPI() as lkapi:
            return await lkapi.sip.create_sip_participant(
                api.CreateSIPParticipantRequest(
                    krisp_enabled=True,
                    play_dialtone=False,
                    room_name=room_name,
                    sip_number=sip_number,
                    sip_call_to=sip_call_to,
                    sip_trunk_id=sip_trunk_id,
                    wait_until_answered=True,
                    participant_name=participant_name,
                    participant_identity=participant_identity,
                )
            )

    async def remove_participant(self, room_name: str, participant_identity: str):
        """Remove a participant from a LiveKit room, trying multiple SDK signatures."""
        logger.info(
            "🧹 Removing LiveKit participant: room={} participant={}",
            room_name,
            participant_identity,
        )

        async with api.LiveKitAPI() as lkapi:
            try:
                await lkapi.room.remove_participant(
                    api.RoomParticipantIdentity(
                        room=room_name, identity=participant_identity
                    )
                )
                return True
            except Exception as e:
                logger.exception("Failed to remove participant: {}", e)
                return False

    async def delete_room(self, room_name: str):
        """Force-close a LiveKit room and disconnect all participants."""
        logger.info("🧹 Deleting LiveKit room: room={}", room_name)
        async with api.LiveKitAPI() as lkapi:
            try:
                await lkapi.room.delete_room(api.DeleteRoomRequest(room=room_name))
                return True
            except TwirpError as e:
                if e.code == "not_found":
                    # Room already gone (call ended / prior cleanup) — that's the
                    # desired end state, not an error.
                    logger.info("Room already deleted: room={}", room_name)
                    return True
                logger.exception("Failed to delete room: {}", e)
                return False
            except Exception as e:
                logger.exception("Failed to delete room: {}", e)
                return False


# ── Main bot coroutine ─────────────────────────────────────────────────────────


async def bot(room_name: str, call_id: str):
    call_active = False
    idle_reask_count = 0
    caller_participant_identity = ""
    call_started_at: float | None = None
    # Outcome reported to the system API when the call ends; flipped to
    # "voicemail" when HPG confirms an answering machine.
    call_outcome = "completed"

    await redis_manager.initialize()

    redis_db = RedisDB(call_id, redis_manager)

    lk_service = LiveKitRoomService()

    api_handler = ApiHandler(redis_db)

    call_config = await redis_db.get_call_config()

    if not call_config:
        call_config = {}
        pass

    meta = call_config.get("meta", {})
    session = Session(call_id=call_id, metadata=meta.get("recording", {}))
    system_message = call_config.get("context", "")
    functions_list = meta.get("functions", [])
    greeting = meta.get("greeting") or "Hi, How can I assist you today?"
    voice_config = meta.get("voice", {})
    recording_meta = meta.get("recording", {})
    is_outbound = recording_meta.get("direction") == "outbound"
    hpg_enabled = HPG_ENABLED and is_outbound
    phase_state: dict[str, str] = {
        "phase": CALL_PHASE_LISTENING if hpg_enabled else CALL_PHASE_CONVERSATION,
    }

    if hpg_enabled:
        logger.info(
            "Outbound HPG enabled: call_id={} listen_timeout_sec={}",
            call_id,
            HPG_LISTEN_TIMEOUT_SEC,
        )
    else:
        logger.info(
            "HPG bypassed: call_id={} direction={} hpg_enabled_env={}",
            call_id,
            recording_meta.get("direction", "inbound"),
            HPG_ENABLED,
        )

    logger.info(f"Call configuration for call {call_id}: {voice_config}")
    logger.info(
        "STT config: model={} languageCode={} use_flux={} fallback={} allow_interruptions={}",
        voice_config.get("stt", {}).get("deepgram", {}).get("model") or "nova-2",
        voice_config.get("stt", {}).get("deepgram", {}).get("languageCode") or "en",
        "flux"
        in (voice_config.get("stt", {}).get("deepgram", {}).get("model") or "").lower(),
        NON_FLUX_FALLBACK_MODEL,
        ENABLE_BARGE_IN,
    )

    # ── VAD + Transport ───────────────────────────────────────────────────────
    # Use Silero VAD for both Nova and Flux so short answers (Yes/No/Ok) get a clear
    # "user stopped speaking" signal after vad_stop_secs silence; otherwise Flux has
    # no VAD and can wait too long to finalize the turn.
    vad_analyzer = SileroVADAnalyzer(
        sample_rate=8000,
        params=VADParams(
            confidence=vad_confidence,
            stop_secs=vad_stop_secs,
            start_secs=vad_start_secs,
            min_volume=vad_min_volume,
        ),
    )

    params = LiveKitParams(
        vad_analyzer=vad_analyzer,
        audio_in_enabled=True,
        audio_out_enabled=True,
        audio_in_sample_rate=8000,
        audio_out_sample_rate=8000,
    )

    token = get_token(room_name)

    transport = LiveKitTransport(url, token, room_name, params)

    # ── STT ──────────────────────────────────────────────────────────────────
    stt_cfg = voice_config.get("stt", {}).get("deepgram", {})
    stt_model = stt_cfg.get("model") or "nova-2"
    stt_language = stt_cfg.get("languageCode") or "en"
    stt_encoding = stt_cfg.get("encoding") or "linear16"

    # Deepgram: Nova uses endpointing + utterance_end_ms; Flux uses EOT params only.
    # Flux is selected only when the STT model from agent config contains "flux".
    use_flux = "flux" in stt_model.lower()
    if use_flux:
        logger.info(
            "Using Deepgram Flux STT (model={}, languageCode={})",
            stt_model,
            stt_language,
        )
        stt = DeepgramFluxSTTService(
            sample_rate=8000,
            model=stt_model,
            api_key=deepgram_key,
            flux_encoding=stt_encoding,
            params=DeepgramFluxSTTService.InputParams(
                min_confidence=0.3,
                eot_timeout_ms=flux_eot_timeout_ms,
                eot_threshold=flux_eot_threshold,
            ),
        )
    else:
        if "flux" in stt_model:
            stt_model = NON_FLUX_FALLBACK_MODEL
        logger.info(
            "Using Deepgram Nova STT (model={}, language={})",
            stt_model,
            stt_language,
        )
        # Enable interim results + endpointing so short utterances (e.g. "hello") are recognized quickly.
        # utterance_end_ms (task.md): Nova safety to finalize in noisy conditions; omit if Deepgram SDK errors
        live_options = LiveOptions(
            model=stt_model,
            language=stt_language,
            encoding=stt_encoding,
            sample_rate=8000,
            interim_results=True,
            vad_events=True,
            endpointing=stt_endpointing_ms,
            utterance_end_ms=utterance_end_ms,
            numerals=True,
            smart_format=True,
        )

        stt = DeepgramSTTService(
            api_key=deepgram_key,
            sample_rate=8000,
            live_options=live_options,
            should_interrupt=ENABLE_BARGE_IN,
        )

    # ── LLM ──────────────────────────────────────────────────────────────────
    llm_cfg = voice_config.get("llm", {})
    llm_params = llm_cfg.get("parameters", {}) if isinstance(llm_cfg, dict) else {}
    llm_model = llm_params.get("model") or openai_model
    llm_api_key = llm_params.get("apiKey") or openai_api_key

    azure_ready = all(
        [azure_openai_endpoint, azure_openai_deployment, azure_openai_api_key]
    )
    if azure_ready:
        llm = AzureOpenAILLMService(
            api_key=azure_openai_api_key,
            azure_endpoint=azure_openai_endpoint,
            api_version=azure_openai_api_version,
            model=azure_openai_deployment,
            params=OpenAILLMService.InputParams(),
        )
        logger.info(
            "Using Azure OpenAI deployment '{}' with api-version '{}'",
            azure_openai_deployment,
            azure_openai_api_version,
        )
    elif llm_api_key:
        llm = OpenAILLMService(
            api_key=llm_api_key,
            model=llm_model,
            params=OpenAILLMService.InputParams(),
        )
        logger.info("Using OpenAI model '{}'", llm_model)
    else:
        logger.error(
            "OpenAI env missing; set OPENAI_API_KEY or provide apiKey in LLM config."
        )
        raise RuntimeError("OpenAI configuration missing")

    # ── TTS ──────────────────────────────────────────────────────────────────
    # Use TTS voice from call config (agent's selected TTS) so changing voice in UI is applied
    tts = None
    tts_cfg = voice_config.get("tts", {})
    tts_provider = tts_cfg.get("provider", None)

    if tts_provider == "deepgram":
        deepgram_tts = tts_cfg.get("deepgram", {})
        voice_id = deepgram_tts.get("name") or _default_voice_id
        tts = DeepgramTTSService(api_key=deepgram_key, voice=voice_id, sample_rate=8000)
    elif tts_provider == "elevenlabs":
        elevenlabs_tts = tts_cfg.get("elevenlabs", {})
        voice_id = elevenlabs_tts.get("voiceId")
        tts = ElevenLabsTTSService(
            voice_id=voice_id,
            api_key=elevenlabs_key,
            model=elevenlabs_model_id,
            sample_rate=8000,
        )
    else:
        logger.error("Unsupported TTS provider: {}", tts_provider)
        return False

    # ── Functions / tools ─────────────────────────────────────────────────────
    functions, tools = function_handler(functions_list)

    for function in functions:
        llm.register_function(function.name, api_handler.execute_api_call)

    # ── Handoff state ─────────────────────────────────────────────────────────
    handoff_lock = asyncio.Lock()
    handoff_started = False
    handoff_mode = False
    human_participant_identity = ""

    def is_handoff_active() -> bool:
        return handoff_mode

    human_handoff_tool = FunctionSchema(
        name="handoff_to_human",
        description=(
            "Transfer the caller to a real human agent. Use this immediately when the "
            "user asks to speak with a real human, agent, representative, or support person."
        ),
        properties={
            "reason": {
                "type": "string",
                "description": "Short summary of why the user requested a human handoff.",
            }
        },
        required=[],
    )

    async def handoff_to_human(params: FunctionCallParams) -> None:
        nonlocal handoff_started, handoff_mode, human_participant_identity, call_active

        raw_args = params.arguments or {}
        if isinstance(raw_args, str):
            try:
                raw_args = json.loads(raw_args)
            except json.JSONDecodeError:
                raw_args = {}

        reason = raw_args.get("reason", "") if isinstance(raw_args, dict) else ""

        async with handoff_lock:
            if handoff_started:
                await params.result_callback(
                    {
                        "status": "handoff_already_in_progress",
                        "message": "Dial already started",
                    }
                )
                return
            handoff_started = True
            call_active = False

        try:
            logger.info(
                "📞 Human handoff requested: room={} call_id={} reason={}",
                room_name,
                call_id,
                reason,
            )
            # 1. Immediately pause the bot pipeline (StopFrame + InterruptionFrame)
            logger.info("🔇 Bot pipeline paused and buffers cleared for handoff dial")
            await params.llm.push_frame(InterruptionFrame())
            await params.llm.push_frame(
                TTSSpeakFrame(
                    "Connecting you to a human agent now. Please stay on the line."
                )
            )

            # 2. Initiation the SIP call (wait_until_answered=False to poll manually)
            sip_participant = await lk_service.create_handoff(room_name=room_name)

            participant_identity = getattr(
                sip_participant, "participant_identity", "sip-user"
            )
            call_status = getattr(sip_participant, "call_status", "answered")
            logger.info(
                "✅ Human handoff connected: participant={} status={}",
                participant_identity,
                call_status,
            )
            human_participant_identity = participant_identity
            handoff_mode = True
            call_active = False

            # 3. Success: Remove bot and end call from bot side
            try:
                logger.info(
                    "🤝 Handoff successful. Removing bot participant and closing pipeline."
                )
                await lk_service.remove_participant(
                    room_name=room_name, participant_identity=bot_identity
                )
                await params.llm.push_frame(
                    EndFrame(), direction=FrameDirection.UPSTREAM
                )
            except Exception:
                logger.exception(
                    "Failed to remove bot participant during successful handoff"
                )

        except Exception as e:
            logger.exception("❌ Human handoff failed or not answered: {}", str(e))

            # 4. Failure: Cleanup SIP and Resume Pipecat pipeline
            handoff_mode = False
            call_active = True
            async with handoff_lock:
                handoff_started = False

            logger.info("🔊 Handoff failed; bot pipeline resumed via StartFrame")
            error_message = "I couldn't connect a human agent right now. We can continue our conversation here."
            await params.llm.push_frame(StartFrame())
            await params.llm.push_frame(TTSSpeakFrame(error_message))
            await params.result_callback({"error": str(e)})

    llm.register_function(human_handoff_tool.name, handoff_to_human)

    # ── Conversation context ──────────────────────────────────────────────────
    await redis_db.add_message("system", system_message)

    conversation_history = await redis_db.get_conversation_for_llm()

    messages = (
        conversation_history
        if conversation_history
        else [{"role": "system", "content": system_message}]
    )

    tools.standard_tools.append(human_handoff_tool)

    context = LLMContext(messages, tools=tools, tool_choice="auto")
    user_aggregator, assistant_aggregator = LLMContextAggregatorPair(
        context,
        user_params=LLMUserAggregatorParams(
            user_idle_timeout=user_idle_timeout_secs
            if user_idle_timeout_secs > 0
            else None,
            user_mute_strategies=[
                MuteUntilFirstBotCompleteUserMuteStrategy(),
                FunctionCallUserMuteStrategy(),
            ],
        ),
    )

    # ── Watchdog ──────────────────────────────────────────────────────────────
    # Empty-utterance watchdog: force end of turn on cough/noise (no transcript) or timeouts (task.md)
    watchdog = EmptyUtteranceWatchdog(
        empty_utterance_secs=empty_utterance_ms / 1000.0,
        post_text_silence_secs=post_text_silence_ms / 1000.0,
        max_turn_secs=max_turn_ms / 1000.0,
        speech_start_debounce_secs=speech_start_debounce_ms / 1000.0,
    )

    # ── Idle / interruption re-ask ────────────────────────────────────────────
    def reset_idle_reask_count() -> None:
        nonlocal idle_reask_count
        if idle_reask_count > 0:
            logger.info(
                "User replied: resetting idle retry counter (was={})", idle_reask_count
            )
        idle_reask_count = 0

    async def force_end_call(reason: str) -> None:
        """Hard-stop a call and delete room so egress cannot continue indefinitely."""
        logger.warning(
            "Forcing call termination: room={} call_id={} reason={}",
            room_name,
            call_id,
            reason,
        )

        if await lk_service.delete_room(room_name=room_name):
            logger.info(
                "Call terminated successfully: room={} call_id={}", room_name, call_id
            )
        else:
            logger.error(
                "Failed to terminate call: room={} call_id={}", room_name, call_id
            )

    async def enforce_call_timeout():
        nonlocal call_active
        try:
            if max_call_duration_secs <= 0:
                return

            await asyncio.sleep(max_call_duration_secs)
            logger.warning(
                "Max call duration reached. room={} call_id={} timeout={}",
                room_name,
                call_id,
                max_call_duration_secs,
            )
            call_active = False
            end_message = "We are ending this call now because the maximum call duration has been reached."
            await task.queue_frame(TTSSpeakFrame(end_message))
            await task.stop_when_done()
            await asyncio.sleep(2.0)
            await force_end_call("max_duration_reached")
        except asyncio.CancelledError:
            logger.info("Call timeout watcher cancelled")
            raise

    # ── Pipeline ──────────────────────────────────────────────────────────────
    user_handoff_gate = HandoffSilenceGate(is_handoff_active)
    bot_handoff_gate = HandoffSilenceGate(is_handoff_active)
    user_speech_tracker = UserSpeechTracker(on_user_text=reset_idle_reask_count)

    tts_text_processor = TTSTextProcessor()

    audiobuffer = AudioBufferProcessor(
        sample_rate=8000,
        buffer_size=8000 * 2 * 5,
    )

    task: PipelineTask | None = None

    async def on_hpg_human_confirmed(text: str, latency_ms: float) -> None:
        nonlocal call_active
        call_active = True
        logger.info(
            "HPG greeting queued: room={} call_id={} latency_ms={:.0f} text={!r}",
            room_name,
            call_id,
            latency_ms,
            text,
        )
        if task is not None:
            await task.queue_frames([TTSSpeakFrame(greeting)])

    async def on_hpg_voicemail_confirmed(reason: str) -> None:
        nonlocal call_active, call_outcome
        call_active = False
        call_outcome = "voicemail"
        goodbye = resolve_voicemail_goodbye(stt_language)
        logger.info(
            "HPG voicemail goodbye: room={} call_id={} reason={} language={}",
            room_name,
            call_id,
            reason,
            stt_language,
        )
        if task is not None:
            await task.queue_frame(TTSSpeakFrame(goodbye))
            await asyncio.sleep(HPG_VM_GOODBYE_HANGUP_DELAY_SEC)
            await task.queue_frame(EndFrame())
        await force_end_call("voicemail_detected")

    async def on_hpg_listen_timeout() -> None:
        nonlocal call_active, call_outcome
        call_active = False
        call_outcome = "no_answer"
        goodbye = resolve_listen_timeout_goodbye(stt_language)
        logger.warning(
            "HPG listen timeout: room={} call_id={} — playing goodbye",
            room_name,
            call_id,
        )
        if task is not None:
            await task.queue_frame(TTSSpeakFrame(goodbye))
            await asyncio.sleep(HPG_VM_GOODBYE_HANGUP_DELAY_SEC)
            await task.queue_frame(EndFrame())
        await force_end_call("hpg_listen_timeout")

    human_presence_gate = HumanPresenceGate(
        enabled=hpg_enabled,
        phase_state=phase_state,
        language=stt_language,
        on_human_confirmed=on_hpg_human_confirmed,
        on_voicemail_confirmed=on_hpg_voicemail_confirmed,
        on_listen_timeout=on_hpg_listen_timeout,
        listen_timeout_sec=HPG_LISTEN_TIMEOUT_SEC,
    )

    pipeline = Pipeline(
        [
            transport.input(),
            stt,
            human_presence_gate,
            user_speech_tracker,
            watchdog,
            user_handoff_gate,
            user_aggregator,
            llm,
            tts_text_processor,
            bot_handoff_gate,
            tts,
            transport.output(),
            audiobuffer,
            assistant_aggregator,
        ]
    )

    # task.md: Allow real user interruptions, ignore background noise.
    task_params = dict(
        allow_interruptions=ENABLE_BARGE_IN,
        audio_in_sample_rate=8000,
        audio_out_sample_rate=8000,
    )

    if (
        ENABLE_BARGE_IN
        and _HAS_MIN_WORDS_STRATEGY
        and MinWordsInterruptionStrategy is not None
        and BARGE_IN_MIN_WORDS >= 1
    ):
        task_params["interruption_strategies"] = [
            MinWordsInterruptionStrategy(min_words=BARGE_IN_MIN_WORDS),
        ]

    task = PipelineTask(pipeline, params=PipelineParams(**task_params))

    # ── Event handlers ────────────────────────────────────────────────────────
    @user_aggregator.event_handler("on_user_turn_idle")
    async def on_user_turn_idle(aggregator):
        nonlocal call_active, idle_reask_count

        if not call_active:
            return

        if max_idle_reasks >= 0 and idle_reask_count >= max_idle_reasks:
            call_active = False
            logger.warning(
                "Idle limit reached. room={} call_id={} retries={} timeout_secs={}",
                room_name,
                call_id,
                idle_reask_count,
                user_idle_timeout_secs,
            )
            idle_end_message = "I am ending this call because I am not hearing a response. Please call back when you are ready."
            await task.queue_frame(TTSSpeakFrame(idle_end_message))
            await asyncio.sleep(1.0)
            await task.queue_frame(EndFrame())
            await force_end_call(reason="idle_retry_limit")
            return

        idle_reask_count += 1

        logger.info(
            "User idle detected: re-ask attempt {}/{} room={} call_id={}",
            idle_reask_count,
            max_idle_reasks if max_idle_reasks >= 0 else "unlimited",
            room_name,
            call_id,
        )
        message = {
            "role": "system",
            "content": "The user did not respond. In one short, natural sentence, repeat your last question so they can answer (e.g. 'Sorry, I didn't catch that—could you repeat your ZIP code?'), then wait.",
        }
        await aggregator.push_frame(LLMMessagesAppendFrame([message], run_llm=True))

    # Single on_first_participant_joined: greet the caller.
    @transport.event_handler("on_first_participant_joined")
    async def on_first_participant_joined(transport, participant_id):
        nonlocal call_active, caller_participant_identity, call_started_at

        participant_identity = _participant_identity_from_event_arg(participant_id)

        if participant_identity and participant_identity != bot_identity:
            caller_participant_identity = participant_identity
            logger.info(
                "Caller joined: room='{}' call_id='{}' participant='{}' hpg={}",
                room_name,
                call_id,
                participant_identity,
                hpg_enabled,
            )
            call_started_at = asyncio.get_event_loop().time()

            asyncio.create_task(enforce_call_timeout())
            await session.setup_audio_recording(audiobuffer)

            if hpg_enabled:
                call_active = False
                human_presence_gate.start_listen_phase()
            else:
                call_active = True
                await task.queue_frames([TTSSpeakFrame(greeting)])

    # Single on_participant_disconnected: clean up on caller leave.
    @transport.event_handler("on_participant_disconnected")
    async def on_participant_disconnected(transport, participant_id):
        nonlocal call_active, human_participant_identity

        call_active = False
        participant_identity = _participant_identity_from_event_arg(participant_id)
        logger.info(
            "🚶 Participant left: call_id={} participant={}",
            call_id,
            participant_identity or "unknown",
        )

        if (
            human_participant_identity
            and participant_identity == human_participant_identity
        ):
            logger.info("Human agent left after handoff; keeping call alive for caller")
            human_participant_identity = ""
            return

        # Caller left — the call is over. Report the outcome (no-op for non-campaign calls).
        duration_secs = (
            asyncio.get_event_loop().time() - call_started_at
            if call_started_at is not None
            else None
        )
        logger.info(
            "Call ended: room={} call_id={} duration_secs={}",
            room_name,
            call_id,
            duration_secs,
        )
        await report_call_status(call_id, call_outcome, duration_secs=duration_secs)

        await task.queue_frame(EndFrame())

        if api_handler and hasattr(api_handler, "session"):
            await api_handler.session.close()
        if redis_db:
            await redis_db.cleanup_call()

        await session.end()
        logger.info(f"✅ Workflow cleanup complete: {room_name}")

    runner = PipelineRunner(handle_sigint=False, force_gc=True)

    await runner.run(task)


# ── Entry point ────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Pipecat Bot")
    parser.add_argument("-r", type=str, help="Room Name")
    parser.add_argument("-c", type=str, help="Call Id")
    config = parser.parse_args()

    asyncio.run(bot(config.r, config.c))
