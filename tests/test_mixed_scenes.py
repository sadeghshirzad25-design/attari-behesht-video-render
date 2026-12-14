import json
import tempfile
import unittest
from pathlib import Path

from render import ManifestError, load_manifest


class MixedSceneManifestTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / "still.jpg").write_bytes(b"fixture")
        (self.root / "clip.mp4").write_bytes(b"fixture")

    def tearDown(self):
        self.temp.cleanup()

    def load(self, payload):
        path = self.root / "job.json"
        path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        return load_manifest(path)

    def test_accepts_mixed_image_and_video_scenes(self):
        job = self.load({"scenes": [
            {"type": "image", "path": "still.jpg", "duration": 3, "motion": "push_in"},
            {"type": "video", "path": "clip.mp4", "duration": 4}
        ]})
        self.assertEqual([s["type"] for s in job["scenes"]], ["image", "video"])
        self.assertEqual(sum(s["duration"] for s in job["scenes"]), 7)

    def test_keeps_legacy_images_manifest_compatible(self):
        job = self.load({"images": [{"path": "still.jpg", "duration": 2}]})
        self.assertEqual(job["scenes"][0]["type"], "image")

    def test_rejects_unsupported_scene_type(self):
        with self.assertRaises(ManifestError):
            self.load({"scenes": [{"type": "audio", "path": "clip.mp4", "duration": 2}]})

    def test_rejects_unknown_transition(self):
        with self.assertRaises(ManifestError):
            self.load({"scenes": [{"type": "video", "path": "clip.mp4"}], "transition": "wipe"})

    def test_rejects_missing_video_file(self):
        with self.assertRaises(ManifestError):
            self.load({"scenes": [{"type": "video", "path": "missing.mp4", "duration": 2}]})


if __name__ == "__main__":
    unittest.main()
