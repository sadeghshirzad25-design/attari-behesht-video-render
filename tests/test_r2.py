import unittest

from render import (
    ManifestError,
    r2_asset_key,
    safe_object_key,
    validate_r2_object_keys,
)


class R2KeyTests(unittest.TestCase):
    def test_asset_key_is_relative_to_manifest_directory(self):
        self.assertEqual(
            r2_asset_key("jobs/reel-01/job.json", "assets/scene.png"),
            "jobs/reel-01/assets/scene.png",
        )

    def test_manifest_at_bucket_root(self):
        self.assertEqual(r2_asset_key("job.json", "scene.png"), "scene.png")

    def test_rejects_parent_traversal(self):
        for key in ("../secret", "jobs/../../secret", "/absolute/path", "jobs\\secret"):
            with self.subTest(key=key):
                with self.assertRaises(ManifestError):
                    safe_object_key(key)

    def test_rejects_asset_traversal(self):
        with self.assertRaises(ManifestError):
            r2_asset_key("jobs/job.json", "../private.png")

    def test_rejects_asset_aliasing_manifest(self):
        with self.assertRaises(ManifestError):
            validate_r2_object_keys("jobs/job.json", "outputs/reel.mp4", ["job.json"])

    def test_rejects_output_overwriting_manifest(self):
        with self.assertRaises(ManifestError):
            validate_r2_object_keys("jobs/job.json", "jobs/job.json", ["assets/a.png"])

    def test_rejects_output_overwriting_asset(self):
        with self.assertRaises(ManifestError):
            validate_r2_object_keys(
                "jobs/job.json", "jobs/assets/a.png", ["assets/a.png"]
            )

    def test_returns_resolved_asset_keys(self):
        self.assertEqual(
            validate_r2_object_keys(
                "jobs/job.json", "outputs/reel.mp4", ["assets/a.png", "voice.mp3"]
            ),
            ["jobs/assets/a.png", "jobs/voice.mp3"],
        )


if __name__ == "__main__":
    unittest.main()
