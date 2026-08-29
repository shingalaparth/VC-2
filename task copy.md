# Fixing Turn-End Issues for Short Answers, Coughs, and Noise

### Deepgram + Flux + Pipecat Voice Agent

This document explains **why the agent keeps waiting** after short replies or coughs and provides **final, production-ready fixes** with concrete code changes.

---

## Problem Summary

Current behavior:

- Long answers work fine.
- Short replies like **“yes / no / ok”** sometimes stall.
- **Coughs or throat clears** trigger “user is speaking” but never close the turn.
- Agent stops speaking and waits indefinitely.

Root causes:

1. VAD detects _sound_ but no _words_.
2. Flux / STT waits for silence that never comes (noise keeps resetting it).
3. No timeout for “speech with no transcript”.

---

## High-Level Solution

You need **three layers of turn control**:

1. **Silence-based turn end** (VAD / Flux EOT)
2. **Transcript-based turn end** (endpointing / utterance end)
3. **Noise / empty-utterance watchdog** (NEW – this fixes coughs)

---

## Environment Variable Changes

### `docker-compose.prod.yaml`

Replace your current values:

```yaml
- VAD_STOP_SECS=3.0
- VAD_MIN_VOLUME=0.35
- STT_ENDPOINTING_MS=500


# Faster turn closing
- VAD_STOP_SECS=1.0
- VAD_MIN_VOLUME=0.25
- STT_ENDPOINTING_MS=350

# Nova STT (non-Flux) safety
- UTTERANCE_END_MS=1200

# Flux end-of-turn tuning
- FLUX_EOT_TIMEOUT_MS=1000
- FLUX_EOT_THRESHOLD=0.65

# Noise / cough protection
- EMPTY_UTTERANCE_MS=900
- POST_TEXT_SILENCE_MS=900
- MAX_TURN_MS=8000

Code Changes
1. Flux STT: Add End-of-Turn Parameters

Problem: STT_ENDPOINTING_MS does NOT apply to Flux.

Fix: Pass Flux EOT parameters explicitly.

if "flux" in stt_model_name:
    stt = DeepgramFluxSTTService(
        sample_rate=8000,
        model=stt_model,
        api_key=deepgram_key,
        flux_encoding=stt_encoding,
        params=DeepgramFluxSTTService.InputParams(
            min_confidence=0.3,
            eot_timeout_ms=int(os.getenv("FLUX_EOT_TIMEOUT_MS", 1000)),
            eot_threshold=float(os.getenv("FLUX_EOT_THRESHOLD", 0.65)),
        ),
    )
2. Nova STT: Add utterance_end_ms
This helps finalize short answers even in noisy conditions.

live_options = LiveOptions(
    interim_results=True,
    vad_events=True,
    endpointing=stt_endpointing_ms,
    utterance_end_ms=int(os.getenv("UTTERANCE_END_MS", 1200)),
)

The Critical Fix: Empty-Utterance Watchdog (Cough Handling)
Why this is necessary

A cough:

Triggers VAD → “user speaking”

Produces no transcript

Silence timer keeps resetting

Agent waits forever ❌

Solution

If speech starts but no real words arrive within X ms, force-close the turn.

Watchdog Logic (Drop-In)
Configuration

EMPTY_UTTERANCE_MS = int(os.getenv("EMPTY_UTTERANCE_MS", 900))
POST_TEXT_SILENCE_MS = int(os.getenv("POST_TEXT_SILENCE_MS", 900))
MAX_TURN_MS = int(os.getenv("MAX_TURN_MS", 8000))

speech_started_at = None
last_text_at = None

def on_speech_started():
    global speech_started_at, last_text_at
    speech_started_at = time.monotonic()
    last_text_at = None

def on_transcript(text):
    global last_text_at
    if text and text.strip():
        last_text_at = time.monotonic()

def check_turn_timeouts():
    global speech_started_at, last_text_at

    if not speech_started_at:
        return

    now = time.monotonic()

    # 1. Speech but NO TEXT → cough / noise
    if last_text_at is None:
        if now - speech_started_at > EMPTY_UTTERANCE_MS / 1000:
            force_end_of_turn("empty-utterance")
            return

    # 2. Text received, then silence
    if last_text_at:
        if now - last_text_at > POST_TEXT_SILENCE_MS / 1000:
            force_end_of_turn("post-text-silence")
            return

    # 3. Absolute hard cap
    if now - speech_started_at > MAX_TURN_MS / 1000:
        force_end_of_turn("max-turn-time")

def force_end_of_turn(reason):
    global speech_started_at, last_text_at
    logger.debug(f"Forcing end of turn: {reason}")
    speech_started_at = None
    last_text_at = None
    pipeline.force_end_of_turn()

Optional (But Recommended)
Debounce Speech Start
Ignore speech that doesn’t last at least 150–250ms before declaring “user is speaking”.

Echo / Barge-in Safety
If the assistant’s own TTS leaks into STT:

enable AEC / NS on capture

or pause STT while TTS plays (half-duplex)

Debug Tip
Log:

RMS / volume during “silence”

time between speech_started → first transcript

This will instantly show why turns don’t close.
```
