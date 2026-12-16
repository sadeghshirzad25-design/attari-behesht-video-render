#!/usr/bin/env python3
"""Build a medically cautious Persian reel from individually checked free Pexels footage."""
from __future__ import annotations
import json
import subprocess
import sys
import urllib.request
from pathlib import Path

CLIPS = [
    {
        "id": 6415285,
        "page": "https://www.pexels.com/video/a-man-coughing-6415285/",
        "download": "https://videos.pexels.com/video-files/6415285/6415285-hd_1920_1080_30fps.mp4",
        "creator": "Engin Akyurt",
        "description": "Adult man coughing against a dark background",
        "motion": "push_in",
    },
    {
        "id": 6687852,
        "page": "https://www.pexels.com/video/sick-woman-wearing-her-cardigan-6687852/",
        "download": "https://videos.pexels.com/video-files/6687852/6687852-hd_1080_1920_25fps.mp4",
        "creator": "Pavel Danilyuk",
        "description": "Adult woman resting while feeling unwell",
        "motion": "pull_out",
    },
    {
        "id": 5239305,
        "page": "https://www.pexels.com/video/woman-under-flu-cleaning-her-nose-with-tissue-5239305/",
        "download": "https://videos.pexels.com/video-files/5239305/5239305-hd_1920_1080_25fps.mp4",
        "creator": "Kaboompics",
        "description": "Adult woman using a tissue while resting",
        "motion": "push_in",
    },
    {
        "id": 8313044,
        "page": "https://www.pexels.com/video/video-of-woman-talking-to-a-doctor-8313044/",
        "download": "https://videos.pexels.com/video-files/8313044/8313044-hd_1080_1920_30fps.mp4",
        "creator": "RDNE Stock project",
        "description": "Doctor and adult patient discussing health",
        "motion": "pull_out",
    },
]

NARRATION = (
    "سرفه، تب و بدن‌درد می‌توانند در سرماخوردگی یا آنفولانزا دیده شوند. "
    "استراحت، نوشیدن مایعات و رعایت بهداشت به مراقبت کمک می‌کند؛ "
    "اما دمنوش و گیاهان دارویی درمان آنفولانزا نیستند. "
    "اگر تنگی نفس، درد قفسه سینه یا بدترشدن علائم دارید، ارزیابی پزشکی را به تأخیر نیندازید. "
    "عطاری بهشت؛ همراه انتخاب آگاهانه."
)
CAPTIONS = [
    {"text": "تب، سرفه و بدن‌درد؛ نشانه‌ها را جدی بگیریم", "start": 0.4, "duration": 3.6},
    {"text": "استراحت، مایعات و رعایت بهداشت", "start": 4.7, "duration": 3.4},
    {"text": "دمنوش‌ها درمان آنفولانزا نیستند", "start": 9.0, "duration": 3.2},
    {"text": "تنگی نفس یا درد قفسه سینه؟ ارزیابی پزشکی", "start": 13.2, "duration": 4.0},
    {"text": "عطاری بهشت | انتخاب آگاهانه، مراقبت مسئولانه", "start": 17.3, "duration": 3.0},
]

def download_clip(item: dict, target: Path) -> None:
    request = urllib.request.Request(
        item["download"],
        headers={"User-Agent": "Mozilla/5.0 (compatible; AttariBeheshtReel/1.0)", "Referer": item["page"]},
    )
    with urllib.request.urlopen(request, timeout=90) as response:
        content_type = response.headers.get("Content-Type", "").lower()
        if "text/html" in content_type or "json" in content_type:
            raise RuntimeError(f"Pexels did not return MP4 for clip {item['id']}: {content_type}")
        with target.open("wb") as output:
            total = 0
            while chunk := response.read(1024 * 1024):
                total += len(chunk)
                if total > 120 * 1024 * 1024:
                    raise RuntimeError(f"Clip {item['id']} exceeded 120 MB.")
                output.write(chunk)
    if not target.is_file() or target.stat().st_size < 100_000:
        raise RuntimeError(f"Clip {item['id']} download is missing or unexpectedly small.")
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height",
         "-of", "json", str(target)], capture_output=True, text=True, check=True
    )
    streams = json.loads(probe.stdout).get("streams", [])
    if not streams or streams[0].get("codec_name") not in {"h264", "hevc", "vp9", "av1"}:
        raise RuntimeError(f"Clip {item['id']} is not a decodable video.")

def main() -> int:
    root = Path(__file__).resolve().parent
    out_dir = root / "work" / "free-stock-reel"
    assets = out_dir / "assets"
    assets.mkdir(parents=True, exist_ok=True)
    scenes, attribution = [], []
    for item in CLIPS:
        target = assets / f"pexels-{item['id']}.mp4"
        download_clip(item, target)
        scenes.append({"type": "video", "path": f"assets/{target.name}", "duration": 5.0, "motion": item["motion"]})
        attribution.append({
            "source": "Pexels", "creator": item["creator"], "description": item["description"],
            "source_page": item["page"], "download_url": item["download"],
            "license": "Pexels License", "license_page": "https://www.pexels.com/license/",
            "commercial_use_reviewed": True, "reviewed_on": "2026-12-15",
        })
    (out_dir / "ATTRIBUTION.json").write_text(json.dumps(attribution, ensure_ascii=False, indent=2), encoding="utf-8")
    voice = assets / "voiceover.mp3"
    tts_code = ("import asyncio,sys,edge_tts; "
                "asyncio.run(edge_tts.Communicate(text=sys.argv[1], voice='fa-IR-FaridNeural', rate='-3%', volume='+0%').save(sys.argv[2]))")
    subprocess.run([sys.executable, "-c", tts_code, NARRATION, str(voice)], check=True)
    if not voice.is_file() or voice.stat().st_size < 1024:
        raise RuntimeError("Persian voice-over generation returned an empty audio file.")
    manifest = {
        "scenes": scenes, "audio": "assets/voiceover.mp3", "transition": "cut",
        "captions": CAPTIONS,
    }
    (out_dir / "job.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Prepared {len(scenes)} real-footage scenes and Persian narration.")
    return 0

if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Free-stock reel build failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
