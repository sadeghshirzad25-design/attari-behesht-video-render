#!/usr/bin/env python3
"""Render a vertical video from a manifest using FFmpeg."""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

from captions import create_caption_overlays

WIDTH, HEIGHT, FPS = 1080, 1920, 30


class ManifestError(ValueError):
    pass


def _safe_asset(root: Path, value: Any, label: str) -> Path:
    if not isinstance(value, str) or not value:
        raise ManifestError(f"{label} must be a relative path string.")
    asset = (root / value).resolve()
    if not asset.is_relative_to(root) or not asset.is_file():
        raise ManifestError(f"Invalid or missing {label}: {value}")
    return asset


def load_manifest(path: Path) -> dict[str, Any]:
    path = path.resolve()
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ManifestError(f"Cannot read manifest: {exc}") from exc
    if not isinstance(data, dict):
        raise ManifestError("Manifest must be a JSON object.")
    images = data.get("images")
    if not isinstance(images, list) or not images:
        raise ManifestError("'images' must be a non-empty array.")
    motion = data.get("motion", "push_in")
    if motion not in {"push_in", "pull_out", "static"}:
        raise ManifestError("'motion' must be push_in, pull_out, or static.")
    root = path.parent.resolve()
    validated_images = []
    for index, item in enumerate(images):
        if not isinstance(item, dict):
            raise ManifestError(f"images[{index}] must be an object.")
        try:
            duration = float(item.get("duration", 4))
        except (TypeError, ValueError) as exc:
            raise ManifestError(f"images[{index}].duration must be numeric.") from exc
        if not 0.5 <= duration <= 30:
            raise ManifestError(f"images[{index}].duration must be between 0.5 and 30 seconds.")
        validated_images.append({
            "path": _safe_asset(root, item.get("path"), f"images[{index}].path"),
            "duration": duration,
        })

    audio = None
    if data.get("audio") is not None:
        audio = _safe_asset(root, data["audio"], "audio")

    captions = data.get("captions", [])
    if not isinstance(captions, list):
        raise ManifestError("'captions' must be an array.")
    validated_captions = []
    total = sum(item["duration"] for item in validated_images)
    for index, item in enumerate(captions):
        if not isinstance(item, dict) or not isinstance(item.get("text"), str):
            raise ManifestError(f"captions[{index}] must contain text.")
        text = " ".join(item["text"].split())
        if not text or len(text) > 180:
            raise ManifestError(f"captions[{index}].text must contain 1-180 characters.")
        try:
            start = float(item["start"])
            duration = float(item["duration"])
        except (KeyError, TypeError, ValueError) as exc:
            raise ManifestError(f"captions[{index}] needs numeric start and duration.") from exc
        if start < 0 or duration <= 0 or start + duration > total + 0.001:
            raise ManifestError(f"captions[{index}] timing must fit within the video.")
        validated_captions.append({"text": text, "start": start, "duration": duration})

    return {
        "images": validated_images,
        "audio": audio,
        "motion": motion,
        "captions": validated_captions,
        "font": data.get("font"),
    }


def build_video(manifest_path: Path, output_path: Path, ffmpeg: str = "ffmpeg") -> None:
    job = load_manifest(manifest_path)
    if shutil.which(ffmpeg) is None:
        raise RuntimeError(f"FFmpeg executable not found: {ffmpeg}")
    output_path = output_path.resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    total = sum(item["duration"] for item in job["images"])

    with tempfile.TemporaryDirectory(prefix="attari-render-") as temp:
        temp_dir = Path(temp)
        concat = temp_dir / "images.txt"
        lines = []
        for item in job["images"]:
            escaped = str(item["path"]).replace("'", "'\\''")
            lines.extend([f"file '{escaped}'", f"duration {item['duration']:.3f}"])
        last = str(job["images"][-1]["path"]).replace("'", "'\\''")
        lines.append(f"file '{last}'")
        concat.write_text("\n".join(lines) + "\n", encoding="utf-8")

        cmd = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
               "-f", "concat", "-safe", "0", "-i", str(concat)]
        audio_index = None
        if job["audio"] is not None:
            audio_index = 1
            cmd += ["-i", str(job["audio"])]

        base_filter = (
            f"fps={FPS},scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,"
            f"crop={WIDTH}:{HEIGHT},setsar=1"
        )
        if job["motion"] in {"push_in", "pull_out"}:
            if job["motion"] == "push_in":
                zoom = f"min(1+0.08*on/({FPS}*4),1.08)"
            else:
                zoom = f"max(1.08-0.08*on/({FPS}*4),1.0)"
            base_filter += (
                f",zoompan=z='{zoom}':x='iw/2-(iw/zoom/2)':"
                f"y='ih/2-(ih/zoom/2)':d=1:s={WIDTH}x{HEIGHT}:fps={FPS}"
            )

        if job["captions"]:
            overlays = create_caption_overlays(
                job["captions"], temp_dir, font_path=job["font"]
            )
            filter_parts = [f"[0:v]{base_filter}[base0]"]
            previous = "base0"
            for index, (overlay_path, start, duration) in enumerate(overlays):
                input_index = 2 + index if audio_index is not None else 1 + index
                cmd += ["-loop", "1", "-framerate", str(FPS), "-i", str(overlay_path)]
                next_label = f"base{index + 1}"
                enable = f"between(t,{start:.3f},{start + duration:.3f})"
                filter_parts.append(
                    f"[{input_index}:v]format=rgba[cap{index}];"
                    f"[{previous}][cap{index}]overlay=(W-w)/2:H-h-260:"
                    f"enable='{enable}'[{next_label}]"
                )
                previous = next_label
            cmd += ["-filter_complex", ";".join(filter_parts), "-map", f"[{previous}]"]
        else:
            cmd += ["-vf", base_filter]

        if audio_index is not None:
            cmd += ["-map", f"{audio_index}:a:0", "-af",
                    "loudnorm=I=-16:TP=-1.5:LRA=11,apad",
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000"]
        else:
            cmd += ["-an"]

        cmd += ["-t", f"{total:.3f}", "-c:v", "libx264", "-preset", "veryfast",
                "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                str(output_path)]
        result = subprocess.run(cmd, check=False)
        if result.returncode:
            raise RuntimeError(f"FFmpeg failed with exit code {result.returncode}.")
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
