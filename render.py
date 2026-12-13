#!/usr/bin/env python3
"""Render a vertical video from a manifest using FFmpeg."""
from __future__ import annotations
import argparse, json, shutil, subprocess, sys, tempfile
from pathlib import Path
from typing import Any

WIDTH, HEIGHT, FPS = 1080, 1920, 30

class ManifestError(ValueError):
    pass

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
    root, validated = path.parent, []
    for i, item in enumerate(images):
        if not isinstance(item, dict) or not isinstance(item.get("path"), str):
            raise ManifestError(f"images[{i}].path must be a string.")
        try:
            duration = float(item.get("duration", 4))
        except (TypeError, ValueError) as exc:
            raise ManifestError(f"images[{i}].duration must be numeric.") from exc
        if not 0.5 <= duration <= 30:
            raise ManifestError(f"images[{i}].duration must be between 0.5 and 30 seconds.")
        asset = (root / item["path"]).resolve()
        if not asset.is_relative_to(root) or not asset.is_file():
            raise ManifestError(f"Invalid or missing image: {item['path']}")
        validated.append({"path": asset, "duration": duration})
    audio_value = data.get("audio")
    audio = None
    if audio_value is not None:
        if not isinstance(audio_value, str):
            raise ManifestError("'audio' must be a relative path string.")
        audio = (root / audio_value).resolve()
        if not audio.is_relative_to(root) or not audio.is_file():
            raise ManifestError("Invalid or missing audio file.")
    return {"images": validated, "audio": audio, "motion": motion}

def build_video(manifest_path: Path, output_path: Path, ffmpeg: str = "ffmpeg") -> None:
    job = load_manifest(manifest_path)
    if shutil.which(ffmpeg) is None:
        raise RuntimeError(f"FFmpeg executable not found: {ffmpeg}")
    output_path = output_path.resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    total = sum(x["duration"] for x in job["images"])
    with tempfile.TemporaryDirectory(prefix="attari-render-") as td:
        concat = Path(td) / "images.txt"
        lines = []
        for item in job["images"]:
            p = str(item["path"]).replace("'", "'\\''")
            lines += [f"file '{p}'", f"duration {item['duration']:.3f}"]
        last = str(job["images"][-1]["path"]).replace("'", "'\\''")
        lines.append(f"file '{last}'")
        concat.write_text("\n".join(lines) + "\n", encoding="utf-8")
        cmd = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
               "-f", "concat", "-safe", "0", "-i", str(concat)]
        if job["audio"] is not None:
            cmd += ["-i", str(job["audio"])]
        vf = f"fps={FPS},scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,crop={WIDTH}:{HEIGHT},setsar=1"
        if job["motion"] in {"push_in", "pull_out"}:
            z = ("min(1+0.08*on/({FPS}*4),1.08)" if job["motion"] == "push_in"
                 else "max(1.08-0.08*on/({FPS}*4),1.0)").format(FPS=FPS)
            vf += (f",zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
                   f"d=1:s={WIDTH}x{HEIGHT}:fps={FPS}")
        vf += ",format=yuv420p"
        cmd += ["-vf", vf, "-t", f"{total:.3f}", "-c:v", "libx264",
                "-preset", "veryfast", "-crf", "21", "-movflags", "+faststart"]
        if job["audio"] is not None:
            cmd += ["-map", "0:v:0", "-map", "1:a:0",
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,apad",
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest"]
        else:
            cmd += ["-an"]
        cmd.append(str(output_path))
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
