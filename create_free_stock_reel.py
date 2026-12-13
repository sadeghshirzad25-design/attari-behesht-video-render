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
    {"id": 7234465, "page": "https://www.pexels.com/video/close-up-of-green-leaves-of-a-plant-7234465/",
     "creator": "Artem Podrez", "description": "Fresh green leaves moving gently", "motion": "push_in"},
    {"id": 7525923, "page": "https://www.pexels.com/video/a-person-using-mortar-and-pestle-7525923/",
     "creator": "Nataliya Vaitkevich", "description": "Hands preparing herbal remedies with mortar and pestle", "motion": "pull_out"},
    {"id": 6095594, "page": "https://www.pexels.com/video/a-person-putting-herbs-in-the-tea-pot-6095594/",
     "creator": "ROMAN ODINTSOV", "description": "Hands putting herbs into a teapot", "motion": "push_in"},
    {"id": 5480206, "page": "https://www.pexels.com/video/woman-preparing-some-herbs-5480206/",
     "creator": "Yan Krukau", "description": "Preparing herbs with mortar by a window", "motion": "pull_out"},
    {"id": 5480208, "page": "https://www.pexels.com/video/person-crushing-a-flowers-and-leaves-on-the-motar-5480208/",
     "creator": "Yan Krukau", "description": "Crushing flowers and leaves in a mortar", "motion": "push_in"},
    {"id": 5480231, "page": "https://www.pexels.com/video/person-putting-the-herbs-in-a-container-5480231/",
     "creator": "Yan Krukau", "description": "Pouring dried herbs into a container", "motion": "pull_out"},
]
NARRATION = (
    "گیاهان دارویی، بخشی از میراث ارزشمند طبیعت‌اند. "
    "از برگ‌های تازه تا دمنوش‌های گیاهی، هر انتخابی شناخت می‌خواهد. "
    "در عطاری بهشت، با آگاهی انتخاب کنید و پیش از مصرف، درباره روش درست استفاده بپرسید."
)
CAPTIONS = [
    {"text": "گیاهان دارویی؛ میراث ارزشمند طبیعت", "start": 0.5, "duration": 3.8},
    {"text": "از گیاه تا دمنوش؛ شناخت، مهم است", "start": 5.0, "duration": 4.0},
    {"text": "عطاری بهشت، همراه انتخاب آگاهانه شما", "start": 11.0, "duration": 5.5},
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
            raise RuntimeError(f"Pexels did not return video {item['id']} (Content-Type: {content_type}).")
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
    root = Path(__file__).resolve().parent
    out_dir = root / "work" / "free-stock-reel"
    assets = out_dir / "assets"
    assets.mkdir(parents=True, exist_ok=True)

    scenes, attribution = [], []
    for item in CLIPS:
        target = assets / f"pexels-{item['id']}.mp4"
        download_clip(item, target)
        scenes.append({"type": "video", "path": f"assets/{target.name}",
                       "duration": 3.0, "motion": item["motion"]})
        attribution.append({
            "source": "Pexels", "creator": item["creator"],
            "description": item["description"], "source_page": item["page"],
            "license": "Pexels License (review current terms before commercial publication)",
        })

    (out_dir / "ATTRIBUTION.json").write_text(
        json.dumps(attribution, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    voice = assets / "voiceover.mp3"
    # Keep speech synthesis self-contained so CI does not depend on a
    # separately checked-out helper script.
    tts_code = (
        "import asyncio,sys,edge_tts; "
        "asyncio.run(edge_tts.Communicate("
        "text=sys.argv[1], voice='fa-IR-FaridNeural', "
        "rate='-5%', volume='+0%').save(sys.argv[2]))"
    )
    subprocess.run([sys.executable, "-c", tts_code, NARRATION, str(voice)], check=True)
    if not voice.is_file() or voice.stat().st_size < 1024:
        raise RuntimeError("Persian voice-over generation returned an empty audio file.")

    manifest = {"scenes": scenes, "audio": "assets/voiceover.mp3",
                "transition": "cut", "captions": CAPTIONS}
    (out_dir / "job.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Prepared {len(scenes)} real Pexels stock-video scenes.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Free-stock reel build failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
