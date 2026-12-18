#!/usr/bin/env python3
"""Download unused, individually verified Mixkit botanical footage and extract portrait stills for Motion Canvas."""
from pathlib import Path
from html import unescape
import json, re, subprocess, urllib.request

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "poc" / "motion-canvas" / "public"
OUT.mkdir(parents=True, exist_ok=True)

SOURCES = [
    {
        "id": "mixkit-77",
        "page": "https://mixkit.co/free-stock-video/green-plant-closeup-77/",
        "title": "Green plant closeup",
        "description": "Green leaves in multiple shades, panning across the screen.",
        "file": "botanical-01.jpg",
        "at": "00:00:06",
    },
    {
        "id": "mixkit-1887",
        "page": "https://mixkit.co/free-stock-video/green-branches-and-leaves-1887/",
        "title": "Green branches and leaves",
        "description": "Green wet branches and leaves, close up.",
        "file": "botanical-02.jpg",
        "at": "00:00:04",
    },
    {
        "id": "mixkit-1886",
        "page": "https://mixkit.co/free-stock-video/green-leaves-close-up-1886/",
        "title": "Green leaves close up",
        "description": "Green leaves, close up.",
        "file": "botanical-03.jpg",
        "at": "00:00:04",
    },
]

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; AttariBeheshtAssetCheck/1.0)"})
    with urllib.request.urlopen(req, timeout=60) as response:
        return response.read(), response.headers.get("Content-Type", "").lower()

def resolve_mp4(html, page):
    plain = re.sub(r"<[^>]+>", " ", html)
    plain = re.sub(r"\\s+", " ", unescape(plain)).lower()
    if not all(term in plain for term in ("free download", "commercial or personal use", "mixkit stock video free license")):
        raise RuntimeError("Commercial Free License could not be verified for " + page)
    normalized = html.replace("\\/", "/").replace("&amp;", "&")
    matches = re.findall(r"""https?://assets\\.mixkit\\.co/[^"’'<>\\s]+?\\.mp4(?:\\?[^"’'<>\\s]*)?""", normalized, re.I)
    if not matches:
        # Structured data can contain escaped URL values; inspect all URL-like candidates.
        matches = [u for u in re.findall(r'https?://[^"\\s<>]+', normalized) if "assets.mixkit.co/" in u and ".mp4" in u]
    if not matches:
        raise RuntimeError("No direct MP4 URL found on " + page)
    return unescape(matches[0]).rstrip(").,;")

report = []
for item in SOURCES:
    page_bytes, ctype = get(item["page"])
    if "html" not in ctype and not page_bytes.lstrip().startswith(b"<!"):
        raise RuntimeError("Mixkit detail page did not return HTML: " + item["id"])
    media_url = resolve_mp4(page_bytes.decode("utf-8", "replace"), item["page"])
    if not media_url.startswith("https://assets.mixkit.co/"):
        raise RuntimeError("Unexpected media host for " + item["id"])
    video, media_type = get(media_url)
    if len(video) < 100_000 or b"ftyp" not in video[:64]:
        raise RuntimeError("Invalid MP4 download for " + item["id"])
    source_file = OUT / (item["id"] + ".mp4")
    source_file.write_bytes(video)
    target = OUT / item["file"]
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-ss", item["at"], "-i", str(source_file), "-frames:v", "1",
        "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1",
        "-q:v", "2", str(target)
    ], check=True)
    if not target.exists() or target.stat().st_size < 20_000:
        raise RuntimeError("Portrait frame extraction failed: " + item["id"])
    report.append({
        "id": item["id"], "title": item["title"], "description": item["description"],
        "source_page": item["page"], "license": "Mixkit Stock Video Free License",
        "commercial_use": "Verified on the individual Mixkit detail page during this workflow",
        "source_video_bytes": len(video), "portrait_frame": item["file"]
    })
    print("Verified and prepared", item["id"], "->", item["file"], flush=True)

(OUT / "BOTANICAL_ATTRIBUTION.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
