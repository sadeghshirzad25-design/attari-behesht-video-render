#!/usr/bin/env python3
from pathlib import Path
import asyncio,json,subprocess,urllib.request
import edge_tts
ROOT=Path(__file__).resolve().parents[1]; ASSETS=ROOT/"public"/"assets"; OUT=ROOT/"work"/"skincare"; ASSETS.mkdir(parents=True,exist_ok=True); OUT.mkdir(parents=True,exist_ok=True)
CLIPS=[{"id":7477545,"file":"skin-texture.mp4","creator":"Angela Roma"},{"id":5264406,"file":"skin-sun.mp4","creator":"Armin Rimoldi"},{"id":8131891,"file":"skin-serum.mp4","creator":"Ron Lach"},{"id":8995590,"file":"skin-lifestyle.mp4","creator":"Alena Darmel"},{"id":8995592,"file":"skin-care.mp4","creator":"Alena Darmel"},{"id":5866263,"file":"skin-food.mp4","creator":"Vanessa Loring"}]
LINES=[("farid","چرا بعضی پوست‌ها زودتر از سن واقعی‌شان پیر به نظر می‌رسند؟ پاسخ فقط در ژنتیک نیست."),("dilara","نور فرابنفش خورشید به ساختار پوست آسیب می‌زند و در طول زمان می‌تواند باعث چروک و لک شود."),("farid","کلاژن و الاستین به استحکام و انعطاف پوست کمک می‌کنند؛ این رشته‌ها با افزایش سن تغییر می‌کنند."),("dilara","خواب ناکافی، سیگار و تغذیه نامتعادل هم می‌توانند سلامت و ظاهر پوست را تحت تأثیر قرار دهند."),("farid","برای مراقبت پایه، ضدآفتاب طیف‌گسترده با SPF سی یا بالاتر، مرطوب‌کننده و پاک‌سازی ملایم را جدی بگیرید."),("dilara","خواب کافی، فعالیت بدنی و تغذیه متنوع را فراموش نکنید. سلامت پوست نتیجه مراقبت پیوسته است؛ عطاری بهشت، همراه سبک زندگی سالم.")]
def run(a): subprocess.run(a,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
def download(c):
 target=ASSETS/c["file"]; page=f'https://www.pexels.com/video/{c["id"]}/'; req=urllib.request.Request(f'https://www.pexels.com/download/video/{c["id"]}/',headers={"User-Agent":"Mozilla/5.0","Referer":page,"Accept":"video/mp4,*/*"})
 with urllib.request.urlopen(req,timeout=150) as res,target.open("wb") as f:
  while True:
   b=res.read(1024*1024)
   if not b:break
   f.write(b)
 if target.stat().st_size<80000:raise RuntimeError(f"Invalid footage {c['id']}")
 tmp=target.with_name(target.stem+"-vertical.mp4");run(["ffmpeg","-y","-hide_banner","-loglevel","error","-stream_loop","-1","-i",str(target),"-t","18","-vf","scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p","-an","-c:v","libx264","-preset","veryfast","-crf","19","-movflags","+faststart",str(tmp)]);tmp.replace(target)
async def main():
 for c in CLIPS:print("Downloading",c["id"],flush=True);download(c)
 durations=[]
 for i,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural";raw=OUT/f"raw-{i:02d}.mp3";final=ASSETS/f"skin-voice-{i:02d}.mp3"
  await edge_tts.Communicate(text=line,voice=voice,rate="-4%",volume="+0%").save(str(raw));run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),"-af","loudnorm=I=-16:TP=-1.5:LRA=11","-codec:a","libmp3lame","-q:a","2",str(final)])
  sec=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(final)],text=True).strip());durations.append(round((sec+.9)*30))
 (ROOT/"src"/"skincare-timing.ts").write_text("export const SKINCARE_DURATIONS = ["+", ".join(map(str,durations))+"] as const;\n",encoding="utf-8");total=sum(durations)
 (OUT/"timing.json").write_text(json.dumps({"scene_frames":durations,"fps":30,"duration_seconds":round(total/30,3)},indent=2));(OUT/"SCRIPT-fa.json").write_text(json.dumps([{"speaker":s,"text":t} for s,t in LINES],ensure_ascii=False,indent=2))
 (OUT/"ATTRIBUTION.json").write_text(json.dumps({"footage":[{"source":"Pexels","creator":c["creator"],"id":c["id"],"license":"Pexels License"} for c in CLIPS],"voiceover":{"provider":"Edge TTS","voice_ids":["fa-IR-FaridNeural","fa-IR-DilaraNeural"],"rate":"-4%","human_listening_required":True}},ensure_ascii=False,indent=2))
 print("Prepared skincare assets; duration",round(total/30,2),flush=True)
if __name__=="__main__":asyncio.run(main())
