#!/usr/bin/env python3
"""Render the production Sette Zaruriye ASS captions on a vertical test plate.

This checks the exact approved caption file with the CI FFmpeg/libass/font stack.
It does not certify visual correctness; the uploaded MP4 must still be reviewed.
"""
from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
from pathlib import Path


def ass_time(value: str) -> float:
    h, m, rest = value.split(":")
    s, centis = rest.split(".")
    return int(h) * 3600 + int(m) * 60 + int(s) + int(centis) / 100


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ass", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--fonts-dir", type=Path, required=True)
    args = parser.parse_args()

    ffmpeg = shutil.which(args.ffmpeg)
    if not ffmpeg:
        print(f"ERROR: FFmpeg not found: {args.ffmpeg}", file=sys.stderr)
        return 2
    if not args.ass.is_file():
        print(f"ERROR: ASS file not found: {args.ass}", file=sys.stderr)
        return 2
    if not args.fonts_dir.is_dir() or not any(
        p.suffix.lower() in {".ttf", ".otf", ".ttc"} for p in args.fonts_dir.rglob("*")
    ):
        print(f"ERROR: no font files found under {args.fonts_dir}", file=sys.stderr)
        return 2

    ass_text = args.ass.read_text(encoding="utf-8-sig")
    if "[Events]" not in ass_text or "Dialogue:" not in ass_text:
        print("ERROR: ASS file has no dialogue events", file=sys.stderr)
        return 2
    end_times = re.findall(
        r"^Dialogue:\s*[^,]*,([^,]+),([^,]+),",
        ass_text,
        flags=re.MULTILINE,
    )
    if not end_times:
        print("ERROR: no timed Dialogue events found", file=sys.stderr)
        return 2
    duration = max(ass_time(end) for _, end in end_times) + 0.5

    args.output.parent.mkdir(parents=True, exist_ok=True)
    ass_path = str(args.ass.resolve()).replace("\\", "/").replace(":", r"\\:")
    fonts_path = str(args.fonts_dir.resolve()).replace("\\", "/").replace(":", r"\\:")
    vf = f"subtitles=filename='{ass_path}':fontsdir='{fonts_path}',format=yuv420p"
    cmd = [
        ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
        "-f", "lavfi", "-i", f"color=c=0x202020:s=1080x1920:r=30:d={duration:.2f}",
        "-vf", vf, "-t", f"{duration:.2f}", "-an",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(args.output),
    ]
    result = subprocess.run(cmd, text=True, capture_output=True)
    if result.returncode:
        print(result.stderr, file=sys.stderr)
        return result.returncode
    if not args.output.is_file() or args.output.stat().st_size < 1024:
        print("ERROR: output MP4 missing or unexpectedly small", file=sys.stderr)
        return 1
    print(f"OK: rendered production ASS captions ({duration:.2f}s) to {args.output}")
    print("MANUAL VISUAL REVIEW REQUIRED: check Persian glyph joins, RTL order, line placement, punctuation and font.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
