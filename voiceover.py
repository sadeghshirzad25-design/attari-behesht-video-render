#!/usr/bin/env python3
"""Generate Persian speech using the community Edge TTS client."""
from __future__ import annotations

import argparse
import asyncio
from pathlib import Path

VOICES = ("fa-IR-FaridNeural", "fa-IR-DilaraNeural")
MAX_TEXT_LENGTH = 5000


def validate_text(value: str) -> str:
    if not isinstance(value, str):
        raise ValueError("Text must be a string.")
    cleaned = " ".join(value.split())
    if not cleaned:
        raise ValueError("Text cannot be empty.")
    if len(cleaned) > MAX_TEXT_LENGTH:
        raise ValueError(f"Text must be {MAX_TEXT_LENGTH} characters or fewer.")
    if not any("\u0600" <= char <= "\u06ff" for char in cleaned):
        raise ValueError("Text must contain Persian or Arabic-script characters.")
    return cleaned


async def synthesize(text: str, voice: str, output: Path, rate: str, volume: str) -> None:
    # Keep Edge TTS optional for the renderer's core test and render dependencies.
    try:
        import edge_tts
    except ImportError as exc:
        raise RuntimeError(
            "Persian voice generation requires the optional package in requirements-voice.txt."
        ) from exc

    output.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(
        text=text,
        voice=voice,
        rate=rate,
        volume=volume,
    )
    await communicate.save(str(output))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--text", required=True)
    parser.add_argument("--voice", choices=VOICES, default=VOICES[0])
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--rate", default="-5%")
    parser.add_argument("--volume", default="+0%")
    args = parser.parse_args()
    try:
        text = validate_text(args.text)
    except ValueError as exc:
        parser.error(str(exc))
    asyncio.run(synthesize(text, args.voice, args.output, args.rate, args.volume))
    if not args.output.is_file() or args.output.stat().st_size < 1024:
        raise RuntimeError("Speech service returned an empty or unexpectedly small audio file.")
    print(f"Generated Persian voice-over: {args.output.resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
