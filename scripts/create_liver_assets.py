#!/usr/bin/env python3
from pathlib import Path
import asyncio, json, subprocess, urllib.request
import edge_tts

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public"/"assets"
OUT=ROOT/"work"/"liver"
ASSETS.mkdir(parents=True,exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)

CLIPS=[
 {"id":5809662,"file":"liver-body-organs.mp4","creator":"Monstera Production","page":"https://www.pexels.com/video/illustration-of-a-person-with-virus-in-his-body-5809662/"},
 {"id":35220823,"file":"liver-blood-cells.mp4","creator":"Nicola Narracci","page":"https://www.pexels.com/video/dynamic-animation-of-red-blood-cells-35220823/"},
 {"id":35211221,"file":"liver-blood-vessel.mp4","creator":"Nicola Narracci","page":"https://www.pexels.com/video/dynamic-animation-of-blood-cells-in-vein-35211221/"},
 {"id":6297755,"file":"liver-medicine-caution.mp4","creator":"Klaus Nielsen","page":"https://www.pexels.com/video/a-person-holding-a-handful-of-pills-and-vitamins-6297755/"},
 {"id":6707756,"file":"liver-balanced-food.mp4","creator":"Mikhail Nilov","page":"https://www.pexels.com/video/a-woman-preparing-a-healthy-meal-6707756/"},
 {"id":8795480,"file":"liver-walking.mp4","creator":"Anastasia Shuraeva","page":"https://www.pexels.com/video/a-person-walking-outdoors-8795480/"}
]
LINES=[
 ("farid","اگر کبد نبود، بدن ما چطور مواد زائد رو مدیریت می‌کرد؟ کبد یکی از شگفت‌انگیزترین اندام‌های بدنه؛ عضوی که شبانه‌روز کار می‌کنه."),
 ("dilara","کبد فقط یک پالایشگاه نیست! مواد غذایی جذب‌شده رو پردازش می‌کنه، بعضی مواد رو ذخیره می‌کنه و در تنظیم قند و چربی خون نقش مهمی داره."),
 ("farid","وقتی پروتئین‌ها تجزیه می‌شن، آمونیاک تولید می‌شه؛ ماده‌ای که برای بدن سمیه. کبد اون رو به اوره تبدیل می‌کنه تا کلیه‌ها بتونن از بدن خارجش کنن."),
 ("dilara","کبد صفرا هم تولید می‌کنه؛ مایعی که به هضم و جذب چربی‌ها کمک می‌کنه. بسیاری از داروها و مواد خارجی هم در کبد پردازش می‌شن."),
 ("farid","اما یک نکته مهم: هیچ دمنوش یا محصولی نمی‌تونه جای عملکرد طبیعی کبد رو بگیره یا تضمین کنه که کبد رو سم‌زدایی می‌کنه."),
 ("dilara","برای مراقبت از کبد، تغذیه متعادل و فعالیت بدنی اهمیت دارن."),
 ("dilara","از مصرف خودسرانه داروها و مکمل‌ها پرهیز کن و در صورت نیاز، با پزشک مشورت کن.")
]

def run(args):
 subprocess.run(args,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)

def download_clip(c):
 target=ASSETS/c["file"]
 req=urllib.request.Request(f'https://www.pexels.com/download/video/{c["id"]}/',
   headers={"User-Agent":"Mozilla/5.0","Referer":c["page"],"Accept":"video/mp4,*/*"})
 with urllib.request.urlopen(req,timeout=180) as res, target.open("wb") as out:
  while True:
   block=res.read(1024*1024)
   if not block: break
   out.write(block)
 if target.stat().st_size<80000:
  raise RuntimeError(f"Footage download failed or file is too small: Pexels {c['id']}")
 probe=subprocess.run(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height","-of","json",str(target)],capture_output=True,text=True,check=True)
 if not json.loads(probe.stdout).get("streams"):
  raise RuntimeError(f"No valid video stream in Pexels asset {c['id']}")
 tmp=target.with_name(target.stem+"-vertical.mp4")
 run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(target),"-vf",
  "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,eq=contrast=1.06:saturation=1.08,format=yuv420p",
  "-an","-c:v","libx264","-preset","veryfast","-crf","19","-movflags","+faststart",str(tmp)])
 tmp.replace(target)

async def main():
 for clip in CLIPS:
  print("Downloading topic-specific footage:",clip["id"],flush=True)
  download_clip(clip)
 durations=[]
 script_rows=[]
 for index,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
  raw=OUT/f"voice-{index:02d}-raw.mp3"
  final=ASSETS/f"liver-voice-{index:02d}.mp3"
  await edge_tts.Communicate(text=line,voice=voice,rate="+2%",volume="+0%").save(str(raw))
  if not raw.is_file() or raw.stat().st_size<1000:
   raise RuntimeError(f"Voice generation returned an empty segment: {index}")
  run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),"-af","loudnorm=I=-16:TP=-1.5:LRA=11","-codec:a","libmp3lame","-q:a","2",str(final)])
  seconds=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(final)],text=True).strip())
  frames=max(30,round((seconds+0.55)*30))
  durations.append(frames)
  script_rows.append({"speaker":speaker,"voice_id":voice,"text":line,"duration_seconds":round(seconds,2)})
 (ROOT/"src"/"liver-timing.ts").write_text("export const LIVER_DURATIONS = ["+", ".join(map(str,durations))+"] as const;\n",encoding="utf-8")
 total=sum(durations)+60
 (OUT/"timing.json").write_text(json.dumps({"scene_frames":durations,"fps":30,"total_frames":total,"duration_seconds":round(total/30,2)},ensure_ascii=False,indent=2),encoding="utf-8")
 (OUT/"SCRIPT-fa.json").write_text(json.dumps(script_rows,ensure_ascii=False,indent=2),encoding="utf-8")
 (OUT/"ATTRIBUTION.json").write_text(json.dumps({
  "footage":[{"source":"Pexels","creator":c["creator"],"id":c["id"],"source_page":c["page"],"license":"Pexels License; free download; source retained for project records"} for c in CLIPS],
  "voiceover":{"provider":"Microsoft Edge TTS","voice_ids":["fa-IR-FaridNeural","fa-IR-DilaraNeural"],"rate":"+2%","human_listening_required":True},
  "note":"No old-topic footage reused. The liver, urea-cycle, kidney and bile-flow scenes use original animated vector overlays in LiverReel.tsx."
 },ensure_ascii=False,indent=2),encoding="utf-8")
 print("Prepared",len(CLIPS),"unique clips and",len(LINES),"Persian voice segments; total",round(total/30,2),"seconds.",flush=True)

if __name__=="__main__":
 asyncio.run(main())
