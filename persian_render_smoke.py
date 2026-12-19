#!/usr/bin/env python3
"""Render a small Persian subtitle sample with the local FFmpeg/libass build.

This verifies that FFmpeg can load the subtitles filter, read the ASS file,
resolve the selected font directory, and produce a playable MP4. It cannot
automatically certify glyph shaping or RTL appearance: inspect the MP4 visually.
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from persian_subtitles import build_ass, validate_cues


SAMPLE_CUES = [
    {"start": 0.3, "end": 2.4, "text": "فارسیِ پیوسته؛ عطاری بهشت"},
    {"start": 2.5, "end": 4.8, "text": "می‌خواهیم اتصال حروف و نیم‌فاصله را بررسی کنیم."},
    {"start": 4.9, "end": 7.5, "text": "اعداد فارسی: ۱۲۳۴۵۶۷۸۹۰"},
]


def run(command: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(command, text=True, capture_output=True, check=False)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("persian-subtitle-smoke.mp4"))
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--font", default="Vazirmatn")
    parser.add_argument("--fonts-dir", type=Path)
    args = parser.parse_args()

    ffmpeg = shutil.which(args.ffmpeg)
    if not ffmpeg:
        print(f"ERROR: FFmpeg executable not found: {args.ffmpeg}", file=sys.stderr)
        return 2

    filters = run([ffmpeg, "-hide_banner", "-filters"])
    if filters.returncode or " subtitles " not in filters.stdout:
        print("ERROR: this FFmpeg build does not expose the subtitles filter.", file=sys.stderr)
        print(filters.stderr, file=sys.stderr)
        return 2

    fonts_dir = args.fonts_dir.resolve() if args.fonts_dir else None
    if fonts_dir is not None:
        if not fonts_dir.is_dir():
            print(f"ERROR: fonts directory does not exist: {fonts_dir}", file=sys.stderr)
            return 2
        if not any(p.suffix.lower() in {".ttf", ".otf", ".ttc"} for p in fonts_dir.iterdir()):
            print(f"ERROR: no TTF/OTF/TTC font files found in: {fonts_dir}", file=sys.stderr)
            return 2

    cues = validate_cues(SAMPLE_CUES, 7.5)
    ass_text = build_ass(cues, font=args.font, font_size=58)
    args.output = args.output.resolve()
    args.output.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="attari-persian-smoke-") as tmp:
        ass_path = Path(tmp) / "sample.ass"
        ass_path.write_text(ass_text, encoding="utf-8")
        ass_filter_path = str(ass_path).replace("\\", "/").replace(":", r"\\:")
        vf = f"subtitles=filename='{ass_filter_path}'"
        if fonts_dir is not None:
            font_filter_path = str(fonts_dir).replace("\\", "/").replace(":", r"\\:")
            vf += f":fontsdir='{font_filter_path}'"

        command = [
            ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
            "-f", "lavfi", "-i", "color=c=0x202020:s=1080x1920:r=30:d=7.5",
            "-vf", vf, "-t", "7.5", "-an", "-c:v", "libx264",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(args.output),
        ]
        result = run(command)
        if result.returncode:
            print("ERROR: FFmpeg could not render the Persian subtitle sample.", file=sys.stderr)
            print(result.stderr, file=sys.stderr)
            return 1

    if not args.output.is_file() or args.output.stat().st_size < 1024:
        print("ERROR: FFmpeg did not produce a valid-sized MP4.", file=sys.stderr)
        return 1

    print(f"OK: rendered sample to {args.output}")
    print("MANUAL CHECK REQUIRED: open the MP4 and verify joined Persian letters, RTL order,")
    print("half-space, punctuation, line placement, and the selected font.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
