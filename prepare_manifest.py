#!/usr/bin/env python3
"""Resolve allowlisted remote media URLs to bounded local assets for render.py."""
from __future__ import annotations

import json
import mimetypes
import os
import re
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / "job.json"
MAX_BYTES = 100 * 1024 * 1024
ALLOWED_HOSTS = (
    "images.unsplash.com",
    "images.pexels.com",
    "videos.pexels.com",
    "pexels.com",
    "cdn.pixabay.com",
)
EXTENSIONS = {
    "image": {".jpg", ".jpeg", ".png", ".webp", ".avif"},
    "video": {".mp4", ".mov", ".webm", ".m4v"},
    "audio": {".mp3", ".wav", ".m4a", ".aac", ".ogg"},
}
MIME_EXTENSIONS = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/avif": ".avif",
    "video/mp4": ".mp4",
    "video/quicktime": ".mov",
    "video/webm": ".webm",
    "audio/mpeg": ".mp3",
    "audio/mp3": ".mp3",
    "audio/wav": ".wav",
    "audio/x-wav": ".wav",
    "audio/mp4": ".m4a",
    "audio/aac": ".aac",
    "audio/ogg": ".ogg",
}


def allowed_url(value: str) -> bool:
    parsed = urlparse(value)
    host = (parsed.hostname or "").lower()
    return (
        parsed.scheme == "https"
        and not parsed.username
        and not parsed.password
        and any(host == item or host.endswith("." + item) for item in ALLOWED_HOSTS)
    )


class SafeRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed_url(newurl):
            raise urllib.error.HTTPError(newurl, code, "Redirect host is not allowlisted", headers, fp)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


OPENER = urllib.request.build_opener(SafeRedirect())


def local_asset(value: str) -> Path:
    if not value.startswith("assets/") or ".." in value.split("/"):
        raise ValueError("Local media paths must stay inside assets/.")
    path = (ROOT / value).resolve()
    if not path.is_relative_to(ROOT / "assets") or not path.is_file():
        raise ValueError(f"Local asset does not exist: {value}")
    return path


def download(value: str, kind: str, index: int) -> str:
    if value.startswith("assets/"):
        local_asset(value)
        return value
    if not allowed_url(value):
        raise ValueError("Remote media URL is not HTTPS or its host is not allowlisted.")

    request = urllib.request.Request(value, headers={"User-Agent": "AttariBeheshtRenderer/1.0"})
    with OPENER.open(request, timeout=30) as response:
        final_url = response.geturl()
        if not allowed_url(final_url):
            raise ValueError("Final media URL is not allowlisted.")
        content_type = response.headers.get_content_type().lower()
        expected = "audio" if kind == "audio" else kind
        if not (content_type == "application/octet-stream" or content_type.startswith(expected + "/")):
            raise ValueError(f"Unexpected media content type: {content_type}")
        length = response.headers.get("Content-Length")
        if length and int(length) > MAX_BYTES:
            raise ValueError("Media file exceeds the 100 MB per-file limit.")

        suffix = Path(urlparse(final_url).path).suffix.lower()
        if suffix not in EXTENSIONS[kind]:
            suffix = MIME_EXTENSIONS.get(content_type, "")
        if suffix not in EXTENSIONS[kind]:
            raise ValueError(f"Unsupported {kind} media format: {content_type}")

        target_dir = ROOT / "assets" / "downloaded"
        target_dir.mkdir(parents=True, exist_ok=True)
        target = target_dir / f"{kind}-{index:02d}{suffix}"
        total = 0
        with target.open("wb") as output:
            while True:
                chunk = response.read(1024 * 1024)
                if not chunk:
                    break
                total += len(chunk)
                if total > MAX_BYTES:
                    output.close()
                    target.unlink(missing_ok=True)
                    raise ValueError("Media file exceeds the 100 MB per-file limit.")
                output.write(chunk)
        if total == 0:
            target.unlink(missing_ok=True)
            raise ValueError("Downloaded media file is empty.")
    return target.relative_to(ROOT).as_posix()


def main() -> None:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("scenes"), list):
        raise ValueError("Manifest must contain a scenes array.")
    for index, scene in enumerate(data["scenes"], start=1):
        if not isinstance(scene, dict) or scene.get("type") not in {"image", "video"}:
            raise ValueError(f"Invalid scene at index {index - 1}.")
        scene["path"] = download(scene.get("path", ""), scene["type"], index)
    audio = data.get("audio")
    if audio:
        data["audio"] = download(audio, "audio", 1)
    MANIFEST.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Manifest media references resolved to local assets.")


if __name__ == "__main__":
    main()
