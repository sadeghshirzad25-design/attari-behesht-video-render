#!/usr/bin/env python3
"""Render mixed still/video scenes with audio and ASS captions into a vertical MP4."""
from __future__ import annotations
import argparse, json, shutil, subprocess, sys
from pathlib import Path
from typing import Any

WIDTH, HEIGHT, FPS = 1080, 1920, 30
MOTIONS = {"push_in", "pull_out", "static"}
VIDEO_EXTS = {".mp4", ".mov", ".m4v", ".mkv", ".webm"}

class ManifestError(ValueError):
    """Invalid manifest or unsafe asset path."""

def _local_file(root: Path, value: str, label: str) -> Path:
    path = (root / value).resolve()
    if not path.is_relative_to(root) or not path.is_file():
        raise ManifestError(f"{label} is missing or outside the manifest directory: {value}")
    return path

def load_manifest(manifest_path: Path) -> dict[str, Any]:
    manifest_path = manifest_path.resolve()
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ManifestError(f"Cannot read manifest: {exc}") from exc
    if not isinstance(data, dict):
        raise ManifestError("Manifest must be a JSON object.")
    scenes = data.get("scenes", data.get("images"))
    if not isinstance(scenes, list) or not scenes:
        raise ManifestError("'scenes' (or legacy 'images') must be a non-empty array.")
    default_motion = data.get("motion", "push_in")
    if default_motion not in MOTIONS:
        raise ManifestError("'motion' must be push_in, pull_out, or static.")
    root, validated = manifest_path.parent, []
    for index, item in enumerate(scenes):
        if not isinstance(item, dict) or not isinstance(item.get("path"), str):
            raise ManifestError(f"scenes[{index}].path must be a string.")
        try:
            duration = float(item.get("duration", 4))
        except (TypeError, ValueError) as exc:
            raise ManifestError(f"scenes[{index}].duration must be numeric.") from exc
        if not 0.5 <= duration <= 30:
            raise ManifestError(f"scenes[{index}].duration must be between 0.5 and 30 seconds.")
        path = _local_file(root, item["path"], f"scenes[{index}]")
        media_type = "video" if path.suffix.lower() in VIDEO_EXTS else "image"
        declared_type = item.get("type", media_type)
        if declared_type not in {"image", "video"} or declared_type != media_type:
            raise ManifestError(f"scenes[{index}].type does not match the file extension.")
        motion = item.get("motion", "static" if media_type == "video" else default_motion)
        if motion not in MOTIONS:
            raise ManifestError(f"scenes[{index}].motion must be one of {', '.join(sorted(MOTIONS))}.")
        validated.append({"path": path, "duration": duration, "motion": motion, "type": media_type})
    audio_value = data.get("audio")
    if audio_value is not None and not isinstance(audio_value, str):
        raise ManifestError("'audio' must be a relative path string.")
    audio = _local_file(root, audio_value, "Audio") if audio_value else None
    subtitles_value = data.get("subtitles")
    if subtitles_value is not None and (not isinstance(subtitles_value, str) or not subtitles_value.lower().endswith(".ass")):
        raise ManifestError("'subtitles' must be a relative .ass subtitle file.")
    subtitles = _local_file(root, subtitles_value, "Subtitle file") if subtitles_value else None
    fonts_value = data.get("fonts_dir")
    if fonts_value is not None and not isinstance(fonts_value, str):
        raise ManifestError("'fonts_dir' must be a relative directory path.")
    fonts_dir = (root / fonts_value).resolve() if fonts_value else None
    if fonts_dir is not None and (not fonts_dir.is_relative_to(root) or not fonts_dir.is_dir()):
        raise ManifestError("Font directory is missing or outside the manifest directory.")
    logo_value = data.get("logo")
    if logo_value is not None and not isinstance(logo_value, str):
        raise ManifestError("'logo' must be a relative image path string.")
    logo = _local_file(root, logo_value, "Brand logo") if logo_value else None
    return {"images": validated, "audio": audio, "motion": default_motion,
            "subtitles": subtitles, "fonts_dir": fonts_dir, "logo": logo}

def _escape_filter_path(path: Path) -> str:
    return str(path).replace("\\", "/").replace(":", r"\:").replace("'", r"\'")

def build_video(manifest_path: Path, output_path: Path, ffmpeg: str = "ffmpeg") -> None:
    job = load_manifest(manifest_path)
    if shutil.which(ffmpeg) is None:
        raise RuntimeError(f"FFmpeg executable not found: {ffmpeg}")
    output_path = output_path.resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    command = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y"]
    for scene in job["images"]:
        if scene["type"] == "video":
            command += ["-stream_loop", "-1", "-i", str(scene["path"])]
        else:
            command += ["-loop", "1", "-framerate", str(FPS), "-i", str(scene["path"])]
    audio_index = len(job["images"])
    if job["audio"] is not None:
        command += ["-i", str(job["audio"])]
    logo_index = None
    if job["logo"] is not None:
        logo_index = len(job["images"]) + (1 if job["audio"] is not None else 0)
        command += ["-loop", "1", "-framerate", str(FPS), "-i", str(job["logo"])]
    filters, labels = [], []
    for index, scene in enumerate(job["images"]):
        frames = max(1, round(scene["duration"] * FPS))
        label = f"scene{index}"
        if scene["type"] == "video":
            chain = (f"[{index}:v]fps={FPS},trim=duration={scene['duration']:.3f},"
                     f"setpts=PTS-STARTPTS,scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,"
                     f"crop={WIDTH}:{HEIGHT},setsar=1")
        else:
            chain = (f"[{index}:v]scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,"
                     f"crop={WIDTH}:{HEIGHT},setsar=1")
            motion = scene["motion"]
            if motion == "push_in":
                chain += f",zoompan=z='min(zoom+0.0008,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={WIDTH}x{HEIGHT}:fps={FPS}"
            elif motion == "pull_out":
                chain += f",zoompan=z='if(eq(on,0),1.08,max(zoom-0.0008,1.0))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={WIDTH}x{HEIGHT}:fps={FPS}"
            else:
                chain += (f",loop=loop={frames - 1}:size=1:start=0,fps={FPS},"
                          f"trim=duration={scene['duration']:.3f},setpts=PTS-STARTPTS")
        chain += f",trim=duration={scene['duration']:.3f},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[{label}]"
        filters.append(chain)
        labels.append(f"[{label}]")
    if len(labels) == 1:
        filters.append(f"{labels[0]}null[vout]")
    else:
        filters.append("".join(labels) + f"concat=n={len(labels)}:v=1:a=0[vout]")
    video_label = "[vout]"
    if job["subtitles"] is not None:
        subtitle_filter = f"subtitles=filename='{_escape_filter_path(job['subtitles'])}'"
        if job["fonts_dir"] is not None:
            subtitle_filter += f":fontsdir='{_escape_filter_path(job['fonts_dir'])}'"
        filters.append(f"{video_label}{subtitle_filter}[vsub]")
        video_label = "[vsub]"
    if logo_index is not None:
        filters.append(f"[{logo_index}:v]scale=-1:125[brandmark]")
        filters.append(f"{video_label}[brandmark]overlay=60:60:format=auto[vbrand]")
        video_label = "[vbrand]"
    filters.append(f"{video_label}format=yuv420p[vfinal]")
    command += ["-filter_complex", ";".join(filters), "-map", "[vfinal]",
                "-t", f"{sum(x['duration'] for x in job['images']):.3f}",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
                "-r", str(FPS), "-movflags", "+faststart"]
    if job["audio"] is not None:
        command += ["-map", f"{audio_index}:a:0", "-af",
                    "loudnorm=I=-16:TP=-1.5:LRA=11,apad",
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
