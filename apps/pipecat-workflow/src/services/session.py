import os
import re
import tempfile
import wave
from typing import Any, Optional

from dotenv import load_dotenv
from loguru import logger
from pipecat.processors.audio.audio_buffer_processor import AudioBufferProcessor
from pydantic import BaseModel, Field


from azure.storage.blob.aio import BlobServiceClient
from azure.core.exceptions import ResourceExistsError

load_dotenv(override=True)


class Session(BaseModel):
    call_id: str = None
    metadata: dict[str, Any] = Field(default_factory=dict)

    num_channels: int = Field(default=1)
    sample_rate: int = Field(default=8000)

    # Recording state
    filename: str = ""
    recordings_dir: str = ""
    file: Optional[Any] = Field(default=None, exclude=True)
    audiobuffer: Optional[Any] = Field(default=None, exclude=True)

    model_config = {"arbitrary_types_allowed": True}

    def model_post_init(self, __context):
        self.filename = f"call-{self.call_id}.pcm"

    # ── Lifecycle ──────────────────────────────────────────────────────────

    async def setup_audio_recording(self, audiobuffer: AudioBufferProcessor):
        self.audiobuffer = audiobuffer

        try:
            self.recordings_dir = self._resolve_recordings_dir()
            self.file = open(os.path.join(self.recordings_dir, self.filename), "wb")
        except OSError as e:
            self.recordings_dir = ""
            logger.warning(
                "Audio recording disabled for call {}: no writable recordings dir ({})",
                self.call_id,
                e,
            )
            return

        @audiobuffer.event_handler("on_audio_data")
        async def on_audio_data(buffer, audio, sample_rate, num_channels):
            self.sample_rate = sample_rate
            self.num_channels = num_channels
            if self.file and not self.file.closed:
                self.file.write(audio)

        await audiobuffer.start_recording()

    async def end(self):
        await self._stop_audio_recording()
        await self._save_audio()

    # ── Private helpers ────────────────────────────────────────────────────

    def _resolve_recordings_dir(self) -> str:
        """RECORDINGS_DIR (default /recordings), falling back to the system temp
        dir when that path can't be created — e.g. locally, where / is read-only."""
        configured = os.getenv("RECORDINGS_DIR", "/recordings")
        try:
            os.makedirs(configured, exist_ok=True)
            return configured
        except OSError:
            fallback = os.path.join(tempfile.gettempdir(), "recordings")
            os.makedirs(fallback, exist_ok=True)
            logger.warning("Recordings dir {!r} not writable; using {!r}", configured, fallback)
            return fallback

    async def _stop_audio_recording(self):
        if self.audiobuffer:
            await self.audiobuffer.stop_recording()
        if self.file and not self.file.closed:
            self.file.close()

    async def _upload_to_azure(self, wav_path: str, pcm_path: str):
        account = os.getenv("AZURE_STORAGE_ACCOUNT")
        key = os.getenv("AZURE_STORAGE_KEY")
        container = os.getenv("AZURE_RECORDINGS_CONTAINER")

        if not all([account, key, container]):
            logger.warning("Azure storage env vars missing")
            return

        account_url = f"https://{account}.blob.core.windows.net"

        blob_name = f"recordings/{self.call_id}.wav"

        try:
            client = BlobServiceClient(
                account_url=account_url,
                credential=key,
            )

            container_client = client.get_container_client(container)

            try:
                await container_client.create_container()
            except ResourceExistsError:
                pass

            blob_client = container_client.get_blob_client(blob_name)
            blob_metadata = self._safe_blob_metadata()

            with open(wav_path, "rb") as data:
                await blob_client.upload_blob(data, overwrite=True, metadata=blob_metadata)

            logger.info(
                "Azure upload completed: container={} blob={} metadata={}",
                container,
                blob_name,
                blob_metadata,
            )

            await client.close()

            # if os.path.exists(wav_path):
            #     os.remove(wav_path)

        except Exception as e:
            logger.exception("Azure upload failed: {}", e)

    async def _save_audio(self):
        # Recording never started (no writable dir) — nothing to save.
        if not self.recordings_dir:
            return

        try:
            pcm_path = os.path.join(self.recordings_dir, self.filename)
            wav_path = os.path.join(self.recordings_dir, f"call-{self.call_id}.wav")

            if os.path.exists(pcm_path):
                sample_rate = self.sample_rate or 24000
                num_channels = self.num_channels or 1

                with open(pcm_path, "rb") as pcm_file:
                    pcm_data = pcm_file.read()

                with wave.open(wav_path, "wb") as wav_file:
                    wav_file.setnchannels(num_channels)
                    wav_file.setsampwidth(2)
                    wav_file.setframerate(sample_rate)
                    wav_file.writeframes(pcm_data)
                
                logger.info("WAV created: {}", wav_path)

                if os.getenv("RECORDING_STORAGE_DRIVER", "azure").lower() == "azure":
                    await self._upload_to_azure(wav_path, pcm_path)

                if os.path.exists(pcm_path):
                    os.remove(pcm_path)

        except Exception as e:
            logger.error(f"Failed to complete audio save: {e}")

    def _safe_blob_metadata(self) -> dict[str, str]:
        metadata: dict[str, str] = {"call_id": str(self.call_id or "")}

        for key, value in (self.metadata or {}).items():
            safe_key = re.sub(r"[^a-z0-9_]", "_", str(key).lower())[:128]
            if not safe_key:
                continue

            safe_value = str(value or "").encode("ascii", "ignore").decode("ascii")[:1024]
            metadata[safe_key] = safe_value

        return metadata
