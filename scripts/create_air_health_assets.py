#!/usr/bin/env python3
"""Prepare licensed, topic-matched footage and scene-aligned Iranian Persian narration."""
from pathlib import Path
import asyncio, json, subprocess, urllib.request
import edge_tts

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public"/"assets"
OUT=ROOT/"work"/"air-health"
ASSETS.mkdir(parents=True,exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)

CLIPS=[
 {"id":29914319,"file":"air-pollution-city.mp4","creator":"Teju","page":"https://www.pexels.com/video/urban-industrial-skyline-with-smokestacks-29914319/","description":"Vertical industrial skyline with visible smoke stacks, 9:16 footage"},
 {"id":27100094,"file":"air-clean-interior-plants.mp4","creator":"Matthias Groeneveld","page":"https://www.pexels.com/video/a-forest-with-trees-and-sunlight-shining-through-27100094/","description":"Vertical forest canopy with sunlight filtering through trees, representing fresh outdoor air"},
 {"id":5823584,"file":"air-fresh-home-plants.mp4","creator":"Charlotte May","page":"https://www.pexels.com/video/video-of-indoor-plants-5823584/","description":"Vertical sunlit room with lush indoor potted plants"},
 {"id":5098240,"file":"air-opening-window.mp4","creator":"ArtHouse Studio","page":"https://www.pexels.com/video/person-open-a-window-5098240/","description":"Hand opening an indoor skylight window, clearly showing the ventilation action"},
 {"id":5327935,"file":"air-ventilation-fan.mp4","creator":"Eduardo Cano Photo Co.","page":"https://www.pexels.com/video/close-up-shot-of-a-vent-exhaust-fan-5327935/","description":"Close-up of an actual indoor exhaust vent, showing the ventilation outlet rather than a decorative ceiling fan"},
 {"id":38655913,"file":"air-cooking-steam.mp4","creator":"Nano Erdozain","page":"https://www.pexels.com/video/cooking-steam-rising-in-home-kitchen-38655913/","description":"Vertical close-up of steam rising while cooking in a home kitchen"}
]
LINES=[
 ("farid","هوایی که در خانه نفس می‌کشیم، همیشه پاک نیست. گاهی آلودگی درست پشت پنجرهٔ ماست."),
 ("dilara","در طب ایرانی، هوا یکی از شش رکن ضروری تندرستی یا ستهٔ ضروریه دانسته می‌شد؛ یعنی کیفیت محیط زندگی اهمیت دارد."),
 ("farid","تهویه مهم است، اما زمانش هم مهم است. وقتی هوای بیرون آلوده یا پر از گردوغبار است، باز کردن پنجره می‌تواند آلودگی بیشتری وارد خانه کند."),
 ("dilara","جریان هوا به‌تنهایی کافی نیست؛ تهویه باید درست انجام شود و هوای بیرون هم تا حد امکان کیفیت مناسبی داشته باشد."),
 ("farid","هنگام آشپزی از هود یا تهویهٔ خروجی استفاده کن و دود سیگار را وارد فضای خانه نکن."),
 ("dilara","پیش از تهویه، کیفیت هوای بیرون را بررسی کن. هوای بهتر از انتخاب‌های آگاهانهٔ روزمره شروع می‌شود. عطاری بهشت؛ همراه سبک زندگی سالم.")
]

def run(args):
 subprocess.run(args,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)

def download(item):
 target=ASSETS/item["file"]
 req=urllib.request.Request(
  f'https://www.pexels.com/download/video/{item["id"]}/',
  headers={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
           "Referer":item["page"],"Accept":"video/mp4,*/*"})
 with urllib.request.urlopen(req,timeout=120) as response,target.open("wb") as f:
  while True:
   chunk=response.read(1024*1024)
   if not chunk: break
   f.write(chunk)
 if target.stat().st_size<100_000: raise RuntimeError(f"Invalid Pexels video: {item['id']}")
 probe=subprocess.run(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=codec_type,width,height","-of","json",str(target)],capture_output=True,text=True,check=True)
 data=json.loads(probe.stdout)
 if not data.get("streams"): raise RuntimeError(f"Downloaded asset has no video stream: {item['id']}")
 # Prepare a seamless, vertical 18-second source so short stock clips never freeze mid-scene.
 temp=target.with_name(target.stem+"-vertical.mp4")
 run(["ffmpeg","-y","-hide_banner","-loglevel","error","-stream_loop","-1","-i",str(target),"-t","18",
      "-vf","scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p",
      "-an","-c:v","libx264","-preset","veryfast","-crf","20","-movflags","+faststart",str(temp)])
 temp.replace(target)
 return target

async def main():
 for clip in CLIPS:
  print("Downloading topic-matched footage:",clip["id"],flush=True)
  download(clip)
 frames=[]
 for i,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
  raw=OUT/f"voice-{i:02d}-raw.mp3"
  final=ASSETS/f"air-health-voice-{i:02d}.mp3"
  await edge_tts.Communicate(text=line,voice=voice,rate="-4%",volume="+0%").save(str(raw))
  if not raw.is_file() or raw.stat().st_size<1024: raise RuntimeError(f"Voice segment {i} is empty")
  run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),
       "-af","loudnorm=I=-16:TP=-1.5:LRA=11","-codec:a","libmp3lame","-q:a","2",str(final)])
  seconds=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration",
    "-of","default=noprint_wrappers=1:nokey=1",str(final)],text=True).strip())
  frames.append(round((seconds+0.42)*30))
 (ROOT/"src"/"air-health-timing.ts").write_text(
  "export const AIR_HEALTH_DURATIONS = ["+", ".join(map(str,frames))+"] as const;\n",encoding="utf-8")
 total=sum(frames)
 (OUT/"timing.json").write_text(json.dumps({"scene_frames":frames,"fps":30,"total_frames":total,
  "duration_seconds":round(total/30,3)},ensure_ascii=False,indent=2),encoding="utf-8")
 (OUT/"SCRIPT-fa.json").write_text(json.dumps(
  [{"speaker":s,"voice_id":"fa-IR-FaridNeural" if s=="farid" else "fa-IR-DilaraNeural","text":t} for s,t in LINES],
  ensure_ascii=False,indent=2),encoding="utf-8")
 attribution=[{"source":"Pexels","creator":c["creator"],"description":c["description"],
  "source_page":c["page"],"license":"Pexels License; page reviewed as free stock video on 2026-12-18"}
  for c in CLIPS]
 (OUT/"ATTRIBUTION.json").write_text(json.dumps({"footage":attribution,
  "voiceover":{"provider":"Edge TTS","voice_ids":["fa-IR-FaridNeural","fa-IR-DilaraNeural"],
  "rate":"-4%","note":"Automated normalization only; human listening remains required."}},
  ensure_ascii=False,indent=2),encoding="utf-8")
 print(f"Prepared {len(CLIPS)} video clips and {len(LINES)} voice segments; duration={total/30:.2f}s",flush=True)

if __name__=="__main__": asyncio.run(main())
