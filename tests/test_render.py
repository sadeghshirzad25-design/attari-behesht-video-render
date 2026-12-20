import json
import tempfile
import unittest
from pathlib import Path

from render import ManifestError, load_manifest


class ManifestTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / "scene.jpg").write_bytes(b"test image")
        (self.root / "scene-2.jpg").write_bytes(b"test image 2")
        (self.root / "clip.mp4").write_bytes(b"test video")

    def tearDown(self):
        self.temp.cleanup()

    def write_manifest(self, value):
        path = self.root / "job.json"
        path.write_text(json.dumps(value), encoding="utf-8")
        return path

    def test_accepts_valid_image_manifest(self):
        job = load_manifest(self.write_manifest({
            "images": [{"path": "scene.jpg", "duration": 3}]
        }))
        self.assertEqual(len(job["images"]), 1)
        self.assertEqual(job["images"][0]["duration"], 3)
        self.assertEqual(job["images"][0]["motion"], "push_in")
        self.assertEqual(job["images"][0]["type"], "image")
        self.assertIsNone(job["audio"])

    def test_accepts_per_scene_motion_overrides(self):
        job = load_manifest(self.write_manifest({
            "motion": "static",
            "images": [
                {"path": "scene.jpg", "duration": 3, "motion": "push_in"},
                {"path": "scene-2.jpg", "duration": 4, "motion": "pull_out"}
            ]
        }))
        self.assertEqual([x["motion"] for x in job["images"]], ["push_in", "pull_out"])

    def test_accepts_mixed_video_and_still_scenes(self):
        job = load_manifest(self.write_manifest({
            "scenes": [
                {"path": "clip.mp4", "duration": 5},
                {"path": "scene.jpg", "duration": 3, "motion": "push_in"}
            ]
        }))
        self.assertEqual([x["type"] for x in job["images"]], ["video", "image"])
        self.assertEqual(job["images"][0]["motion"], "static")
        self.assertEqual(job["images"][1]["motion"], "push_in")

    def test_rejects_declared_type_mismatch(self):
        with self.assertRaises(ManifestError):
            load_manifest(self.write_manifest({
                "scenes": [{"path": "clip.mp4", "type": "image"}]
            }))

    def test_rejects_invalid_scene_motion(self):
        with self.assertRaises(ManifestError):
            load_manifest(self.write_manifest({
                "images": [{"path": "scene.jpg", "motion": "shake"}]
            }))

    def test_rejects_empty_scene_list(self):
        with self.assertRaises(ManifestError):
            load_manifest(self.write_manifest({"images": []}))

    def test_rejects_path_traversal(self):
        with self.assertRaises(ManifestError):
            load_manifest(self.write_manifest({"images": [{"path": "../outside.jpg"}]}))

    def test_rejects_missing_image(self):
        with self.assertRaises(ManifestError):
            load_manifest(self.write_manifest({"images": [{"path": "missing.jpg"}]}))

    def test_accepts_local_ass_subtitles_and_fonts_dir(self):
        (self.root / "captions.ass").write_text("[Script Info]\n", encoding="utf-8")
        (self.root / "fonts").mkdir()
        job = load_manifest(self.write_manifest({
            "images": [{"path": "scene.jpg", "duration": 3}],
            "subtitles": "captions.ass",
            "fonts_dir": "fonts"
        }))
        self.assertEqual(job["subtitles"], (self.root / "captions.ass").resolve())
        self.assertEqual(job["fonts_dir"], (self.root / "fonts").resolve())

    def test_rejects_subtitle_path_traversal(self):
        with self.assertRaises(ManifestError):
            load_manifest(self.write_manifest({
                "images": [{"path": "scene.jpg"}],
                "subtitles": "../captions.ass"
            }))

    def test_rejects_missing_subtitle_file(self):
        with self.assertRaises(ManifestError):
            load_manifest(self.write_manifest({
                "images": [{"path": "scene.jpg"}],
                "subtitles": "missing.ass"
            }))

    def test_rejects_invalid_duration(self):
        with self.assertRaises(ManifestError):
            load_manifest(self.write_manifest({
                "images": [{"path": "scene.jpg", "duration": 0.1}]
            }))


if __name__ == "__main__":
    unittest.main()
