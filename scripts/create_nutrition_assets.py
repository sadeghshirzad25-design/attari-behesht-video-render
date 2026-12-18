#!/usr/bin/env python3
from pathlib import Path
import asyncio,json,subprocess,urllib.request
import edge_tts
ROOT=Path(__file__).resolve().parents[1]; ASSETS=ROOT/"public"/"assets"; OUT=ROOT/"work"/"nutrition"
ASSETS.mkdir(parents=True,exist_ok=True); OUT.mkdir(parents=True,exist_ok=True)
CLIPS=[
 {"id":8851742,"file":"nutrition-food-prep.mp4","creator":"Yaroslav Shuraev","page":"https://www.pexels.com/video/a-person-putting-vegetables-in-the-plate-8851742/"},
 {"id":5095967,"file":"nutrition-manuscript.mp4","creator":"cottonbro studio","page":"https://www.pexels.com/video/a-person-is-holding-an-open-book-with-a-pen-5095967/"},
 {"id":8233708,"file":"nutrition-grains.mp4","creator":"ROMAN ODINTSOV","page":"https://www.pexels.com/video/a-person-mixing-millets-using-hands-8233708/"},
 {"id":20598196,"file":"nutrition-legumes.mp4","creator":"Ammad Rasool","page":"https://www.pexels.com/video/a-bowl-of-lentils-on-a-black-background-20598196/"},
 {"id":6822623,"file":"nutrition-cooking.mp4","creator":"cottonbro studio","page":"https://www.pexels.com/video/people-cooking-vegetables-and-putting-spices-6822623/"},
 {"id":31479164,"file":"nutrition-finish.mp4","creator":"Nadin Sh","page":"https://www.pexels.com/video/fresh-vegetables-in-a-cooking-pot-31479164/"}]
LINES=[
("farid","هر روز غذا می‌خوریم؛ اما آیا هر چیزی که می‌خوریم، واقعاً به بدن ما کمک می‌کند؟"),
("dilara","ابن‌سینا در کتاب قانون، تغذیه و تدبیر زندگی را از موضوعات مهم حفظ تندرستی می‌دانست؛ نگاهی تاریخی که باید در بستر زمان خودش فهمیده شود."),
("farid","امروز سازمان جهانی بهداشت چهار اصل مهم را برای الگوی غذایی سالم برمی‌شمارد: کفایت، تعادل، اعتدال و تنوع."),
("dilara","عدس، لوبیا، نخود، سبزیجات، میوه‌ها و غلات کامل می‌توانند بخشی از یک الگوی غذایی متنوع و متعادل باشند."),
("farid","در وعده بعدی، سهم سبزیجات و حبوبات را بیشتر کن و مصرف نمک و قند افزوده را کاهش بده. نیازهای غذایی افراد یکسان نیست."),
("dilara","سلامتی از انتخاب‌های روزانه آغاز می‌شود؛ عطاری بهشت، همراه سبک زندگی سالم. پیشگیری راحت‌تر از درمان است.")]
def run(a): subprocess.run(a,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
def download(c):
 target=ASSETS/c["file"]; req=urllib.request.Request(f'https://www.pexels.com/download/video/{c["id"]}/',headers={"User-Agent":"Mozilla/5.0","Referer":c["page"],"Accept":"video/mp4,*/*"})
 with urllib.request.urlopen(req,timeout=120) as res,target.open("wb") as f:
  while True:
   b=res.read(1024*1024)
   if not b: break
   f.write(b)
 if target.stat().st_size<100000: raise RuntimeError("Invalid Pexels asset "+str(c["id"]))
 p=subprocess.run(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height","-of","json",str(target)],capture_output=True,text=True,check=True)
 if not json.loads(p.stdout).get("streams"): raise RuntimeError("No video stream "+str(c["id"]))
 tmp=target.with_name(target.stem+"-vertical.mp4")
 run(["ffmpeg","-y","-hide_banner","-loglevel","error","-stream_loop","-1","-i",str(target),"-t","18","-vf","scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p","-an","-c:v","libx264","-preset","veryfast","-crf","20","-movflags","+faststart",str(tmp)])
 tmp.replace(target)
async def main():
 for c in CLIPS: print("Downloading",c["id"],flush=True); download(c)
 frames=[]
 for i,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"; raw=OUT/f"voice-{i:02d}-raw.mp3"; final=ASSETS/f"nutrition-voice-{i:02d}.mp3"
  await edge_tts.Communicate(text=line,voice=voice,rate="-4%",volume="+0%").save(str(raw))
  if raw.stat().st_size<1024: raise RuntimeError("Empty voice "+str(i))
  run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),"-af","loudnorm=I=-16:TP=-1.5:LRA=11","-codec:a","libmp3lame","-q:a","2",str(final)])
  sec=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(final)],text=True).strip())
  frames.append(round((sec+0.55)*30))
 (ROOT/"src"/"nutrition-timing.ts").write_text("export const NUTRITION_DURATIONS = ["+", ".join(map(str,frames))+"] as const;\n",encoding="utf-8")
 total=sum(frames); (OUT/"timing.json").write_text(json.dumps({"scene_frames":frames,"fps":30,"duration_seconds":round(total/30,3)},indent=2),encoding="utf-8")
 (OUT/"SCRIPT-fa.json").write_text(json.dumps([{"speaker":s,"voice_id":"fa-IR-FaridNeural" if s=="farid" else "fa-IR-DilaraNeural","text":t} for s,t in LINES],ensure_ascii=False,indent=2),encoding="utf-8")
 (OUT/"ATTRIBUTION.json").write_text(json.dumps({"footage":[{"source":"Pexels","creator":c["creator"],"source_page":c["page"],"license":"Pexels License; attribution retained for project records"} for c in CLIPS],"voiceover":{"provider":"Edge TTS","voice_ids":["fa-IR-FaridNeural","fa-IR-DilaraNeural"],"rate":"-4%","human_listening_required":True}},ensure_ascii=False,indent=2),encoding="utf-8")
 print("Prepared six distinct clips and six Persian voice segments; duration",round(total/30,2),flush=True)
if __name__=="__main__": asyncio.run(main())
