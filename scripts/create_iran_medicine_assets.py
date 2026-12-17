#!/usr/bin/env python3
"""Build a dedicated Iran medical heritage reel with two Persian neural voices."""
from pathlib import Path
import asyncio, json, re, subprocess, urllib.request

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public"/"assets"
OUT=ROOT/"work"/"iran-medicine"
ASSETS.mkdir(parents=True,exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)
CLIPS=[
 {"id":13721415,"file":"iran-manuscript.mp4","creator":"Lina Kanaan","page":"https://www.pexels.com/video/turning-pages-in-book-13721415/","description":"Turning manuscript pages"},
 {"id":37340388,"file":"iran-arches.mp4","creator":"HÜSEYİN AVCI","page":"https://www.pexels.com/video/historic-stone-corridor-with-arches-37340388/","description":"Historic stone corridor with arches"},
 {"id":5762321,"file":"iran-apothecary.mp4","creator":"Miguel Á. Padriñán","page":"https://www.pexels.com/video/vintage-apothecary-items-5762321/","description":"Antique apothecary instruments and glass jars"},
 {"id":36114346,"file":"iran-writing.mp4","creator":"Asiye Betül Dokuyucu","page":"https://www.pexels.com/video/close-up-of-pen-writing-arabic-text-on-paper-36114346/","description":"Pen writing Arabic script on paper"},
]
LINES=[
 ("farid","وقتی از تاریخ پزشکی ایران حرف می‌زنیم، فقط از چند نام مشهور صحبت نمی‌کنیم؛ از سنتی علمی حرف می‌زنیم که تجربه، مشاهده و نگارش را کنار هم قرار داد."),
 ("dilara","محمد بن زکریای رازی، با نگاه مشاهده‌گر و آثار پزشکی‌اش، یکی از چهره‌های اثرگذار این تاریخ است. او تجربه‌های خود را در کنار نوشته‌های پیشینیان ثبت می‌کرد."),
 ("farid","ابن‌سینا نیز با کتاب قانون در طب، دانسته‌های پزشکی زمان خود را در اثری منظم گرد آورد؛ اثری که قرن‌ها در آموزش پزشکی اثرگذار بود."),
 ("dilara","چند قرن بعد، سید اسماعیل جرجانی با ذخیرهٔ خوارزمشاهی، دانشی گسترده درباره شناخت بدن، تندرستی، بیماری‌ها و داروها را به زبان فارسی گرد آورد."),
 ("farid","از رازی تا ابن‌سینا و جرجانی، میراثی از مشاهده، ثبت تجربه و آموزش باقی مانده است. آن را با نگاه نقادانه بخوانیم و برای سلامت امروز از دانش معتبر امروز بهره بگیریم."),
]
def download(item):
 target=ASSETS/item["file"]
 req=urllib.request.Request(f'https://www.pexels.com/download/video/{item["id"]}/',
   headers={"User-Agent":"Mozilla/5.0","Referer":item["page"],"Accept":"video/mp4,*/*"})
 with urllib.request.urlopen(req,timeout=120) as response,target.open("wb") as f:
  while True:
   chunk=response.read(1024*1024)
   if not chunk: break
   f.write(chunk)
 if not target.exists() or target.stat().st_size<100_000: raise RuntimeError(f"Invalid Pexels download {item['id']}")
async def main():
 for clip in CLIPS:
  print("Downloading topic-matched scene:",clip["id"],flush=True); download(clip)
 import edge_tts
 frames=[]
 for i,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
  raw=OUT/f"raw-{i:02d}.mp3"
  await edge_tts.Communicate(line,voice=voice,rate="-4%",volume="+0%").save(str(raw))
  if raw.stat().st_size<1024: raise RuntimeError(f"Empty narration segment {i}")
  asset=ASSETS/f"iran-voice-{i:02d}.mp3"
  probe=subprocess.run(["ffmpeg","-hide_banner","-i",str(raw),"-af","silencedetect=noise=-65dB:d=0.18","-f","null","-"],capture_output=True,text=True)
  d=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(raw)],capture_output=True,text=True,check=True)
  source=float(d.stdout.strip()); starts=re.findall(r"silence_start: ([0-9.]+)",probe.stderr); trim=source
  if starts:
   candidate=float(starts[-1])+0.12
   if 0.18<source-candidate<2.5: trim=candidate
  subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),"-t",f"{trim:.3f}","-af","volume=1.5","-codec:a","libmp3lame","-q:a","2",str(asset)],check=True)
  d2=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(asset)],capture_output=True,text=True,check=True)
  frames.append(round((float(d2.stdout.strip())+0.22)*30))
 (ROOT/"src"/"iran-medicine-timing.ts").write_text("export const IRAN_MEDICINE_DURATIONS = ["+", ".join(map(str,frames))+"] as const;\\n",encoding="utf-8")
 total=sum(frames)
 (OUT/"timing.json").write_text(json.dumps({"scene_frames":frames,"fps":30,"total_frames":total,"duration_seconds":total/30},indent=2),encoding="utf-8")
 (OUT/"ATTRIBUTION.json").write_text(json.dumps([{"source":"Pexels","creator":c["creator"],"description":c["description"],"source_page":c["page"],"license":"Pexels License"} for c in CLIPS],ensure_ascii=False,indent=2),encoding="utf-8")
 print("Prepared five synchronized Persian narration segments:",frames,"duration",total/30,flush=True)
if __name__=="__main__": asyncio.run(main())
