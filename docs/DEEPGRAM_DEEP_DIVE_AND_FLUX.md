# Deepgram Deep Dive & Deepgram Flux Assessment

This document describes how Deepgram is used in this project (every parameter and code path), what Deepgram Flux is, whether Flux can be used here, how it would improve voice quality and behavior, and where/how big code changes would be. **No code changes are made; this is analysis and planning only.**

---

## Part 1: How Deepgram Is Used in This Project

### 1.1 Overview

Deepgram is used in **two capabilities**:

| Capability | Purpose | Where used |
| --- | --- | --- |
| **TTS (Text-to-Speech)** | Convert agent text into spoken audio | `openai-services`, `pipecat-workflow` |
| **STT (Speech-to-Text)** | Transcribe user speech to text | `openai-services`, `pipecat-workflow` |

There are **two runtime paths** that use Deepgram:

1. **openai-services** (Node/TypeScript): older path; uses `@deepgram/sdk` for both TTS (REST `speak`) and STT (WebSocket `listen.live`).
2. **pipecat-workflow** (Python): current voice-agent path; uses **pipecat-ai** library, which wraps Deepgram STT and TTS (and is the path we fixed for TTS voice selection).

---

### 1.2 Deepgram TTS (Text-to-Speech)

#### 1.2.1 API and product

- **Product**: Deepgram **Aura** TTS (REST).
- **Endpoint**: `POST https://api.deepgram.com/v1/speak`.
- **Docs**: [Single Text Request](https://developers.deepgram.com/reference/text-to-speech/speak-request).

#### 1.2.2 Parameters (Deepgram TTS API)

| Parameter | Required | Values / meaning | Project usage |
| --- | --- | --- | --- |
| **text** | Yes | Body: text to synthesize | From LLM output |
| **model** | No (has default) | Voice/model id, e.g. `aura-asteria-en`, `aura-2-thalia-en` | From DB TTS `speaker` → Redis `meta.voice.tts.deepgram.name` |
| **encoding** | No | e.g. `linear16`, mulaw, etc. | **Fixed**: `linear16` (openai-services); pipecat uses library default |
| **container** | No | e.g. `none`, wav | **Fixed**: `none` (openai-services) |
| **sample_rate** | No | 8000, 16000, etc. | **Fixed**: `8000` (openai-services and pipecat) |
| **callback** | No | URL for async callback | Not used |
| **callback_method** | No | POST / PUT | Not used |
| **tag** | No | For usage reporting | Not used |
| **mip_opt_out** | No | Opt out of Model Improvement Program | Not used |
| **bit_rate** | No | For some encodings | Not used |

So in practice the project only varies **model** (voice); encoding, container, and sample_rate are fixed as above.

#### 1.2.3 Where TTS is implemented

**A) openai-services (Node) – `apps/openai-services/src/services/deepgram/tts.ts`**

- **Client**: `createClient(apiKey)` from `@deepgram/sdk`.
- **Entry**: `synthesizeSpeech({ text, outputStream, callId, priority, preferLanguageConfig })`.
- **Parameters used**:
  - **model**: `preferLanguageConfig.name || 'ura-luna-en'` (fallback is a typo for “aura-luna-en”; Aura model names are like `aura-*-en`).
  - **encoding**: hardcoded `'linear16'`.
  - **container**: hardcoded `'none'`.
  - **sample_rate**: hardcoded `8000`.
- **Flow**: `generateAudio(text, model)` → `this.client.speak.request({ text }, { model, encoding, container, sample_rate })` → stream → buffer → `outputStream.addChunk(buffer, priority)`.
- **Config**: API key from `appConfig.deepgram.api_key` (env `DEEPGRAM_API_KEY`).

**B) pipecat-workflow (Python) – via pipecat-ai**

- **File**: `apps/pipecat-workflow/bot.py`.
- **Service**: `DeepgramTTSService(api_key=deepgram_key, voice=voice_id, sample_rate=8000)`.
- **Parameters**:
  - **voice** (maps to Deepgram `model`): from call config `meta.voice.tts.deepgram.name` (agent’s TTS speaker), or env `VOICE_ID` default `"aura-2-arcas-en"`.
  - **sample_rate**: `8000`.
- **API key**: `os.getenv("DEEPGRAM_API_KEY")`.
- Pipecat-ai’s Deepgram TTS supports multiple Aura voices and streams audio; our code only passes `voice` and `sample_rate` at construction.

#### 1.2.4 DB and config for TTS

- **Entity**: `TtsEntity` in `packages/shared` – fields: `provider`, `slug`, `speaker`, `sampleRate`, `encoding`, `language`.
- **Speaker (voice) enum**: `TtsSpeaker` – Aura‑2 **EN/ES only** (e.g. `AURA_2_ARCAS_EN`, `AURA_2_THALIA_EN`, `AURA_2_CELESTE_ES`). Values are strings like `'aura-2-arcas-en'`, `'aura-2-celeste-es'`.
- **Flow**: Agent has `ttsId` → DID controller loads TTS → writes Redis `meta.voice.tts.deepgram.name = tts.speaker` → pipecat (and in theory openai-services) use that as the TTS “model”/voice.

So **every TTS parameter** the project actually uses is determined by:

- **Voice**: DB TTS `speaker` → Redis `meta.voice.tts.deepgram.name` (and in pipecat we fixed it so this is used instead of env-only).
- **Sample rate / encoding**: fixed 8000 and linear16 in code (and pipecat default).

---

### 1.3 Deepgram STT (Speech-to-Text)

#### 1.3.1 API and product

- **Product**: Deepgram **Live** transcription (streaming WebSocket).
- **Current endpoint**: `listen.live` → under the hood this is the **v1** live endpoint (e.g. `wss://api.deepgram.com/v1/listen` or equivalent in SDK).
- **Docs**: Live/streaming STT; project does **not** use Flux (v2/listen) yet.

#### 1.3.2 Parameters (current Live STT)

| Parameter | Meaning | Where set in project |
| --- | --- | --- |
| **model** | ASR model, e.g. `nova-2`, `nova` | DB STT `model` → Redis `meta.voice.stt.deepgram.model`; defaults `nova-2` in code |
| **language** | e.g. `en-US` | DB STT `language` → Redis `meta.voice.stt.deepgram.languageCode`; default `en` / `en-US` |
| **encoding** | Audio encoding | DB STT `encoding` → Redis `meta.voice.stt.deepgram.encoding`; default `linear16` |
| **sample_rate** | Input sample rate | 8000 in both code paths |
| **smart_format** | Punctuation, etc. | `true` in both |
| **interim_results** | Partial transcripts | `true` in both |
| **vad_events** | Voice activity events | `true` in both |
| **speech_final** | Final transcript event | `true` in openai-services |
| **endpointing** | Silence (ms) to end utterance | 250 (openai-services), 300 (pipecat) |
| **channels** | Audio channels | 1 (openai-services) |
| **numerals** | Convert numbers to digits | Used in pipecat LiveOptions |

#### 1.3.3 Where STT is implemented

**A) openai-services – `apps/openai-services/src/services/deepgram/stt.ts`**

- **Client**: `createClient(appConfig.deepgram.api_key)`.
- **Connection**: `this.deepgramSDK.listen.live({ ... })` – i.e. **v1 Live**, not Flux.
- **Parameters** (from `prepareLanguageConfig` + `setupDeepgramLiveClient`):
  - `model`: `preferLanguageConfig?.model || 'nova-2'`
  - `language`: `preferLanguageConfig?.languageCode || 'en-US'`
  - `encoding`: `preferLanguageConfig?.encoding || 'linear16'`
  - `sample_rate`: 8000 (via config)
  - `smart_format: true`, `interim_results: true`, `channels: 1`, `vad_events: true`, `speech_final: true`, `endpointing: 250`
- **Config source**: `preferLanguageConfig` comes from call metadata (Redis) that was filled from DID controller using STT entity: `stt.model`, `stt.language`, `stt.encoding`.

**B) pipecat-workflow – `apps/pipecat-workflow/bot.py`**

- **Service**: `DeepgramSTTService(api_key=deepgram_key, sample_rate=8000, live_options=live_options)`.
- **LiveOptions** (from Redis `meta.voice.stt.deepgram`):
  - `model`: `stt_cfg.get("model") or "nova-2"`
  - `language`: `stt_cfg.get("languageCode") or "en"`
  - `encoding`: `stt_cfg.get("encoding") or "linear16"`
  - `sample_rate`: 8000
  - `interim_results=True`, `vad_events=True`, `endpointing=300`, `numerals=True`, `smart_format=True`
- Pipecat-ai’s `DeepgramSTTService` uses Deepgram’s live WebSocket API (v1-style) under the hood.

#### 1.3.4 DB and config for STT

- **Entity**: `SttEntity` – `model` (e.g. `SttModel.NOVA_2`), `provider`, `slug`, `language`, `encoding`, `sampleRate`.
- **Model enum**: `SttModel` – e.g. `NOVA_2 = 'nova-2'`, `NOVA = 'nova'` (no Flux model in DB yet).
- **Flow**: Agent has `sttId` → DID controller loads STT → writes Redis `meta.voice.stt.deepgram` (model, languageCode, encoding) → openai-services and pipecat read that and pass to Deepgram Live.

So **every STT parameter** is either:

- From DB/Redis: model, language, encoding; or
- Fixed in code: sample_rate 8000, smart_format, interim_results, vad_events, endpointing, channels, etc.

---

### 1.4 Summary Table: All Deepgram Params by Location

| Location | Component | Params actually used |
| --- | --- | --- |
| **openai-services** | TTS | `model` (from preferLanguageConfig.name, default `ura-luna-en`), `encoding=linear16`, `container=none`, `sample_rate=8000` |
| **openai-services** | STT | `model`, `language`, `encoding`, `sample_rate`, `smart_format`, `interim_results`, `channels`, `vad_events`, `speech_final`, `endpointing=250` |
| **pipecat-workflow** | TTS | `voice` (= Deepgram model), `sample_rate=8000` (from call config or env) |
| **pipecat-workflow** | STT | `model`, `language`, `encoding`, `sample_rate`, `interim_results`, `vad_events`, `endpointing=300`, `numerals`, `smart_format` |
| **system-api (DID)** | Writes Redis | `meta.voice.stt.deepgram`: model, languageCode, encoding; `meta.voice.tts.deepgram`: name (= speaker) |
| **DB (shared)** | STT | model (NOVA_2, NOVA), language, encoding, sampleRate |
| **DB (shared)** | TTS | provider, speaker (Aura/voice id), sampleRate, encoding, language |

---

## Part 2: What Is Deepgram Flux?

- **Flux** is Deepgram’s **conversational speech recognition** model for **voice agents** (announced Oct 2025). It is **STT-only**; there is no “Deepgram Flux” for TTS.
- **Purpose**: Better turn-taking and end-of-turn detection so the system knows when the user has finished speaking (and when they start again after the agent speaks), reducing interruptions and awkward pauses.
- **Endpoint**: **`/v2/listen`** (WebSocket). **Not** `/v1/listen`. Using v1 with Flux will not work.
- **Model name**: **`flux-general-en`** (required for Flux).
- **Key features**:
  - Turn-based: **EndOfTurn**, **EagerEndOfTurn**, **TurnResumed** events.
  - ~260 ms end-of-turn detection.
  - Nova-3-level accuracy; keyterm boosting; natural barge-in handling.
- **Parameters** (Flux-specific):
  - **eot_threshold** (0.5–0.9, default 0.7): confidence to fire EndOfTurn.
  - **eager_eot_threshold** (0.3–0.9, optional): confidence to fire EagerEndOfTurn (start LLM earlier; may increase LLM calls 50–70%).
  - **eot_timeout_ms** (500–10000, default 5000): max silence before forcing EndOfTurn.
- **Audio**: Encoding (e.g. linear16), sample_rate (8000, 16000, etc.). **80 ms audio chunks** recommended for Flux. Same API key as current Deepgram usage.

So: **Flux improves STT behavior and “when to listen/speak,” not raw TTS voice quality.** TTS voice quality is determined by **Aura** model (e.g. aura-2-thalia-en) and sample rate/encoding, which we already documented above.

---

## Part 3: Can Deepgram Flux Be Used in This Project?

- **Yes**, but only on the **STT side** and only where we use Deepgram’s **live** WebSocket API.
- **Relevant code paths**:
  1. **pipecat-workflow** (Python): uses pipecat-ai’s `DeepgramSTTService` (v1 live). To use Flux, this would need to use a Flux-capable client (e.g. Deepgram SDK `listen.v2.connect` with `model="flux-general-en"`) or a pipecat-ai update that supports Flux.
  2. **openai-services** (Node): uses `this.deepgramSDK.listen.live({ ... })` (v1). To use Flux, we would need to switch to a v2/listen client (e.g. `listen.flux` or equivalent in `@deepgram/sdk` if/when available) and pass Flux-specific params.

So Flux is **applicable** to the same two places we currently use Deepgram STT; it is a **replacement** for the current Live (nova-2) model on that connection, not an extra service.

---

## Part 4: How Flux Would Improve This Project (STT / Voice Agent Behavior)

- **More natural conversations**: Fewer cuts when the user pauses, fewer long pauses before the agent replies, because Flux decides “end of turn” more accurately.
- **Better barge-in**: User can interrupt the agent more naturally; Flux is built for this.
- **Lower perceived latency**: With EagerEndOfTurn you can start the LLM (and then TTS) a bit earlier; docs cite hundreds of ms improvement when tuned (at the cost of more LLM calls if the user keeps talking and you cancel).
- **No change to TTS voice quality**: Flux does not affect which Aura voice is used or how it sounds. Voice quality is already controlled by the Aura model (e.g. aura-2-thalia-en) and our 8 kHz linear16 pipeline; Flux only improves **when** we listen and when we consider the user “done” for this turn.

So in short: **Flux improves “when to listen and when to speak” and conversation flow; it does not change the actual TTS voice or encoding.**

---

## Part 5: Where Code Changes Would Be and How Big

### 5.1 Assumptions

- We add Flux as an **option** (e.g. per STT config or env), keeping current Nova-2 live behavior available.
- We do **not** change TTS (Aura) usage, DB schema for TTS, or Redis `meta.voice.tts` shape.
- We only document; no code is changed in this task.

### 5.2 pipecat-workflow (Python)

- **Current**: `DeepgramSTTService(api_key=..., sample_rate=8000, live_options=live_options)` with `LiveOptions` (model, language, encoding, endpointing, etc.).
- **Change**: Use a **Flux** connection when configured (e.g. `model=flux-general-en` and v2 endpoint). Pipecat-ai may need a `DeepgramFluxSTTService` or a flag on `DeepgramSTTService` to use `listen.v2` and Flux-specific options.
- **Places to touch**:
  - `apps/pipecat-workflow/bot.py`: where STT is constructed (around the existing `DeepgramSTTService` and `live_options`). Possibly 1 block of ~10–20 lines (if/else or factory for Flux vs Nova).
  - Potentially `apps/pipecat-workflow/pyproject.toml` / `uv.lock`: ensure `deepgram-sdk` (or pipecat-ai) version supports v2/listen and Flux.
- **Config**: Redis `meta.voice.stt` could get an optional `useFlux: true` or `model: "flux-general-en"`; or an env var like `DEEPGRAM_USE_FLUX=true`. Default remains current behavior (nova-2).
- **Size**: **Small–medium**. One pipeline (pipecat) and one service (STT). Event handling may need to map Flux events (EndOfTurn, EagerEndOfTurn, TurnResumed) to whatever the pipeline expects today (e.g. “speech final” or “utterance done”).

### 5.3 openai-services (Node/TypeScript)

- **Current**: `this.deepgramSDK.listen.live({ model, language, encoding, sample_rate, ... })` in `apps/openai-services/src/services/deepgram/stt.ts` (e.g. `setupDeepgramLiveClient`).
- **Change**: When “use Flux” is set, call a **v2/listen** API instead of `listen.live`, with `model: "flux-general-en"` and Flux params (`eot_threshold`, `eager_eot_threshold`, `eot_timeout_ms`). The SDK may expose something like `listen.flux()` or `listen.v2.connect()`; exact API to be checked in `@deepgram/sdk`.
- **Places to touch**:
  - `apps/openai-services/src/services/deepgram/stt.ts`: `setupDeepgramLiveClient`, and any place that handles “transcript final” / “user finished” (to align with Flux’s EndOfTurn / EagerEndOfTurn). Possibly 30–60 lines (branch Flux vs Live, plus event mapping).
  - TypeScript types for Flux responses (TurnInfo, etc.) if not provided by the SDK.
- **Config**: Same idea as pipecat: Redis STT config or env to enable Flux and optionally set eot\_\* params.
- **Size**: **Medium**. Same single file, but event semantics differ (Live “Transcript” vs Flux “TurnInfo”), so the rest of the openai-services pipeline (when to call LLM, when to consider turn over) may need small adjustments.

### 5.4 system-api-v2 / shared (DB and Redis)

- **Optional**: Add a way to choose “Flux” vs “Nova” for an STT config (e.g. new enum value `SttModel.FLUX = 'flux-general-en'` or a boolean `useFlux`). If we do:
  - **packages/shared**: `SttModel` enum and possibly `SttEntity`/schema (e.g. one new value or one new field). Small.
  - **apps/system-api-v2**: DID controller: when building `meta.voice.stt.deepgram`, include `model: "flux-general-en"` and optionally Flux params when the chosen STT is Flux. A few lines.
- **Size**: **Small** if we only add an enum/model name and pass it through; **still small** if we add one or two columns/fields for Flux tuning (eot_threshold, etc.).

### 5.5 Web admin (UI)

- **Optional**: If we store “use Flux” or “Flux” model in DB, the STT create/edit forms need a way to select it (e.g. dropdown: Nova-2, Nova, Flux). Small form change.
- **Size**: **Small**.

### 5.6 Overall

- **Total**: **Small–medium** per path. Two main implementation points (pipecat and openai-services); the rest is config and optional DB/UI. No change to TTS code paths or to Aura voice selection; Flux only affects STT and turn-taking behavior.

---

## Part 6: Clarification on “Voice Quality” and Flux

- **“Voice quality”** in this doc means:
  - **TTS**: How the agent sounds (Aura model, sample rate, encoding). **Unchanged by Flux.**
  - **STT**: How well we hear the user (accuracy, latency). **Can be improved by Flux** (Nova-3-level accuracy, better turn-taking).
- **Deepgram Flux** does **not** change the TTS model or the audio format we send to Aura. So:
  - **TTS quality**: Same Aura models and params as today; no Flux-specific change.
  - **Conversation quality**: Flux can improve when we listen and when we respond, which makes the **overall** voice agent feel more natural and responsive.

---

## References

- [Deepgram TTS – Single Text Request](https://developers.deepgram.com/reference/text-to-speech/speak-request)
- [Deepgram TTS Models (Voices and Languages)](https://developers.deepgram.com/docs/tts-models)
- [Deepgram Flux – Quickstart](https://developers.deepgram.com/docs/flux/quickstart)
- [Deepgram Flux – Turn-based Audio (listen-flux)](https://developers.deepgram.com/reference/speech-to-text/listen-flux)
- [Introducing Flux (Conversational Speech Recognition)](https://deepgram.com/flux)
- Project: `apps/openai-services/src/services/deepgram/tts.ts`, `apps/openai-services/src/services/deepgram/stt.ts`, `apps/pipecat-workflow/bot.py`, `packages/shared` (TtsEntity, SttEntity, enums), `apps/system-api-v2/src/did/did.controller.ts`
