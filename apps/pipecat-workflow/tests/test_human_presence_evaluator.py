"""Tests for outbound Human Presence Gate detection logic."""
import time
import unittest

from src.constants.human_presence_gate_constants import (
    OUTCOME_HUMAN,
    OUTCOME_TRANSFER,
    OUTCOME_VOICEMAIL,
)
from src.processors.human_presence_evaluator import (
    HumanPresenceEvaluator,
    resolve_listen_timeout_goodbye,
    resolve_voicemail_goodbye,
    _contains_human_open_phrase,
    _contains_voicemail_keyword,
)


class HumanPresenceEvaluatorTests(unittest.TestCase):
    def setUp(self) -> None:
        self.evaluator = HumanPresenceEvaluator()
        self.evaluator.start(connect_at=1000.0)

    def _evaluate(self, text: str, *, offset: float = 0.5, confidence: float = 0.9):
        return self.evaluator.evaluate_transcript(
            text,
            confidence=confidence,
            is_interim=False,
            timestamp=1000.0 + offset,
        )

    def test_human_open_hello_en(self) -> None:
        result = self._evaluate("hello")
        self.assertEqual(result.outcome, OUTCOME_HUMAN)
        self.assertEqual(result.reason, "human_open_phrase")

    def test_human_open_yes_en(self) -> None:
        for phrase in ("yes", "yeah", "hey", "yep", "yup"):
            with self.subTest(phrase=phrase):
                result = self._evaluate(phrase)
                self.assertEqual(result.outcome, OUTCOME_HUMAN)

    def test_human_open_hola_es(self) -> None:
        result = self._evaluate("hola")
        self.assertEqual(result.outcome, OUTCOME_HUMAN)

    def test_human_open_spanish_variants(self) -> None:
        for phrase in ("buenos días", "mande", "dígame", "aló", "sí"):
            with self.subTest(phrase=phrase):
                result = self._evaluate(phrase)
                self.assertEqual(result.outcome, OUTCOME_HUMAN)

    def test_human_open_bilingual_on_en_agent(self) -> None:
        result = self._evaluate("hola buenas")
        self.assertEqual(result.outcome, OUTCOME_HUMAN)

    def test_voicemail_keyword_en(self) -> None:
        result = self._evaluate(
            "please leave a message after the tone and we will get back to you"
        )
        self.assertEqual(result.outcome, OUTCOME_VOICEMAIL)
        self.assertEqual(result.reason, "voicemail_keyword")

    def test_voicemail_keyword_es(self) -> None:
        result = self._evaluate(
            "deje su mensaje despues del tono por favor"
        )
        self.assertEqual(result.outcome, OUTCOME_VOICEMAIL)

    def test_voicemail_english_carrier_styles(self) -> None:
        samples = (
            "your call has been forwarded to an automated voice messaging system",
            "the person you are trying to reach is not available please leave a message",
            "sorry i missed your call please leave your name and number",
            "the number you have reached is not available",
        )
        for text in samples:
            with self.subTest(text=text[:50]):
                result = self._evaluate(text, offset=3.0)
                self.assertEqual(result.outcome, OUTCOME_VOICEMAIL)

    def test_voicemail_spanish_carrier_styles(self) -> None:
        samples = (
            "su llamada ha sido reenviada al buzon de voz",
            "la persona a la que llama no puede atender deje su mensaje",
            "grabe su mensaje despues del tono por favor",
            "el numero que usted marco no esta disponible",
            "contestador automatico por favor deje su mensaje",
        )
        for text in samples:
            with self.subTest(text=text[:50]):
                result = self._evaluate(text, offset=3.0)
                self.assertEqual(result.outcome, OUTCOME_VOICEMAIL)

    def test_transfer_extension_english(self) -> None:
        samples = (
            "please hold while we transfer your call to another extension",
            "connecting you now one moment please",
            "your call is being transferred to extension four zero two",
        )
        for text in samples:
            with self.subTest(text=text[:50]):
                result = self._evaluate(text, offset=2.0)
                self.assertEqual(result.outcome, OUTCOME_TRANSFER)
                self.assertEqual(result.reason, "transfer_keyword")

    def test_transfer_extension_spanish(self) -> None:
        samples = (
            "espere en linea mientras transferimos su llamada",
            "un momento por favor lo estamos transfiriendo a otra extension",
            "conectando su llamada por favor espere",
        )
        for text in samples:
            with self.subTest(text=text[:50]):
                result = self._evaluate(text, offset=2.0)
                self.assertEqual(result.outcome, OUTCOME_TRANSFER)

    def test_transfer_does_not_end_call_human_still_wins(self) -> None:
        self._evaluate("please hold while we transfer your call", offset=1.0)
        result = self._evaluate("hello", offset=8.0)
        self.assertEqual(result.outcome, OUTCOME_HUMAN)

    def test_voicemail_greeting_not_human_on_hi_prefix(self) -> None:
        result = self._evaluate("hi you have reached the voicemail of john")
        self.assertEqual(result.outcome, OUTCOME_VOICEMAIL)

    def test_short_interactive_who_is_this(self) -> None:
        result = self._evaluate("who is this")
        self.assertEqual(result.outcome, OUTCOME_HUMAN)
        self.assertEqual(result.reason, "human_open_phrase")

    def test_short_interactive_utterance(self) -> None:
        result = self._evaluate("pardon me")
        self.assertEqual(result.outcome, OUTCOME_HUMAN)
        self.assertEqual(result.reason, "short_interactive_utterance")

    def test_two_way_pattern(self) -> None:
        self.evaluator.completed_utterance_count = 1
        self.evaluator.last_stopped_at = 1001.0
        result = self._evaluate("wondering about this phone call", offset=1.5)
        self.assertEqual(result.outcome, OUTCOME_HUMAN)
        self.assertEqual(result.reason, "two_way_pattern")

    def test_low_confidence_ignored(self) -> None:
        result = self.evaluator.evaluate_transcript(
            "hello",
            confidence=0.2,
            is_interim=False,
            timestamp=1000.5,
        )
        self.assertNotEqual(result.outcome, OUTCOME_HUMAN)

    def test_voicemail_monologue_profile(self) -> None:
        long_greeting = (
            "thank you for calling our office today we are currently assisting "
            "another customer and will return your call as soon as possible "
            "we appreciate your patience and look forward to speaking with you"
        )
        result = self._evaluate(long_greeting, offset=10.0)
        self.assertEqual(result.outcome, OUTCOME_VOICEMAIL)
        self.assertIn(
            result.reason,
            ("voicemail_keyword", "voicemail_monologue_profile"),
        )

    def test_voicemail_detection_after_fifteen_seconds(self) -> None:
        result = self._evaluate(
            "please leave a message after the tone",
            offset=20.0,
        )
        self.assertEqual(result.outcome, OUTCOME_VOICEMAIL)

    def test_transfer_hold_queue_message(self) -> None:
        hold_message = (
            "thank you for calling our office today we are currently assisting "
            "another customer please stay on the line for more information"
        )
        result = self._evaluate(hold_message, offset=3.0)
        self.assertEqual(result.outcome, OUTCOME_TRANSFER)


class HumanPresenceHelperTests(unittest.TestCase):
    def test_voicemail_keyword_detection_es(self) -> None:
        self.assertTrue(_contains_voicemail_keyword("buzon de voz no disponible"))

    def test_human_open_single_word_requires_short_burst(self) -> None:
        self.assertTrue(_contains_human_open_phrase("hello"))
        self.assertFalse(
            _contains_human_open_phrase(
                "hi you have reached the voicemail of john smith"
            )
        )

    def test_resolve_voicemail_goodbye_language(self) -> None:
        en = resolve_voicemail_goodbye("en").lower()
        es = resolve_voicemail_goodbye("es").lower()
        self.assertIn("voicemail", en)
        self.assertIn("call us back", en)
        self.assertIn("buzón", es)
        self.assertIn("llamarnos", es)

    def test_resolve_listen_timeout_goodbye_language(self) -> None:
        en = resolve_listen_timeout_goodbye("en").lower()
        es = resolve_listen_timeout_goodbye("es").lower()
        self.assertIn("call us back", en)
        self.assertNotIn("voicemail", en)
        self.assertIn("llamarnos", es)
        self.assertNotIn("buzón", es)


if __name__ == "__main__":
    unittest.main()
