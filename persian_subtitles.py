#!/usr/bin/env python3
"""Build validated ASS subtitle tracks for Persian vertical reels.

This module deliberately does not publish or fetch assets. libass/FFmpeg performs
Arabic-script shaping at render time; use an installed Persian-capable font.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

TIME_RE = re.compile(r"^\d{1,2}:\d{2}:\d{2}[.,]\d{2}$")


def ass_time(seconds: float) -> str:
    if seconds < 0:
        raise ValueError("Subtitle times cannot be negative")
    centis = round(seconds * 100)
    h, rem = divmod(centis, 360000)
    m, rem = divmod(rem, 6000)
    s, cs = divmod(rem, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def ass_escape(value: str) -> str:
    # ASS uses braces for override tags; escape user-provided braces.
    return value.replace("\\", "／").replace("{", "｛").replace("}", "｝").replace("\n", "\\N")


def validate_cues(cues: Any, total_duration: float) -> list[dict[str, Any]]:
    if not isinstance(cues, list) or not cues:
        raise ValueError("manifest must contain a non-empty 'subtitles' list")
    clean = []
    previous_start = -1.0
    previous_end = -1.0
    for index, cue in enumerate(cues, 1):
        if not isinstance(cue, dict):
            raise ValueError(f"subtitle #{index} must be an object")
        start, end, text = cue.get("start"), cue.get("end"), cue.get("text")
        if not isinstance(start, (int, float)) or not isinstance(end, (int, float)):
            raise ValueError(f"subtitle #{index}: start/end must be numeric seconds")
        if not isinstance(text, str) or not text.strip():
            raise ValueError(f"subtitle #{index}: text is empty")
        if start < 0 or end <= start or end > total_duration + 0.05:
            raise ValueError(f"subtitle #{index}: invalid timing ({start}, {end})")
        if start < previous_start:
            raise ValueError(f"subtitle #{index}: cues must be ordered by start time")
        if start < previous_end:
            raise ValueError(f"subtitle #{index}: overlaps previous cue")
        if len(text) > 110:
            raise ValueError(f"subtitle #{index}: keep each cue at 110 characters or fewer")
        clean.append({"start": float(start), "end": float(end), "text": text.strip()})
        previous_start = float(start)
        previous_end = float(end)
    return clean


def build_ass(cues: list[dict[str, Any]], font: str = "Vazirmatn",
              font_size: int = 58) -> str:
    if not font.strip() or font_size < 24 or font_size > 84:
        raise ValueError("font must be set and font_size must be between 24 and 84")
    header = f"""[Script Info]
Title: Attari Behesht Persian Captions
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Persian,{font},{font_size},&H00FFFFFF,&H000000FF,&HCC17130D,&H88000000,0,0,0,0,100,100,0,0,1,2,0,2,90,90,250,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    for cue in cues:
        lines.append(
            f"Dialogue: 0,{ass_time(cue['start'])},{ass_time(cue['end'])},"
            f"Persian,,0,0,0,,{{\\an2\\q2}}{ass_escape(cue['text'])}"
        )
    return header + "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--font", default="Vazirmatn")
    parser.add_argument("--font-size", type=int, default=58)
    args = parser.parse_args()

    manifest_path = args.manifest.resolve()
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    duration = data.get("duration")
    if not isinstance(duration, (int, float)) or duration <= 0:
        raise SystemExit("manifest requires positive numeric 'duration' in seconds")
    cues = validate_cues(data.get("subtitles"), float(duration))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(build_ass(cues, args.font, args.font_size), encoding="utf-8")
    print(f"OK: wrote {len(cues)} Persian subtitle cues to {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
