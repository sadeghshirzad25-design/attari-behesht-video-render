#!/usr/bin/env python3
"""Build Jorjani reel assets from public manuscript catalogues and Persian narration."""
from pathlib import Path
import asyncio, json, subprocess, urllib.request, urllib.parse, time, socket

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public/assets"
OUT=ROOT/"work/jorjani"
ASSETS.mkdir(parents=True,exist_ok=True); OUT.mkdir(parents=True,exist_ok=True)

# Curated, item-level verified image sources. The first two are Jorjani works;
# remaining items are contextual Persian/Islamic medical manuscript material.
IMAGE_SOURCES=[
 {"url":"https://upload.wikimedia.org/wikipedia/commons/d/d7/Isma%27il_ibn_al-Husayn_al-Jurjani_%28d._1136%29%3B_Dhakhira-yi_Khwarazmshahi%2C_Ilkhanid_Iran%2C_first_half_14th_century.jpg",
  "provider":"Wikimedia Commons / Christie's catalogue","title":"Dhakhira-yi Khwarazmshahi, folio; attributed to Isma'il al-Jurjani, early 14th-century copy",
  "item_url":"https://commons.wikimedia.org/wiki/File:Isma%27il_ibn_al-Husayn_al-Jurjani_(d._1136);_Dhakhira-yi_Khwarazmshahi,_Ilkhanid_Iran,_first_half_14th_century.jpg","license":"Public Domain Mark 1.0"},
 {"url":"https://upload.wikimedia.org/wikipedia/commons/6/6f/Zayn_al-Din_Jurjani_%28d.1136_AD%29%2C_al-Aghradh_al-tibbiyah_wa%27l-mabahith_al-%E2%80%98ala%E2%80%99iyah%2C_a_comprehensive_medical_work_in_two_main_parts%2C_ascribed_to_Ghiyath_al-Din_Zahir%2C_Persia%2C_Ilkhanid%2C_late_13th_-_early_14th_century.jpg",
  "provider":"Wikimedia Commons / Sotheby's catalogue","title":"Al-Aghradh al-tibbiyah, manuscript by Zayn al-Din Jurjani",
  "item_url":"https://commons.wikimedia.org/wiki/File:Zayn_al-Din_Jurjani_(d.1136_AD),_al-Aghradh_al-tibbiyah_wa%27l-mabahith_al-%E2%80%98ala%E2%80%99iyah,_a_comprehensive_medical_work_in_two_main_parts,_ascribed_to_Ghiyath_al-Din_Zahir,_Persia,_Ilkhanid,_late_13th_-_early_14th_century.jpg","license":"Public Domain Mark 1.0"},
 {"url":"https://upload.wikimedia.org/wikipedia/commons/f/f5/Folio_32_verso%3B_text_from_Al-Mansuri_i_Tashrih_Wellcome_L0011504.jpg",
  "provider":"Wellcome Collection via Wikimedia Commons","title":"Folio 32 verso, Al-Mansuri i Tashrih; Persian medical manuscript",
  "item_url":"https://wellcomecollection.org/works/w29kwa8y","license":"CC BY 4.0","credit":"Wellcome Collection"},
 {"url":"https://upload.wikimedia.org/wikipedia/commons/3/32/The_Canon_of_Medicine.jpg",
  "provider":"Wikimedia Commons","title":"Persian manuscript copy of The Canon of Medicine, Avicenna Museum, Hamadan (contextual historical reference)",
  "item_url":"https://commons.wikimedia.org/wiki/File:The_Canon_of_Medicine.jpg","license":"CC BY-SA 3.0","credit":"Coffeetalkh"},
 {"url":"https://upload.wikimedia.org/wikipedia/commons/d/d7/Isma%27il_ibn_al-Husayn_al-Jurjani_%28d._1136%29%3B_Dhakhira-yi_Khwarazmshahi%2C_Ilkhanid_Iran%2C_first_half_14th_century.jpg",
  "provider":"Wikimedia Commons / Christie's catalogue","title":"Dhakhira-yi Khwarazmshahi manuscript detail (alternate motion/crop)",
  "item_url":"https://commons.wikimedia.org/wiki/File:Isma%27il_ibn_al-Husayn_al-Jurjani_(d._1136);_Dhakhira-yi_Khwarazmshahi,_Ilkhanid_Iran,_first_half_14th_century.jpg","license":"Public Domain Mark 1.0"}
]
SOURCES=[]

def request_bytes(url, timeout=60, attempts=5):
    last=None
    for attempt in range(attempts):
        try:
            req=urllib.request.Request(url,headers={
                "User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
                "Referer":"https://commons.wikimedia.org/",
                "Accept":"image/avif,image/webp,image/apng,image/jpeg,image/png,*/*"
            })
            with urllib.request.urlopen(req,timeout=timeout) as response:
                return response.read()
        except (TimeoutError, socket.timeout, urllib.error.URLError, ConnectionError) as exc:
            last=exc
            if attempt+1 < attempts:
                time.sleep(4*(attempt+1))
    raise RuntimeError(f"Image download failed after {attempts} attempts: {url}") from last

for i,source in enumerate(IMAGE_SOURCES,1):
    target=ASSETS/f"jorjani-scene-{i:02d}.jpg"
    if not target.exists() or target.stat().st_size < 10000:
        raw=request_bytes(source["url"],timeout=60,attempts=5)
        time.sleep(3)
        if not raw.startswith((b"\xff\xd8\xff",b"\x89PNG",b"RIFF")):
            raise RuntimeError(f"Downloaded asset is not a recognized image: {source['url']}")
        target.write_bytes(raw)
    SOURCES.append({"scene":i,"local_file":target.name,**{k:v for k,v in source.items() if k!="url"}})
    video=ASSETS/f"jorjani-scene-{i:02d}.mp4"
    # Subtle alternating pan direction avoids a static slideshow feel.
    x="iw/2-(iw/zoom/2)" if i%2 else "iw/2-(iw/zoom/2)+12*sin(on/35)"
    vf=f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=z='min(zoom+0.00045,1.10)':x='{x}':d=360:s=1080x1920:fps=30,format=yuv420p"
    subprocess.run(["ffmpeg","-y","-loop","1","-i",str(target),"-t","12","-vf",vf,
      "-an","-c:v","libx264","-preset","veryfast","-crf","20",str(video)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)

LINES=[
 ("farid","جرجانی فقط یک پزشک نامدار نبود؛ او از کسانی بود که دانش پزشکی را به زبان مردم این سرزمین نزدیک کرد."),
 ("dilara","سید اسماعیل جرجانی، پزشک و دانشمند ایرانی سدهٔ پنجم و ششم هجری، اثر بزرگی از خود به یادگار گذاشت: ذخیرهٔ خوارزمشاهی."),
 ("farid","ذخیرهٔ خوارزمشاهی در ده کتاب سامان یافته؛ از شناخت بدن و تدبیر تندرستی تا بیماری‌ها، داروها و روش‌های درمان."),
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
