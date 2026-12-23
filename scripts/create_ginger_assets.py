#!/usr/bin/env python3
"""Create free Persian narration and metadata for the ginger digestion reel."""
from pathlib import Path
import asyncio, base64, json, subprocess
import edge_tts

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public"/"assets"
WORK=ROOT/"work"/"ginger"
ASSETS.mkdir(parents=True,exist_ok=True)
WORK.mkdir(parents=True,exist_ok=True)

LINES=[
 ("farid","چرا زنجبیل قرن‌هاست در نسخه‌های گوارشی حضور دارد؟ آیا واقعاً می‌تواند به آرام‌شدن معده کمک کند؟"),
 ("dilara","زنجبیل فقط یک ادویهٔ خوش‌عطر نیست؛ ریشه‌ای است که در طب سنتی برای ناراحتی‌های گوارشی و تهوع به کار می‌رفته است."),
 ("farid","ترکیباتی مثل جینجرول و شوگاول، از مواد فعال شناخته‌شدهٔ زنجبیل هستند. پژوهش‌ها نشان می‌دهند این ترکیبات می‌توانند بر برخی سازوکارهای دستگاه گوارش اثر بگذارند."),
 ("dilara","اما جالب‌ترین بخش ماجرا، تهوع است. مطالعات انسانی نشان داده‌اند زنجبیل ممکن است به کاهش تهوع دوران بارداری کمک کند؛ البته مصرف مکمل آن در این دوران باید با نظر متخصص باشد."),
 ("farid","اما آیا برای نفخ و سوءهاضمه هم درمان قطعی است؟ نه. شواهد فعلی برای این کاربردها هنوز محدود است و نباید از زنجبیل انتظار درمان همهٔ مشکلات معده را داشت."),
 ("dilara","مصرف زیاد زنجبیل ممکن است باعث سوزش معده، ناراحتی شکمی یا اسهال شود. افرادی که داروهای رقیق‌کنندهٔ خون مصرف می‌کنند یا سنگ صفرا دارند، دربارهٔ مکمل‌های زنجبیل احتیاط کنند و نظر متخصص را بپرسند."),
 ("farid","گاهی یک ریشهٔ کوچک، داستان بزرگی از دانش طبیعت و پژوهش علمی را در خود دارد."),
 ("farid","عطاری بهشت فسا؛ آشنایی با طبیعت، همراه با آگاهی.")
]
def run(args):
 subprocess.run(args,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)

async def main():
 logo=ASSETS/"logo.webp"
 logo_b64=ROOT/"public"/"assets"/"logo.webp.b64"
 if not logo.exists():
  if not logo_b64.exists(): raise RuntimeError("Official logo source is missing.")
  logo.write_bytes(base64.b64decode(logo_b64.read_text(encoding="ascii")))
 if logo.stat().st_size<1000: raise RuntimeError("Official logo asset is missing or invalid.")
 durations=[]; rows=[]
 for index,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
  raw=WORK/f"voice-{index:02d}-raw.mp3"
  final=ASSETS/f"ginger-voice-{index:02d}.mp3"
  await edge_tts.Communicate(text=line,voice=voice,rate="-2%",volume="+0%").save(str(raw))
  if not raw.is_file() or raw.stat().st_size<1000: raise RuntimeError(f"Voice generation failed: {index}")
  run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),"-af","loudnorm=I=-16:TP=-1.5:LRA=11","-codec:a","libmp3lame","-q:a","2",str(final)])
  seconds=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(final)],text=True).strip())
  frames=max(60,round((seconds+0.9)*30))
  durations.append(frames)
  rows.append({"speaker":speaker,"voice_id":voice,"text":line,"duration_seconds":round(seconds,2),"frames":frames})
 total=sum(durations)
 (ROOT/"src"/"ginger-timing.ts").write_text("export const GINGER_DURATIONS = ["+", ".join(map(str,durations))+"] as const;\n",encoding="utf-8")
 (WORK/"SCRIPT-fa.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding="utf-8")
 (WORK/"timing.json").write_text(json.dumps({"scene_frames":durations,"fps":30,"total_frames":total,"duration_seconds":round(total/30,2)},ensure_ascii=False,indent=2),encoding="utf-8")
 (WORK/"ATTRIBUTION.json").write_text(json.dumps({"visuals":{"type":"original animated SVG/vector motion graphics","source":"project-authored artwork; no stock footage"},"voiceover":{"provider":"Microsoft Edge TTS","voice_ids":["fa-IR-FaridNeural","fa-IR-DilaraNeural"],"rate":"-2%","human_listening_required":True},"logo":"official repository asset; unchanged"},ensure_ascii=False,indent=2),encoding="utf-8")
 print("Prepared eight normalized Farid/Dilara voice tracks; frames:",durations,"duration:",round(total/30,2),flush=True)

if __name__=="__main__": asyncio.run(main())
