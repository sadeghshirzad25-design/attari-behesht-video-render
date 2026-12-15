#!/usr/bin/env python3
"""Validate and download individually verified commercial Mixkit clips."""
from __future__ import annotations
import json, re, subprocess, sys, urllib.request
from pathlib import Path
from html import unescape

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "assets" / "mixkit_catalog.json"
HISTORY = ROOT / "assets" / "used_assets.json"
OUT = ROOT / "work" / "mixkit-validation"
JSON_LD = re.compile(r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', re.I | re.S)
TAG = re.compile(r"<[^>]+>")

def get(url: str) -> tuple[bytes, str]:
    req = urllib.request.Request(url, headers={"User-Agent": "AttariBeheshtFootageBot/1.0 (+commercial-license-check)"})
    with urllib.request.urlopen(req, timeout=45) as res:
        return res.read(), res.headers.get("Content-Type", "").lower()

def video_url_from_page(html: str, page_url: str) -> str:
    # Fail closed: the individual page must explicitly grant commercial use.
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
    # Some Mixkit vertical pages expose the MP4 URL in page metadata/inline data rather than JSON-LD.
    normalized = html.replace("\\\\/", "/").replace("\\/", "/").replace("&amp;", "&")
    candidates = re.findall(r"""https?://assets\.mixkit\.co/[^"'\s<>]+?\.mp4(?:\?[^"'\s<>]*)?""", normalized, flags=re.I)
    for candidate in candidates:
        candidate = unescape(candidate).rstrip(").,;")
        if candidate.startswith("https://assets.mixkit.co/"):
            return candidate
    raise RuntimeError(f"No direct video URL found in structured metadata or page source: {page_url}")

def main() -> int:
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    history = json.loads(HISTORY.read_text(encoding="utf-8"))
    used = {x.get("id") for x in history.get("used", [])}
    OUT.mkdir(parents=True, exist_ok=True)
    assets_dir = OUT / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)
    report = []
    # Deliberately validate a small curated batch before wiring it into production rendering.
    selected_ids = {"mixkit-4729", "mixkit-4532", "mixkit-4734", "mixkit-4540", "mixkit-4582", "mixkit-100925"}
    selected = [x for x in catalog["items"] if x["id"] in selected_ids]
    if len(selected) != 6:
        raise RuntimeError("The curated six-scene asset set is incomplete.")
    for item in selected:
        if item["id"] in used:
            raise RuntimeError(f"Asset already used/blocked: {item['id']}")
        if item.get("license") != "Mixkit Stock Video Free License" or item.get("commercial_use_verified") is not True:
            raise RuntimeError(f"Catalog license gate failed for {item['id']}")
        page_bytes, content_type = get(item["url"])
        if "html" not in content_type and page_bytes[:20].lstrip().startswith(b"<"):
            raise RuntimeError(f"Detail page did not return HTML: {item['url']}")
        page = page_bytes.decode("utf-8", errors="replace")
        media_url = video_url_from_page(page, item["url"])
        if not media_url.startswith("https://assets.mixkit.co/"):
            raise RuntimeError(f"Unexpected media host for {item['id']}: {media_url}")
        media, media_type = get(media_url)
        if not media_type.startswith("video/") and not media[:16].startswith(b"\x00\x00"):
            # MP4 often reports application/octet-stream; validate the file signature below.
            if b"ftyp" not in media[:32]:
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
            "id": item["id"], "title": item["title"], "source_page": item["url"],
            "license": "Mixkit Stock Video Free License",
            "license_check": "passed on individual detail page",
            "media_url_host": "assets.mixkit.co", "bytes": len(media),
            "duration": float(info["format"]["duration"]),
            "width": video.get("width"), "height": video.get("height"),
            "file": f"assets/{target.name}"
        })
        print(f"OK {item['id']}: {video.get('width')}x{video.get('height')} {len(media)} bytes")
    (OUT / "validation_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Validated {len(report)} commercial-use Mixkit clips. No production render or Zernio handoff was performed.")
    return 0

if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Mixkit validation failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
