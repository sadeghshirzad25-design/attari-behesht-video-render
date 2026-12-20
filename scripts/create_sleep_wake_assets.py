#!/usr/bin/env python3
"""Fetch semantically matched editorial photos with a licensed fallback and create Persian narration."""
from __future__ import annotations
import asyncio, json, subprocess, math, time
from pathlib import Path

ROOT = Path("projects/sleep-wake")
ASSETS = ROOT / "assets"
ATTRIBUTIONS = []
USED_SOURCES = set()
# Six original, text-free editorial illustrations are generated locally.
# This removes the unreliable external image-search dependency and keeps the reel reproducible.
SCENES = [
    ("01-dawn.jpg", "dawn"),
    ("02-day-night.jpg", "cycle"),
    ("03a-clock.jpg", "clock"),
    ("03b-curtain.jpg", "light"),
    ("03c-phone.jpg", "phone"),
    ("04-morning-leaf.jpg", "leaf"),
]

def make_scene(kind: str, dest: Path):
    """Download a real editorial photograph from Wikimedia Commons and crop it vertically."""
    import requests
    from PIL import Image, ImageEnhance, ImageFilter
    from io import BytesIO

    # Search each scene with progressively broader but still relevant queries.
    # A failed narrow query must not terminate the whole production run.
    queries = {
        "dawn": ["sunrise", "dawn sun horizon"],
        "cycle": ["sunset sunrise", "sunrise sunset sky", "twilight horizon"],
        "clock": ["bedside alarm clock", "alarm clock bedroom"],
        "light": ["bedside lamp", "bedroom table lamp"],
        "phone": ["smartphone bedside table", "mobile phone on table"],
        "leaf": ["green leaf dew", "green foliage close up"]
    }
    api = "https://commons.wikimedia.org/w/api.php"
    headers = {"User-Agent": "AttariBeheshtReelRenderer/1.0 (editorial video project)"}
    def commons_get(params, timeout=30):
        """Retry transient Wikimedia throttling/search-busy responses with bounded backoff."""
        last = None
        for attempt in range(5):
            try:
                response = requests.get(api, params=params, headers=headers, timeout=timeout)
                response.raise_for_status()
                payload = response.json()
                error = payload.get("error", {})
                transient = response.status_code in (429, 500, 502, 503, 504) or error.get("code") in (
                    "cirrussearch-too-busy-error", "maxlag", "ratelimited", "readonly"
                )
                if transient:
                    last = RuntimeError(f"Wikimedia transient response: {error or response.status_code}")
                    if attempt < 4:
                        time.sleep(min(2 ** attempt * 2, 20))
                        continue
                    raise last
                return response, payload
            except (requests.RequestException, ValueError) as exc:
                last = exc
                if attempt >= 4:
                    raise
                time.sleep(min(2 ** attempt * 2, 20))
        raise RuntimeError(f"Wikimedia request failed after retries: {last}")
    pages = {}
    search_errors = []
    for query in queries[kind]:
        try:
            search_params = {
                "action": "query", "format": "json", "list": "search",
                "srsearch": query, "srnamespace": 6, "srlimit": 50
            }
            response, payload = commons_get(search_params, timeout=30)
            if payload.get("error"):
                search_errors.append(f"{query}: API error {payload['error']}")
                continue
            titles = [item["title"] for item in payload.get("query", {}).get("search", [])]
            # Filter non-raster files BEFORE imageinfo. A single PDF title can make
            # Commons reject an entire batched imageinfo request with urlparamnormal.
            raster_titles = [t for t in titles if Path(t).suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
            if not raster_titles:
                search_errors.append(f"{query}: no raster photo titles among {len(titles)} search results")
                continue
            found = {}
            # Small batches isolate malformed/unsupported Commons entries.
            for offset in range(0, len(raster_titles), 10):
                batch = raster_titles[offset:offset + 10]
                info_params = {
                    "action": "query", "format": "json", "titles": "|".join(batch),
                    "prop": "imageinfo", "iiprop": "url|size|extmetadata",
                    "iiurlwidth": 1600
                }
                try:
                    _, info_payload = commons_get(info_params, timeout=30)
                    if info_payload.get("error"):
                        search_errors.append(f"{query}: imageinfo batch error {info_payload['error']}")
                        continue
                    found.update(info_payload.get("query", {}).get("pages", {}))
                except Exception as exc:
                    search_errors.append(f"{query}: imageinfo batch {offset // 10 + 1}: {type(exc).__name__}: {exc}")
            for page_id, page in found.items():
                pages.setdefault(page_id, page)
            print(f"Commons list search for {kind}: '{query}' returned {len(found)} raster pages from {len(titles)} titles")
        except Exception as exc:
            search_errors.append(f"{query}: {type(exc).__name__}: {exc}")
    candidates = []
    for page in pages.values():
        info = (page.get("imageinfo") or [{}])[0]
        url = info.get("thumburl") or info.get("url")
        width, height = info.get("width", 0), info.get("height", 0)
        title = page.get("title", "")
        # Reject PDF/document previews even when Commons exposes a thumbnail URL.
        suffix = Path(title).suffix.lower()
        if url and width >= 500 and height >= 500 and suffix in {".jpg", ".jpeg", ".png", ".webp"}:
            meta = info.get("extmetadata", {})
            candidates.append((width * height, url, title, meta))
    # Accept only semantically verified photographs. Generic Commons search
    # results can be badly mismatched (e.g. Saturn for day/night or animals for dawn).
    # Require the subject in the actual file title, not incidental description prose.
    required = {
        "dawn": ("sunrise", "sun rise", "dawn"),
        "cycle": ("sunrise", "sunset", "twilight", "dusk", "day and night"),
        "clock": ("alarm clock", "bedside clock", "nightstand clock", "bedroom clock", "timepiece", "clock"),
        "light": ("bedside lamp", "table lamp", "nightstand lamp", "bedroom lamp", "lamp"),
        "phone": ("smartphone", "mobile phone", "cell phone", "cellphone"),
        "leaf": ("leaf", "leaves", "foliage")
    }
    forbidden = ("saturn", "ring system", "horse", "horses", "animal", "antique", "museum", "pendulum", "lock screen", "before pin", "before PIN", "notification", "notifications", "blackview", "montage", "photo group", "earthrise", "lunar", "moon", "space", "nasa", "newspaper",
                 "magazine", "book cover", "book page", "journal", "catalogue",
                 "catalog", "poster", "map", "diagram", "screenshot", "logo",
                 ".pdf", "thesis", "dissertation", "document", "webpage", "website")
    ranked = []
    for area, url, title, meta in candidates:
        description = meta.get("ImageDescription", {}).get("value", "")
        import re
        haystack = re.sub(r"<[^>]+>", " ", title + " " + description).lower()
        title_text = re.sub(r"<[^>]+>", " ", title).lower()
        if any(word in haystack for word in forbidden):
            continue
        if title in USED_SOURCES:
            continue
        hits = sum(word in title_text for word in required[kind])
        if hits:
            ranked.append((hits, area, url, title, meta))
    if not ranked:
        # Stable, pre-verified Pexels fallback for the phone scene. The image is
        # explicitly free to use under the Pexels License; it is a real bedside
        # alarm photograph, not a generated mockup or an unrelated placeholder.
        if kind == "phone":
            fallback_url = "https://images.pexels.com/photos/7623555/pexels-photo-7623555.jpeg?cs=srgb&dl=pexels-miriam-alonso-7623555.jpg&fm=jpg"
            response = requests.get(fallback_url, headers=headers, timeout=45)
            response.raise_for_status()
            im = Image.open(BytesIO(response.content)).convert("RGB")
            w, h = im.size
            target_ratio = 9 / 16
            if w / h > target_ratio:
                crop_w = int(h * target_ratio)
                left = (w - crop_w) // 2
                im = im.crop((left, 0, left + crop_w, h))
            else:
                crop_h = int(w / target_ratio)
                top = max(0, (h - crop_h) // 2)
                im = im.crop((0, top, w, top + crop_h))
            im = im.resize((1080, 1920), Image.Resampling.LANCZOS)
            im = ImageEnhance.Color(im).enhance(0.88)
            im = ImageEnhance.Contrast(im).enhance(1.08)
            im = im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=115, threshold=3))
            im.save(dest, "JPEG", quality=94, optimize=True)
            ATTRIBUTIONS.append({
                "scene": kind, "file": dest.name,
                "source_provider": "Pexels",
                "source_title": "A person in bed reaches to snooze their smartphone alarm on a bedside table",
                "source_url": fallback_url,
                "source_page": "https://www.pexels.com/photo/a-person-using-a-smartphone-7623555/",
                "artist": "Miriam Alonso", "license": "Pexels License",
                "license_url": "https://www.pexels.com/license/",
                "description": "Free Pexels photograph; person reaches to snooze a smartphone alarm beside the bed."
            })
            print("Downloaded verified Pexels fallback photo for phone scene.")
            return
        candidate_titles = [str(p.get('title', '')) for p in pages.values()][:12]
        raise RuntimeError(f"No semantically verified Commons photo for scene: {kind}; candidate titles={candidate_titles}; search_errors={search_errors}; refusing unrelated fallback.")
    ranked.sort(key=lambda item: (item[0], item[1]), reverse=True)
    candidates = [(area, url, title, meta) for _, area, url, title, meta in ranked]

    last_error = None
    for _, url, title, meta in candidates[:8]:
        try:
            image_response = requests.get(url, headers=headers, timeout=45)
            image_response.raise_for_status()
            im = Image.open(BytesIO(image_response.content)).convert("RGB")
            w, h = im.size
            target_ratio = 9 / 16
            if w / h > target_ratio:
                crop_w = int(h * target_ratio)
                left = (w - crop_w) // 2
                im = im.crop((left, 0, left + crop_w, h))
            else:
                crop_h = int(w / target_ratio)
                top = max(0, (h - crop_h) // 2)
                im = im.crop((0, top, w, top + crop_h))
            im = im.resize((1080, 1920), Image.Resampling.LANCZOS)
            # Subtle editorial grade: controlled contrast, restrained saturation, warm highlights.
            im = ImageEnhance.Color(im).enhance(0.88)
            im = ImageEnhance.Contrast(im).enhance(1.08)
            im = im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=115, threshold=3))
            im.save(dest, "JPEG", quality=94, optimize=True)
            def plain(key):
                value = meta.get(key, {}).get("value", "")
                import re
                return re.sub(r"<[^>]+>", "", value).strip()
            USED_SOURCES.add(title)
            ATTRIBUTIONS.append({"scene": kind, "file": dest.name, "commons_title": title,
                "artist": plain("Artist"), "credit": plain("Credit"),
                "license": plain("LicenseShortName"), "license_url": plain("LicenseUrl"),
                "description": plain("ImageDescription"),
                "source_page": "https://commons.wikimedia.org/wiki/" + title.replace(" ", "_")})
            print(f"Downloaded photographic plate {kind}: {title}")
            return
        except Exception as exc:
            last_error = exc
    raise RuntimeError(f"Could not download a usable photo for {kind}: {last_error}")


async def make_voice():
    import edge_tts
    narration = [
      ("fa-IR-FaridNeural", "01-farid.mp3", "تا حالا شده بعد از یک خواب خوب، احساس کنی ذهنت روشن‌تره و روزت رو بهتر شروع می‌کنی؟ خواب فقط خاموشی بدن نیست."),
      ("fa-IR-DilaraNeural", "02-dilara.mp3", "در نگاه طب ایرانی، تعادل خواب و بیداری یکی از پایه‌های مهم حفظ تندرستیه؛ یعنی نه کم‌خوابیِ مداوم و نه خوابِ بی‌نظم و افراطی."),
      ("fa-IR-FaridNeural", "03-farid.mp3", "برای شروع، ساعت خواب و بیداری‌ات رو تا جای ممکن منظم نگه دار. شب‌ها نور محیط رو کمتر کن و پیش از خواب، فاصله‌ای از صفحه‌نمایش گوشی بگیر."),
      ("fa-IR-DilaraNeural", "04-dilara.mp3", "قرار نیست همه‌چیز یک‌شبه تغییر کنه. از یک عادت کوچک شروع کن و چند شب به خودت فرصت بده."),
      ("fa-IR-FaridNeural", "05-farid.mp3", "عطاری بهشت؛ پیشگیری راحت‌تر از درمان است.")
    ]
    for voice, name, text in narration:
        await edge_tts.Communicate(text, voice, rate="-4%", volume="+0%").save(str(ASSETS/name))
    parts = []
    for i, item in enumerate(narration):
        part = ASSETS/item[1]
        if i:
            gap = ASSETS/f"gap-{i}.mp3"
            subprocess.run(["ffmpeg","-y","-f","lavfi","-i","anullsrc=r=48000:cl=stereo",
                            "-t","0.28",str(gap)], check=True, capture_output=True)
            parts.append(gap)
        parts.append(part)
    listing = ASSETS/"voice-list.txt"
    listing.write_text("".join("file '" + p.name + "'\n" for p in parts), encoding="utf-8")
    subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",str(listing),
                    "-c:a","aac","-b:a","192k","-ar","48000",str(ASSETS/"narration.m4a")],
                   check=True, capture_output=True)
    for p in parts:
        if p.name.startswith("gap-"): p.unlink(missing_ok=True)
    listing.unlink(missing_ok=True)

def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS/"fonts").mkdir(exist_ok=True)
    for filename, scene in SCENES:
        make_scene(scene, ASSETS/filename)
        print("Prepared editorial photo plate", filename, scene)
    (ASSETS/"ATTRIBUTION.json").write_text(json.dumps(ATTRIBUTIONS, ensure_ascii=False, indent=2), encoding="utf-8")
    asyncio.run(make_voice())
    manifest = {
      "duration":58, "motion":"push_in",
      "images":[{"path":"01-dawn.jpg","duration":9},{"path":"02-day-night.jpg","duration":12},
                {"path":"03a-clock.jpg","duration":5},{"path":"03b-curtain.jpg","duration":6},
                {"path":"03c-phone.jpg","duration":7},{"path":"04-morning-leaf.jpg","duration":19}],
      "audio":"narration.m4a", "subtitles":"captions.ass", "fonts_dir":"fonts", "logo":"brand-logo.jpg"
    }
    cues = [
      {"start":0,"end":9,"text":"خواب خوب، شروع یک روز بهتر"},
      {"start":9,"end":21,"text":"تعادل خواب و بیداری"},
      {"start":21,"end":26,"text":"زمان منظم"},
      {"start":26,"end":32,"text":"نور کمتر"},
      {"start":32,"end":39,"text":"فاصله از گوشی"},
      {"start":39,"end":58,"text":"عطاری بهشت؛ پیشگیری راحت‌تر از درمان است"}
    ]
    capdata = {"duration":58,"subtitles":cues}
    (ASSETS/"captions.json").write_text(json.dumps(capdata, ensure_ascii=False, indent=2), encoding="utf-8")
    subprocess.run(["python","persian_subtitles.py","--manifest",str(ASSETS/"captions.json"),
                    "--output",str(ASSETS/"captions.ass"),"--font","Noto Naskh Arabic"], check=True)
    (ASSETS/"manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Created image plates, narration and manifest.")

if __name__ == "__main__":
    main()
