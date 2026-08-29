"""
Pure detection logic for outbound Human Presence Gate (HPG).

Evaluates STT transcripts to distinguish a live human from voicemail, without
side effects. Human-open phrases always override voicemail signals.
"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field
from typing import Literal

from src.constants.human_presence_gate_constants import (
    HUMAN_OPEN_PHRASES,
    HPG_MIN_CONFIDENCE,
    HPG_SHORT_UTTERANCE_MAX_SEC,
    HPG_SHORT_UTTERANCE_MAX_WORDS,
    HPG_TWO_WAY_PAUSE_MAX_SEC,
    HPG_VM_MIN_WORDS,
    HPG_VM_MONOLOGUE_MIN_SEC,
    HPG_VM_PAUSE_MAX_SEC,
    HPG_VM_WINDOW_SEC,
    OUTCOME_HUMAN,
    OUTCOME_NONE,
    OUTCOME_TRANSFER,
    OUTCOME_VOICEMAIL,
    TRANSFER_KEYWORDS,
    VOICEMAIL_KEYWORDS,
)

Outcome = Literal["none", "human", "voicemail", "transfer"]


@dataclass
class DetectionResult:
    outcome: Outcome = OUTCOME_NONE
    reason: str = ""


@dataclass
class HumanPresenceEvaluator:
    """Stateful evaluator for a single outbound listen phase."""

    connect_at: float | None = None
    burst_start_at: float | None = None
    last_text_at: float | None = None
    last_stopped_at: float | None = None
    accumulated_text: str = ""
    completed_utterance_count: int = 0
    human_open_detected: bool = False
    transfer_detected: bool = False

    _word_pattern: re.Pattern[str] = field(
        default_factory=lambda: re.compile(r"\w+", flags=re.UNICODE),
        repr=False,
    )

    def start(self, connect_at: float) -> None:
        self.connect_at = connect_at
        self.burst_start_at = None
        self.last_text_at = None
        self.last_stopped_at = None
        self.accumulated_text = ""
        self.completed_utterance_count = 0
        self.human_open_detected = False
        self.transfer_detected = False

    def on_user_stopped(self, timestamp: float) -> DetectionResult:
        if self.last_text_at is not None:
            self.completed_utterance_count += 1
        self.last_stopped_at = timestamp
        self.burst_start_at = None
        return DetectionResult()

    def evaluate_transcript(
        self,
        text: str,
        *,
        confidence: float,
        is_interim: bool,
        timestamp: float,
    ) -> DetectionResult:
        cleaned = (text or "").strip()
        if not cleaned:
            return DetectionResult()

        self._update_burst_state(cleaned, timestamp)
        normalized = _normalize_text(cleaned)
        self.accumulated_text = _merge_accumulated(self.accumulated_text, normalized)

        human_result = self._check_human(
            normalized,
            cleaned,
            confidence=confidence,
            is_interim=is_interim,
            timestamp=timestamp,
        )
        if human_result.outcome == OUTCOME_HUMAN:
            self.human_open_detected = True
            return human_result

        if self.human_open_detected:
            return DetectionResult()

        transfer_result = self._check_transfer()
        if transfer_result.outcome == OUTCOME_TRANSFER:
            self.transfer_detected = True
            return transfer_result

        elapsed = self._elapsed_since_connect(timestamp)
        if elapsed <= HPG_VM_WINDOW_SEC:
            if (
                self._total_word_count() >= 3
                and _contains_voicemail_keyword(self.accumulated_text)
            ):
                return DetectionResult(
                    outcome=OUTCOME_VOICEMAIL,
                    reason="voicemail_keyword",
                )

            voicemail_result = self._check_voicemail(normalized, timestamp)
            if voicemail_result.outcome == OUTCOME_VOICEMAIL:
                return voicemail_result

        return DetectionResult()

    def _update_burst_state(self, cleaned: str, timestamp: float) -> None:
        gap = (
            timestamp - self.last_text_at
            if self.last_text_at is not None
            else None
        )
        if self.burst_start_at is None or (
            gap is not None and gap > HPG_VM_PAUSE_MAX_SEC
        ):
            self.burst_start_at = timestamp
        self.last_text_at = timestamp

    def _elapsed_since_connect(self, timestamp: float) -> float:
        if self.connect_at is None:
            return 0.0
        return max(0.0, timestamp - self.connect_at)

    def _word_count(self, text: str) -> int:
        return len(self._word_pattern.findall(text))

    def _total_word_count(self) -> int:
        return self._word_count(self.accumulated_text)

    def _check_human(
        self,
        normalized: str,
        raw: str,
        *,
        confidence: float,
        is_interim: bool,
        timestamp: float,
    ) -> DetectionResult:
        if confidence < HPG_MIN_CONFIDENCE:
            return DetectionResult()

        if _contains_human_open_phrase(normalized):
            return DetectionResult(
                outcome=OUTCOME_HUMAN,
                reason="human_open_phrase",
            )

        if _contains_transfer_keyword(self.accumulated_text):
            return DetectionResult()

        if _contains_voicemail_keyword(normalized):
            return DetectionResult()

        if self._is_short_interactive_utterance(normalized, timestamp):
            return DetectionResult(
                outcome=OUTCOME_HUMAN,
                reason="short_interactive_utterance",
            )

        if self._is_two_way_pattern(timestamp):
            return DetectionResult(
                outcome=OUTCOME_HUMAN,
                reason="two_way_pattern",
            )

        return DetectionResult()

    def _is_short_interactive_utterance(
        self, normalized: str, timestamp: float
    ) -> bool:
        words = self._word_count(normalized)
        if words < 1 or words > HPG_SHORT_UTTERANCE_MAX_WORDS:
            return False
        if self.burst_start_at is None:
            return False
        duration = timestamp - self.burst_start_at
        return duration <= HPG_SHORT_UTTERANCE_MAX_SEC

    def _is_two_way_pattern(self, timestamp: float) -> bool:
        if self.completed_utterance_count < 1:
            return False
        if self.last_stopped_at is None:
            return False
        pause = timestamp - self.last_stopped_at
        return pause <= HPG_TWO_WAY_PAUSE_MAX_SEC

    def _check_transfer(self) -> DetectionResult:
        if _contains_transfer_keyword(self.accumulated_text):
            return DetectionResult(
                outcome=OUTCOME_TRANSFER,
                reason="transfer_keyword",
            )
        return DetectionResult()

    def _check_voicemail(self, normalized: str, timestamp: float) -> DetectionResult:
        if _contains_voicemail_keyword(self.accumulated_text):
            return DetectionResult(
                outcome=OUTCOME_VOICEMAIL,
                reason="voicemail_keyword",
            )

        if self._matches_voicemail_profile(timestamp):
            return DetectionResult(
                outcome=OUTCOME_VOICEMAIL,
                reason="voicemail_monologue_profile",
            )

        return DetectionResult()

    def _matches_voicemail_profile(self, timestamp: float) -> bool:
        if self.connect_at is None:
            return False
        elapsed_since_connect = timestamp - self.connect_at
        if elapsed_since_connect < HPG_VM_MONOLOGUE_MIN_SEC:
            return False
        if self._total_word_count() < HPG_VM_MIN_WORDS:
            return False
        # Voicemail greetings are one-sided monologues without turn-taking.
        if self.completed_utterance_count > 0:
            return False
        return True


def _normalize_text(text: str) -> str:
    lowered = text.lower().strip()
    normalized = unicodedata.normalize("NFD", lowered)
    without_accents = "".join(
        ch for ch in normalized if unicodedata.category(ch) != "Mn"
    )
    collapsed = re.sub(r"\s+", " ", without_accents)
    return collapsed.strip()


def _merge_accumulated(existing: str, new_segment: str) -> str:
    if not existing:
        return new_segment
    if new_segment.startswith(existing):
        return new_segment
    if existing in new_segment:
        return new_segment
    return f"{existing} {new_segment}".strip()


def _contains_human_open_phrase(normalized_text: str) -> bool:
    """
    Match human pickup phrases. Single-word cues (hi, yes) only count on short
    bursts so voicemail greetings like "hi you've reached..." are not misclassified.
    """
    words = re.findall(r"\w+", normalized_text, flags=re.UNICODE)
    word_count = len(words)

    for phrase in HUMAN_OPEN_PHRASES:
        if " " in phrase:
            if phrase in normalized_text:
                return True
            continue
        if phrase in words and word_count <= 3:
            return True
    return False


def _contains_voicemail_keyword(normalized_text: str) -> bool:
    text = _normalize_text(normalized_text)
    return any(keyword in text for keyword in VOICEMAIL_KEYWORDS)


def _contains_transfer_keyword(normalized_text: str) -> bool:
    text = _normalize_text(normalized_text)
    return any(keyword in text for keyword in TRANSFER_KEYWORDS)


def resolve_voicemail_goodbye(language_code: str) -> str:
    """Pick voicemail goodbye script from agent STT language (en / es)."""
    from src.constants.human_presence_gate_constants import (
        HPG_VM_GOODBYE_EN,
        HPG_VM_GOODBYE_ES,
    )

    if (language_code or "en").lower().startswith("es"):
        return HPG_VM_GOODBYE_ES
    return HPG_VM_GOODBYE_EN


def resolve_listen_timeout_goodbye(language_code: str) -> str:
    """Pick listen-timeout goodbye script from agent STT language (en / es)."""
    from src.constants.human_presence_gate_constants import (
        HPG_LISTEN_TIMEOUT_GOODBYE_EN,
        HPG_LISTEN_TIMEOUT_GOODBYE_ES,
    )

    if (language_code or "en").lower().startswith("es"):
        return HPG_LISTEN_TIMEOUT_GOODBYE_ES
    return HPG_LISTEN_TIMEOUT_GOODBYE_EN
