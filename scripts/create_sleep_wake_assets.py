#!/usr/bin/env python3
"""Fetch distinct Wikimedia Commons photo plates and create Persian narration."""
from __future__ import annotations
import asyncio, json, re, subprocess, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path("projects/sleep-wake")
ASSETS = ROOT / "assets"
UA = "AttariBeheshtReelBuilder/1.0 (educational reel; contact via GitHub repository)"
QUERIES = [
    ("01-dawn.jpg", "bedroom dawn sunlight sheer curtains interior"),
    ("02-day-night.jpg", "earth day night terminator planet space"),
    ("03a-clock.jpg", "analog alarm clock bedside table"),
    ("03b-curtain.jpg", "curtain window warm bedside lamp interior"),
    ("03c-phone.jpg", "smartphone on wooden bedside table"),
    ("04-morning-leaf.jpg", "green leaf morning dew sunlight window")
]

def commons_search(query: str) -> list[dict]:
    # Try Commons file namespace first, then an unrestricted search filtered to files.
    attempts = [
        {"srnamespace":"6"},
        {}
    ]
    hits = []
    for extra in attempts:
        params = {"action":"query", "list":"search", "srsearch":query,
                  "srlimit":"30", "format":"json", "formatversion":"2", **extra}
        url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
        req = urllib.request.Request(url, headers={"User-Agent":UA, "Accept":"application/json"})
        payload = None
        # Commons CirrusSearch can temporarily reject anonymous CI traffic.
        # Retry transient overload responses with bounded exponential backoff.
        for retry in range(5):
            try:
                with urllib.request.urlopen(req, timeout=35) as res:
                    payload = json.load(res)
            except Exception as exc:
                print("Commons transport error:", str(exc)[:240])
                if retry == 4:
                    break
                time.sleep(min(4 * (2 ** retry), 30))
                continue
            error = payload.get("error") or {}
            if error.get("code") in ("cirrussearch-too-busy-error", "ratelimited", "maxlag"):
                print("Commons temporary overload; retry", retry + 1, error.get("code"))
                if retry == 4:
                    break
                time.sleep(min(4 * (2 ** retry), 30))
                continue
            if error:
                print("Commons API error:", json.dumps(error, ensure_ascii=False))
                break
            break
        if not payload or payload.get("error"):
            continue
        hits = (payload.get("query") or {}).get("search") or []
        hits = [h for h in hits if h.get("ns") == 6]
        if hits:
            break
    pageids = [str(hit.get("pageid")) for hit in hits if hit.get("pageid")]
    if not pageids:
        print("Commons search returned no file pages for:", repr(query))
        return []
    info_params = {"action":"query", "pageids":"|".join(pageids),
                   "prop":"imageinfo", "iiprop":"url|extmetadata",
                   "iiurlwidth":"1600", "format":"json"}
    info_url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(info_params)
    req = urllib.request.Request(info_url, headers={"User-Agent":UA, "Accept":"application/json"})
    with urllib.request.urlopen(req, timeout=35) as res:
        data = json.load(res)
    pages = (data.get("query") or {}).get("pages") or {}
    if isinstance(pages, list):
        page_values = pages
    else:
        page_values = list(pages.values())
    candidates = []
    for page in page_values:
        info = (page.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata") or {}
        if info.get("mime") not in ("image/jpeg","image/png","image/webp"): continue
        image_url = info.get("thumburl") or info.get("url")
        if not image_url: continue
        def plain(key):
            return re.sub("<[^>]+>", "", str((meta.get(key) or {}).get("value",""))).strip()
        candidates.append({"title":page.get("title",""),"url":image_url,
            "license":plain("LicenseShortName"),"artist":plain("Artist"),
            "credit":plain("Credit"),"description":plain("ImageDescription"),
            "source":info.get("descriptionurl","")})
    print("Commons image candidates:", len(candidates), "for", repr(query))
    return candidates

def download(url: str, dest: Path):
    req = urllib.request.Request(url, headers={"User-Agent":UA})
    with urllib.request.urlopen(req, timeout=60) as res:
        data = res.read()
    if len(data) < 30000: raise RuntimeError("Image download unexpectedly small")
    dest.write_bytes(data)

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
    attribution, used = [], set()
    for filename, query in QUERIES:
        # Retry broad searches when Commons has no match for a detailed phrase.
        fallback_queries = {
          "01-dawn.jpg": ["bedroom", "sunrise window interior"],
          "02-day-night.jpg": ["earth day night", "planet earth space"],
          "03a-clock.jpg": ["alarm clock", "analog clock"],
          "03b-curtain.jpg": ["curtain window", "window interior"],
          "03c-phone.jpg": ["smartphone", "mobile phone"],
          "04-morning-leaf.jpg": ["green leaf dew", "leaf sunlight"]
        }
        choice = None
        for candidate_query in [query] + fallback_queries.get(filename, []):
            choices = commons_search(candidate_query)
            choice = next((x for x in choices if x["url"] not in used), None)
            if choice:
                print("Commons search matched", repr(candidate_query))
                break
        if not choice: raise RuntimeError(f"No distinct Commons image found after fallback searches for {filename}")
        used.add(choice["url"])
        download(choice["url"], ASSETS/filename)
        attribution.append({"file":filename, **choice})
        print("Downloaded", filename, "from", choice["title"])
    (ASSETS/"ATTRIBUTION.json").write_text(json.dumps(attribution, ensure_ascii=False, indent=2), encoding="utf-8")
    asyncio.run(make_voice())
    manifest = {
      "duration":58, "motion":"push_in",
      "images":[{"path":"01-dawn.jpg","duration":9},{"path":"02-day-night.jpg","duration":12},
                {"path":"03a-clock.jpg","duration":5},{"path":"03b-curtain.jpg","duration":6},
                {"path":"03c-phone.jpg","duration":7},{"path":"04-morning-leaf.jpg","duration":19}],
      "audio":"narration.m4a", "subtitles":"captions.ass", "fonts_dir":"fonts"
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
