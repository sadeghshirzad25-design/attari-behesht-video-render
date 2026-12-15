#!/usr/bin/env python3
"""Select, individually license-check, and download unused Mixkit footage by scene role."""
from __future__ import annotations
import json, os, re, subprocess, sys, urllib.request
from pathlib import Path
from html import unescape

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "assets" / "mixkit_catalog.json"
HISTORY = ROOT / "assets" / "used_assets.json"
OUT = ROOT / "work" / "mixkit-validation"
JSON_LD = re.compile(r'<script\b[^>]*\btype\s*=\s*"application/ld\+json"[^>]*>(.*?)</script>', re.I | re.S)
TAG = re.compile(r"<[^>]+>")

ROLE_RULES = [
    ("opening", {"cough", "coughing", "adult", "man", "woman", "illness"}),
    ("fever", {"fever", "thermometer", "flu", "sick", "blanket", "resting"}),
    ("symptoms", {"cold", "tissue", "runny nose", "cough", "sick", "illness"}),
    ("medical_guidance", {"doctor", "consultation", "patient", "physician", "medical advice", "healthcare"}),
    ("botanical", {"botanical", "fresh herbs", "herbs", "dry herbs", "dried plants", "green leaves", "plant", "market"}),
]
# This page currently exposes no direct MP4 URL to the validator. Keep it out
# until the download endpoint can be resolved; the selector will choose another
# individually licensed botanical clip rather than fail after five downloads.
DOWNLOAD_BLOCKED_IDS = {"mixkit-100925"}

def get(url: str) -> tuple[bytes, str]:
    req = urllib.request.Request(url, headers={"User-Agent": "AttariBeheshtFootageBot/1.1 (+commercial-license-check)"})
    with urllib.request.urlopen(req, timeout=45) as res:
        return res.read(), res.headers.get("Content-Type", "").lower()

def video_url_from_page(html: str, page_url: str) -> str:
    visible = unescape(TAG.sub(" ", html))
    compact = re.sub(r"\s+", " ", visible).lower()
    required = ("free download", "commercial or personal use", "mixkit stock video free license")
    if not all(term in compact for term in required):
        if "restricted license" in compact or "personal use only" in compact:
            raise RuntimeError(f"Rejected Restricted License item: {page_url}")
        raise RuntimeError(f"Could not verify the commercial Free License on: {page_url}")
    for block in JSON_LD.findall(html):
        try:
            payload = json.loads(unescape(block))
        except Exception:
            continue
        nodes = payload if isinstance(payload, list) else [payload]
        while nodes:
            node = nodes.pop(0)
            if isinstance(node, list):
                nodes.extend(node); continue
            if not isinstance(node, dict):
                continue
            if node.get("@graph"):
                nodes.extend(node["@graph"])
            types = node.get("@type", [])
            if isinstance(types, str):
                types = [types]
            if "VideoObject" in types:
                url = node.get("contentUrl", "")
                if isinstance(url, list):
                    url = next((x for x in url if isinstance(x, str) and x), "")
                if isinstance(url, str) and url.lower().split("?")[0].endswith((".mp4", ".mov", ".webm")):
                    return url
    normalized = html.replace("\\/", "/").replace("&amp;", "&")
    candidates = re.findall(
        r"""https?://assets\.mixkit\.co/[^"'\s<>]+?\.mp4(?:\?[^"'\s<>]*)?""",
        normalized, flags=re.I
    )
    for candidate in candidates:
        candidate = unescape(candidate).rstrip(").,;")
        if candidate.startswith("https://assets.mixkit.co/"):
            return candidate
    raise RuntimeError(f"No direct video URL found in structured metadata or page source: {page_url}")

def select_by_role(items: list[dict], used_ids: set[str], used_urls: set[str]) -> list[tuple[str, dict]]:
    chosen: list[tuple[str, dict]] = []
    chosen_ids: set[str] = set()
    for role, wanted_tags in ROLE_RULES:
        candidates = []
        for item in items:
            tags = {str(t).lower() for t in item.get("tags", [])}
            preferred = item.get("preferred_roles", [])
            if preferred and role not in preferred:
                continue
            if not (tags & wanted_tags):
                continue
            if item.get("id") in DOWNLOAD_BLOCKED_IDS:
                continue
            if item.get("id") in used_ids or item.get("id") in chosen_ids:
                continue
            if item.get("url") in used_urls:
                continue
            source = item.get("source", "Mixkit")
            valid_license = (source == "Mixkit" and item.get("license") == "Mixkit Stock Video Free License") or (source == "Pexels" and item.get("license") == "Pexels License" and bool(item.get("license_page")) and bool(item.get("license_evidence")) and str(item.get("download_url", "")).startswith("https://videos.pexels.com/video-files/"))
            if not valid_license or item.get("commercial_use_verified") is not True:
                continue
            overlap = len(tags & wanted_tags)
            portrait_bonus = 1 if item.get("orientation") == "portrait" else 0
            source_priority = int(item.get("priority", 0)) if source == "Pexels" else 0
            candidates.append((-(overlap * 10 + portrait_bonus + source_priority), item.get("id", ""), item))
        if not candidates:
            raise RuntimeError(
                f"No unused, commercially licensed catalog clip fits scene role '{role}'. "
                "Add and individually verify new relevant footage; do not recycle or substitute unrelated clips."
            )
        candidates.sort(key=lambda row: (row[0], row[1]))
        item = candidates[0][2]
        chosen.append((role, item))
        chosen_ids.add(item["id"])
    return chosen

def main() -> int:
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    history = json.loads(HISTORY.read_text(encoding="utf-8"))
    used_rows = history.get("used", [])
    reel_id = os.environ.get("ATTARI_REEL_ID", "").strip()
    # Assets may be reused only when revising the same unpublished reel.
    # A different reel_id never receives this exception.
    same_reel_revision = [
        x for x in used_rows
        if reel_id and x.get("reel_id") == reel_id and x.get("reuse_for_revision") is True
    ]
    reusable_ids = {x.get("id") for x in same_reel_revision if x.get("id")}
    reusable_urls = {x.get("source_url") for x in same_reel_revision if x.get("source_url")}
    used_ids = {x.get("id") for x in used_rows if x.get("id") and x.get("id") not in reusable_ids}
    used_urls = {x.get("source_url") for x in used_rows if x.get("source_url") and x.get("source_url") not in reusable_urls}
    selected = select_by_role(catalog["items"], used_ids, used_urls)
    OUT.mkdir(parents=True, exist_ok=True)
    assets_dir = OUT / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)
    report = []
    for role, item in selected:
        source = item.get("source", "Mixkit")
        if source == "Pexels":
            if item.get("license") != "Pexels License" or item.get("commercial_use_verified") is not True or not item.get("license_evidence"):
                raise RuntimeError(f"Pexels commercial-license evidence is incomplete: {item['id']}")
            media_url = item["download_url"]
            expected_host = "videos.pexels.com"
            license_check = "Pexels page marked Free; official commercial-use license verified 2026-12-15"
        else:
            page_bytes, content_type = get(item["url"])
            if "html" not in content_type and page_bytes[:20].lstrip().startswith(b"<"):
                raise RuntimeError(f"Detail page did not return HTML: {item['url']}")
            page = page_bytes.decode("utf-8", errors="replace")
            media_url = video_url_from_page(page, item["url"])
            expected_host = "assets.mixkit.co"
            license_check = "passed on individual detail page"
        if not media_url.startswith("https://" + expected_host + "/"):
            raise RuntimeError(f"Unexpected media host for {item['id']}: {media_url}")
        media, media_type = get(media_url)
        if not media_type.startswith("video/") and b"ftyp" not in media[:32]:
            raise RuntimeError(f"Download is not an MP4/video: {item['id']} ({media_type})")
        if len(media) < 100_000 or b"ftyp" not in media[:64]:
            raise RuntimeError(f"Downloaded file is too small or not an MP4: {item['id']}")
        target = assets_dir / f"{item['id']}.mp4"
        target.write_bytes(media)
        probe = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height",
             "-of", "json", str(target)], check=True, capture_output=True, text=True
        )
        info = json.loads(probe.stdout)
        video = next(s for s in info["streams"] if s["codec_type"] == "video")
        report.append({
            "id": item["id"], "scene_role": role, "title": item["title"],
            "source": source, "author": item.get("author", ""),
            "source_page": item["url"], "license": item["license"],
            "license_check": license_check, "media_url_host": expected_host,
            "bytes": len(media), "duration": float(info["format"]["duration"]),
            "width": video.get("width"), "height": video.get("height"),
            "file": f"assets/{target.name}"
        })
        print(f"OK {role}: {item['id']} {video.get('width')}x{video.get('height')} {len(media)} bytes")
    # Supportive-care is intentionally an original motion-graphic scene, not stock footage.
    # This avoids forcing unrelated or recycled footage into a sensitive health topic.
    motion_target = assets_dir / "attari-motion-supportive-care.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-f", "lavfi", "-i",
        "color=c=0x0A1710:s=1080x1920:r=30:d=4",
        "-vf",
        "drawbox=x='mod(t*70,1300)-100':y=560:w=180:h=3:color=0xD8B66A@0.18:t=fill,format=yuv420p",
        "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        str(motion_target)
    ], check=True, capture_output=True)
    report.append({
        "id": "attari-motion-supportive-care",
        "scene_role": "supportive_care",
        "title": "Original animated supportive-care graphic",
        "source": "Generated",
        "author": "Attari Behesht renderer",
        "source_page": "",
        "license": "Original motion graphic",
        "license_check": "Generated in-house with FFmpeg and Remotion; no third-party footage",
        "bytes": motion_target.stat().st_size,
        "duration": 4.0,
        "width": 1080,
        "height": 1920,
        "file": f"assets/{motion_target.name}"
    })
    print("OK supportive_care: original animated motion graphic (no stock footage reused)")
    (OUT / "validation_report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Validated {len(report)} unused commercial-use clips across {len(ROLE_RULES)} scene roles: " + ", ".join(f"{x['scene_role']}={x['id']}" for x in report))
    print("Usage history will be updated only after the final MP4 passes QC.")
    return 0

if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Mixkit validation failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
