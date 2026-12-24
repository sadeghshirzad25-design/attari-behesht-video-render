#!/usr/bin/env python3
"""Generate a timed Farid/Dilara Persian dialogue mix for AVICENNA-QA-01."""
from __future__ import annotations
import argparse, asyncio, json, shutil, subprocess, tempfile
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent
VOICES = {"fa-IR-FaridNeural", "fa-IR-DilaraNeural"}

def probe_duration(path: Path) -> float:
    raw = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ], text=True).strip()
    return float(raw)

async def synthesize(text: str, voice: str, path: Path) -> None:
    await edge_tts.Communicate(text=text, voice=voice, rate="-4%", volume="+0%").save(str(path))

async def main_async(manifest: Path, output: Path) -> None:
    data = json.loads(manifest.read_text(encoding="utf-8"))
    lines = data.get("lines")
    if not isinstance(lines, list) or not lines:
        raise ValueError("dialogue JSON must contain a non-empty lines array")
    for line in lines:
        if line.get("speaker") not in VOICES or not isinstance(line.get("text"), str):
            raise ValueError("Each line needs an approved Farid or Dilara voice and text")
        if float(line.get("start", -1)) < 0:
            raise ValueError("Dialogue start times must be non-negative")
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg or not shutil.which("ffprobe"):
        raise RuntimeError("FFmpeg and ffprobe are required")

    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="attari-voices-") as tmp:
        tmpdir = Path(tmp)
        clips = []
        for i, line in enumerate(lines):
            clip = tmpdir / f"line-{i:02d}.mp3"
            await synthesize(line["text"], line["speaker"], clip)
            duration = probe_duration(clip)
            start = float(line["start"])
            next_start = float(lines[i+1]["start"]) if i+1 < len(lines) else 50.0
            slot = max(0.5, next_start - start - 0.18)
            tempo = max(1.0, duration / slot)
            if tempo > 1.25:
                raise RuntimeError(
                    f"Dialogue line {i+1} is too long ({duration:.2f}s for {slot:.2f}s slot). "
                    "Shorten its text or adjust the subtitle timing."
                )
            clips.append((clip, start, tempo))

        inputs = []
        filters = []
        labels = []
        for i, (clip, start, tempo) in enumerate(clips):
            inputs += ["-i", str(clip)]
            label = f"a{i}"
            delay = round(start * 1000)
            filters.append(
                f"[{i}:a]atempo={tempo:.4f},adelay={delay}|{delay},"
                f"aresample=48000[{label}]"
            )
            labels.append(f"[{label}]")
        filters.append(
            "".join(labels) +
            f"amix=inputs={len(clips)}:duration=longest:normalize=0,"
            "loudnorm=I=-16:TP=-1.5:LRA=11,apad[out]"
        )
        command = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y", *inputs,
                   "-filter_complex", ";".join(filters), "-map", "[out]",
                   "-t", "50", "-c:a", "libmp3lame", "-b:a", "192k", str(output)]
        subprocess.run(command, check=True)
    if not output.is_file() or output.stat().st_size < 1024:
        raise RuntimeError("Voice mix was not created correctly")
    print(f"Generated dialogue mix: {output}")

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path, default=ROOT / "dialogue.json")
    parser.add_argument("--output", type=Path, default=ROOT / "assets/avicenna/voiceover-mix.mp3")
    args = parser.parse_args()
    asyncio.run(main_async(args.manifest, args.output))

if __name__ == "__main__":
    main()
