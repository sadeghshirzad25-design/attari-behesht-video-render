#!/usr/bin/env python3
from pathlib import Path
import asyncio, json, subprocess, urllib.request
import edge_tts

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public"/"assets"
OUT=ROOT/"work"/"gut-brain"
ASSETS.mkdir(parents=True,exist_ok=True); OUT.mkdir(parents=True,exist_ok=True)

CLIPS=[
 {"id":6756335,"file":"gut-brain-stress.mp4","creator":"cottonbro studio","page":"https://www.pexels.com/video/man-standing-on-the-corner-of-the-room-6756335/"},
 {"id":18388881,"file":"gut-brain-brain.mp4","creator":"deconjpa","page":"https://www.pexels.com/video/a-brain-with-a-pink-glow-in-the-dark-background-18388881/"},
 {"id":5809662,"file":"gut-brain-body.mp4","creator":"Monstera Production","page":"https://www.pexels.com/video/illustration-of-a-person-with-virus-in-his-body-5809662/"},
 {"id":5839080,"file":"gut-brain-microbiome.mp4","creator":"Monstera Production","page":"https://www.pexels.com/video/cutout-a-man-have-bacteria-in-the-stomach-5839080/"},
 {"id":7298379,"file":"gut-brain-digestion.mp4","creator":"Kindel Media","page":"https://www.pexels.com/video/video-of-a-person-s-stomach-7298379/"},
 {"id":5865598,"file":"gut-brain-food.mp4","creator":"Vanessa Loring","page":"https://www.pexels.com/video/violet-fruits-and-vegetables-5865598/"}
]
LINES=[
("farid","وقتی نگران می‌شوی، چرا شکمت واکنش نشان می‌دهد؟ این اتفاق تصادفی نیست."),
("dilara","دستگاه گوارش ما شبکهٔ عصبی گسترده‌ای دارد که به آن سیستم عصبی روده‌ای می‌گویند؛ گاهی از آن به‌عنوان مغز دوم یاد می‌کنند."),
("farid","روده و مغز از راه عصب واگ، پیام‌های عصبی، سیستم ایمنی و مواد شیمیایی با هم ارتباط دارند."),
("dilara","میکروب‌های روده هم در این گفت‌وگو نقش دارند؛ ترکیب آن‌ها می‌تواند بر عملکرد گوارش و برخی مسیرهای مرتبط با خلق‌وخو اثر بگذارد."),
("farid","استرس می‌تواند حرکت روده و حساسیت گوارشی را تغییر دهد؛ ناراحتی‌های روده هم ممکن است بر احساس و حال روانی اثر بگذارند."),
("dilara","پس مراقبت از گوارش مهم است؛ با تغذیهٔ متنوع، فیبر کافی، خواب مناسب و توجه به نشانه‌های بدن. عطاری بهشت؛ همراه سبک زندگی سالم.")
]

def run(args):
 subprocess.run(args,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)

def download(c):
 target=ASSETS/c["file"]
 req=urllib.request.Request(f'https://www.pexels.com/download/video/{c["id"]}/',headers={"User-Agent":"Mozilla/5.0","Referer":c["page"],"Accept":"video/mp4,*/*"})
 with urllib.request.urlopen(req,timeout=150) as res,target.open("wb") as f:
  while True:
   block=res.read(1024*1024)
   if not block: break
   f.write(block)
 if target.stat().st_size<80000: raise RuntimeError(f"Invalid or blocked footage download: {c['id']}")
 probe=subprocess.run(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height","-of","json",str(target)],capture_output=True,text=True,check=True)
 if not json.loads(probe.stdout).get("streams"): raise RuntimeError(f"No video stream in footage {c['id']}")
 tmp=target.with_name(target.stem+"-vertical.mp4")
 run(["ffmpeg","-y","-hide_banner","-loglevel","error","-stream_loop","-1","-i",str(target),"-t","16","-vf","scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p","-an","-c:v","libx264","-preset","veryfast","-crf","19","-movflags","+faststart",str(tmp)])
 tmp.replace(target)

async def main():
 for c in CLIPS:
  print("Downloading footage",c["id"],flush=True); download(c)
 durations=[]
 for i,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
  raw=OUT/f"voice-{i:02d}-raw.mp3"; final=ASSETS/f"gut-brain-voice-{i:02d}.mp3"
  await edge_tts.Communicate(text=line,voice=voice,rate="-4%",volume="+0%").save(str(raw))
  if raw.stat().st_size<1000: raise RuntimeError(f"Empty voice segment {i}")
  run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),"-af","loudnorm=I=-16:TP=-1.5:LRA=11","-codec:a","libmp3lame","-q:a","2",str(final)])
  seconds=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(final)],text=True).strip())
  durations.append(round((seconds+0.7)*30))
 (ROOT/"src"/"gut-brain-timing.ts").write_text("export const GUT_BRAIN_DURATIONS = ["+", ".join(map(str,durations))+"] as const;\n",encoding="utf-8")
 total=sum(durations)
 (OUT/"timing.json").write_text(json.dumps({"scene_frames":durations,"fps":30,"duration_seconds":round(total/30,3)},indent=2),encoding="utf-8")
 (OUT/"SCRIPT-fa.json").write_text(json.dumps([{"speaker":s,"voice_id":"fa-IR-FaridNeural" if s=="farid" else "fa-IR-DilaraNeural","text":t} for s,t in LINES],ensure_ascii=False,indent=2),encoding="utf-8")
 (OUT/"ATTRIBUTION.json").write_text(json.dumps({"footage":[{"source":"Pexels","creator":c["creator"],"source_page":c["page"],"license":"Pexels License; source retained for project records"} for c in CLIPS],"voiceover":{"provider":"Edge TTS","voice_ids":["fa-IR-FaridNeural","fa-IR-DilaraNeural"],"rate":"-4%","human_listening_required":True}},ensure_ascii=False,indent=2),encoding="utf-8")
 print("Prepared six clips and six Persian voice segments; duration",round(total/30,2),"seconds",flush=True)

if __name__=="__main__": asyncio.run(main())
