import unittest

from voiceover import VOICES, validate_text


class VoiceoverValidationTests(unittest.TestCase):
    def test_only_iranian_persian_voices_are_offered(self):
        self.assertEqual(set(VOICES), {"fa-IR-FaridNeural", "fa-IR-DilaraNeural"})

    def test_accepts_persian_text_and_trims_whitespace(self):
        self.assertEqual(validate_text("  سلام به عطاری بهشت  "), "سلام به عطاری بهشت")

    def test_rejects_empty_text(self):
        with self.assertRaises(ValueError):
            validate_text("  ")

    def test_rejects_text_without_persian_script(self):
        with self.assertRaises(ValueError):
            validate_text("Hello world")

    def test_rejects_text_over_limit(self):
        with self.assertRaises(ValueError):
            validate_text("ا" * 5001)


if __name__ == "__main__":
    unittest.main()
