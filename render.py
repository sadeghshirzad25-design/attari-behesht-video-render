#!/usr/bin/env python3
"""Assemble local image/audio assets into a vertical MP4 using FFmpeg."""
from __future__ import annotations
import argparse, json, shutil, subprocess, sys, tempfile
from pathlib import Path
from typing import Any

WIDTH, HEIGHT, FPS = 1080, 1920, 30

class ManifestError(ValueError):
    """Invalid manifest or unsafe asset path."""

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
    motion = data.get("motion", "push_in")
    if motion not in {"push_in", "pull_out", "static"}:
        raise ManifestError("'motion' must be push_in, pull_out, or static.")
    root, validated = manifest_path.parent, []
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
        if not asset.is_relative_to(root) or not asset.is_file():
            raise ManifestError(f"Image is missing or outside the manifest directory: {item['path']}")
        validated.append({"path": asset, "duration": duration})
    audio_value, audio = data.get("audio"), None
    if audio_value is not None:
        if not isinstance(audio_value, str):
            raise ManifestError("'audio' must be a relative path string.")
        audio = (root / audio_value).resolve()
        if not audio.is_relative_to(root) or not audio.is_file():
            raise ManifestError("Audio is missing or outside the manifest directory.")
    subtitles_value, subtitles = data.get("subtitles"), None
    if subtitles_value is not None:
        if not isinstance(subtitles_value, str) or not subtitles_value.lower().endswith(".ass"):
            raise ManifestError("'subtitles' must be a relative .ass subtitle file.")
        subtitles = (root / subtitles_value).resolve()
        if not subtitles.is_relative_to(root) or not subtitles.is_file():
            raise ManifestError("Subtitle file is missing or outside the manifest directory.")
    fonts_value, fonts_dir = data.get("fonts_dir"), None
    if fonts_value is not None:
        if not isinstance(fonts_value, str):
            raise ManifestError("'fonts_dir' must be a relative directory path.")
        fonts_dir = (root / fonts_value).resolve()
        if not fonts_dir.is_relative_to(root) or not fonts_dir.is_dir():
            raise ManifestError("Font directory is missing or outside the manifest directory.")
    return {"images": validated, "audio": audio, "motion": motion,
            "subtitles": subtitles, "fonts_dir": fonts_dir}

def build_video(manifest_path: Path, output_path: Path, ffmpeg: str = "ffmpeg") -> None:
    job = load_manifest(manifest_path)
    if shutil.which(ffmpeg) is None:
        raise RuntimeError(f"FFmpeg executable not found: {ffmpeg}")
    output_path = output_path.resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    total_duration = sum(item["duration"] for item in job["images"])
    with tempfile.TemporaryDirectory(prefix="attari-render-") as temp_dir:
        concat_file = Path(temp_dir) / "images.txt"
        lines = []
        for item in job["images"]:
            escaped = str(item["path"]).replace("'", "'\\''")
            lines += [f"file '{escaped}'", f"duration {item['duration']:.3f}"]
        last = str(job["images"][-1]["path"]).replace("'", "'\\''")
        lines.append(f"file '{last}'")
        concat_file.write_text("\n".join(lines) + "\n", encoding="utf-8")
        command = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
                   "-f", "concat", "-safe", "0", "-i", str(concat_file)]
        if job["audio"] is not None:
            command += ["-i", str(job["audio"])]
        vf = f"fps={FPS},scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,crop={WIDTH}:{HEIGHT},setsar=1"
        if job["motion"] in {"push_in", "pull_out"}:
            z = ("min(1+0.08*on/(" + str(FPS) + "*4),1.08)" if job["motion"] == "push_in"
                 else "max(1.08-0.08*on/(" + str(FPS) + "*4),1.0)")
            vf += f",zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={WIDTH}x{HEIGHT}:fps={FPS}"
        if job["subtitles"] is not None:
            # FFmpeg subtitles filter uses ':' as an option separator.
            subtitle_path = str(job["subtitles"]).replace("\\", "/").replace(":", r"\\:")
            subtitle_filter = f"subtitles=filename='{subtitle_path}'"
            if job["fonts_dir"] is not None:
                fonts_path = str(job["fonts_dir"]).replace("\\", "/").replace(":", r"\\:")
                subtitle_filter += f":fontsdir='{fonts_path}'"
            vf += "," + subtitle_filter
        vf += ",format=yuv420p"
        command += ["-vf", vf, "-t", f"{total_duration:.3f}",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
                    "-movflags", "+faststart"]
        if job["audio"] is not None:
            command += ["-map", "0:v:0", "-map", "1:a:0",
                        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,apad",
                        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest"]
        else:
            command += ["-an"]
        command.append(str(output_path))
        if subprocess.run(command, check=False).returncode:
            raise RuntimeError("FFmpeg render failed.")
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
