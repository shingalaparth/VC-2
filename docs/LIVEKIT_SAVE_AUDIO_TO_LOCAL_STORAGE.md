# Saving LiveKit Conversation / Audio to Local Storage

**Summary:** This doc explains how your project uses LiveKit, and the **simplest way to save call audio (and optionally conversation)** to local storage **without changing any application code or `.env`** in this repo. Your **LiveKit server setup** (containers, config, webhook, trunk) is documented in **`livekit.md`** in the repo root; this doc references it and adds how to record to local storage via Egress.

---

## 1. Current Setup (Deep Dive)

### 1.1 Dockerfiles and apps

| Dockerfile | App / service | Role |
| --- | --- | --- |
| `Dockerfile.web-admin` | web-admin | Frontend (Vite/React) |
| `Dockerfile.system-api-v2` | system-api-v2 | NestJS API; creates outbound SIP via LiveKit |
| `Dockerfile.pipecat-workflow` | pipecat-workflow | Python FastAPI; LiveKit webhooks, starts voice bot (Pipecat) per room |
| `Dockerfile.py-api` | py-api | Python API (e.g. Selenium) |
| `Dockerfile.job-scheduler-service` | job-scheduler-service | NestJS job scheduler |
| `Dockerfile.openai-services` | openai-services | OpenAI/audio services |
| `Dockerfile.node-bridge` | node-bridge | Node bridge service |

**docker-compose.prod.yaml** runs: redis, mongo, selenium, web-admin, system-api-v2, pipecat-workflow, py-api, job-scheduler-service. The **LiveKit server stack** (LiveKit server, SIP, Redis for SIP) is defined separately — see **`livekit.md`** in the repo root for the actual setup. **Egress** is not part of that setup yet; it can be added when you want recording.

### 1.2 Your LiveKit setup (see `livekit.md`)

The repo root file **`livekit.md`** describes your LiveKit deployment:

- **Containers (separate docker-compose in `livekit.md`):**
  - **redis** — Redis for LiveKit/SIP.
  - **sip** — `livekit/sip:latest`; SIP config with `ws_url: ws://livekit:1124`, SIP port 5060, RTP 50000–50100.
  - **livekit** — `livekit/livekit-server:latest`; config from **livekit.yaml** (port 1124, RTC 7881, UDP 50000–50100).
  - **egress** — `livekit/egress:latest`; self-hosted recording to local storage. Uses **egress.yaml** and env `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET`; writes to `./recordings` (mount). See `livekit.md` for the full docker-compose and **egress.yaml**; a copy of **egress.yaml** is at the repo root.
- **livekit.yaml:** Port 1124, webhook `http://pipecat-workflow:8084/livekit/webhook`, Redis, and API keys.
- **dispatch:** Twilio Dispatch with room name `call-twilio` (inbound).
- **trunk:** Twilio Inbound trunk (e.g. number +14702647740, inbound addresses, krisp).

So the **LiveKit server** and **Egress** run as one stack (documented in `livekit.md`); this app’s `.env` points at that server. Recordings requested with `file:///recordings/...` land in `./recordings` on the host.

### 1.3 LiveKit usage in this repo (apps)

- **system-api-v2 (NestJS):** Uses `livekit-server-sdk` to create outbound SIP participants (e.g. `createSipParticipant`). Config from `config.service.ts` (LIVEKIT_URL, API key/secret, trunk).
- **pipecat-workflow (Python):** Uses `livekit` and `livekit-api`:
  - **server.py:** FastAPI app; LiveKit SIP inbound trunk + dispatch rule setup on startup; **webhooks** at `POST /livekit/webhook` and `POST /pipecat/livekit/webhook` (URL in **livekit.yaml** is `http://pipecat-workflow:8084/livekit/webhook`); starts the voice bot (`bot.py`) per room/call.
  - **bot.py:** Connects to the room via `LiveKitTransport`, runs the Pipecat pipeline (STT, LLM, TTS, etc.).
- **Env:** LiveKit-related settings are env vars (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `LIVEKIT_SIP_TRUNK` / `SIP_TRUNK_ID`) passed into the app containers.

So: **your app is a LiveKit client**; the **server** (and optional Egress) is the stack in **`livekit.md`**.

---

## 2. Can LiveKit Save Audio to Local Storage with Just Config?

**Yes.** You do **not** need to change this repo’s code or `.env`. Recording is done by the **LiveKit Egress** service, which is separate from your app and is configured with its own settings (URL, keys, and **output path**).

- **Egress** connects to the **same** LiveKit server your app uses.
- You configure Egress to write to a **local path** (e.g. `file:///tmp/recordings/room.mkv`).
- Your existing `.env` (LIVEKIT_URL, etc.) stays as-is; Egress uses its own config (which can point to the same server and credentials).

So: “just a few config” means **Egress config only** (or CLI flags), not changes in this codebase or in your app’s `.env`.

---

## 3. Simplest Way to Save Conversation / Audio to Local Storage

### 3.1 What “conversation” and “audio” mean here

- **Audio:** The actual voice (user + AI agent) in the room. Saved by **LiveKit Egress** to a file (e.g. MKV/MP4).
- **Conversation (text):** Today the bot keeps turn-by-turn text in **Redis** (`conversation:{call_id}`) for LLM context; it is **not** written to DB or to a file by this repo (see `docs/INITIATE_CALL_MOBILE_NAME_REASON_AND_TRANSCRIPTS.md`). Saving “conversation” without code change would require either exporting from Redis or using an external transcript (e.g. from Egress + a transcription service). The **minimal, no-code-change** path below focuses on **audio** via Egress; transcript options are noted briefly.

### 3.2 Minimal solution: LiveKit Egress → local file (no .env or code change in this repo)

**Idea:** Run the **LiveKit Egress** service next to your LiveKit server. Configure it to record the room’s audio (and optionally video) to a **local directory**. No changes are required in this repo’s application code or in your `.env`.

**Steps (high level):**

1. **Run LiveKit Egress**

   - If you use **LiveKit Cloud**, egress is available in the project; you only need to start a recording (see step 3).
   - If you **self-host** (as in **livekit.md**), the docker-compose there already includes an **egress** service. Ensure `egress.yaml` exists (copy from repo root or from the **egress.yaml** section in `livekit.md`), create a `recordings` directory, set `LIVEKIT_API_SECRET`, and run `docker-compose up`. Egress will connect to `ws://livekit:1124` and write recordings to `./recordings`. **Do not add new variables to this repo’s application `.env`** — only the LiveKit stack (and its env) needs the secret.

2. **Prepare local storage on the host where Egress runs**

   - Create a directory and ensure the Egress process can write to it, e.g.:
     - `mkdir -p /tmp/recordings` (or `/var/recordings`)
     - `chmod 755 /tmp/recordings`

3. **Start a recording for a room**

   - Your room names (from **livekit.md** and the app): inbound dispatch uses room `call-twilio`; outbound uses `call_<number>`. Use the actual room name for the call you want to record.
   - Use Egress with **local file output** so it writes to that directory.
   - Egress must reach the same LiveKit server as in **livekit.md** (e.g. from the same Docker network use `ws://livekit:1124`, or from the host use `ws://<host>:1124`). Use the same API key/secret as in **livekit.yaml** (keys section).

   **Option A — Egress CLI (good for testing or scripted recording):**

   ```bash
   ./egress record \
     --url "ws://livekit:1124" \
     # MY_NEW_BRAND: Former LiveKit key removed; supply your own LIVEKIT_API_KEY.
     --api-key "$LIVEKIT_API_KEY" \
     # MY_NEW_BRAND: Former LiveKit secret removed; supply your own LIVEKIT_API_SECRET.
     --api-secret "$LIVEKIT_API_SECRET" \
     --room "call-twilio" \
     --output "file:///tmp/recordings/call-twilio.mkv"
   ```

   (Replace URL if running from host, e.g. `ws://YOUR_HOST:1124`. Use the same key/secret as in **livekit.yaml**; they are used only by the Egress process, not by this repo’s `.env`.)

   **Option B — Egress config file (no .env change in this repo):**  
   Create a config file used only by Egress (e.g. `egress.yaml`):

   ```yaml
   egress:
     url: 'ws://your-livekit-server'
     room: 'call_+15551234567' # or use a prefix/template
     output:
       file: '/tmp/recordings/recording.mkv'
   ```

   Then run: `./egress record --config egress.yaml`

   **Option C — Start recording via API when a call starts:**  
   When your app (or pipecat-workflow) knows the room name (e.g. when the bot is started for that room), you could call the [Egress API](https://docs.livekit.io/reference/other/egress/api/) from **outside** this repo (e.g. a small script or separate service) to start a **Room Composite** or **Track** egress with a `file_output` pointing to a path the Egress process can write to (e.g. `file:///tmp/recordings/{room_name}-{time}.mp4`). That way each call gets its own file. Again, credentials and output path live in the Egress/script config, **not** in this repo’s `.env`.

4. **Result**
   - Audio (and optionally video) for that room is saved under the chosen local path.
   - No change to this repo’s code and no change to this repo’s `.env`.

**Important:**

- Egress must have **write access** to the output directory.
- For long or many calls, manage **disk space** and retention (e.g. cleanup or rotation).
- If you run Egress in Docker, mount the recordings directory and use the same path inside the container (e.g. `file:///recordings/room.mkv` with a volume mounted at `/recordings`).

### 3.3 Saving “conversation” (text) without changing this repo

- **Today:** Conversation text lives only in Redis (`conversation:{call_id}`) and is not persisted to DB or file.
- **Without code or .env change in this repo:**
  - **Option 1:** From outside this repo, after (or during) a call, read `conversation:{call_id}` from Redis and write it to a file or DB.
  - **Option 2:** Use Egress to record audio, then run an external transcription job on the saved file and store the transcript elsewhere.  
    Neither option requires changing application code or `.env` in this repo.

---

## 4. Summary Table

| Goal | Possible with “just config”? | Where the config lives | Change in this repo? |
| --- | --- | --- | --- |
| Save **audio** (user + agent) to local storage | Yes | LiveKit Egress (CLI, config file, or API caller) | No code change, no `.env` change |
| Save **conversation (text)** to file/DB | Only by using Redis export or Egress + external transcription | Redis reader or transcription service (outside this repo) | No code change, no `.env` change |

**Bottom line:** To save **audio** of the AI agent and user to local storage in the simplest way, run **LiveKit Egress** and configure it to output to a local path (`file:///...`). No changes are required in this repo or in your `.env`.
