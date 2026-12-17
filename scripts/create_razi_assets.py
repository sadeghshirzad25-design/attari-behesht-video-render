#!/usr/bin/env python3
"""Build original, topic-matched Razi reel footage and two-voice Persian narration."""
from pathlib import Path
import asyncio, json, subprocess, urllib.request

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public"/"assets"
OUT=ROOT/"work"/"razi"
ASSETS.mkdir(parents=True,exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)

CLIPS=[
 {"id":13721415,"file":"razi-manuscript.mp4","creator":"Lina Kanaan","page":"https://www.pexels.com/video/turning-pages-in-book-13721415/","description":"Arabic-script manuscript pages turning; opening historical hook"},
 {"id":28452229,"file":"razi-writing-desk.mp4","creator":"Muhtelifane","page":"https://www.pexels.com/video/a-person-holding-a-book-with-arabic-writing-28452229/","description":"Open handwritten Arabic book and hand with pen"},
 {"id":36114346,"file":"razi-pen-writing.mp4","creator":"Asiye Betül Dokuyucu","page":"https://www.pexels.com/video/close-up-of-pen-writing-arabic-text-on-paper-36114346/","description":"Close-up of pen writing Arabic script; historical notes"},
 {"id":36314084,"file":"razi-script-detail.mp4","creator":"Asiye Betül Dokuyucu","page":"https://www.pexels.com/video/close-up-of-arabic-script-on-paper-36314084/","description":"Detailed close-up of handwritten Arabic script"},
 {"id":32903391,"file":"razi-library.mp4","creator":"Halid Elosman","page":"https://www.pexels.com/video/man-reading-in-a-classic-home-library-with-arabic-decor-32903391/","description":"Reader in traditional library; symbolic setting, not a portrait of al-Razi"},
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
 if not target.exists() or target.stat().st_size<100_000:
  raise RuntimeError(f"Invalid Pexels download {item['id']}")
async def main():
 for clip in CLIPS:
  print("Downloading scene footage:",clip["id"],flush=True); download(clip)
 import edge_tts
 parts=[]
 for i,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
  target=OUT/f"voice-{i:02d}.mp3"
  await edge_tts.Communicate(line,voice=voice,rate="-4%",volume="+0%").save(str(target))
  if target.stat().st_size<1024: raise RuntimeError(f"Empty narration segment {i}")
  parts.append(target)
 concat=OUT/"concat.txt"
 concat.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts),encoding="utf-8")
 subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",str(concat),"-c:a","libmp3lame","-q:a","2",str(ASSETS/"razi-voice.mp3")],check=True)
 attribution=[{"source":"Pexels","creator":c["creator"],"description":c["description"],"source_page":c["page"],"license":"Pexels License; retain attribution record and verify current terms before commercial use"} for c in CLIPS]
 (OUT/"ATTRIBUTION.json").write_text(json.dumps(attribution,ensure_ascii=False,indent=2),encoding="utf-8")
 print("Prepared five distinct scene clips and alternating Farid/Dilara narration.",flush=True)
if __name__=="__main__": asyncio.run(main())
