#!/usr/bin/env python3
from pathlib import Path
import asyncio,json,subprocess
ROOT=Path(__file__).resolve().parents[1]; A=ROOT/"public/assets"; O=ROOT/"work/biruni"; A.mkdir(parents=True,exist_ok=True); O.mkdir(parents=True,exist_ok=True)
CLIPS=[
 {"id":5480205,"file":"biruni-herbs-grinding.mp4","creator":"Yan Krukau","page":"https://www.pexels.com/video/a-person-using-a-mortar-and-pestle-5480205/","desc":"Hands grinding dried herbs"},
 {"id":5480199,"file":"biruni-herbs-stilllife.mp4","creator":"Yan Krukau","page":"https://www.pexels.com/video/close-up-shot-of-dried-herbs-and-flowers-with-a-mortar-and-pestle-5480199/","desc":"Dried herbs and botanical ingredients"},
 {"id":4929809,"file":"biruni-herbs-handling.mp4","creator":"ROMAN ODINTSOV","page":"https://www.pexels.com/video/a-person-holding-dried-herbs-4929809/","desc":"Hands examining dried herbs"},
 {"id":5480042,"file":"biruni-herbs-crushing.mp4","creator":"Yan Krukau","page":"https://www.pexels.com/video/person-crushing-the-flowers-and-leaved-inside-the-motar-5480042/","desc":"Crushing leaves and flowers"}
]
LINES=[
("farid","یک گیاه دارویی ممکن است در دو شهر، دو نام کاملاً متفاوت داشته باشد. اگر نام‌ها را نشناسیم، چطور مطمئن شویم درباره یک گیاه حرف می‌زنیم؟"),
("dilara","بیش از هزار سال پیش، ابوریحان بیرونی همین مسئله را جدی گرفت. او پژوهشگری کنجکاو بود که با زبان‌ها و فرهنگ‌های گوناگون آشنایی داشت."),
("farid","در کتاب الصیدنه، نام داروها را گرد آورد و معادل‌های آن‌ها را در زبان‌هایی مانند فارسی، عربی، یونانی و سریانی ثبت کرد؛ تا ابهام نام‌ها کمتر شود."),
("dilara","این اثر فقط فهرستی از گیاهان نبود؛ تلاشی برای شناخت دقیق مواد دارویی، ویژگی‌ها و کاربردهای گزارش‌شده آن‌ها بود. بیرونی به تجربه و سنجش هم توجه داشت."),
("farid","درس بیرونی برای امروز روشن است: نام محلی یک گیاه به‌تنهایی برای شناسایی آن کافی نیست. شناخت علمی، بررسی دقیق و مشورت با متخصص اهمیت دارد. عطاری بهشت؛ همراه آگاهی در سبک زندگی سالم.")
]
async def main():
 import urllib.request,edge_tts
 for c in CLIPS:
  p=A/c["file"]
  req=urllib.request.Request(f'https://www.pexels.com/download/video/{c["id"]}/',headers={"User-Agent":"Mozilla/5.0","Referer":c["page"]})
  with urllib.request.urlopen(req,timeout=120) as r,p.open("wb") as f:
   while b:=r.read(1024*1024): f.write(b)
  if p.stat().st_size<100000: raise RuntimeError(f"Bad clip {c['id']}")
 frames=[]
 for i,(sp,line) in enumerate(LINES,1):
  raw=O/f"raw-{i}.mp3"; voice="fa-IR-FaridNeural" if sp=="farid" else "fa-IR-DilaraNeural"
  await edge_tts.Communicate(line,voice=voice,rate="-4%").save(str(raw))
  d=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(raw)],capture_output=True,text=True,check=True)
  n=round((float(d.stdout.strip())+.3)*30); frames.append(n)
  subprocess.run(["ffmpeg","-y","-v","error","-i",str(raw),"-af","volume=1.35","-codec:a","libmp3lame","-q:a","2",str(A/f"biruni-voice-{i}.mp3")],check=True)
 (ROOT/"src/biruni-timing.ts").write_text("export const BIRUNI_DURATIONS = ["+", ".join(map(str,frames))+"] as const;\n")
 (O/"timing.json").write_text(json.dumps({"scene_frames":frames,"fps":30,"duration_seconds":sum(frames)/30},indent=2))
 (O/"ATTRIBUTION.json").write_text(json.dumps([{"source":"Pexels","creator":c["creator"],"description":c["desc"],"source_page":c["page"],"license":"Pexels License"} for c in CLIPS],ensure_ascii=False,indent=2))
if __name__=="__main__": asyncio.run(main())
