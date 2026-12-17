#!/usr/bin/env python3
"""Build original, topic-matched Razi reel footage and synchronized two-voice narration."""
from pathlib import Path
import asyncio, json, shutil, subprocess, urllib.request
import re

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public"/"assets"
OUT=ROOT/"work"/"razi"
ASSETS.mkdir(parents=True,exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)
CLIPS=[
 {"id":13721415,"file":"razi-manuscript.mp4","creator":"Lina Kanaan","page":"https://www.pexels.com/video/turning-pages-in-book-13721415/","description":"Turning manuscript pages; historical opening"},
 {"id":37340388,"file":"razi-historical-corridor.mp4","creator":"HÜSEYİN AVCI","page":"https://www.pexels.com/video/historic-stone-corridor-with-arches-37340388/","description":"Vertical historical stone corridor with arches"},
 {"id":5762321,"file":"razi-apothecary.mp4","creator":"Miguel Á. Padriñán","page":"https://www.pexels.com/video/vintage-apothecary-items-5762321/","description":"Antique apothecary tools and glass jars"},
 {"id":36114346,"file":"razi-pen-writing.mp4","creator":"Asiye Betül Dokuyucu","page":"https://www.pexels.com/video/close-up-of-pen-writing-arabic-text-on-paper-36114346/","description":"Close-up of pen writing Arabic script"},
]
LINES=[
 ("farid","هزار سال پیش، پزشکی بود که برای شناخت بیماری، فقط به نوشته‌های گذشتگان بسنده نمی‌کرد."),
 ("dilara","او محمد زکریای رازی بود؛ پزشکی که آثار پیشینیان را می‌خواند، اما تجربه‌های خودش از درمان و مشاهده بیماران را هم ثبت می‌کرد."),
 ("farid","یادداشت‌های گسترده او بعدها، پس از درگذشتش، در مجموعه‌ای به نام الحاوی گردآوری شد؛ مجموعه‌ای از نقل‌های پزشکی، تجربه‌های بالینی و گزارش‌های درمانی."),
 ("dilara","در نوشته‌های رازی، گاهی می‌توان دید که تجربه واقعی بیمار، در کنار گفته‌های پزشکان پیشین قرار می‌گیرد؛ نه اینکه بی‌چون‌وچرا جای آن‌ها را بگیرد."),
 ("farid","شاید ماندگارترین درس او همین باشد: دانستن، پایان راه نیست؛ باید دید، سنجید و از تجربه آموخت."),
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
  print("Downloading scene footage:",clip["id"],flush=True); download(clip)
 import edge_tts
 frames=[]
 for i,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
  target=OUT/f"voice-{i:02d}.mp3"
  await edge_tts.Communicate(line,voice=voice,rate="-4%",volume="+0%").save(str(target))
  if target.stat().st_size<1024: raise RuntimeError(f"Empty narration segment {i}")
  asset=ASSETS/f"razi-voice-{i:02d}.mp3"
  # Trim only a clearly detected trailing pause. Keep 120 ms of room tone;
  # the conservative -65 dB threshold protects quiet Persian consonants.
  probe=subprocess.run(["ffmpeg","-hide_banner","-i",str(target),"-af","silencedetect=noise=-65dB:d=0.18","-f","null","-"],capture_output=True,text=True)
  duration_result=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(target)],capture_output=True,text=True,check=True)
  source_duration=float(duration_result.stdout.strip())
  starts=re.findall(r"silence_start: ([0-9.]+)",probe.stderr)
  trim_duration=source_duration
  if starts:
   candidate=float(starts[-1])+0.12
   if 0.18 < source_duration-candidate < 2.5:
    trim_duration=candidate
  # A gentle 1.50x gain adds 3.5 dB; measured source peak leaves safe headroom.
  subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(target),"-t",f"{trim_duration:.3f}","-af","volume=1.50","-codec:a","libmp3lame","-q:a","2",str(asset)],check=True)
  result=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(asset)],capture_output=True,text=True,check=True)
  seconds=float(result.stdout.strip())+0.22
  frames.append(round(seconds*30))
 timing="export const RAZI_DURATIONS = ["+", ".join(map(str,frames))+"] as const;\n"
 (ROOT/"src"/"razi-timing.ts").write_text(timing,encoding="utf-8")
 total=sum(frames)
 (OUT/"timing.json").write_text(json.dumps({"scene_frames":frames,"fps":30,"total_frames":total,"duration_seconds":total/30},indent=2),encoding="utf-8")
 attribution=[{"source":"Pexels","creator":c["creator"],"description":c["description"],"source_page":c["page"],"license":"Pexels License"} for c in CLIPS]
 (OUT/"ATTRIBUTION.json").write_text(json.dumps(attribution,ensure_ascii=False,indent=2),encoding="utf-8")
 print("Trimmed voice clips aligned to individual scenes:",frames,"total seconds",total/30,flush=True)
if __name__=="__main__": asyncio.run(main())
