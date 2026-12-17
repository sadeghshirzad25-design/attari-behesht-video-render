import importlib.util
import unittest
from pathlib import Path

SPEC = importlib.util.spec_from_file_location(
    "persian_subtitles", Path(__file__).parents[1] / "persian_subtitles.py"
)
mod = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(mod)


class PersianSubtitleTests(unittest.TestCase):
    def test_ass_time(self):
        self.assertEqual(mod.ass_time(61.239), "0:01:01.24")

    def test_build_ass_keeps_persian_text(self):
        cues = mod.validate_cues(
            [{"start": 0, "end": 2.5, "text": "رازی؛ پزشکی با روش مشاهده"}], 3
        )
        output = mod.build_ass(cues)
        self.assertIn("Vazirmatn", output)
        self.assertIn("رازی؛ پزشکی با روش مشاهده", output)
        self.assertIn("\\an2", output)

    def test_rejects_overlap_order_reversal(self):
        with self.assertRaises(ValueError):
            mod.validate_cues([
                {"start": 3, "end": 4, "text": "دوم"},
                {"start": 1, "end": 2, "text": "اول"},
            ], 5)

    def test_rejects_out_of_range(self):
        with self.assertRaises(ValueError):
            mod.validate_cues(
                [{"start": 0, "end": 6, "text": "بیرون بازه"}], 5
            )


if __name__ == "__main__":
    unittest.main()
