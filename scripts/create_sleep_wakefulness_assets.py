#!/usr/bin/env python3
"""Prepare scene-specific Pexels footage and Iranian Persian voiceover for sleep reel."""
from pathlib import Path
import asyncio, json, subprocess, urllib.request
import edge_tts

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public"/"assets"
OUT=ROOT/"work"/"sleep-wakefulness"
ASSETS.mkdir(parents=True,exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)

CLIPS=[
 {"id":7240845,"file":"sleep-bedroom-night.mp4","creator":"Eren Li","page":"https://www.pexels.com/video/a-man-sleeping-on-bed-7240845/","description":"A man sleeping peacefully in a cozy bedroom; opening night scene"},
 {"id":5353255,"file":"sleep-serene-bedroom.mp4","creator":"Vlada Karpovich","page":"https://www.pexels.com/video/woman-sleeping-in-a-bed-5353255/","description":"Serene sleeping scene in a minimalist bedroom"},
 {"id":4052923,"file":"sleep-phone-alarm.mp4","creator":"KATRIN BOLOVTSOVA","page":"https://www.pexels.com/video/a-man-awaken-by-his-cellphone-alarm-4052923/","description":"Person waking and reaching for phone; screen-time habit scene"},
 {"id":7593903,"file":"sleep-turning-off-alarm.mp4","creator":"Miriam Alonso","page":"https://www.pexels.com/video/woman-turning-off-her-alarm-clock-7593903/","description":"Waking and turning off alarm clock; regular wake time scene"},
 {"id":9615485,"file":"sleep-morning-light.mp4","creator":"Ron Lach","page":"https://www.pexels.com/video/man-waken-up-by-the-sunlight-9615485/","description":"Man waking slowly in soft morning light"},
 {"id":9615483,"file":"sleep-awakening-room.mp4","creator":"Ron Lach","page":"https://www.pexels.com/video/man-sleeping-on-bed-9615483/","description":"Warm soft-lit bedroom and gradual awakening"}
]
LINES=[
 ("farid","گاهی ساعت‌ها در تخت هستیم، اما صبح با احساس خستگی بیدار می‌شویم. شاید وقت آن رسیده کیفیت خوابمان را جدی‌تر ببینیم."),
 ("dilara","ابن‌سینا در قانون، خواب و بیداری را از عواملی می‌دانست که باید در زندگی متعادل باشند؛ نه افراط در بیداری و نه بی‌نظمی در خواب. این یک نگاه تاریخی به تدبیر زندگی است."),
 ("farid","دانش امروز هم نشان می‌دهد خواب کافی و باکیفیت برای سلامت جسم و حال روان اهمیت دارد. برای بیشتر بزرگسالان هجده تا شصت سال، دست‌کم هفت ساعت خواب در شبانه‌روز توصیه می‌شود."),
 ("dilara","یک شروع ساده: دست‌کم سی دقیقه پیش از خواب، تلفن همراه و صفحه‌نمایش‌ها را کنار بگذار و به ذهنت فرصت آرام شدن بده."),
 ("farid","تا جای ممکن هر روز در ساعت تقریباً ثابتی بخواب و بیدار شو. اتاق خواب را آرام، تاریک و خنک نگه دار و کافئین عصرگاهی را محدود کن."),
 ("dilara","اگر مشکل خواب ادامه‌دار است یا روزها عملکردت را مختل می‌کند، با پزشک یا متخصص سلامت مشورت کن. عطاری بهشت؛ همراه سبک زندگی سالم. پیشگیری راحت‌تر از درمان است.")
]

def run(args):
 subprocess.run(args,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)

def download(item):
 target=ASSETS/item["file"]
 req=urllib.request.Request(f'https://www.pexels.com/download/video/{item["id"]}/',
  headers={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
           "Referer":item["page"],"Accept":"video/mp4,*/*"})
 with urllib.request.urlopen(req,timeout=120) as response,target.open("wb") as f:
  while True:
   chunk=response.read(1024*1024)
   if not chunk: break
   f.write(chunk)
 if target.stat().st_size<100_000: raise RuntimeError(f"Invalid Pexels video: {item['id']}")
 probe=subprocess.run(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height","-of","json",str(target)],capture_output=True,text=True,check=True)
 if not json.loads(probe.stdout).get("streams"): raise RuntimeError(f"No video stream: {item['id']}")
 temp=target.with_name(target.stem+"-vertical.mp4")
 run(["ffmpeg","-y","-hide_banner","-loglevel","error","-stream_loop","-1","-i",str(target),"-t","22",
      "-vf","scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p",
      "-an","-c:v","libx264","-preset","veryfast","-crf","20","-movflags","+faststart",str(temp)])
 temp.replace(target)

async def main():
 for clip in CLIPS:
  print("Downloading sleep scene footage:",clip["id"],flush=True)
  download(clip)
 frames=[]
 for i,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
  raw=OUT/f"voice-{i:02d}-raw.mp3"
  final=ASSETS/f"sleep-wake-voice-{i:02d}.mp3"
  await edge_tts.Communicate(text=line,voice=voice,rate="-4%",volume="+0%").save(str(raw))
  if not raw.is_file() or raw.stat().st_size<1024: raise RuntimeError(f"Voice segment {i} is empty")
  run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),"-af","loudnorm=I=-16:TP=-1.5:LRA=11","-codec:a","libmp3lame","-q:a","2",str(final)])
  seconds=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(final)],text=True).strip())
  frames.append(round((seconds+0.55)*30))
 (ROOT/"src"/"sleep-wakefulness-timing.ts").write_text("export const SLEEP_WAKE_DURATIONS = ["+", ".join(map(str,frames))+"] as const;\n",encoding="utf-8")
 total=sum(frames)
 (OUT/"timing.json").write_text(json.dumps({"scene_frames":frames,"fps":30,"total_frames":total,"duration_seconds":round(total/30,3)},ensure_ascii=False,indent=2),encoding="utf-8")
 (OUT/"SCRIPT-fa.json").write_text(json.dumps([{"speaker":s,"voice_id":"fa-IR-FaridNeural" if s=="farid" else "fa-IR-DilaraNeural","text":t} for s,t in LINES],ensure_ascii=False,indent=2),encoding="utf-8")
 attribution=[{"source":"Pexels","creator":c["creator"],"description":c["description"],"source_page":c["page"],"license":"Pexels License; verify current source page and terms at render time"} for c in CLIPS]
 (OUT/"ATTRIBUTION.json").write_text(json.dumps({"footage":attribution,"voiceover":{"provider":"Edge TTS","voice_ids":["fa-IR-FaridNeural","fa-IR-DilaraNeural"],"rate":"-4%","note":"Human listening remains required."}},ensure_ascii=False,indent=2),encoding="utf-8")
 print(f"Prepared {len(CLIPS)} distinct clips and {len(LINES)} voice segments; duration={total/30:.2f}s",flush=True)
if __name__=="__main__": asyncio.run(main())
