# Initiate Call: Mobile, Name, Intro (max 10 users) + Context Injection, and Call Transcripts

**Scope:** Document only — no code changes. How to support "mobile, name, intro" (max 10 users) with context injection so the call starts with the intro line, and what exists for call recording/transcripts.

---

## 1. Mobile, Name, Intro (max 10 users) + context injection

### 1.1 Requirement

- **Input:** One text box with up to 10 lines. Each line: `mobile, name, intro` (comma-separated).
- **Behaviour:** Initiate outbound call to each mobile (reuse existing initiate-call flow).
<!-- MY_NEW_BRAND: Former spoken-agent branding in examples was replaced with the requested placeholder. -->
- **Context injection:** When we call e.g. John, the bot must **start the call with the given intro line** to that user. So the context should tell the LLM: “You are calling {name}. Start the call with this exact intro: {intro}.” (e.g. “Hi John, this is MY_NEW_BRAND calling about your insurance quote.”)

### 1.2 Current flow (no name/intro today)

- Web Admin sends `{ fromNumber, toNumber }` (or `toNumbers[]`) to system-api.
- system-api calls LiveKit `createSipParticipant`; room name is e.g. `call_${toNumber}`.
- When the SIP participant joins, **pipecat-workflow** receives a webhook and calls **GET /api/v1/dids/number/{inbounddid}** with query params `inboundchannel`, `inboundcaller`, `inbounddid`. No room name or custom payload is sent today.
- system-api (DID controller) looks up the DID → agent, builds call config (functions, voice, **context**), and stores it in **Redis** under key `callID` (a new UUID). The **context** is the agent’s **static** `agent.context` from the DB.
- The bot starts with `room_name` and `call_id`, reads config from Redis, and uses `context` as the system message for the LLM. So today the bot only has the agent’s fixed context, not per-call name or intro.

### 1.3 Is context injection possible?

**Yes.** The bot already uses whatever is in Redis under `callID` as `context`. So we only need to get “name” and “intro” into that Redis blob for the right call.

Two ways to merge the overlay when the webhook runs:

- **Option A — Extend DID API with `room_name` (recommended)**

  - Webhook calls GET `/api/v1/dids/number/{inbounddid}?room_name=call_+1234` (it already has `event.room.name`).
  - Backend reads Redis `outbound_context:${room_name}`; if present, appends to agent context e.g.: “You are calling {name}. Start the call with this exact intro line to the user: «{intro}».” Then writes the combined context into the existing Redis `callID` as today.
  - **Single API change**, one place to debug (DID controller + outbound writing Redis). No new endpoint, no change to webhook flow except adding one query param.

- **Option B — Separate “context overlay” API**
  - Webhook first calls a new API with `room_name`, gets `{ name, intro }`, then calls DID (with body or a second endpoint) so the controller can merge.
  - **Two steps, new endpoint**, more moving parts and harder to trace (two HTTP calls, possible ordering/race issues).

**Recommendation: use Option A**

- **Minimal changes:** Only the DID controller (read overlay from Redis, merge into context) and the outbound call path (write overlay to Redis before LiveKit) need to change. Webhook adds a single query param. No new routes.
- **Safer:** One existing API is extended; no new service contract. Overlay is best-effort (if Redis key missing, use agent context only).
- **Easy to debug:** Single GET to DID; logs and Redis keys (`outbound_context:call_+1234`) are easy to inspect. You can verify overlay content in Redis before the webhook runs and see the merged context in the same place as today.

**End-to-end flow (Option A)**

1. **Web Admin:** One text box, max 10 lines. Each line: `mobile, name, intro` (e.g. `+15551234567, John, Hi John, this is MY_NEW_BRAND calling about your quote.`). Parse and send to backend (one-by-one or batch) with `{ fromNumber, toNumber: mobile, name?, intro? }` per entry.
2. **system-api (call module):** For each outbound call, **before** calling LiveKit, write Redis `outbound_context:${roomName}` = `{ name, intro }` (TTL e.g. 5 minutes). Then create SIP participant as today.
3. **pipecat-workflow webhook:** When calling GET dids/number/{inbounddid}, add query param `room_name=event.room.name`.
4. **DID controller:** If `room_name` is present, read `outbound_context:${room_name}` from Redis. If found, append to `agent.context` the line: “You are calling {name}. Start the call with this exact intro line to the user: «{intro}».” Write combined context into the existing Redis config for `callID`. Optionally delete `outbound_context:${room_name}` after use (or rely on TTL).

**UI change (minimal)**

- Same multi-line text box, **format:** one line per user: `mobile, name, intro` (e.g. `+15551234567, John, Hi John, this is MY_NEW_BRAND calling about your insurance quote.`). Max 10 lines. Parse and validate (mobile required; name and intro recommended so the call starts with the right line).

**Summary**

- **Input:** One text box, up to 10 lines, each line `mobile, name, intro` (comma-separated). **Intro** = the line the call must start with to that user.
- **Context:** Store name + intro keyed by room when initiating the call; when the webhook runs, backend (Option A: extend DID with `room_name`) merges that into the context written to Redis so the bot starts with the intro. **Option A is recommended** for minimal change, safety, and debuggability.

---

## 2. Call recording and transcripts (what exists today)

### 2.1 Voice recording (audio)

- **Current codebase:** There is **no** implementation that records the call audio (e.g. to a file or to storage). LiveKit/Pipecat handle real-time audio; nothing in this repo saves the raw or encoded voice to a folder or DB.
- **If you want it later:** You’d need to add a recording path (e.g. LiveKit egress, or a pipeline stage that writes audio to file/object storage) and optionally link that file to a call in the DB.

### 2.2 Transcript (text of the conversation)

- **Today we do not persist the full conversation transcript to the DB or to a folder.**
- **What exists:**
  - **Redis (pipecat-workflow):** The bot keeps the conversation in Redis under `conversation:{call_id}` (list of messages). This is the “transcript” (user + assistant text) used for LLM context. It is **in-memory/Redis only**, with TTL (e.g. 1 hour). It is **not** written to the DB or to a file by default.
  - **Call-info (DB):** When the bot invokes a **tool/function**, it calls **POST /api/v1/call-info** with `{ callId, data: arguments }`. That is stored in the `call-infos` table (callId + JSON data). So we have an **audit of function-call arguments** per call, **not** the full back-and-forth transcript.
  - **Logs (DB):** The **logs** table is used for **API request/response logging** (endpoint, method, payload, response, status). It is **not** used for call transcripts. The web-admin “logs” list view shows these API logs (view payload/response), not conversation text.

### 2.3 How to get transcripts (if you want them)

- **Option A — Export from Redis:** After (or during) a call, read `conversation:{call_id}` from Redis and persist it yourself: e.g. call a new system-api endpoint that writes to the DB (e.g. a `call_transcripts` table or a `logs`-like entity used only for transcripts) or to a file. The bot or a separate job would need to do this before Redis key expires.
- **Option B — Pipeline stage in Pipecat:** Add a processor in the Pipecat pipeline that, for each transcript frame (user or assistant), also sends the line to your backend or appends to a buffer that is flushed to DB/file at end of call.
- **Option C — LiveKit / external:** Use LiveKit egress or another service to record and/or transcribe; then store only the transcript in your DB/folder if you don’t need voice.

**Summary**

- **Recording (voice):** Not implemented; would need to be added (e.g. LiveKit egress or pipeline writer).
- **Transcript (text):** Not stored in DB or folder today. We have: (1) Redis conversation (transcript-like, temporary), (2) call-info for function-call audit, (3) logs for API calls. To “save” transcripts you’d add a step to persist the Redis conversation (or a pipeline-based copy) to DB or file.
