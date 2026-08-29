"""
Re-ask processor: if the agent is interrupted, repeat the last question after a short delay.
This keeps the conversation from going silent after barge-in or output glitches.
"""
import asyncio
from loguru import logger

from pipecat.processors.frame_processor import FrameProcessor
from pipecat.frames.frames import InterimTranscriptionFrame, TranscriptionFrame


class InterruptionReaskProcessor(FrameProcessor):
    def __init__(self, *, on_reask, delay_secs: float = 3.0):
        super().__init__()
        self._on_reask = on_reask
        self._delay_secs = max(0.0, delay_secs)
        self._task = None

    def _cancel(self):
        if self._task and not self._task.done():
            self._task.cancel()
        self._task = None

    def _schedule(self):
        self._cancel()

        async def _run():
            try:
                await asyncio.sleep(self._delay_secs)
                await self._on_reask()
            except asyncio.CancelledError:
                return
            except Exception as exc:
                logger.warning("Interruption re-ask failed: %s", exc)

        self._task = asyncio.create_task(_run())

    def _check_started(self, frame):
        """Allow pushing frames before StartFrame so we don't block when audio arrives first."""
        return True

    async def process_frame(self, frame, direction):
        # Let base handle StartFrame so __started is set
        await super().process_frame(frame, direction)
        frame_name = frame.__class__.__name__

        # If the user actually speaks, cancel any pending re-ask.
        if isinstance(frame, (TranscriptionFrame, InterimTranscriptionFrame)):
            self._cancel()

        # If the pipeline reports an interruption, schedule a re-ask.
        if frame_name == "InterruptionTaskFrame":
            logger.info("Interruption detected: scheduling re-ask in %.1fs", self._delay_secs)
            self._schedule()

        await self.push_frame(frame, direction)
