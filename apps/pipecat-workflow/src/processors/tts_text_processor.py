import re
from loguru import logger
from pipecat.processors.frame_processor import FrameProcessor
from pipecat.frames.frames import TextFrame


class TTSTextProcessor(FrameProcessor):
    """
    Processor to filter out unwanted characters (like * and #) from text
    before it is passed to the TTS service.
    """

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        # Regex to match * and # characters
        self._filter_regex = re.compile(r"[*#]")

    async def process_frame(self, frame, direction):
        await super().process_frame(frame, direction)

        if isinstance(frame, TextFrame):
            original_text = frame.text
            # Filter out * and # characters
            filtered_text = self._filter_regex.sub("", original_text)

            if filtered_text != original_text:
                logger.debug(
                    f"TTSTextProcessor: filtered text from '{original_text}' to '{filtered_text}'"
                )
                frame.text = filtered_text

        await self.push_frame(frame, direction)
