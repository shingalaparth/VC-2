# Outbound Human Presence Detection — Design Document

**Purpose:** Fix outbound calls where the AI agent speaks too early — before a real person is on the line — while supporting **English and Spanish**, handling **all common edge cases**, and **not breaking** inbound calls or existing behavior.

**Constraint:** This document is design-only. No code is included. It describes _what_ to change, _where_, and _how_ to validate it.

---

## 1. Problem Statement

When an outbound call is initiated from the Web Admin UI:

1. The system dials the US number via LiveKit SIP.
2. The call is treated as “answered” when `sip.callStatus == "active"`.
3. The bot starts and **immediately plays the greeting** on `on_first_participant_joined`.

In US telephony, `active` does **not** mean a live human is ready to talk. It often means:

- Ringback / ringing audio is still playing
- Call screening or intercom routing (“please hold”, “connecting you”)
- Voicemail greeting is playing
- The callee picked up but has not spoken yet (silence for several seconds)

**Result today:** The AI talks into ringback, voicemail, or dead air. When the real user finally says “hello”, the agent may already be mid-script or confused.

**Goal:**

| Scenario                           | Desired behavior                                            |
| ---------------------------------- | ----------------------------------------------------------- |
| Real user says “hello” / “hola”    | Agent starts speaking **immediately** — no artificial delay |
| Voicemail detected                 | Agent says a short, polite goodbye and ends the call        |
| Ringback / noise / non-human audio | Agent stays **silent** and keeps listening                  |
| Inbound calls                      | **Unchanged** — existing greet-on-join behavior preserved   |

---

## 2. Current Architecture (Relevant Touchpoints)

Understanding where changes belong prevents regressions.

| Layer | File / component | Current behavior |
| --- | --- | --- |
| Web Admin | `initiate-call-view.tsx` | UI sends outbound call request per number |
| system-api-v2 | `call.service.ts` | Writes `outbound_context:{room}` to Redis, calls Pipecat `/outbound/call` |
| system-api-v2 | `did.controller.ts` | Builds call config in Redis: `context`, `greeting`, `voice.stt.languageCode`, `voice.tts` |
| Pipecat | `server.py` → `dial_outbound_call` | Polls `sip.callStatus == "active"`, then starts bot |
| Pipecat | `bot.py` → `on_first_participant_joined` | Sets `call_active = True`, queues `TTSSpeakFrame(greeting)` **immediately** |

**Root cause:** Greeting is tied to **participant joined / call connected**, not **human confirmed**.

**Safe scope of change:** Only outbound calls. Gate the greeting behind a new “human presence confirmed” step. Inbound calls must skip this gate entirely.

---

## 3. Proposed Solution — Human Presence Gate (HPG)

Introduce a short **listen-first phase** for outbound calls only. The bot joins the room, starts STT + VAD, but does **not** speak until one of three outcomes is reached:

```
OUTBOUND CONNECTED
        │
        ▼
   LISTEN PHASE          ← bot silent, STT+VAD active, call_active=false
        │
        ├──► HUMAN CONFIRMED ──► play greeting ASAP ──► normal call flow
        │
        ├──► VOICEMAIL CONFIRMED ──► polite goodbye ──► end call
        │
        └──► LISTEN TIMEOUT ──► end call quietly (no greeting)
```

### 3.1 Core principle: zero delay for real hello

When a real user speaks, the agent must respond as fast as today’s greeting — ideally faster than today because we are already listening.

**How to achieve near-zero latency:**

1. **Start STT before any TTS** — pipeline is live from the moment the bot joins the outbound room.
2. **Trigger on interim transcripts** — do not wait for final/endpointed transcript. As soon as STT emits a high-confidence interim result matching a human-open phrase, fire the greeting.
3. **Pre-warm TTS** — greeting text is already in Redis (`meta.greeting`). TTS connection should be ready during listen phase so first syllable plays within ~200–400 ms of “hello”.
4. **No fixed sleep timers before greeting** — no “wait 2 seconds after hello”. The only waits are for _detection_ (voicemail analysis window) and _timeout_ (no one ever speaks).

**Human-open phrases (trigger greeting immediately on match):**

| English | Spanish |
| --- | --- |
| hello, hi, hey, yes, yeah, yep, speaking, this is | hola, bueno, dígame, digame, sí, si, buenas, presente, habla |

Match should be **case-insensitive** and allow minor STT variation (e.g. “helo”, “ola”). A single word with confidence above threshold is enough.

**Also accept:** Any short utterance (1–4 words, < 3 seconds) that is **not** a voicemail keyword and does **not** match the voicemail profile (see §4.2). This covers users who say “who is this?” or “¿quién habla?” without saying hello.

---

## 4. Detection Logic — Human vs Voicemail vs Noise

Use a **scoring model**, not a single rule. This reduces false positives across EN/ES and US carrier quirks.

### 4.1 Signals available (already in stack)

| Signal | Source | Use |
| --- | --- | --- |
| Transcript text (interim + final) | Deepgram STT | Keyword match, phrase length, language |
| Speech duration / pattern | VAD (Silero) | Monologue vs short burst |
| Time since connect | Timer | Voicemail window, overall timeout |
| STT confidence | Deepgram | Filter noise/cough false triggers |
| Language | Agent STT config (`en` / `es`) | Keyword sets per language |

### 4.2 Voicemail detection

Voicemail is confirmed when **any** of the following is true (ordered by confidence):

**A. Keyword hit (strong signal)**

Maintain bilingual keyword lists. One match in the first ~15 seconds after connect → voicemail.

| English keywords / phrases | Spanish keywords / phrases |
| --- | --- |
| leave a message, after the tone, after the beep, not available, unable to take your call, mailbox, voicemail, at the sound, please record, is not available, can't come to the phone | deje su mensaje, deja tu mensaje, después del tono, no está disponible, no esta disponible, buzón de voz, buzon de voz, no puede contestar, gracias por llamar, tono gravado, dejar mensaje |

**B. Voicemail audio profile (medium signal)**

- Continuous speech from connect with **no pause > 1.5 s** for **> 8 seconds**, AND
- Transcript length **> 25 words**, AND
- No human-open phrase detected

This catches voicemail greetings that don’t match keywords exactly.

**C. Beep detection (optional enhancement)**

Some voicemail systems play a beep before recording. If audio beep detection is added later, treat beep + prior monologue as strong voicemail signal.

**D. Carrier AMD (optional enhancement)**

If SIP trunk supports Answering Machine Detection, treat `machine` result as voicemail. Keep listen-first as fallback when AMD is `unknown`.

### 4.3 Non-human noise (stay silent)

| Source | STT behavior | Action |
| --- | --- | --- |
| Ringback / ring tone | VAD may fire, no transcript | Keep listening, do not speak |
| Call waiting music | No meaningful transcript | Keep listening |
| Intercom “connecting…” | May transcribe partial words | Wait unless human-open phrase or short interactive utterance |
| Cough / throat clear | VAD fires, no/minimal transcript | Ignore (existing empty-utterance watchdog applies) |
| Background TV / road noise | Low-confidence garbled text | Ignore below confidence threshold |

**Rule:** Never speak on VAD alone. Require transcript with minimum confidence **or** voicemail keyword hit.

### 4.4 Human confirmation (start greeting ASAP)

Human is confirmed when **any** of:

1. **Human-open phrase** detected (interim or final) with confidence ≥ threshold (suggest `0.55` for short words, tunable per env).
2. **Short interactive utterance**: 1–4 words, < 3 s duration, not voicemail keyword, confidence ≥ threshold.
3. **Two-way pattern**: user speech → brief pause (< 2 s) → user speaks again (even “hello?”). Strong human signal.

On confirmation → **immediately** queue `TTSSpeakFrame(greeting)`, set `call_active = True`, start idle timeout / recording as today.

---

## 5. Voicemail Goodbye — Bilingual Scripts

When voicemail is confirmed, speak **one short message** (do not play the full sales/welcome script), then end the call.

**English:**

> Hi, it looks like we've reached your voicemail. No problem — we'll try contacting you again in a few days. Have a great day!

**Spanish:**

> Hola, parece que hemos llegado a su buzón de voz. No hay problema — volveremos a contactarle en unos días. ¡Que tenga un excelente día!

**Behavior:**

1. Queue voicemail goodbye via TTS (use agent’s configured TTS voice and language).
2. Wait for TTS to finish (~3–5 s).
3. Set `call_active = False`.
4. End call / delete room (same path as idle timeout / `force_end_call`).
5. Log outcome as `voicemail_detected` for analytics.

**Language selection:** Use agent STT `languageCode` (`en` or `es`) from Redis call config. Do not guess from transcript alone — the agent is configured for a specific language campaign.

---

## 6. Timeouts and Fallbacks

| Timer | Suggested value | Outcome |
| --- | --- | --- |
| Voicemail analysis window | 15 s after connect | If voicemail signals fire → voicemail goodbye |
| Human listen timeout | 45 s after connect | No human speech, no voicemail → end quietly (no TTS) |
| Post-hello greeting delay | **0 s** | Greeting fires on detection event |
| Voicemail goodbye → hangup | 2 s after TTS ends | Clean disconnect |

**Listen timeout (no speech at all):** End call without speaking. Log as `no_human_response`. This covers unanswered pickups, dead lines, or callee muted.

**Do not** play the voicemail goodbye on listen timeout — we are not sure it is voicemail.

---

## 7. Edge Case Matrix

| # | Scenario | Expected behavior | Risk if wrong |
| --- | --- | --- | --- |
| 1 | User says “hello” in < 1 s | Greeting within ~200–400 ms of STT detection | Talking over user |
| 2 | User silent 5 s, then “hello?” | Greeting on “hello?” — no prior agent speech | Agent spoke into silence |
| 3 | Voicemail: “Hi you’ve reached…” | Voicemail goodbye, hang up | Full script left on voicemail |
| 4 | Spanish voicemail: “deje su mensaje…” | Spanish voicemail goodbye | Wrong-language message |
| 5 | Ringback only, no speech 20 s | Stay silent until timeout, then quiet hangup | Agent talks to ring tone |
| 6 | Call screening: “Press 1 to accept” | Stay silent (no human-open phrase) until timeout or human speaks | Agent talks to IVR |
| 7 | User says “yeah” / “sí” | Treat as human — greet immediately | Unnecessary delay |
| 8 | User says “who is this?” | Treat as human — greet immediately | Unnecessary delay |
| 9 | Cough, no words | Stay silent | False human trigger |
| 10 | Bluetooth delay, user says “hello” late | Greet on hello, no timeout penalty before 45 s | Premature hangup |
| 11 | User picks up, background TV | Low-confidence noise ignored | False human trigger |
| 12 | Inbound call | Greet on join as today — **no HPG** | Inbound regression |
| 13 | Human handoff mid-call | Unaffected — HPG only at call start | Handoff break |
| 14 | Outbound with custom `intro` greeting | Same intro from Redis, but only after human confirmed | Script starts too early |
| 15 | English agent, callee says “hola” | Still accept “hola” as human (bilingual open phrases) | Missed human |
| 16 | Spanish agent, callee says “hello” | Still accept “hello” as human | Missed human |
| 17 | Busy / no answer / rejected | Existing `server.py` polling handles — bot never starts | N/A |
| 18 | Voicemail beep then silence | If beep detected → voicemail goodbye | Dead air |
| 19 | Very long voicemail greeting (30 s) | Keyword or profile triggers within 15 s window | 30 s of silence listening |
| 20 | User interrupts voicemail greeting | If human-open phrase heard → switch to human, greet | Stuck in voicemail path |

**Rule for row 20:** Human-open phrase **always overrides** voicemail scoring. A live person picking up during a carrier voicemail prompt must win.

---

## 8. What Must NOT Break

| Area | Safeguard |
| --- | --- |
| **Inbound calls** | HPG runs only when `meta.recording.direction == "outbound"` (already set in `did.controller.ts`). Inbound keeps immediate greeting. |
| **Idle re-ask / timeout** | `call_active` stays `false` during listen phase so idle handler does not fire prematurely. Set `call_active = true` only after human confirmed. |
| **Call recording** | Start recording at connect (during listen phase), not only after greeting. Ensures voicemail attempts are logged. |
| **Custom greeting / intro** | Still read from `meta.greeting` — only the **trigger** changes, not the content. |
| **STT / TTS / LLM config** | No changes to voice config shape in Redis. |
| **Handoff to human** | HPG completes before conversation starts; handoff logic unchanged. |
| **Multi-number outbound** | Each room is independent; HPG is per-call. |
| **Flux / Nova STT tuning** | Existing endpointing and empty-utterance watchdog remain; HPG is an additional pre-conversation state. |

---

## 9. Implementation Plan (Where to Change — No Code)

### Phase 1 — Outbound-only listen gate (minimum viable fix)

| # | Location | Change |
| --- | --- | --- |
| 1 | `bot.py` | Add `CallPhase` state: `LISTENING`, `CONVERSATION`, `VOICEMAIL_ENDING` |
| 2 | `bot.py` → `on_first_participant_joined` | If outbound: start recording + STT, **do not** queue greeting. If inbound: keep current behavior. |
| 3 | `bot.py` | New handler on `TranscriptionFrame` / `InterimTranscriptionFrame` (extend `UserSpeechTracker` or parallel processor) to run HPG scoring |
| 4 | `bot.py` | On human confirmed → queue greeting, `call_active = True`, transition to `CONVERSATION` |
| 5 | `bot.py` | On voicemail confirmed → queue bilingual goodbye (§5), end call |
| 6 | `bot.py` | On listen timeout → quiet hangup |
| 7 | Redis / `did.controller.ts` | Optionally add `meta.outbound.hpgEnabled: true` flag for gradual rollout |

### Phase 2 — Tuning and observability

| # | Location | Change |
| --- | --- | --- |
| 8 | `bot.py` / env vars | `HPG_LISTEN_TIMEOUT_SEC`, `HPG_VM_WINDOW_SEC`, `HPG_MIN_CONFIDENCE`, keyword list overrides |
| 9 | Logging | Log phase transitions: `hpg_human_confirmed`, `hpg_voicemail`, `hpg_timeout`, detection latency (connect → greeting ms) |
| 10 | Analytics | Tag call outcomes in `calls` metadata or logs for QA review |

### Phase 3 — Optional enhancements

| #   | Enhancement                                               |
| --- | --------------------------------------------------------- |
| 11  | SIP trunk AMD integration in `server.py` before bot start |
| 12  | Beep detection for voicemail                              |
| 13  | Per-campaign keyword lists via Redis overlay              |

---

## 10. Suggested Configuration

| Variable                 | Default             | Description                                   |
| ------------------------ | ------------------- | --------------------------------------------- |
| `HPG_ENABLED`            | `true` for outbound | Master switch                                 |
| `HPG_LISTEN_TIMEOUT_SEC` | `45`                | Max wait for any human speech                 |
| `HPG_VM_WINDOW_SEC`      | `15`                | Voicemail analysis period                     |
| `HPG_MIN_CONFIDENCE`     | `0.55`              | Minimum STT confidence for human trigger      |
| `HPG_VM_MIN_WORDS`       | `25`                | Monologue word count for profile detection    |
| `HPG_GREET_ON_INTERIM`   | `true`              | Fire greeting on interim transcript (latency) |

Language-specific goodbye text can live in env vars or a small JSON config:

- `HPG_VM_GOODBYE_EN`
- `HPG_VM_GOODBYE_ES`

---

## 11. Testing Checklist

### Functional

- [ ] Outbound → user says “hello” immediately → greeting < 500 ms after STT
- [ ] Outbound → user silent 8 s → says “hi” → greeting on “hi”
- [ ] Outbound → English voicemail → English goodbye, hang up, no welcome script
- [ ] Outbound → Spanish voicemail → Spanish goodbye
- [ ] Outbound → ringback 20 s → agent never speaks → quiet hangup at 45 s
- [ ] Inbound call → greeting on join (unchanged)
- [ ] Outbound with custom intro in Redis → intro plays after hello, not before

### Regression

- [ ] Idle re-ask still works after conversation starts
- [ ] Human handoff still works
- [ ] Call recording captures full call including listen phase
- [ ] Multi-number batch: each call independent
- [ ] Short answers (“yes”, “sí”) during conversation unaffected

### Bilingual

- [ ] English agent + “hola” → human confirmed
- [ ] Spanish agent + “hello” → human confirmed
- [ ] Spanish voicemail phrases detected
- [ ] English voicemail phrases detected

---

## 12. Success Metrics

| Metric                                       | Target         |
| -------------------------------------------- | -------------- |
| Greeting latency after human “hello”         | < 500 ms (p95) |
| Voicemail false negative (script left on VM) | < 5%           |
| Human false positive (treated as voicemail)  | < 2%           |
| Inbound call behavior change                 | 0 regressions  |

---

## 13. Summary

| Today                           | After fix                                         |
| ------------------------------- | ------------------------------------------------- |
| Greeting on call connect        | Greeting on **human speech confirmed**            |
| Talks into voicemail / ringback | Silent until human or voicemail decision          |
| One flow for inbound + outbound | Outbound-only listen gate; inbound unchanged      |
| English greeting always         | Bilingual detection + bilingual voicemail goodbye |

The fix is a **pre-conversation listen phase** on outbound calls: STT runs immediately, greeting fires on the first real human utterance with no added delay, and confirmed voicemail gets a short polite callback promise before hangup.
