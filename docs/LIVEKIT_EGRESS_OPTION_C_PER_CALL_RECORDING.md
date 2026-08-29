# Option C: One Recording File Per Call (Final)

This is the final implementation guide for Option C: start LiveKit Egress when each call starts, so every call gets its own file in `./recordings`.

Assumption: `livekit.md` setup is already done (LiveKit + SIP + Redis + Egress + `./recordings:/recordings` mount).

---

## 1) What is correct for your setup

- Start Egress via LiveKit Twirp API:
  - `POST /twirp/livekit.Egress/StartRoomCompositeEgress`
- Use a token with `roomRecord` permission.
- Use local file output path inside Egress container:
  - `"/recordings/{room_name}-{time}.mp4"`
- Trigger start when room is known:
  - inbound: webhook room (`event.room.name`)
  - outbound: room created in call service (`roomName`)

This gives one file per call/room.

---

## 2) Exact payload to use

```json
{
  "room_name": "call-twilio",
  "audio_only": true,
  "file_outputs": [
    {
      "filepath": "/recordings/{room_name}-{time}.mp4"
    }
  ]
}
```

Notes:

- Keep `audio_only: true` for voice calls (lower CPU and smaller files).
- Do not include `s3`/`gcp`/`azure` if you want local-only files.

---

## 3) Exact code changes to make

## 3.1 Inbound path (pipecat-workflow)

- **File:** `apps/pipecat-workflow/server.py`
- **Add:** `async def start_egress_for_room(room_name: str) -> None`
  - Create `LiveKitAPI` client
  - Build Room Composite Egress request using:
    - `room_name=room_name`
    - `audio_only=True`
    - `file_outputs=[EncodedFileOutput(filepath="/recordings/{room_name}-{time}.mp4")]`
  - Call: `await lkapi.egress.start_room_composite_egress(request)`
  - Log failures, do not raise
- **Wire it:** in `_handle_livekit_webhook`, in SIP `participant_joined` branch after valid `call_id`:
  - `background_tasks.add_task(start_egress_for_room, event.room.name)`

## 3.2 Outbound path (system-api-v2)

- **File:** `apps/system-api-v2/src/call/call.service.ts`
- **Add:** `private async startEgressForRoom(roomName: string): Promise<void>`
  - Read `url/apiKey/apiSecret` from `this.configService.livekit`
  - Convert ws base to http base for Twirp endpoint
  - Create LiveKit token with `roomRecord: true` (optionally room-scoped)
  - POST payload above to:
    - `http://<livekit-host>:<port>/twirp/livekit.Egress/StartRoomCompositeEgress`
  - Log failures, do not throw
- **Wire it:** after successful `createSipParticipant(...)` call:
  - `await this.startEgressForRoom(roomName)` (or fire-and-forget if preferred)

## 3.3 Optional wiring helper

- If using Nest `HttpService`, update:
  - **File:** `apps/system-api-v2/src/call/call.module.ts`
  - Add `HttpModule` in `imports`
- If using global `fetch` (Node 18+), no module change needed.

---

## 4) What we should do now (final suggestion)

1. Implement **inbound first** in `server.py` (fastest validation path).
2. Make one test inbound call and confirm file appears under host `./recordings`.
3. Implement outbound in `call.service.ts`.
4. Add idempotency check to avoid duplicate starts per room (recommended):
   - before starting, call `ListEgress` filtered by room and skip if active.
5. Keep failures non-blocking (call flow must continue even if egress start fails).

---

## 5) Acceptance criteria

- For each inbound/outbound call, exactly one file is created under `./recordings`.
- Filename contains room and timestamp (`{room_name}-{time}`).
- Call flow still works if Egress API is unavailable (only recording fails, call does not fail).
