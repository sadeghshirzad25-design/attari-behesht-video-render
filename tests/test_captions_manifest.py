import json
import tempfile
import unittest
from pathlib import Path

from render import ManifestError, load_manifest


class CaptionManifestTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / "scene.jpg").write_bytes(b"fixture")

    def tearDown(self):
        self.temp.cleanup()

    def load(self, captions):
        path = self.root / "job.json"
        path.write_text(json.dumps({
            "images": [{"path": "scene.jpg", "duration": 5}],
            "captions": captions,
        }, ensure_ascii=False), encoding="utf-8")
        return load_manifest(path)

    def test_accepts_timed_persian_caption(self):
        job = self.load([{"text": "سلام به عطاری بهشت", "start": 0.5, "duration": 2}])
        self.assertEqual(job["captions"][0]["text"], "سلام به عطاری بهشت")

    def test_rejects_caption_outside_video_duration(self):
        with self.assertRaises(ManifestError):
            self.load([{"text": "متن آزمایشی", "start": 4, "duration": 2}])

    def test_rejects_caption_without_timing(self):
        with self.assertRaises(ManifestError):
            self.load([{"text": "متن آزمایشی"}])

    def test_rejects_oversized_caption(self):
        with self.assertRaises(ManifestError):
            self.load([{"text": "ا" * 181, "start": 0, "duration": 1}])


if __name__ == "__main__":
    unittest.main()
