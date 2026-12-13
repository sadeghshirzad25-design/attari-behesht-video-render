#!/usr/bin/env python3
"""Generate a Persian voice-over MP3 with the free Edge Read Aloud endpoint.

This uses the community edge-tts package; it is not the official Azure Speech API.
Network availability and service behavior can change.
"""
from __future__ import annotations

import argparse
import asyncio
import sys
from pathlib import Path

VOICES = {
    "fa-IR-FaridNeural": "male",
    "fa-IR-DilaraNeural": "female",
}


def validate_text(text: str) -> str:
    cleaned = text.strip()
    if not cleaned:
        raise ValueError("Voice-over text must not be empty.")
    if len(cleaned) > 5000:
        raise ValueError("Voice-over text must be 5000 characters or fewer.")
    if not any("\u0600" <= char <= "\u06ff" for char in cleaned):
        raise ValueError("Text must contain Persian/Arabic-script characters.")
    return cleaned


async def synthesize(text: str, voice: str, output: Path, rate: str, pitch: str) -> None:
    try:
        import edge_tts
    except ImportError as exc:
        raise RuntimeError(
            "Missing dependency. Install it with: pip install -r requirements-voice.txt"
        ) from exc

    output.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await communicate.save(str(output))
    if not output.is_file() or output.stat().st_size < 1000:
        raise RuntimeError("Voice service returned an empty or unexpectedly small audio file.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--text")
    source.add_argument("--text-file", type=Path)
    parser.add_argument("--voice", choices=sorted(VOICES), default="fa-IR-FaridNeural")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--rate", default="+0%")
    parser.add_argument("--pitch", default="+0Hz")
    args = parser.parse_args()

    try:
        text = args.text if args.text is not None else args.text_file.read_text(encoding="utf-8")
        text = validate_text(text)
        if args.output.suffix.lower() != ".mp3":
            raise ValueError("Output filename must end in .mp3.")
        asyncio.run(synthesize(text, args.voice, args.output, args.rate, args.pitch))
    except (OSError, ValueError, RuntimeError) as exc:
        print(f"Voice generation error: {exc}", file=sys.stderr)
        return 1

    print(f"Voice-over saved: {args.output.resolve()} ({args.voice})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
