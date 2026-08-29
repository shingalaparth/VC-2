# LiveKit server setup (copy of production)

This folder mirrors the self-hosted stack: Redis, SIP, LiveKit server, Egress.

## MP4 → Azure Blob (recommended durable path)

**Best approach:** keep using **Room Composite** with **`audio_only`** (or full composite) and set **`file_outputs`** to:

- **`filepath`** — blob object name inside the container, with templating (e.g. `recordings/{room_name}-{time}.mp4`). LiveKit will enforce the correct extension for MP4.
- **`azure`** — `AzureBlobUpload`: `account_name`, `account_key` (shared key), `container_name`.

That is defined in the **StartRoomCompositeEgress** (or equivalent) **API request** from your apps — **not** in `egress.yaml`. The egress service only needs `ws_url` / `redis` / `log_level` in `egress.yaml`; cloud credentials are **per job**.

See repo doc: [EGRESS_RECORDINGS_TO_AZURE_BLOB.md](../docs/EGRESS_RECORDINGS_TO_AZURE_BLOB.md) and LiveKit: [Egress outputs — Azure](https://docs.livekit.io/home/egress/outputs).

### What you implement outside this folder

- **Inbound:** `apps/pipecat-workflow/server.py` — add `azure` on `EncodedFileOutput` (and blob `filepath`), sourcing secrets from env / Key Vault.
- **Outbound:** `apps/system-api-v2/src/call/call.service.ts` — same.

### What this folder provides

| Artifact | Purpose |
| --- | --- |
| `egress.yaml` | Egress process config (Redis, WS to LiveKit). No Azure keys here. |
| `docker-compose.yaml` | Runs egress; optional `./recordings` mount for **local-only** or hybrid debugging. |
| `room-composite-egress-azure.example.json` | Example API body for tests / `lk` CLI / curl. |
| `env.example` | Names for secrets — copy to `.env` for compose; inject Azure vars into **callers**, not git. |

### Rolling out Azure-only

1. Deploy app changes that send **`file_outputs[].azure`** and blob **`filepath`** (`.mp4`).
2. After traffic uses Azure for all recordings, you may **remove** the `./recordings:/recordings` volume from the `egress` service if you no longer use `file:///recordings/...` in any request. Egress may still use ephemeral disk inside the container during encode/upload.

Never commit `account_key`; use Key Vault, Docker secrets, or CI-injected env.
