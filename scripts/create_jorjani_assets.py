#!/usr/bin/env python3
"""Build Jorjani reel assets from public Library of Congress manuscript imagery and two Persian voices."""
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

def request_bytes(url, timeout=120, attempts=5):
    last=None
    for attempt in range(attempts):
        try:
            req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0 (compatible; AttariBeheshtEducationalReel/1.0)","Accept":"application/json,image/*,*/*"})
            with urllib.request.urlopen(req,timeout=timeout) as r:
                return r.read()
        except (TimeoutError, socket.timeout, urllib.error.URLError, ConnectionError) as exc:
            last=exc
            if attempt+1 < attempts:
                wait=min(8*(2**attempt),45)
                print(f"Temporary source error (attempt {attempt+1}/{attempts}); retrying in {wait}s: {exc}",flush=True)
                time.sleep(wait)
    raise RuntimeError(f"Could not retrieve public source after {attempts} attempts: {url}") from last

def get_json(url):
    return json.loads(request_bytes(url,timeout=120,attempts=5))

def find_image(q):
    url="https://www.loc.gov/search/?"+urllib.parse.urlencode({"q":q,"fo":"json","c":10})
    data=get_json(url)
    for item in data.get("results",[]):
        urls=item.get("image_url")
        if isinstance(urls,list) and urls: return urls[0]
        resources=item.get("resources") or []
        for res in resources:
            for f in (res.get("files") or []):
                if isinstance(f,dict) and f.get("url") and any(ext in f["url"].lower() for ext in (".jpg",".jpeg",".png")):
                    return f["url"]
    raise RuntimeError("No public manuscript image found for: "+q)

for i,q in enumerate(QUERIES,1):
    target=ASSETS/f"jorjani-scene-{i:02d}.jpg"
    if not target.exists():
        image_url=find_image(q)
        target.write_bytes(request_bytes(image_url,timeout=120,attempts=5))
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
        duration=float(probe.strip())
        frames.append(round((duration+0.28)*30))
    (ROOT/"src/jorjani-timing.ts").write_text("export const JORJANI_DURATIONS = ["+", ".join(map(str,frames))+"] as const;\n",encoding="utf-8")
    total=sum(frames)/30
    (OUT/"timing.json").write_text(json.dumps({"scene_frames":frames,"fps":30,"total_frames":sum(frames),"duration_seconds":total},ensure_ascii=False,indent=2))
    attribution={"source":"Library of Congress","queries":QUERIES,"note":"Public catalog search; verify item-level attribution in final QC."}
    (OUT/"ATTRIBUTION.json").write_text(json.dumps(attribution,ensure_ascii=False,indent=2))
    print("voice durations",frames,"total",round(total,2),flush=True)
asyncio.run(make_voice())
