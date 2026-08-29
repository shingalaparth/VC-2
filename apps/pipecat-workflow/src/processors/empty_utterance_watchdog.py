"""
Empty-utterance watchdog (task.md): force end of user turn when speech produces
no transcript (e.g. cough) or after post-text silence / max turn time.
"""
import time
from loguru import logger

from pipecat.frames.frames import (
    InterimTranscriptionFrame,
    TranscriptionFrame,
    UserStoppedSpeakingFrame,
)
from pipecat.processors.frame_processor import FrameProcessor, FrameDirection


class EmptyUtteranceWatchdog(FrameProcessor):
    """Forces end of turn when user makes noise (e.g. cough) with no words, or when timeouts are hit."""

    def __init__(
        self,
        *,
        empty_utterance_secs: float,
        post_text_silence_secs: float,
        max_turn_secs: float,
        speech_start_debounce_secs: float = 0.2,
    ):
        super().__init__()
        self._empty_utterance_secs = empty_utterance_secs
        self._post_text_silence_secs = post_text_silence_secs
        self._max_turn_secs = max_turn_secs
        self._speech_start_debounce_secs = max(0.0, speech_start_debounce_secs)
        self._speech_started_at = None
        self._last_text_at = None
        self._first_transcript_at = None

    def _check_started(self, frame):
        """Allow pushing frames before StartFrame so we don't block when STT sends audio first."""
        return True

    async def process_frame(self, frame, direction):
        # Let base handle StartFrame so __started is set and process task is created
        await super().process_frame(frame, direction)
        now = time.monotonic()
        is_transcript = isinstance(
            frame, (TranscriptionFrame, InterimTranscriptionFrame)
        )
        is_stopped = isinstance(frame, UserStoppedSpeakingFrame)

        # Upstream said user stopped speaking (e.g. VAD) → reset for next turn
        if is_stopped:
            self._reset()
            await self.push_frame(frame, direction)
            return

        if is_transcript:
            if self._first_transcript_at is None:
                self._first_transcript_at = now
            # Debounce: only consider "speech started" after activity for 150–250ms (task.md)
            if self._speech_started_at is None and self._speech_start_debounce_secs > 0:
                if (now - self._first_transcript_at) >= self._speech_start_debounce_secs:
                    self._speech_started_at = self._first_transcript_at
            elif self._speech_started_at is None and self._speech_start_debounce_secs == 0:
                self._speech_started_at = now
            text = getattr(frame, "text", None) or ""
            if text and text.strip():
                self._last_text_at = now

        if self._speech_started_at is not None:
            elapsed = now - self._speech_started_at

            # 1. Speech but no text → cough / noise
            if self._last_text_at is None:
                if elapsed >= self._empty_utterance_secs:
                    logger.debug(
                        "EmptyUtteranceWatchdog: forcing end of turn (empty-utterance)"
                    )
                    self._reset()
                    await self.push_frame(
                        UserStoppedSpeakingFrame(), FrameDirection.DOWNSTREAM
                    )
                    await self.push_frame(frame, direction)
                    return

            # 2. Text received, then silence
            if self._last_text_at is not None:
                silence = now - self._last_text_at
                if silence >= self._post_text_silence_secs:
                    logger.debug(
                        "EmptyUtteranceWatchdog: forcing end of turn (post-text-silence)"
                    )
                    self._reset()
                    await self.push_frame(
                        UserStoppedSpeakingFrame(), FrameDirection.DOWNSTREAM
                    )
                    await self.push_frame(frame, direction)
                    return

            # 3. Absolute hard cap
            if elapsed >= self._max_turn_secs:
                logger.debug(
                    "EmptyUtteranceWatchdog: forcing end of turn (max-turn-time)"
                )
                self._reset()
                await self.push_frame(
                    UserStoppedSpeakingFrame(), FrameDirection.DOWNSTREAM
                )
                await self.push_frame(frame, direction)
                return

        await self.push_frame(frame, direction)

    def _reset(self):
        self._speech_started_at = None
        self._last_text_at = None
        self._first_transcript_at = None
