from __future__ import annotations

import importlib.util
import unittest
from email.message import Message
from pathlib import Path
from unittest.mock import patch

MODULE_PATH = Path(__file__).resolve().parents[1] / "prepare_manifest.py"
SPEC = importlib.util.spec_from_file_location("prepare_manifest", MODULE_PATH)
prepare_manifest = importlib.util.module_from_spec(SPEC)
assert SPEC.loader is not None
SPEC.loader.exec_module(prepare_manifest)


class FakeResponse:
    def __init__(self, body: bytes, content_type: str, final_url: str):
        self.body = body
        self.offset = 0
        self.url = final_url
        self.headers = Message()
        self.headers["Content-Type"] = content_type
        self.headers["Content-Length"] = str(len(body))

    def __enter__(self):
        return self

    def __exit__(self, *_args):
        return False

    def geturl(self):
        return self.url

    def read(self, size=-1):
        if size < 0:
            size = len(self.body)
        chunk = self.body[self.offset:self.offset + size]
        self.offset += len(chunk)
        return chunk


class FakeOpener:
    def __init__(self, response):
        self.response = response

    def open(self, _request, timeout=30):
        return self.response


class PrepareManifestTests(unittest.TestCase):
    def test_only_allowlisted_https_hosts_are_accepted(self):
        self.assertTrue(prepare_manifest.allowed_url("https://images.unsplash.com/photo.jpg"))
        self.assertTrue(prepare_manifest.allowed_url("https://sub.videos.pexels.com/clip.mp4"))
        self.assertFalse(prepare_manifest.allowed_url("http://images.unsplash.com/photo.jpg"))
        self.assertFalse(prepare_manifest.allowed_url("https://images.unsplash.com.attacker.test/photo.jpg"))
        self.assertFalse(prepare_manifest.allowed_url("https://attacker.test/photo.jpg"))

    def test_untrusted_remote_host_is_rejected_before_network_access(self):
        with self.assertRaises(ValueError):
            prepare_manifest.download("https://attacker.test/photo.jpg", "image", 1)

    def test_allowlisted_remote_image_is_saved_as_local_asset(self):
        response = FakeResponse(
            b"image",
            "image/jpeg",
            "https://images.unsplash.com/photo.jpg",
        )
        with patch.object(prepare_manifest, "OPENER", FakeOpener(response)):
            relative = prepare_manifest.download(
                "https://images.unsplash.com/photo.jpg",
                "image",
                97,
            )
        path = prepare_manifest.ROOT / relative
        try:
            self.assertTrue(relative.startswith("assets/downloaded/"))
            self.assertTrue(path.is_file())
            self.assertEqual(path.read_bytes(), b"image")
        finally:
            path.unlink(missing_ok=True)
            try:
                path.parent.rmdir()
                path.parent.parent.rmdir()
            except OSError:
                pass


if __name__ == "__main__":
    unittest.main()
