#!/usr/bin/env python3
"""Generate six synchronized Persian narration segments for the air-quality reel."""
from pathlib import Path
import asyncio, json, subprocess
import edge_tts

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public"/"assets"
OUT=ROOT/"work"/"air-health"
ASSETS.mkdir(parents=True,exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)

LINES=[
 ("farid","هوایی که هر روز نفس می‌کشیم، دیده نمی‌شود؛ اما کیفیتش می‌تواند بر حال و سلامت ما اثر بگذارد. تا حالا به هوای خانه‌ات فکر کرده‌ای؟"),
 ("dilara","در طب ایرانی، هوا یکی از شش رکن ضروری زندگی یا سته ضروریه به شمار می‌آید؛ نگاهی که کیفیت محیط زندگی را هم مهم می‌داند."),
 ("farid","دانش امروز هم بر اهمیت هوای داخل خانه تأکید دارد. تهویه مناسب، وقتی هوای بیرون پاک باشد، به رقیق شدن و خارج شدن بخشی از آلاینده‌های داخل کمک می‌کند."),
 ("dilara","اما یک نکته مهم: هر هوای بیرونی، هوای پاک نیست. اگر آلودگی هوا یا گردوغبار بالاست، باز کردن پنجره می‌تواند آلودگی بیشتری وارد خانه کند."),
 ("farid","سه عادت ساده: دود سیگار را وارد خانه نکن؛ هنگام آشپزی از هود یا تهویه خروجی استفاده کن؛ و پیش از باز کردن پنجره، کیفیت هوای بیرون را بررسی کن."),
 ("dilara","هوای پاک، بخشی از مراقبت روزمره است؛ نه درمان همه بیماری‌ها. برای زندگی سالم، آگاهانه انتخاب کنیم. عطاری بهشت؛ همراه سبک زندگی سالم.")
]

async def main():
    frames=[]
    for i,(speaker,line) in enumerate(LINES,1):
        voice="fa-IR-FaridNeural" if speaker=="farid" else "fa-IR-DilaraNeural"
        raw=OUT/f"voice-{i:02d}-raw.mp3"
        final=ASSETS/f"air-health-voice-{i:02d}.mp3"
        await edge_tts.Communicate(text=line,voice=voice,rate="-5%",volume="+0%").save(str(raw))
        if not raw.is_file() or raw.stat().st_size<1024:
            raise RuntimeError(f"Voice segment {i} is missing or too small")
        subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),"-af","volume=1.22","-codec:a","libmp3lame","-q:a","2",str(final)],check=True)
        result=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(final)],capture_output=True,text=True,check=True)
        seconds=float(result.stdout.strip())+0.32
        frames.append(round(seconds*30))
    timing="export const AIR_HEALTH_DURATIONS = ["+", ".join(map(str,frames))+"] as const;\n"
    (ROOT/"src"/"air-health-timing.ts").write_text(timing,encoding="utf-8")
    total=sum(frames)
    (OUT/"timing.json").write_text(json.dumps({"scene_frames":frames,"fps":30,"total_frames":total,"duration_seconds":round(total/30,2)},ensure_ascii=False,indent=2),encoding="utf-8")
    (OUT/"SCRIPT-fa.json").write_text(json.dumps([{"speaker":s,"text":t} for s,t in LINES],ensure_ascii=False,indent=2),encoding="utf-8")
    print(f"Generated six Persian voice segments; total duration {total/30:.2f}s; frames={frames}")

if __name__=="__main__":
    asyncio.run(main())
