# Egress MP4 → Azure Blob Storage (planning doc)

This document explains the **recommended approach**: use **LiveKit Egress’s built-in Azure Blob upload** so the **durable copy of each recording is only in Azure**—no separate “save locally then upload” pipeline, **no cron**, and no dependency on a host `./recordings` folder for long-term storage.

Official reference: [Output & streaming options (LiveKit Egress)](https://docs.livekit.io/transport/media/ingress-egress/egress/outputs).

---

## 1. Yes — Egress can write MP4 directly to Azure

For **Room Composite** (and other transcoded egress types), `file_outputs` uses **`EncodedFileOutput`**. That object supports **cloud destinations**, including **Azure Blob Storage**.

Per LiveKit docs, **`EncodedFileOutput`** may include:

- **`filepath`** — blob name (or path prefix inside the container). Supports templating such as `{room_name}`, `{time}`, `{room_id}` for Room Composite.
- **`azure`** — **`AzureBlobUpload`** with:
  - **`account_name`** — Azure Storage account name
  - **`account_key`** — storage account **shared key** (see LiveKit docs)
  - **`container_name`** — target container

Example shape (JSON for the Twirp/API body):

```json
{
  "room_name": "call-example",
  "audio_only": true,
  "file_outputs": [
    {
      "filepath": "recordings/{room_name}-{time}.mp4",
      "azure": {
        "account_name": "YOUR_STORAGE_ACCOUNT",
        "account_key": "YOUR_ACCOUNT_KEY",
        "container_name": "YOUR_CONTAINER"
      }
    }
  ]
}
```

Use **environment variables** or **Azure Key Vault** (injected at deploy time) for `account_key`—never commit keys to git.

---

## 2. What this means for “no local file”

- **Durable storage:** The recording is **uploaded to Azure** as specified by `azure` + `filepath`. You do **not** need a second step to copy from disk to Blob for normal operation.
- **Egress process:** The Egress service may still use **temporary local/ephemeral space** while encoding and uploading; that is internal to the Egress container. You are not required to keep a **host-mounted `./recordings`** volume for retention if you only care about Azure.
- **Compose:** You can **remove** the `./recordings:/recordings` bind mount from the Egress service **if** you switch **all** egress requests to Azure-only output and you no longer need local debugging copies. If you keep local output in code paths, keep the volume or adjust those paths.

---

## 3. What to change in this repo (when you implement)

Today, **inbound** egress is started from `apps/pipecat-workflow/server.py` and **outbound** from `apps/system-api-v2/src/call/call.service.ts` with **`file_outputs` that only set `filepath`** under `/recordings/...`.

To go **Azure-only** for durable storage:

1. **Add** Azure settings (e.g. `AZURE_STORAGE_ACCOUNT`, `AZURE_STORAGE_KEY`, `AZURE_RECORDINGS_CONTAINER`) via env / Key Vault—not hardcoded.
2. **Change** the `StartRoomCompositeEgress` / `EncodedFileOutput` payload to include the **`azure`** block (and a **`filepath`** that is the **blob path** inside the container, e.g. `recordings/{room_name}-{time}.mp4`).
3. **Remove** reliance on `/recordings/...` in that payload if you no longer want local artifacts.

Exact SDK field names match your **`livekit`** / **`livekit-server-sdk`** version (e.g. Python `AzureBlobUpload`, Node `AzureBlobUpload` on `EncodedFileOutput`).

---

## 4. Security and compliance

- Prefer **least privilege** on the container (e.g. write-only to a dedicated recordings container).
- Enable **encryption at rest** on the storage account; use **private** access and **network rules** as appropriate.
- If recordings contain **PHI**, align with your BAA / retention policies.

---

## 5. Fallbacks (only if you cannot use Azure in the egress request)

If something blocks passing Azure credentials into Egress (policy, SDK limits, etc.), you can fall back to:

- **Local `filepath` only** + upload script / webhook / watcher (previous patterns), or
- **S3-compatible** targets if LiveKit is configured for that instead.

The **default recommendation** for “file only on Azure” remains: **native `azure` on `EncodedFileOutput`**.

---

## 6. Summary

| Question | Answer |
| --- | --- |
| Can Egress skip durable local disk? | **Yes** — use **`file_outputs[].azure`** (`AzureBlobUpload`) with **`filepath`** as the blob name. |
| Official docs? | [Egress outputs — Azure](https://docs.livekit.io/transport/media/ingress-egress/egress/outputs) (Azure section + `EncodedFileOutput`). |
| Cron / post-upload delete? | **Not needed** for the primary path; Azure is the destination. |
| Repo changes? | Update egress start payloads in **pipecat-workflow** and **system-api-v2**; supply Azure creds via env/Key Vault. |

This doc is **design and configuration guidance**; apply code changes when you are ready to wire Azure into `EncodedFileOutput`.
