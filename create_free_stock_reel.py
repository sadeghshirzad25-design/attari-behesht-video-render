#!/usr/bin/env python3
"""Build a no-paid-API Attari Behesht reel from freely licensed Wikimedia Commons video.

Only CC0, CC-BY, CC-BY-SA, or public-domain clips are accepted. Source and
attribution details are saved beside the rendered video. Nothing is published.
"""
from __future__ import annotations

import html
import json
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://commons.wikimedia.org/w/api.php"
USER_AGENT = "AttariBeheshtReelBuilder/1.0 (free stock video; see repository README)"
QUERIES = [
    "filetype:video green leaves plant",
    "filetype:video herb rosemary mint",
    "filetype:video botanical garden plants",
    "filetype:video medicinal plants",
    "filetype:video nature leaves",
]
ALLOWED_LICENSES = ("CC0", "CC BY", "CC BY-SA", "Public domain", "PD")
NARRATION = (
    "گیاهان دارویی، بخشی از میراث ارزشمند طبیعت‌اند. "
    "شناخت درست آن‌ها و انتخاب آگاهانه، از پرسیدن و یادگرفتن آغاز می‌شود. "
    "در عطاری بهشت، همراه شما برای انتخابی آگاهانه‌تر هستیم."
)
CAPTIONS = [
    {"text": "گیاهان دارویی؛ میراث ارزشمند طبیعت", "start": 0.4, "duration": 4.2},
    {"text": "شناخت درست، انتخاب آگاهانه", "start": 5.0, "duration": 4.2},
    {"text": "عطاری بهشت | همراه انتخاب آگاهانه شما", "start": 10.0, "duration": 5.0},
]


def api(params: dict) -> dict:
    url = API + "?" + urllib.parse.urlencode({"format": "json", **params})
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=35) as response:
        return json.load(response)


def plain(value: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", value or ""))).strip()


def license_allowed(name: str) -> bool:
    value = plain(name).lower()
    return any(token.lower() in value for token in ALLOWED_LICENSES)


def candidates(query: str) -> list[dict]:
    data = api({
        "action": "query", "list": "search", "srnamespace": 6,
        "srsearch": query, "srlimit": 25,
    })
    found = []
    for item in data.get("query", {}).get("search", []):
        meta = api({
            "action": "query", "titles": item["title"], "prop": "imageinfo",
            "iiprop": "url|mime|extmetadata",
        })
        pages = meta.get("query", {}).get("pages", {})
        page = next(iter(pages.values()), {})
        info = (page.get("imageinfo") or [{}])[0]
        ext = info.get("extmetadata", {})
        mime = info.get("mime", "")
        license_name = plain(ext.get("LicenseShortName", {}).get("value", ""))
        if not mime.startswith("video/") or not license_allowed(license_name):
            continue
        url = info.get("url", "")
        if not url.startswith("https://"):
            continue
        found.append({
            "title": item["title"], "url": url, "page": info.get("descriptionurl", ""),
            "license": license_name,
            "author": plain(ext.get("Artist", {}).get("value", "")),
            "credit": plain(ext.get("Credit", {}).get("value", "")),
            "mime": mime,
        })
        time.sleep(0.15)
    return found


def download(url: str, target: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=90) as response:
        size = int(response.headers.get("Content-Length", "0") or "0")
        if size > 120 * 1024 * 1024:
            raise RuntimeError("A Commons video exceeded the 120 MB safety limit.")
        with target.open("wb") as out:
            total = 0
            while True:
                chunk = response.read(1024 * 1024)
                if not chunk:
                    break
                total += len(chunk)
                if total > 120 * 1024 * 1024:
                    raise RuntimeError("A Commons video exceeded the 120 MB safety limit.")
                out.write(chunk)


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    out_dir = root / "work" / "free-stock-reel"
    assets = out_dir / "assets"
    assets.mkdir(parents=True, exist_ok=True)

    selected, seen = [], set()
    for query in QUERIES:
        try:
            for item in candidates(query):
                if item["url"] not in seen:
                    selected.append(item)
                    seen.add(item["url"])
                if len(selected) >= 3:
                    break
        except Exception as exc:
            print(f"Commons search warning for {query!r}: {exc}", file=sys.stderr)
        if len(selected) >= 3:
            break

    if len(selected) < 3:
        raise RuntimeError(
            f"Only {len(selected)} freely licensed video(s) found; 3 are required "
            "for this 16.5-second reel. No synthetic placeholder will be substituted."
        )

    scenes, attribution = [], []
    for index, item in enumerate(selected[:3], start=1):
        suffix = ".webm" if "webm" in item["mime"] else ".mp4"
        target = assets / f"commons-{index:02d}{suffix}"
        download(item["url"], target)
        scenes.append({
            "type": "video", "path": f"assets/{target.name}",
            "duration": 5.5, "motion": "static",
        })
        attribution.append({
            "file": item["title"], "creator": item["author"],
            "license": item["license"], "source_page": item["page"],
            "credit": item["credit"],
        })

    (out_dir / "ATTRIBUTION.json").write_text(
        json.dumps(attribution, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    voice = assets / "voiceover.mp3"
    subprocess.run([
        sys.executable, str(root / "voiceover.py"), "--text", NARRATION,
        "--voice", "fa-IR-FaridNeural", "--output", str(voice),
    ], check=True)

    manifest = {
        "scenes": scenes, "audio": "assets/voiceover.mp3",
        "transition": "fade", "captions": CAPTIONS,
    }
    (out_dir / "job.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Prepared {len(scenes)} real, freely licensed stock-video scenes.")
    print(f"Attribution: {out_dir / 'ATTRIBUTION.json'}")
    print(f"Manifest: {out_dir / 'job.json'}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Free-stock reel build failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
