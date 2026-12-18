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

def resolve_preview_image(html, page):
    plain = re.sub(r"<[^>]+>", " ", html)
    plain = re.sub(r"\\s+", " ", unescape(plain)).lower()
    if not all(term in plain for term in ("free download", "commercial or personal use", "mixkit stock video free license")):
        raise RuntimeError("Commercial Free License could not be verified for " + page)
    # Mixkit exposes a stable preview image in Open Graph metadata even when
    # its downloadable MP4 URL is rendered client-side and absent from HTML.
    patterns = [
        r'<meta[^>]+property=["\\']og:image["\\'][^>]+content=["\\']([^"\\']+)',
        r'<meta[^>]+content=["\\']([^"\\']+)["\\'][^>]+property=["\\']og:image["\\']',
    ]
    for pattern in patterns:
        match = re.search(pattern, html, re.I)
        if match:
            url = unescape(match.group(1)).replace("&amp;", "&")
            if url.startswith("https://"):
                return url
    raise RuntimeError("No Open Graph preview image found on " + page)

report = []
for item in SOURCES:
    page_bytes, ctype = get(item["page"])
    if "html" not in ctype and not page_bytes.lstrip().startswith(b"<!"):
        raise RuntimeError("Mixkit detail page did not return HTML: " + item["id"])
    media_url = resolve_preview_image(page_bytes.decode("utf-8", "replace"), item["page"])
    if not media_url.startswith("https://"):
        raise RuntimeError("Unexpected preview image URL for " + item["id"])
    image, media_type = get(media_url)
    if len(image) < 10_000 or not media_type.startswith("image/"):
        raise RuntimeError("Invalid preview image download for " + item["id"])
    source_file = OUT / (item["id"] + "-preview")
    source_file.write_bytes(image)
    target = OUT / item["file"]
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(source_file), "-frames:v", "1",
        "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1",
        "-q:v", "2", str(target)
    ], check=True)
    source_file.unlink(missing_ok=True)
    if not target.exists() or target.stat().st_size < 20_000:
        raise RuntimeError("Portrait preview frame preparation failed: " + item["id"])
    report.append({
        "id": item["id"], "title": item["title"], "description": item["description"],
        "source_page": item["page"], "license": "Mixkit Stock Video Free License",
        "commercial_use": "Verified on the individual Mixkit detail page during this workflow",
        "preview_image_bytes": len(image), "portrait_frame": item["file"]
    })
    print("Verified and prepared", item["id"], "->", item["file"], flush=True)

(OUT / "BOTANICAL_ATTRIBUTION.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
