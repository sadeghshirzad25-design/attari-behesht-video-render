#!/usr/bin/env python3
"""Generate Persian speech using the community Edge TTS client."""
from __future__ import annotations

import argparse
import asyncio
from pathlib import Path

import edge_tts


async def synthesize(text: str, voice: str, output: Path, rate: str, volume: str) -> None:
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
    parser.add_argument("--voice", choices=("fa-IR-FaridNeural", "fa-IR-DilaraNeural"),
                        default="fa-IR-FaridNeural")
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--rate", default="-5%")
    parser.add_argument("--volume", default="+0%")
    args = parser.parse_args()
    if not args.text.strip():
        parser.error("--text cannot be empty")
    asyncio.run(synthesize(args.text.strip(), args.voice, args.output, args.rate, args.volume))
    if not args.output.is_file() or args.output.stat().st_size < 1024:
        raise RuntimeError("Speech service returned an empty or unexpectedly small audio file.")
    print(f"Generated Persian voice-over: {args.output.resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
