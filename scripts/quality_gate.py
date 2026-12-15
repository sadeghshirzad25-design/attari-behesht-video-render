#!/usr/bin/env python3
"""Run technical media checks and create a six-scene visual review sheet."""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / "work" / "mixkit-validation"
VIDEO = WORK / "attari-behesht-mixkit-preview.mp4"
REPORT = WORK / "quality_gate.json"
SHEET = WORK / "visual-review-sheet.jpg"


def run(args: list[str]) -> str:
    p = subprocess.run(args, check=True, capture_output=True, text=True)
    return p.stdout + p.stderr


def main() -> int:
    if not VIDEO.is_file():
        raise RuntimeError(f"Rendered MP4 not found: {VIDEO}")

    probe = json.loads(run([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration:stream=codec_type,codec_name,width,height,sample_rate,channels",
        "-of", "json", str(VIDEO)
    ]))
    video = next((s for s in probe["streams"] if s["codec_type"] == "video"), None)
    audio = next((s for s in probe["streams"] if s["codec_type"] == "audio"), None)
    if not video or not audio:
        raise RuntimeError("Both video and audio streams are required.")
    duration = float(probe["format"]["duration"])
    if (video.get("width"), video.get("height")) != (1080, 1920):
        raise RuntimeError(f"Expected 1080x1920, got {video.get('width')}x{video.get('height')}")
    if duration < 18 or duration > 25:
        raise RuntimeError(f"Unexpected reel duration: {duration:.2f}s")
    if audio.get("codec_name") != "aac":
        raise RuntimeError(f"Expected AAC audio, got {audio.get('codec_name')}")

    black_log = run([
        "ffmpeg", "-hide_banner", "-i", str(VIDEO), "-vf",
        "blackdetect=d=1.2:pix_th=0.08", "-an", "-f", "null", "-"
    ])
    black_events = re.findall(r"black_start:([0-9.]+) black_end:([0-9.]+) black_duration:([0-9.]+)", black_log)
    long_black = [float(x[2]) for x in black_events if float(x[2]) >= 1.2]
    if long_black:
        raise RuntimeError(f"Unexpected long black frames detected: {long_black}")

    audio_log = run([
        "ffmpeg", "-hide_banner", "-i", str(VIDEO), "-vn", "-af",
        "silencedetect=noise=-48dB:d=3", "-f", "null", "-"
    ])
    silence_events = re.findall(r"silence_start:([0-9.]+).*?silence_end:([0-9.]+)", audio_log, re.S)
    long_silences = [
        {"start": float(a), "end": float(b), "duration": round(float(b)-float(a), 3)}
        for a, b in silence_events if float(b)-float(a) >= 3
    ]
    if long_silences:
        raise RuntimeError(f"Unexpected audio gaps of 3 seconds or longer: {long_silences}")

    vol_log = run([
        "ffmpeg", "-hide_banner", "-i", str(VIDEO), "-vn", "-af",
        "volumedetect", "-f", "null", "-"
    ])
    mean_match = re.search(r"mean_volume:\s*(-?[0-9.]+) dB", vol_log)
    peak_match = re.search(r"max_volume:\s*(-?[0-9.]+) dB", vol_log)
    mean_db = float(mean_match.group(1)) if mean_match else None
    peak_db = float(peak_match.group(1)) if peak_match else None
    if mean_db is None or peak_db is None:
        raise RuntimeError("Could not measure audio levels.")
    if mean_db < -28:
        raise RuntimeError(f"Audio mean level is too low: {mean_db} dB")
    if peak_db > -0.2:
        raise RuntimeError(f"Audio peak is too close to clipping: {peak_db} dB")

    # Extract one midpoint frame per scene for a human-readable visual review.
    thumbs = []
    for i in range(6):
        t = min(i * 4 + 2, duration - 0.25)
        target = WORK / f"qc-scene-{i+1}.jpg"
        subprocess.run([
            "ffmpeg", "-y", "-ss", f"{t:.3f}", "-i", str(VIDEO),
            "-frames:v", "1", "-vf", "scale=270:480", "-q:v", "3", str(target)
        ], check=True, capture_output=True)
        im = Image.open(target).convert("RGB")
        thumbs.append(im)

    canvas = Image.new("RGB", (270 * 3, 510 * 2), "#101b14")
    draw = ImageDraw.Draw(canvas)
    for i, im in enumerate(thumbs):
        x, y = (i % 3) * 270, (i // 3) * 510
        canvas.paste(im, (x, y))
        draw.rectangle((x, y + 480, x + 270, y + 510), fill="#101b14")
        draw.text((x + 12, y + 488), f"SCENE {i+1}", fill="#e6d3a0")
    canvas.save(SHEET, quality=92)

    result = {
        "status": "passed",
        "duration_seconds": round(duration, 3),
        "video": {"codec": video.get("codec_name"), "width": video.get("width"), "height": video.get("height")},
        "audio": {"codec": audio.get("codec_name"), "sample_rate": audio.get("sample_rate"),
                  "channels": audio.get("channels"), "mean_volume_db": mean_db, "peak_volume_db": peak_db},
        "long_black_frames": long_black,
        "long_audio_silences": long_silences,
        "visual_review_sheet": str(SHEET.relative_to(ROOT)),
        "note": "Automated checks cannot judge whether footage is editorially appropriate, Persian typography is attractive, or narration sounds natural. Human visual and listening review remains mandatory."
    }
    REPORT.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Quality gate failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
