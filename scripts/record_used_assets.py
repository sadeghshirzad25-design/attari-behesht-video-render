#!/usr/bin/env python3
"""Persist asset IDs only after the rendered reel has passed MP4 quality checks."""
from __future__ import annotations
import json, os, sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / "work" / "mixkit-validation"
HISTORY = ROOT / "assets" / "used_assets.json"
EXPECTED_ROLES = {"opening", "fever", "symptoms", "supportive_care", "medical_guidance", "botanical"}

def main() -> int:
    report_path = WORK / "validation_report.json"
    props_path = WORK / "reel-props.json"
    probe_path = WORK / "remotion-probe.json"
    video_path = WORK / "attari-behesht-mixkit-preview.mp4"
    for path in (report_path, props_path, probe_path, video_path, HISTORY):
        if not path.is_file():
            raise RuntimeError(f"Cannot record footage usage; QC evidence or history is missing: {path}")
    report = json.loads(report_path.read_text(encoding="utf-8"))
    props = json.loads(props_path.read_text(encoding="utf-8"))
    probe = json.loads(probe_path.read_text(encoding="utf-8"))
    video = next((x for x in probe.get("streams", []) if x.get("codec_type") == "video"), None)
    audio = next((x for x in probe.get("streams", []) if x.get("codec_type") == "audio"), None)
    duration = float(probe.get("format", {}).get("duration", 0))
    if not video or (video.get("width"), video.get("height")) != (1080, 1920):
        raise RuntimeError("QC gate failed: expected a 1080x1920 vertical reel.")
    if not audio or audio.get("codec_name") != "aac" or not (18 <= duration <= 25):
        raise RuntimeError("QC gate failed: audio codec or reel duration is invalid.")
    if video_path.stat().st_size < 100_000:
        raise RuntimeError("QC gate failed: rendered MP4 is unexpectedly small.")
    roles = {x.get("scene_role") for x in report}
    ids = [x.get("id") for x in report]
    if roles != EXPECTED_ROLES or len(ids) != 6 or len(set(ids)) != 6:
        raise RuntimeError("QC gate failed: report must contain six distinct scene-role assets.")
    prop_files = {Path(x["file"]).stem for x in props.get("scenes", [])}
    if prop_files != set(ids) or len(props.get("scenes", [])) != 6:
        raise RuntimeError("QC gate failed: rendered scene props do not match the validated footage.")
    history = json.loads(HISTORY.read_text(encoding="utf-8"))
    used = history.setdefault("used", [])
    used_ids = {x.get("id") for x in used}
    used_urls = {x.get("source_url") for x in used if x.get("source_url")}
    external_report = [x for x in report if x.get("source") in ("Mixkit", "Pexels")]
    if any(x["id"] in used_ids or x.get("source_page") in used_urls for x in external_report):
        raise RuntimeError("Refusing to record footage that already appears in the usage ledger.")
    now = datetime.now(timezone.utc).isoformat()
    for row in external_report:
        used.append({
            "id": row["id"], "source": row.get("source", "Mixkit"), "source_url": row["source_page"],
            "scene_role": row["scene_role"], "reason": "QC-passed Attari Behesht reel footage",
            "workflow_run_id": os.environ.get("GITHUB_RUN_ID", ""),
            "commit_sha": os.environ.get("GITHUB_SHA", ""),
            "recorded_at_utc": now
        })
    HISTORY.write_text(json.dumps(history, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Recorded {len(external_report)} stock footage IDs after successful render QC; original motion graphics are not tracked as stock.")
    return 0

if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Usage ledger update failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
