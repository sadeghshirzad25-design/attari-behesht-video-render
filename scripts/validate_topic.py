#!/usr/bin/env python3
"""Validate a topic-driven Attari Behesht reel brief before media production."""
from __future__ import annotations
import argparse
import json
from pathlib import Path
from urllib.parse import urlparse

REQUIRED_TOP = {"schema_version", "topic_id", "language", "format", "editorial", "narration", "scenes", "visual_direction", "safety", "sources", "publishing"}
REQUIRED_SCENE = {"id", "seconds", "on_screen", "visual_brief"}
FORBIDDEN_PUBLISH_STATES = {"approved", "published", "scheduled"}

def validate(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    missing = REQUIRED_TOP - data.keys()
    if missing:
        raise ValueError(f"Missing top-level fields: {', '.join(sorted(missing))}")
    if data["schema_version"] != 1 or data["language"] != "fa-IR":
        raise ValueError("Unsupported schema_version or language.")
    fmt = data["format"]
    if (fmt.get("width"), fmt.get("height"), fmt.get("aspect_ratio")) != (1080, 1920, "9:16"):
        raise ValueError("Output must be vertical 1080x1920 (9:16).")
    scenes = data["scenes"]
    if not isinstance(scenes, list) or len(scenes) < 4:
        raise ValueError("At least four scenes are required.")
    ids, total = set(), 0.0
    for i, scene in enumerate(scenes):
        absent = REQUIRED_SCENE - scene.keys()
        if absent:
            raise ValueError(f"Scene {i} missing: {', '.join(sorted(absent))}")
        if scene["id"] in ids:
            raise ValueError(f"Duplicate scene id: {scene['id']}")
        ids.add(scene["id"])
        seconds = float(scene["seconds"])
        if not 2 <= seconds <= 10:
            raise ValueError(f"Scene {scene['id']} duration must be 2-10 seconds.")
        total += seconds
        if len(scene["on_screen"]) > 70 or len(scene["visual_brief"]) < 25:
            raise ValueError(f"Scene {scene['id']} copy/visual brief is too short or too long.")
    target = float(fmt["target_duration_seconds"])
    if abs(total - target) > 0.5:
        raise ValueError(f"Scene duration total {total}s does not match target {target}s.")
    if not data["editorial"].get("medical_review_required", False):
        raise ValueError("Medical content must require medical review.")
    if data["publishing"].get("auto_publish") is not False or data["publishing"].get("status") != "review_only":
        raise ValueError("Topic package must remain review-only; auto-publish is forbidden.")
    for source in data["sources"]:
        parsed = urlparse(source.get("url", ""))
        if parsed.scheme != "https" or not parsed.netloc:
            raise ValueError(f"Invalid source URL: {source.get('url')}")
    for key in ("do_not_claim", "disclaimer", "approval"):
        if not data["safety"].get(key):
            raise ValueError(f"Missing safety rule: {key}")
    return data

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("topic", type=Path)
    args = parser.parse_args()
    try:
        data = validate(args.topic)
    except (OSError, json.JSONDecodeError, TypeError, ValueError) as exc:
        print(f"TOPIC VALIDATION FAILED: {exc}")
        return 1
    print(f"TOPIC VALIDATION PASSED: {data['topic_id']}")
    print(f"Scenes: {len(data['scenes'])}; duration: {sum(float(s['seconds']) for s in data['scenes']):.1f}s")
    print("Publishing: review-only; automatic publishing disabled.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
