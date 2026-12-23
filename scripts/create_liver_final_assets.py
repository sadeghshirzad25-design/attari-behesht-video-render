#!/usr/bin/env python3
"""Build the final liver reel assets from one approved Persian script."""
from pathlib import Path
import asyncio, base64, json, subprocess

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public"/"assets"
WORK=ROOT/"work"/"liver"
ASSETS.mkdir(parents=True,exist_ok=True)
WORK.mkdir(parents=True,exist_ok=True)

LINES=[
 ("farid","اگر کبد نبود، بدن ما چطور مواد زائد رو مدیریت می‌کرد؟ کبد یکی از شگفت‌انگیزترین اندام‌های بدنه؛ عضوی که بی‌وقفه، چندین کار حیاتی رو هم‌زمان انجام می‌ده."),
 ("dilara","کبد فقط یک پالایشگاه نیست. مواد غذایی جذب‌شده رو پردازش می‌کنه، بخشی از مواد مغذی رو ذخیره می‌کنه و در تنظیم قند و چربی خون نقش مهمی داره."),
 ("farid","برای مثال، هنگام تجزیه پروتئین‌ها آمونیاک به وجود میاد؛ ماده‌ای که تجمعش برای بدن خطرناکه. کبد آمونیاک رو به اوره تبدیل می‌کنه تا کلیه‌ها اون رو از راه ادرار دفع کنن."),
 ("dilara","کبد صفرا هم می‌سازه؛ مایعی که به هضم و جذب چربی‌ها کمک می‌کنه. همچنین در پردازش بسیاری از داروها و مواد واردشده به بدن نقش داره."),
 ("farid","در دانش گیاهان دارویی، گیاهان گوناگونی برای پشتیبانی از سلامت بدن شناخته شده‌اند؛ اما اثر هر گیاه به ترکیب، مقدار مصرف و شرایط فرد بستگی داره. انتخاب آگاهانه، مهم‌تر از وعده‌های سریع و قطعیِ پاکسازی کبده."),
 ("dilara","برای مراقبت روزمره از کبد، تغذیه متعادل، تحرک منظم و پرهیز از مصرف خودسرانه داروها و مکمل‌ها اهمیت دارن."),
 ("farid","کبد، بی‌سروصدا از تعادل بدن محافظت می‌کنه؛ مراقبت از اون هم با انتخاب‌های کوچک و پیوسته در سبک زندگی شروع می‌شه. عطاری بهشت فسا؛ با مراجعه به عطاری بهشت، شروع سبک زندگی سالم.")
]

def run(args):
 subprocess.run(args,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)

async def main():
 logo_b64=ROOT/"public"/"assets"/"logo.webp.b64"
 logo=ASSETS/"logo.webp"
 if not logo.exists():
  logo.write_bytes(base64.b64decode(logo_b64.read_text(encoding="ascii")))
 if logo.stat().st_size<1000: raise RuntimeError("Official logo asset is missing or invalid.")
 for clip in CLIPS:
  print("Downloading:",clip["id"],flush=True)
  download_clip(clip)
 durations=[]; rows=[]
 for index,(speaker,line) in enumerate(LINES,1):
  voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
  raw=WORK/f"voice-{index:02d}-raw.mp3"; final=ASSETS/f"liver-voice-{index:02d}.mp3"
  import edge_tts
  await edge_tts.Communicate(text=line,voice=voice,rate="+2%",volume="+0%").save(str(raw))
  if not raw.is_file() or raw.stat().st_size<1000: raise RuntimeError(f"Voice generation failed: {index}")
  run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),"-af","loudnorm=I=-16:TP=-1.5:LRA=11","-codec:a","libmp3lame","-q:a","2",str(final)])
  seconds=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(final)],text=True).strip())
  durations.append(max(45,round((seconds+0.8)*30)))
  rows.append({"speaker":speaker,"voice_id":voice,"text":line,"duration_seconds":round(seconds,2)})
 (ROOT/"src"/"liver-timing.ts").write_text("export const LIVER_DURATIONS = ["+", ".join(map(str,durations))+"] as const;\n",encoding="utf-8")
 (WORK/"SCRIPT-fa-final.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding="utf-8")
 (WORK/"timing.json").write_text(json.dumps({"scene_frames":durations,"fps":30,"total_frames":sum(durations)+60,"duration_seconds":round((sum(durations)+60)/30,2)},ensure_ascii=False,indent=2),encoding="utf-8")
 (WORK/"ATTRIBUTION.json").write_text(json.dumps({"visuals":{"type":"original animated SVG motion graphics","source":"project-authored vector animation; no stock footage"},"voiceover":{"provider":"Microsoft Edge TTS","voice_ids":["fa-IR-FaridNeural","fa-IR-DilaraNeural"],"rate":"+2%"}},ensure_ascii=False,indent=2),encoding="utf-8")
 print("Prepared seven Farid/Dilara voice tracks and timing for original animated vector scenes.",flush=True)

if __name__=="__main__": asyncio.run(main())
