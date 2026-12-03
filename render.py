#!/usr/bin/env python3
"""Assemble local image/audio assets into a vertical MP4 using FFmpeg."""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any


WIDTH = 1080
HEIGHT = 1920
FPS = 30


class ManifestError(ValueError):
    """Raised when a render manifest is invalid or references unsafe files."""


def load_manifest(manifest_path: Path) -> dict[str, Any]:
    manifest_path = manifest_path.resolve()
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ManifestError(f"Cannot read manifest: {exc}") from exc

    if not isinstance(data, dict):
        raise ManifestError("Manifest must be a JSON object.")

    images = data.get("images")
    if not isinstance(images, list) or not images:
        raise ManifestError("'images' must be a non-empty array.")

    root = manifest_path.parent
    validated: list[dict[str, Any]] = []
    for index, item in enumerate(images):
        if not isinstance(item, dict) or not isinstance(item.get("path"), str):
            raise ManifestError(f"images[{index}].path must be a string.")
        try:
            duration = float(item.get("duration", 4))
        except (TypeError, ValueError) as exc:
            raise ManifestError(f"images[{index}].duration must be numeric.") from exc
        if not 0.5 <= duration <= 30:
            raise ManifestError(f"images[{index}].duration must be between 0.5 and 30 seconds.")

        asset = (root / item["path"]).resolve()
        if not asset.is_relative_to(root):
            raise ManifestError(f"Image path escapes the manifest directory: {item['path']}")
        if not asset.is_file():
            raise ManifestError(f"Image file does not exist: {item['path']}")
        validated.append({"path": asset, "duration": duration})

    audio_value = data.get("audio")
    audio: Path | None = None
    if audio_value is not None:
        if not isinstance(audio_value, str):
            raise ManifestError("'audio' must be a relative path string.")
        audio = (root / audio_value).resolve()
        if not audio.is_relative_to(root):
            raise ManifestError("Audio path escapes the manifest directory.")
        if not audio.is_file():
            raise ManifestError(f"Audio file does not exist: {audio_value}")

    return {"images": validated, "audio": audio}


def build_video(manifest_path: Path, output_path: Path, ffmpeg: str = "ffmpeg") -> None:
    job = load_manifest(manifest_path)
    if shutil.which(ffmpeg) is None:
        raise RuntimeError(f"FFmpeg executable not found: {ffmpeg}")

    output_path = output_path.resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    total_duration = sum(item["duration"] for item in job["images"])

    with tempfile.TemporaryDirectory(prefix="attari-render-") as temp_dir:
        concat_file = Path(temp_dir) / "images.txt"
        lines: list[str] = []
        for item in job["images"]:
            escaped = str(item["path"]).replace("'", "'\\''")
            lines.append(f"file '{escaped}'")
            lines.append(f"duration {item['duration']:.3f}")
        last_path = str(job["images"][-1]["path"]).replace("'", "'\\''")
        lines.append(f"file '{last_path}'")
        concat_file.write_text("\n".join(lines) + "\n", encoding="utf-8")

        command = [
            ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
            "-f", "concat", "-safe", "0", "-i", str(concat_file),
        ]
        if job["audio"] is not None:
            command += ["-i", str(job["audio"])]

        command += [
            "-vf", f"fps={FPS},scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,"
                   f"crop={WIDTH}:{HEIGHT},setsar=1,format=yuv420p",
            "-t", f"{total_duration:.3f}",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
            "-movflags", "+faststart",
        ]
        if job["audio"] is not None:
            command += [
                "-map", "0:v:0", "-map", "1:a:0", "-af", "apad",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
            ]
        else:
            command += ["-an"]
        command.append(str(output_path))

        completed = subprocess.run(command, check=False)
        if completed.returncode != 0:
            raise RuntimeError(f"FFmpeg failed with exit code {completed.returncode}.")
    if not output_path.is_file() or output_path.stat().st_size == 0:
        raise RuntimeError("FFmpeg did not produce a non-empty output file.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    try:
        build_video(args.manifest, args.output, args.ffmpeg)
    except (ManifestError, RuntimeError, OSError) as exc:
        print(f"Render error: {exc}", file=sys.stderr)
        return 1
    print(f"Rendered: {args.output.resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
