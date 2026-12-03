#!/usr/bin/env python3
"""Render vertical MP4 videos from local assets or an R2 job manifest."""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path, PurePosixPath
from typing import Any


WIDTH = 1080
HEIGHT = 1920
FPS = 30
MAX_MANIFEST_BYTES = 256 * 1024
MAX_ASSET_BYTES = 50 * 1024 * 1024
MAX_TOTAL_INPUT_BYTES = 200 * 1024 * 1024


class ManifestError(ValueError):
    """Raised when a render manifest is invalid or references unsafe files."""


def safe_object_key(value: str) -> str:
    """Validate an S3/R2 object key and return its normalized POSIX form."""
    if not isinstance(value, str) or not value or "\\" in value:
        raise ManifestError("R2 object keys must be non-empty POSIX paths.")
    path = PurePosixPath(value)
    if path.is_absolute() or any(part in ("", ".", "..") for part in path.parts):
        raise ManifestError(f"Unsafe R2 object key: {value}")
    return path.as_posix()


def r2_asset_key(manifest_key: str, relative_path: str) -> str:
    """Resolve a manifest-relative asset key without allowing prefix escape."""
    manifest_key = safe_object_key(manifest_key)
    relative_path = safe_object_key(relative_path)
    parent = PurePosixPath(manifest_key).parent
    return (parent / PurePosixPath(relative_path)).as_posix()


def validate_r2_object_keys(
    input_key: str, output_key: str, asset_paths: list[str]
) -> list[str]:
    """Resolve assets and prevent the job from overwriting its own inputs."""
    input_key = safe_object_key(input_key)
    output_key = safe_object_key(output_key)
    resolved_assets = [r2_asset_key(input_key, path) for path in asset_paths]
    if input_key in resolved_assets:
        raise ManifestError("An asset cannot overwrite or alias the input manifest.")
    reserved = {input_key, *resolved_assets}
    if output_key in reserved:
        raise ManifestError("Output key must not match the manifest or any input asset.")
    return resolved_assets


def _safe_local_asset(root: Path, relative_path: str, label: str) -> Path:
    if not isinstance(relative_path, str) or not relative_path or "\\" in relative_path:
        raise ManifestError(f"{label} must be a non-empty relative path.")
    relative = Path(relative_path)
    if relative.is_absolute() or ".." in relative.parts:
        raise ManifestError(f"{label} must not escape the manifest directory.")
    asset = (root / relative).resolve()
    if not asset.is_relative_to(root):
        raise ManifestError(f"{label} escapes the manifest directory.")
    return asset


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

    root = manifest_path.parent.resolve()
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
        asset = _safe_local_asset(root, item["path"], f"images[{index}].path")
        if not asset.is_file():
            raise ManifestError(f"Image file does not exist: {item['path']}")
        validated.append({"path": asset, "duration": duration})

    audio_value = data.get("audio")
    audio: Path | None = None
    if audio_value is not None:
        if not isinstance(audio_value, str):
            raise ManifestError("'audio' must be a relative path string.")
        audio = _safe_local_asset(root, audio_value, "audio")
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
            lines.extend([f"file '{escaped}'", f"duration {item['duration']:.3f}"])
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


def render_r2_job(
    input_key: str,
    output_key: str,
    ffmpeg: str = "ffmpeg",
) -> None:
    """Download one manifest and its relative assets from R2, render, then upload MP4."""
    input_key = safe_object_key(input_key)
    output_key = safe_object_key(output_key)
    endpoint = os.environ.get("R2_ENDPOINT_URL")
    bucket = os.environ.get("R2_BUCKET")
    access_key = os.environ.get("R2_ACCESS_KEY_ID")
    secret_key = os.environ.get("R2_SECRET_ACCESS_KEY")
    if not all((endpoint, bucket, access_key, secret_key)):
        raise RuntimeError(
            "R2_ENDPOINT_URL, R2_BUCKET, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY are required."
        )
    try:
        import boto3
    except ImportError as exc:
        raise RuntimeError("Install the boto3 dependency to use R2 mode.") from exc

    client = boto3.client(
        "s3",
        endpoint_url=endpoint,
        region_name="auto",
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
    )
    with tempfile.TemporaryDirectory(prefix="attari-r2-job-") as temp_dir:
        root = Path(temp_dir).resolve()
        manifest_path = root / "job.json"
        manifest_info = client.head_object(Bucket=bucket, Key=input_key)
        manifest_size = int(manifest_info.get("ContentLength", 0))
        if manifest_size <= 0 or manifest_size > MAX_MANIFEST_BYTES:
            raise ManifestError("R2 manifest must be non-empty and no larger than 256 KiB.")
        client.download_file(bucket, input_key, str(manifest_path))
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise ManifestError(f"Cannot read downloaded R2 manifest: {exc}") from exc
        if not isinstance(manifest, dict) or not isinstance(manifest.get("images"), list):
            raise ManifestError("R2 manifest must contain an images array.")

        asset_paths: list[str] = []
        for index, item in enumerate(manifest["images"]):
            if not isinstance(item, dict) or not isinstance(item.get("path"), str):
                raise ManifestError(f"images[{index}].path must be a string.")
            asset_paths.append(item["path"])
        audio_value = manifest.get("audio")
        if audio_value is not None:
            if not isinstance(audio_value, str):
                raise ManifestError("'audio' must be a relative path string.")
            asset_paths.append(audio_value)

        object_keys = validate_r2_object_keys(input_key, output_key, asset_paths)
        total_input_bytes = 0
        for relative_path, object_key in zip(asset_paths, object_keys):
            local_path = _safe_local_asset(root, relative_path, "asset path")
            metadata = client.head_object(Bucket=bucket, Key=object_key)
            asset_size = int(metadata.get("ContentLength", 0))
            if asset_size <= 0 or asset_size > MAX_ASSET_BYTES:
                raise ManifestError(f"R2 asset must be non-empty and no larger than 50 MiB: {object_key}")
            total_input_bytes += asset_size
            if total_input_bytes > MAX_TOTAL_INPUT_BYTES:
                raise ManifestError("Combined R2 input assets exceed the 200 MiB job limit.")
            local_path.parent.mkdir(parents=True, exist_ok=True)
            client.download_file(bucket, object_key, str(local_path))

        output_path = root / "output" / "reel.mp4"
        build_video(manifest_path, output_path, ffmpeg)
        client.upload_file(str(output_path), bucket, output_key)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--r2-input-key", help="R2 key of the job JSON manifest.")
    parser.add_argument("--r2-output-key", help="R2 key where the rendered MP4 will be uploaded.")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()

    try:
        r2_mode = bool(args.r2_input_key or args.r2_output_key)
        if r2_mode:
            if not args.r2_input_key or not args.r2_output_key or args.manifest or args.output:
                raise ManifestError("R2 mode requires both R2 keys and no local manifest/output arguments.")
            render_r2_job(args.r2_input_key, args.r2_output_key, args.ffmpeg)
            print(f"Rendered and uploaded R2 object: {args.r2_output_key}")
        else:
            if not args.manifest or not args.output:
                raise ManifestError("Local mode requires --manifest and --output.")
            build_video(args.manifest, args.output, args.ffmpeg)
            print(f"Rendered: {args.output.resolve()}")
    except (ManifestError, RuntimeError, OSError, ValueError) as exc:
        print(f"Render error: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
