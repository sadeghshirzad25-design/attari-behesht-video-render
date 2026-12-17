#!/usr/bin/env python3
"""Build Jorjani reel assets from public manuscript catalogues and Persian narration."""
from pathlib import Path
import asyncio, json, subprocess, urllib.request, urllib.parse, time, socket

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public/assets"
OUT=ROOT/"work/jorjani"
ASSETS.mkdir(parents=True,exist_ok=True); OUT.mkdir(parents=True,exist_ok=True)

QUERIES=[
 "Persian medical manuscript illuminated manuscript",
 "Zakhireye Khwarazmshahi manuscript",
 "Persian manuscript calligraphy medical",
 "Islamic manuscript medicine miniature",
 "Persian manuscript gold illumination"
]
SOURCES=[]

def request_bytes(url, timeout=35, attempts=2):
    last=None
    for attempt in range(attempts):
        try:
            req=urllib.request.Request(url,headers={
                "User-Agent":"AttariBeheshtEducationalReel/1.1 (public-domain educational project)",
                "Accept":"application/json,image/*,*/*"
            })
            with urllib.request.urlopen(req,timeout=timeout) as r:
                return r.read()
        except (TimeoutError, socket.timeout, urllib.error.URLError, ConnectionError) as exc:
            last=exc
            if attempt+1 < attempts:
                time.sleep(3*(attempt+1))
    raise RuntimeError(f"Source request failed after {attempts} attempts: {url}") from last

def get_json(url):
    return json.loads(request_bytes(url,timeout=35,attempts=2))

def loc_image(q):
    url="https://www.loc.gov/search/?"+urllib.parse.urlencode({"q":q,"fo":"json","c":10})
    data=get_json(url)
    for item in data.get("results",[]):
        urls=item.get("image_url")
        if isinstance(urls,list) and urls:
            return urls[0], {"provider":"Library of Congress","title":item.get("title"),"item_url":item.get("url"),"query":q}
        for res in item.get("resources") or []:
            for f in res.get("files") or []:
                if isinstance(f,dict) and f.get("url") and any(x in f["url"].lower() for x in (".jpg",".jpeg",".png")):
                    return f["url"], {"provider":"Library of Congress","title":item.get("title"),"item_url":item.get("url"),"query":q}
    raise RuntimeError("No suitable image in LOC results")

def commons_image(q):
    # Commons search is less strict than the old filetype:bitmap query. Try
    # several related catalogue terms and accept raster thumbnails by MIME.
    searches=[q, "Persian manuscript", "Islamic medical manuscript", "Persian miniature manuscript"]
    last_count=0
    for term in searches:
        params={
          "action":"query","format":"json","generator":"search","gsrsearch":term,
          "gsrnamespace":6,"gsrlimit":30,"prop":"imageinfo",
          "iiprop":"url|mime|extmetadata","iiurlwidth":1800
        }
        url="https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(params)
        data=get_json(url)
        pages=(data.get("query") or {}).get("pages") or {}
        last_count=max(last_count,len(pages))
        for page in pages.values():
            infos=page.get("imageinfo") or []
            if not infos:
                continue
            info=infos[0]
            mime=(info.get("mime") or "").lower()
            # Wikimedia supplies JPEG/PNG/WebP thumbnails even for TIFF originals.
            candidate=info.get("thumburl") or info.get("url")
            if not candidate or not mime.startswith("image/") or mime in ("image/svg+xml","image/gif"):
                continue
            meta=info.get("extmetadata") or {}
            def val(k):
                v=meta.get(k) or {}
                return v.get("value") if isinstance(v,dict) else None
            return candidate, {
              "provider":"Wikimedia Commons","title":page.get("title"),
              "description":val("ImageDescription"),"artist":val("Artist"),
              "license":val("LicenseShortName"),"license_url":val("LicenseUrl"),
              "file_page":"https://commons.wikimedia.org/wiki/"+urllib.parse.quote(page.get("title","").replace(" ","_")),
              "mime":mime,"query":term
            }
    raise RuntimeError(f"No raster image found in Wikimedia Commons results ({last_count} file pages checked)")

def find_image(q):
    try:
        return loc_image(q)
    except Exception as loc_error:
        print(f"LOC unavailable for query; using Commons fallback: {loc_error}",flush=True)
        try:
            return commons_image(q)
        except Exception as commons_error:
            raise RuntimeError(f"No image found for query '{q}'. LOC: {loc_error}; Commons: {commons_error}") from commons_error

for i,q in enumerate(QUERIES,1):
    target=ASSETS/f"jorjani-scene-{i:02d}.jpg"
    if not target.exists() or target.stat().st_size < 10000:
        image_url, metadata=find_image(q)
        raw=request_bytes(image_url,timeout=50,attempts=2)
        if not raw.startswith((b"\xff\xd8\xff",b"\x89PNG",b"RIFF")):
            raise RuntimeError(f"Downloaded asset is not a recognized image: {image_url}")
        target.write_bytes(raw)
    else:
        metadata={"provider":"cached asset","note":"Existing image retained; source metadata must be confirmed in final QC.","query":q}
    SOURCES.append({"scene":i,"local_file":target.name,**metadata})
    video=ASSETS/f"jorjani-scene-{i:02d}.mp4"
    subprocess.run(["ffmpeg","-y","-loop","1","-i",str(target),"-t","12","-vf",
      "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=z='min(zoom+0.00045,1.10)':d=360:s=1080x1920:fps=30,format=yuv420p",
      "-an","-c:v","libx264","-preset","veryfast","-crf","20",str(video)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)

LINES=[
 ("farid","جرجانی فقط یک پزشک نامدار نبود؛ او از کسانی بود که دانش پزشکی را به زبان مردم این سرزمین نزدیک کرد."),
 ("dilara","سید اسماعیل جرجانی، پزشک و دانشمند ایرانی سدهٔ پنجم و ششم هجری، اثر بزرگی از خود به یادگار گذاشت: ذخیرهٔ خوارزمشاهی."),
 ("farid","این کتاب در ده بخش سامان یافته؛ از شناخت بدن و تدبیر تندرستی تا بیماری‌ها، داروها و روش‌های درمان."),
 ("dilara","اهمیت کار او تنها در گردآوری دانش نبود؛ جرجانی پزشکی را به فارسی نوشت و برای زبان علمی فارسی جایگاهی ماندگار ساخت."),
 ("farid","امروز با ورق زدن نسخه‌های خطی، بخشی از میراثی را می‌بینیم که دانش و زبان را کنار هم نشاند. جرجانی؛ نامی در حافظهٔ پزشکی ایران.")
]
async def make_voice():
    import edge_tts
    frames=[]
    for i,(speaker,line) in enumerate(LINES,1):
        voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
        target=ASSETS/f"jorjani-voice-{i:02d}.mp3"
        await edge_tts.Communicate(line,voice=voice,rate="-3%",volume="+0%").save(str(target))
        probe=subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(target)],text=True)
        frames.append(round((float(probe.strip())+0.28)*30))
    (ROOT/"src/jorjani-timing.ts").write_text("export const JORJANI_DURATIONS = ["+", ".join(map(str,frames))+"] as const;\n",encoding="utf-8")
    total=sum(frames)/30
    (OUT/"timing.json").write_text(json.dumps({"scene_frames":frames,"fps":30,"total_frames":sum(frames),"duration_seconds":total},ensure_ascii=False,indent=2))
    print("voice durations",frames,"total",round(total,2),flush=True)
asyncio.run(make_voice())

(OUT/"ATTRIBUTION.json").write_text(json.dumps({
 "image_sources":SOURCES,
 "important_note":"These are contextual historical manuscript images returned by public catalogue searches. Do not describe any image as an original page of Zakhireh-ye Khwarazmshahi unless its item-level catalogue record explicitly confirms that attribution.",
 "narration_voices":{"provider":"Edge TTS","voice_ids":["fa-IR-FaridNeural","fa-IR-DilaraNeural"],"approval_status":"Voice IDs are configured from the user\u0027s previously approved cast; generated audio still requires listening and quality control."}
},ensure_ascii=False,indent=2))
