# Initiate Call – Multi-Number (Bulk) Deep Dive

**Goal:** Allow the Web Admin “Initiate Call” feature to accept multiple numbers (e.g. 10) and place outbound calls to all of them at the same time, without changing behavior for the single-number case.

**Conclusion:** This is **doable and will work** with the current architecture. The document below describes the full flow, data/DB/business behavior, and suggests concrete code changes.

**Phased approach:** Implement **Option A first** (frontend-only, multiple requests), then **Option B later** (batch endpoint, single request with per-number results). Option A delivers multi-number calling with minimal change and no backend deploy; Option B can be added when you want one request, clearer server-side results, and room for quotas or rate limits.

---

## 1. Current Architecture Overview

- **Web Admin (React):** Initiate Call UI and API client.
- **system-api-v2 (NestJS):** Exposes `POST /api/v1/call/outbound` and uses **LiveKit** to create outbound SIP calls.
- **Pipecat-workflow (Python/FastAPI):** Receives LiveKit webhooks when a SIP participant joins a room; looks up DID → call config, then starts the voice bot (Pipecat) for that room.
- **Pipekit:** Referenced in the task; in this repo the integration is **LiveKit + Pipecat** (pipecat-workflow server + bot). “Pipekit” is used here to mean that pipeline.

---

## 2. End-to-End Flow (Single Number)

### 2.1 Web Admin

| Step | Location | What happens |
| --- | --- | --- |
| 1 | `agents-list-view.tsx` | User clicks “initiate call” for an agent → `handleInitiateCall(record.id)` |
| 2 | `use-agents-list-view.ts` | `handleInitiateCall` navigates to `paths.dashboard.agent.initiateCall(agentId)` |
| 3 | `initiate-call-view.tsx` | Page shows form: single “User Number” text field. Agent’s DID is resolved via `useGetAllAgentsQuery` + `useGetAllDirectInwardDialingQuery` → `didNumber` (fromNumber). |
| 4 | On submit | `handleSubmit` calls `initiateCall({ fromNumber: didNumber, toNumber })` (single `toNumber`). |
| 5 | `call-query.ts` | `useCall()` mutation → `CallService.callAgent(payload)` |
| 6 | `call-service.ts` | `POST` to `ServiceEndpoints.CALL.initiateCall()` i.e. `/call/outbound` with body `{ fromNumber, toNumber }`. Base URL is `VITE_SYSTEM_API_BASE_URL` (e.g. `http://localhost:7022`); if the API is under `/api/v1`, that prefix must be part of base URL or the service endpoint. |

**Data:** Only `fromNumber` and `toNumber` (single string each). No DB write in the web app for the call itself.

### 2.2 system-api-v2 (Call Module)

| Step | Location | What happens |
| --- | --- | --- |
| 1 | `call.controller.ts` | `POST v1/call/outbound` (with global prefix `api` → `POST /api/v1/call/outbound`). Body validated with `OutboundCallDto`: `{ fromNumber: string, toNumber: string }`. |
| 2 | `call.service.ts` | `createOutboundCall({ fromNumber, toNumber })`: builds LiveKit options (fromNumber, playDialtone, playRingtone, etc.), `roomName = \`call\_${toNumber}\``, `participantIdentity = 'outbound_call'`, then calls **LiveKit** `sipClient.createSipParticipant(livekitConfig.trunk, toNumber, roomName, { participantIdentity, ...options })`. |
| 3 | LiveKit | Creates SIP call to `toNumber`, creates/joins room `call_${toNumber}`. No DB write in the call module for outbound; the “call” record is created later by the DID flow when the participant joins. |

**Data:** One LiveKit SIP participant per request. Room name is uniquely determined by `toNumber` (so duplicate `toNumber` in parallel would collide; see Section 5).

### 2.3 Pipecat-Workflow (LiveKit Webhook)

| Step | Location | What happens |
| --- | --- | --- |
| 1 | `server.py` | LiveKit sends `participant_joined` (SIP participant). Handler checks `participant.identity == "outbound_call"` and gets inbound DID from attributes (e.g. `sip.trunkPhoneNumber` or other SIP attrs). |
| 2 | HTTP call | `GET {SYSTEM_API_BASE_URL}/api/v1/dids/number/{inbounddid}` with query params `inboundchannel`, `inboundcaller`, `inbounddid`. |
| 3 | system-api-v2 DID controller | `getByNumber` → DidService returns agent, functions, stt, tts, llm, **callID** (new UUID), did. **DB:** DidService creates a row in **`calls`** via `callService.create({ inboundCaller, inboundChannel, callId: uuid, didId, agentId })`. Call config is written to **Redis** keyed by `callID`. |
| 4 | server.py | Response contains `callID`. `start_bot_process(room_name, call_id)` is enqueued (background task). |
| 5 | Bot | `bot.py` is started with `-r <room_name> -c <call_id>`. Bot joins the room and runs the Pipecat pipeline (STT/TTS/LLM) using config from Redis for that `call_id`. |

**Data:** One new UUID per joined participant; one row in `calls` per call; one Redis key per call. Each outbound leg is independent.

### 2.4 Database and Business Flow

- **Outbound initiation:** No direct DB write. Only LiveKit API is called.
- **When SIP participant joins:** One `calls` row per join (inbound or outbound): `agentId`, `didId`, `callId` (UUID), `inboundCaller`, `inboundChannel`. Call configuration (agent, functions, voice config) is stored in Redis under `callID` for the bot to read.
- **Business flow:** One number → one room → one webhook → one call record and one bot instance. Scaling to N numbers means N rooms, N webhooks, N call records, N bots—all already supported.

---

## 3. What Must Change for “10 Numbers at Once”

Conceptually:

- **Same fromNumber (DID)** for all 10 calls (already the case for one call).
- **10 different toNumbers** → 10 different LiveKit rooms (`call_+1xxx`, `call_+1yyy`, …) → 10 webhooks → 10 call records and 10 bots. No change needed in pipecat-workflow or DID/Redis logic.
- **Backend:** Either call the existing single-call API 10 times (e.g. from the frontend in parallel) or add a **batch outbound** endpoint that accepts multiple `toNumber`s and loops `createSipParticipant` for each.
- **Frontend:** Allow input of multiple numbers (e.g. textarea or comma/newline-separated), validate and normalize, then either fire 10 requests in parallel or one batch request.

---

## 4. Suggested Code Changes (No Implementation Here)

### 4.1 Option A: Frontend-Only (No Backend Change) — **Phase 1: do this first**

- **Web Admin**
  - **initiate-call-view.tsx**
    - Replace single `TextField` for “User Number” with a multi-line input (e.g. `TextField` multiline or textarea) or a single line with comma-separated numbers.
    - Parse input into an array of normalized numbers (trim, validate, dedupe). Reuse or add a small parser (e.g. split by comma and newline, trim, filter empty).
    - On submit: if no `didNumber`, show same error as today. For each parsed number, call `initiateCall({ fromNumber: didNumber, toNumber })` in a loop. Use `Promise.allSettled` (or parallel mutations) so all 10 are sent without waiting for one to finish; show a single success/error summary (e.g. “Initiated 10 calls” or “8 succeeded, 2 failed” with details if available).
  - **call-query.ts / call-service.ts**
    - No change. Still one payload `{ fromNumber, toNumber }` per request.
- **system-api-v2**
  - No change.

**Pros:** Minimal change, no API contract change. **Cons:** Many requests for one user action; partial failures are visible only after the fact; no atomic “batch” from the server’s perspective.

### 4.2 Option B: Batch Endpoint — **Phase 2: do later**

- **system-api-v2**
  - **call.controller.ts**
    - Add a new endpoint, e.g. `POST v1/call/outbound/batch` (or overload `POST v1/call/outbound` with an optional array body).
    - DTO: e.g. `{ fromNumber: string, toNumbers: string[] }` with validation (min 1, max e.g. 10 or 20, each element non-empty string).
    - Handler: call a new service method `createOutboundCallsBatch(fromNumber, toNumbers)`.
  - **call.service.ts**
    - Add `createOutboundCallsBatch(fromNumber: string, toNumbers: string[])`. For each `toNumber` in `toNumbers`, call existing `createOutboundCall({ fromNumber, toNumber })`. Use `Promise.allSettled` so one failure does not stop the rest. Return a result array, e.g. `{ results: [{ toNumber, success: boolean, error?: string }] }`.
    - Optional: enforce a max array size (e.g. 10) to avoid abuse.
  - **Room name uniqueness (optional but recommended):** Today `roomName = \`call*${toNumber}\``. If the same number is dialed twice at the same time (e.g. two batches or retries), two SIP participants could target the same room. To avoid collision, make room names unique per attempt, e.g. `call*${toNumber}_${Date.now()}_${index}`or`call_${toNumber}_${uuid}`. Apply this in `createOutboundCall`(e.g. accept an optional`roomNameSuffix` or generate inside the service). Then batch and single-call can both use the same helper.
- **Web Admin**
  - **initiate-call-view.tsx**
    - Same UI as Option A (multi-line or comma-separated input, parse to `string[]`). If you already did Option A, only the submit handler changes: instead of looping `initiateCall` with `Promise.allSettled`, call the new batch API once (e.g. `CallService.callAgentBatch({ fromNumber: didNumber, toNumbers })`) and display the returned `results` (e.g. “Initiated 10 calls” or “8 succeeded, 2 failed” with per-number errors).
  - **call-service.ts**
    - Add `callAgentBatch(payload: { fromNumber: string; toNumbers: string[] })` → POST to `/call/outbound/batch` (or whatever path matches the new controller route). Ensure base URL includes `/api/v1` if applicable.
  - **call-query.ts**
    - Add a mutation (e.g. `useCallBatch`) that uses `callAgentBatch`, or extend `useCall` to accept a single payload that can be either `{ fromNumber, toNumber }` or `{ fromNumber, toNumbers }` and call the appropriate endpoint. Prefer a dedicated batch mutation and endpoint for clarity.
  - **models (call-model.ts)**
    - Add a type/schema for batch request, e.g. `CallBatchRequestSchema` with `fromNumber` and `toNumbers` (array of strings). Keep existing `CallSchema` for single call.

**Pros:** One HTTP request for the user action; server can return per-number success/failure; easier to add rate limits or quotas later. **Cons:** Requires backend and frontend changes.

**Migration from Phase 1 (Option A) to Phase 2 (Option B):** The multi-number UI and parsing you built in Phase 1 stay as-is. For Phase 2: (1) Add the batch endpoint and `createOutboundCallsBatch` in system-api-v2. (2) In Web Admin, add `callAgentBatch`, the batch mutation, and the batch request type. (3) In `initiate-call-view.tsx`, change the submit handler from “loop `initiateCall` with `Promise.allSettled`” to “call the batch API once and display `results`.” You can keep the existing single-call API and mutation for other callers if needed.

### 4.3 Pipekit / Pipecat-Workflow

- **No code changes required.** Each outbound call still creates one room and one SIP participant; the webhook still receives one `participant_joined` per room; GET `/api/v1/dids/number/{inbounddid}` is still called once per join and returns a new `callID` and creates one `calls` row and one Redis config. The bot is still started once per room. So “10 numbers at once” is just 10 independent flows.

### 4.4 Data Flow Summary for 10 Numbers

- **Request:** One batch request `{ fromNumber: "<DID>", toNumbers: ["+1a", "+1b", ..., "+1j"] }` (or 10 single requests in Option A).
- **Backend:** 10× `createSipParticipant(trunk, toNumber, roomName, options)` with 10 distinct room names (e.g. `call_+1a`, …, `call_+1j` or with unique suffix).
- **LiveKit:** 10 SIP calls, 10 rooms. When each callee is reached, SIP participant joins that room.
- **Webhook:** 10 separate `participant_joined` events (not necessarily at the same time). Each triggers GET dids/number/{inbounddid} → new UUID, one `calls` row, one Redis key, one bot process. No change to this flow.

---

## 5. Edge Cases and Notes

- **Room name collision:** If the same `toNumber` is used in two simultaneous outbound calls (e.g. retry or two batches), current `roomName = call_${toNumber}` can collide. **Recommendation:** make room names unique per creation (e.g. add timestamp + index or UUID) in `call.service.ts` when creating the SIP participant, for both single and batch.
- **Concurrent outbound limit:** LiveKit and the SIP trunk may limit how many simultaneous outbound calls can use the same DID/trunk. That is an infra/trunk configuration topic, not an application code change. The code can support N calls; N may be capped by the provider (e.g. 10).
- **Validation:** Normalize and validate phone numbers (format, length) before sending to the API; optionally dedupe the list. Invalid entries can be rejected in the UI or reported in the batch result.
- **Idempotency:** If the user clicks “Initiate” twice with the same 10 numbers, you will get 20 outbound calls unless you add idempotency (e.g. client-side disable button until done, or server-side idempotency key). Not required for MVP but good to document.

---

## 6. Files to Touch (Summary)

| Layer | Phase 1: Option A (frontend-only) | Phase 2: Option B (batch endpoint) |
| --- | --- | --- |
| Web Admin | `initiate-call-view.tsx` (UI + loop with `initiateCall`) | Same view: switch submit to batch API; add `call-service.ts` batch method, `call-query.ts` batch mutation, `call-model.ts` batch type |
| system-api-v2 | — | `call.controller.ts`, `call.service.ts` (batch method + optional room name uniqueness) |
| Pipecat-workflow | — | — |

---

## 7. Recommendation and Phased Plan

- **Phase 1 — Option A:** Implement the frontend-only approach first. You get multi-number calling with minimal change, no backend deploy, and no API contract change. Use a multi-line or comma-separated input and fire one `initiateCall` per number in parallel (e.g. `Promise.allSettled`); show a simple success/failure summary.
- **Phase 2 — Option B:** Later, add the batch endpoint and switch the UI to use it. The UI (multi-number input and parsing) can stay the same; only the submit handler and the addition of `callAgentBatch` / batch mutation / batch DTO change. Option B gives one HTTP request, per-number results from the server, and room for rate limits or quotas.
- **When adding Option B:** Consider making room names unique per outbound creation (e.g. `call_${toNumber}_${timestamp}_${index}` or UUID) in `call.service.ts` to avoid collisions when the same number is dialed more than once at the same time.
- No changes to pipecat-workflow, DID controller, Redis, or DB schema are required in either phase; the existing “one join → one call record → one bot” design already supports multiple simultaneous outbound calls.
