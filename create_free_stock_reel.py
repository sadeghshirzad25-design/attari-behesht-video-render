#!/usr/bin/env python3
"""Build a no-paid-API Attari Behesht reel from curated free Pexels video clips.

The download endpoints redirect to the original MP4 files. Source pages and
license notes are written to ATTRIBUTION.json. Nothing is published.
"""
from __future__ import annotations

import json
import subprocess
import sys
import urllib.request
from pathlib import Path

CLIPS = [
    {
        "id": 7234465,
        "page": "https://www.pexels.com/video/close-up-of-green-leaves-of-a-plant-7234465/",
        "creator": "Artem Podrez",
        "description": "Vertical close-up of fresh green leaves moving gently",
    },
    {
        "id": 12102336,
        "page": "https://www.pexels.com/video/close-up-view-of-green-leaves-12102336/",
        "creator": "See Pexels source page",
        "description": "Close-up green leaves",
    },
    {
        "id": 5858141,
        "page": "https://www.pexels.com/video/green-herbs-close-up-5858141/",
        "creator": "See Pexels source page",
        "description": "Close-up green herbs",
    },
]
NARRATION = (
    "گیاهان دارویی، بخشی از میراث ارزشمند طبیعت‌اند. "
    "شناخت درست آن‌ها و انتخاب آگاهانه، از پرسیدن و یادگرفتن آغاز می‌شود. "
    "در عطاری بهشت، همراه شما برای انتخابی آگاهانه‌تر هستیم."
)
CAPTIONS = [
    {"text": "گیاهان دارویی؛ میراث ارزشمند طبیعت", "start": 0.4, "duration": 4.2},
    {"text": "شناخت درست، انتخاب آگاهانه", "start": 5.0, "duration": 4.2},
    {"text": "عطاری بهشت | همراه انتخاب آگاهانه شما", "start": 10.0, "duration": 5.0},
]


def download_clip(item: dict, target: Path) -> None:
    url = f"https://www.pexels.com/download/video/{item['id']}/"
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36",
            "Referer": item["page"],
            "Accept": "video/mp4,application/octet-stream,*/*",
        },
    )
    with urllib.request.urlopen(request, timeout=90) as response:
        content_type = response.headers.get("Content-Type", "").lower()
        if "text/html" in content_type or "application/json" in content_type:
            raise RuntimeError(
                f"Pexels did not return a video for clip {item['id']} (Content-Type: {content_type})."
            )
        size = int(response.headers.get("Content-Length", "0") or "0")
        if size > 120 * 1024 * 1024:
            raise RuntimeError(f"Pexels clip {item['id']} exceeds the 120 MB safety limit.")
        with target.open("wb") as output:
            total = 0
            while True:
                chunk = response.read(1024 * 1024)
                if not chunk:
                    break
                total += len(chunk)
                if total > 120 * 1024 * 1024:
                    raise RuntimeError(f"Pexels clip {item['id']} exceeds the 120 MB safety limit.")
                output.write(chunk)
    if not target.is_file() or target.stat().st_size < 100_000:
        raise RuntimeError(f"Downloaded Pexels clip {item['id']} is missing or unexpectedly small.")


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    out_dir = root / "work" / "free-stock-reel"
    assets = out_dir / "assets"
    assets.mkdir(parents=True, exist_ok=True)

    scenes, attribution = [], []
    for index, item in enumerate(CLIPS, start=1):
        target = assets / f"pexels-{item['id']}.mp4"
        download_clip(item, target)
        scenes.append({
            "type": "video", "path": f"assets/{target.name}",
            "duration": 5.5, "motion": "static",
        })
        attribution.append({
            "source": "Pexels",
            "creator": item["creator"],
            "description": item["description"],
            "source_page": item["page"],
            "license": "Pexels License (free stock video; verify current terms before commercial publication)",
        })

    (out_dir / "ATTRIBUTION.json").write_text(
        json.dumps(attribution, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    voice = assets / "voiceover.mp3"
    subprocess.run([
        sys.executable, str(root / "voiceover.py"), "--text", NARRATION,
        "--voice", "fa-IR-FaridNeural", "--output", str(voice),
    ], check=True)

    manifest = {
        "scenes": scenes, "audio": "assets/voiceover.mp3",
        "transition": "fade", "captions": CAPTIONS,
    }
    (out_dir / "job.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Prepared {len(scenes)} real Pexels stock-video scenes.")
    print(f"Attribution: {out_dir / 'ATTRIBUTION.json'}")
    print(f"Manifest: {out_dir / 'job.json'}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Free-stock reel build failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
