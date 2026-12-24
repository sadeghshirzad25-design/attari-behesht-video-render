#!/usr/bin/env python3
"""Render vertical videos from mixed image/video scenes with Persian captions."""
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
from brand_endcard import create_end_card

WIDTH, HEIGHT, FPS = 1080, 1920, 30
TRANSITIONS = {"fade", "cut"}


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

    raw_scenes = data.get("scenes")
    legacy_images = raw_scenes is None
    if legacy_images:
        raw_scenes = data.get("images")
    if not isinstance(raw_scenes, list) or not raw_scenes:
        raise ManifestError("'scenes' (or legacy 'images') must be a non-empty array.")

    root = path.parent.resolve()
    scenes = []
    for index, item in enumerate(raw_scenes):
        if not isinstance(item, dict):
            raise ManifestError(f"scenes[{index}] must be an object.")
        kind = item.get("type", "image" if legacy_images else None)
        if kind not in {"image", "video"}:
            raise ManifestError(f"scenes[{index}].type must be image or video.")
        try:
            duration = float(item.get("duration", 4))
        except (TypeError, ValueError) as exc:
            raise ManifestError(f"scenes[{index}].duration must be numeric.") from exc
        if not 0.5 <= duration <= 30:
            raise ManifestError(f"scenes[{index}].duration must be between 0.5 and 30 seconds.")
        scene = {
            "type": kind,
            "path": _safe_asset(root, item.get("path"), f"scenes[{index}].path"),
            "duration": duration,
            "motion": item.get("motion", data.get("motion", "push_in") if kind == "image" else "static"),
        }
        if scene["motion"] not in {"push_in", "pull_out", "static"}:
            raise ManifestError(f"scenes[{index}].motion must be push_in, pull_out, or static.")
        try:
            brightness = float(item.get("brightness", 0.005))
        except (TypeError, ValueError) as exc:
            raise ManifestError(f"scenes[{index}].brightness must be numeric.") from exc
        if not -0.15 <= brightness <= 0.20:
            raise ManifestError(f"scenes[{index}].brightness must be between -0.15 and 0.20.")
        scene["brightness"] = brightness
        scenes.append(scene)

    transition = data.get("transition", "fade")
    if transition not in TRANSITIONS:
        raise ManifestError("'transition' must be fade or cut.")

    audio = None
    if data.get("audio") is not None:
        audio = _safe_asset(root, data["audio"], "audio")

    captions = data.get("captions", [])
    if not isinstance(captions, list):
        raise ManifestError("'captions' must be an array.")
    validated_captions = []
    total = sum(scene["duration"] for scene in scenes)
    for index, item in enumerate(captions):
        if not isinstance(item, dict) or not isinstance(item.get("text"), str):
            raise ManifestError(f"captions[{index}] must contain text.")
        text = " ".join(item["text"].split())
        if not text or len(text) > 180:
            raise ManifestError(f"captions[{index}].text must contain 1-180 characters.")
        try:
            start, duration = float(item["start"]), float(item["duration"])
        except (KeyError, TypeError, ValueError) as exc:
            raise ManifestError(f"captions[{index}] needs numeric start and duration.") from exc
        if start < 0 or duration <= 0 or start + duration > total + 0.001:
            raise ManifestError(f"captions[{index}] timing must fit within the video.")
        validated_captions.append({"text": text, "start": start, "duration": duration})

    end_card = None
    if data.get("end_card") is not None:
        item = data["end_card"]
        if not isinstance(item, dict):
            raise ManifestError("'end_card' must be an object.")
        logo = _safe_asset(root, item.get("logo"), "end_card.logo")
        try:
            start = float(item.get("start", total - 8))
            duration = float(item.get("duration", 8))
        except (TypeError, ValueError) as exc:
            raise ManifestError("end_card start and duration must be numeric.") from exc
        if start < 0 or duration <= 0 or start + duration > total + 0.001:
            raise ManifestError("end_card timing must fit within the video.")
        end_card = {"logo": logo, "start": start, "duration": duration}

    return {
        "scenes": scenes,
        "images": scenes,
        "audio": audio,
        "transition": transition,
        "captions": validated_captions,
        "font": data.get("font"),
        "end_card": end_card,
    }


def _run(command: list[str]) -> None:
    result = subprocess.run(command, check=False)
    if result.returncode:
        raise RuntimeError(f"FFmpeg failed with exit code {result.returncode}.")


def _escape_concat(path: Path) -> str:
    return str(path).replace("'", "'\\''")


def build_video(manifest_path: Path, output_path: Path, ffmpeg: str = "ffmpeg") -> None:
    job = load_manifest(manifest_path)
    ffmpeg_path = shutil.which(ffmpeg)
    if ffmpeg_path is None:
        raise RuntimeError(f"FFmpeg executable not found: {ffmpeg}")
    output_path = output_path.resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    total = sum(scene["duration"] for scene in job["scenes"])

    with tempfile.TemporaryDirectory(prefix="attari-render-") as temp:
        temp_dir = Path(temp)
        segment_paths = []
        for index, scene in enumerate(job["scenes"]):
            segment = temp_dir / f"scene-{index:03d}.mp4"
            duration = scene["duration"]
            command = [ffmpeg_path, "-hide_banner", "-loglevel", "error", "-y"]
            if scene["type"] == "image":
                command += ["-loop", "1", "-framerate", str(FPS), "-t", f"{duration:.3f}",
                            "-i", str(scene["path"])]
            else:
                command += ["-stream_loop", "-1", "-i", str(scene["path"])]

            vf = (
                f"fps={FPS},scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,"
                f"crop={WIDTH}:{HEIGHT},setsar=1"
            )
            if scene["motion"] in {"push_in", "pull_out"}:
                zoom = (f"min(1+0.035*on/({FPS}*{duration:.3f}),1.035)" if scene["motion"] == "push_in"
                        else f"max(1.035-0.035*on/({FPS}*{duration:.3f}),1.0)")
                vf += (f",zoompan=z='{zoom}':x='iw/2-(iw/zoom/2)':"
                       f"y='ih/2-(ih/zoom/2)':d=1:s={WIDTH}x{HEIGHT}:fps={FPS}")
            if job["transition"] == "fade":
                # Fade only at the beginning and end of the complete reel.
                # Fading every isolated scene to black creates black flashes at cuts.
                if index == 0:
                    vf += ",fade=t=in:st=0:d=0.15"
                if index == len(job["scenes"]) - 1:
                    fade_out_start = max(0, duration - 0.20)
                    vf += f",fade=t=out:st={fade_out_start:.3f}:d=0.20"
            vf += f",eq=contrast=1.035:saturation=0.96:brightness={scene.get('brightness', 0.005):.3f},format=yuv420p"
            command += ["-vf", vf, "-t", f"{duration:.3f}", "-an", "-c:v", "libx264",
                        "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p",
                        "-r", str(FPS), str(segment)]
            _run(command)
            segment_paths.append(segment)

        # Re-encode the sequence with the concat filter. The concat demuxer with
        # stream-copy can preserve inconsistent MP4 edit-list timestamps and shift
        # scene boundaries, causing a local motion scene to appear at the wrong time.
        base_video = temp_dir / "base.mp4"
        concat_inputs = [ffmpeg_path, "-hide_banner", "-loglevel", "error", "-y"]
        concat_labels = []
        for index, segment_path in enumerate(segment_paths):
            concat_inputs += ["-i", str(segment_path)]
            concat_labels.append(f"[{index}:v:0]")
        concat_filter = "".join(concat_labels) + f"concat=n={len(segment_paths)}:v=1:a=0[v]"
        concat_inputs += [
            "-filter_complex", concat_filter, "-map", "[v]",
            "-r", str(FPS), "-an", "-c:v", "libx264", "-preset", "veryfast",
            "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            str(base_video),
        ]
        _run(concat_inputs)

        command = [ffmpeg_path, "-hide_banner", "-loglevel", "error", "-y",
                   "-i", str(base_video)]
        audio_index = None
        if job["audio"] is not None:
            audio_index = 1
            command += ["-i", str(job["audio"])]

        overlays = create_caption_overlays(job["captions"], temp_dir, font_path=job["font"]) if job["captions"] else []
        filters = ["[0:v]setpts=PTS-STARTPTS[base0]"]
        previous = "base0"
        next_input = 2 if audio_index is not None else 1
        for index, (overlay_path, start, duration) in enumerate(overlays):
            input_index = next_input
            next_input += 1
            command += ["-loop", "1", "-framerate", str(FPS), "-i", str(overlay_path)]
            next_label = f"base{index + 1}"
            enable = f"between(t,{start:.3f},{start + duration:.3f})"
            filters.append(
                f"[{input_index}:v]format=rgba[cap{index}];"
                f"[{previous}][cap{index}]overlay=(W-w)/2:H-h-390:"
                f"enable='{enable}'[{next_label}]"
            )
            previous = next_label

        if job["end_card"] is not None:
            card_path = temp_dir / "brand-end-card.png"
            create_end_card(job["end_card"]["logo"], card_path)
            card_input = next_input
            command += ["-loop", "1", "-framerate", str(FPS), "-i", str(card_path)]
            next_label = f"base{len(overlays) + 1}"
            start = job["end_card"]["start"]
            duration = job["end_card"]["duration"]
            enable = f"between(t,{start:.3f},{start + duration:.3f})"
            filters.append(
                f"[{card_input}:v]format=rgba[brandcard];"
                f"[{previous}][brandcard]overlay=0:0:enable='{enable}'[{next_label}]"
            )
            previous = next_label

        if overlays or job["end_card"] is not None:
            command += ["-filter_complex", ";".join(filters), "-map", f"[{previous}]"]
        else:
            command += ["-map", "0:v:0"]

        if audio_index is not None:
            command += ["-map", f"{audio_index}:a:0", "-af",
                        "loudnorm=I=-16:TP=-1.5:LRA=11,apad",
                        "-c:a", "aac", "-b:a", "192k", "-ar", "48000"]
        else:
            command += ["-an"]

        command += ["-t", f"{total:.3f}", "-c:v", "libx264", "-preset", "veryfast",
                    "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                    str(output_path)]
        _run(command)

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
