import tempfile
import unittest
from pathlib import Path

from captions import CANVAS_HEIGHT, CANVAS_WIDTH, create_caption_png


class PersianCaptionImageTests(unittest.TestCase):
    def test_creates_transparent_persian_caption_png(self):
        with tempfile.TemporaryDirectory() as temp:
            output = Path(temp) / "caption.png"
            create_caption_png("سلام به عطاری بهشت", output)
            self.assertTrue(output.is_file())
            from PIL import Image
            image = Image.open(output).convert("RGBA")
            self.assertEqual(image.size, (CANVAS_WIDTH, CANVAS_HEIGHT))
            self.assertEqual(image.getpixel((0, 0))[3], 0)
            self.assertGreater(image.getbbox()[2], 0)

    def test_rejects_empty_caption(self):
        with tempfile.TemporaryDirectory() as temp:
            with self.assertRaises(ValueError):
                create_caption_png("   ", Path(temp) / "empty.png")


if __name__ == "__main__":
    unittest.main()
