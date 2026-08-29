"""
Human Presence Gate frame processor for outbound calls.

Keeps the bot silent during the listen phase, analyzes STT transcripts, and
fires callbacks when a human or voicemail is detected. Inbound calls bypass this
gate entirely.
"""
from __future__ import annotations

import asyncio
import time
from typing import Awaitable, Callable, MutableMapping

from loguru import logger
from pipecat.frames.frames import (
    Frame,
    InterimTranscriptionFrame,
    TranscriptionFrame,
    UserStoppedSpeakingFrame,
)
from pipecat.processors.frame_processor import FrameDirection, FrameProcessor

from src.constants.human_presence_gate_constants import (
    CALL_PHASE_CONVERSATION,
    CALL_PHASE_LISTENING,
    CALL_PHASE_VOICEMAIL_ENDING,
    HPG_GREET_ON_INTERIM,
    HPG_LISTEN_TIMEOUT_SEC,
    HPG_SINGLE_WORD_INTERIM_DEBOUNCE_SEC,
    OUTCOME_HUMAN,
    OUTCOME_TRANSFER,
    OUTCOME_VOICEMAIL,
)
from src.processors.human_presence_evaluator import (
    HumanPresenceEvaluator,
    _contains_human_open_phrase,
    _contains_transfer_keyword,
    _contains_voicemail_keyword,
    _normalize_text,
)

OnHumanConfirmed = Callable[[str, float], Awaitable[None]]
OnVoicemailConfirmed = Callable[[str], Awaitable[None]]
OnListenTimeout = Callable[[], Awaitable[None]]


class HumanPresenceGate(FrameProcessor):
    """
    Outbound-only listen gate.

    During LISTENING, transcript frames are held back from the rest of the
    pipeline until a human is confirmed. Voicemail and listen-timeout paths end
    the call without playing the normal greeting script.
    """

    def __init__(
        self,
        *,
        enabled: bool,
        phase_state: MutableMapping[str, str],
        language: str,
        on_human_confirmed: OnHumanConfirmed,
        on_voicemail_confirmed: OnVoicemailConfirmed,
        on_listen_timeout: OnListenTimeout,
        listen_timeout_sec: float = HPG_LISTEN_TIMEOUT_SEC,
    ):
        super().__init__()
        self._enabled = enabled
        self._phase_state = phase_state
        self._language = language
        self._on_human_confirmed = on_human_confirmed
        self._on_voicemail_confirmed = on_voicemail_confirmed
        self._on_listen_timeout = on_listen_timeout
        self._listen_timeout_sec = listen_timeout_sec
        self._evaluator = HumanPresenceEvaluator()
        self._connect_at: float | None = None
        self._resolved = False
        self._resolve_lock = asyncio.Lock()
        self._timeout_task: asyncio.Task | None = None
        self._pending_human_task: asyncio.Task | None = None
        self._transfer_logged = False
        self._single_word_interim_debounce_sec: float = (
            HPG_SINGLE_WORD_INTERIM_DEBOUNCE_SEC
        )

    def _check_started(self, frame):
        return True

    @property
    def is_listening(self) -> bool:
        return (
            self._enabled
            and self._phase_state.get("phase") == CALL_PHASE_LISTENING
            and not self._resolved
        )

    def start_listen_phase(self) -> None:
        if not self._enabled:
            return
        self._connect_at = time.monotonic()
        self._evaluator.start(self._connect_at)
        self._phase_state["phase"] = CALL_PHASE_LISTENING
        self._cancel_timeout_task()
        self._timeout_task = asyncio.create_task(self._listen_timeout_watcher())
        logger.info(
            "HPG listen phase started: language={} timeout_sec={}",
            self._language,
            self._listen_timeout_sec,
        )

    def _cancel_pending_human_task(self) -> None:
        if self._pending_human_task and not self._pending_human_task.done():
            self._pending_human_task.cancel()
        self._pending_human_task = None

    def _cancel_timeout_task(self) -> None:
        if self._timeout_task and not self._timeout_task.done():
            self._timeout_task.cancel()
        self._timeout_task = None
        self._cancel_pending_human_task()

    async def _listen_timeout_watcher(self) -> None:
        try:
            await asyncio.sleep(self._listen_timeout_sec)
            if self._resolved or not self.is_listening:
                return
            await self._resolve_timeout()
        except asyncio.CancelledError:
            pass

    async def _resolve_timeout(self) -> None:
        async with self._resolve_lock:
            if self._resolved:
                return
            self._resolved = True
            self._cancel_timeout_task()

            latency_ms = 0.0
            if self._connect_at is not None:
                latency_ms = (time.monotonic() - self._connect_at) * 1000.0

            logger.info("HPG listen timeout: latency_ms={:.0f}", latency_ms)
            await self._on_listen_timeout()

    async def _resolve(
        self,
        outcome: str,
        reason: str,
        callback: Callable[..., Awaitable[None]],
        *,
        text: str = "",
    ) -> None:
        async with self._resolve_lock:
            if self._resolved:
                return
            self._resolved = True
            self._cancel_timeout_task()

            latency_ms = 0.0
            if self._connect_at is not None:
                latency_ms = (time.monotonic() - self._connect_at) * 1000.0

            if outcome == OUTCOME_HUMAN:
                self._phase_state["phase"] = CALL_PHASE_CONVERSATION
                logger.info(
                    "HPG human confirmed: reason={} latency_ms={:.0f} text={!r}",
                    reason,
                    latency_ms,
                    text,
                )
                await callback(text, latency_ms)
            elif outcome == OUTCOME_VOICEMAIL:
                self._phase_state["phase"] = CALL_PHASE_VOICEMAIL_ENDING
                logger.info(
                    "HPG voicemail confirmed: reason={} latency_ms={:.0f}",
                    reason,
                    latency_ms,
                )
                await callback(reason)

    def _is_single_word_human_interim(self, text: str) -> bool:
        normalized = _normalize_text(text)
        words = normalized.split()
        if len(words) != 1:
            return False
        return _contains_human_open_phrase(normalized)

    async def _schedule_single_word_human_confirm(
        self, text: str, reason: str
    ) -> None:
        self._cancel_pending_human_task()

        async def _confirm() -> None:
            try:
                await asyncio.sleep(self._single_word_interim_debounce_sec)
                if not self.is_listening:
                    return
                await self._resolve(
                    OUTCOME_HUMAN,
                    reason,
                    self._on_human_confirmed,
                    text=text,
                )
                if self._phase_state.get("phase") == CALL_PHASE_CONVERSATION:
                    pass
            except asyncio.CancelledError:
                pass

        self._pending_human_task = asyncio.create_task(_confirm())

    async def _confirm_human(
        self, text: str, reason: str, *, is_interim: bool, direction: FrameDirection
    ) -> None:
        if (
            is_interim
            and HPG_GREET_ON_INTERIM
            and self._is_single_word_human_interim(text)
        ):
            await self._schedule_single_word_human_confirm(text, reason)
            return

        await self._resolve(
            OUTCOME_HUMAN,
            reason,
            self._on_human_confirmed,
            text=text,
        )
        if self._phase_state.get("phase") == CALL_PHASE_CONVERSATION:
            await self.push_frame(
                self._build_transcription_frame(text, is_interim),
                direction,
            )

    def _build_transcription_frame(self, text: str, is_interim: bool) -> Frame:
        if is_interim:
            return InterimTranscriptionFrame(text)
        return TranscriptionFrame(text, "", time_now=time.time())

    def _frame_confidence(self, frame: Frame) -> float:
        for attr in ("confidence", "avg_confidence", "speech_confidence"):
            value = getattr(frame, attr, None)
            if value is not None:
                try:
                    return float(value)
                except (TypeError, ValueError):
                    continue
        if isinstance(frame, TranscriptionFrame):
            return 1.0
        return 0.75

    async def process_frame(self, frame: Frame, direction: FrameDirection) -> None:
        await super().process_frame(frame, direction)

        if not self._enabled or direction != FrameDirection.DOWNSTREAM:
            await self.push_frame(frame, direction)
            return

        if isinstance(frame, UserStoppedSpeakingFrame) and self.is_listening:
            self._evaluator.on_user_stopped(time.monotonic())

        is_transcript = isinstance(
            frame, (TranscriptionFrame, InterimTranscriptionFrame)
        )

        if is_transcript and self.is_listening:
            is_interim = isinstance(frame, InterimTranscriptionFrame)
            if is_interim and not HPG_GREET_ON_INTERIM:
                return

            text = (getattr(frame, "text", None) or "").strip()
            if text:
                normalized = _normalize_text(text)
                if _contains_voicemail_keyword(
                    self._evaluator.accumulated_text
                ) or _contains_voicemail_keyword(normalized):
                    self._cancel_pending_human_task()

                if _contains_transfer_keyword(
                    self._evaluator.accumulated_text
                ) or _contains_transfer_keyword(normalized):
                    self._cancel_pending_human_task()

                result = self._evaluator.evaluate_transcript(
                    text,
                    confidence=self._frame_confidence(frame),
                    is_interim=is_interim,
                    timestamp=time.monotonic(),
                )
                if result.outcome == OUTCOME_HUMAN:
                    await self._confirm_human(
                        text,
                        result.reason,
                        is_interim=is_interim,
                        direction=direction,
                    )
                    return

                if result.outcome == OUTCOME_TRANSFER:
                    if not self._transfer_logged:
                        self._transfer_logged = True
                        logger.info(
                            "HPG transfer/extension detected: reason={} — staying silent, waiting for human",
                            result.reason,
                        )
                    return

                if result.outcome == OUTCOME_VOICEMAIL:
                    self._cancel_pending_human_task()
                    await self._resolve(
                        OUTCOME_VOICEMAIL,
                        result.reason,
                        self._on_voicemail_confirmed,
                    )
                    return

            return

        if is_transcript and self._phase_state.get("phase") == CALL_PHASE_CONVERSATION:
            await self.push_frame(frame, direction)
            return

        if self._phase_state.get("phase") == CALL_PHASE_VOICEMAIL_ENDING:
            if not is_transcript:
                await self.push_frame(frame, direction)
            return

        await self.push_frame(frame, direction)
