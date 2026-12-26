#!/usr/bin/env python3
from pathlib import Path
import asyncio, json, subprocess
import edge_tts

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"public"/"assets"/"liver"
OUT.mkdir(parents=True,exist_ok=True)
LINES=[
("fa-IR-DilaraNeural","اگر کبد نبود، بدن ما چطور مواد زائد را مدیریت می‌کرد؟"),
("fa-IR-FaridNeural","کبد فقط یک عضو نیست؛ مرکز مهمی برای پردازش مواد غذایی، داروها و ترکیباتی است که بدن باید تغییرشان دهد."),
("fa-IR-DilaraNeural","خونِ رسیده از دستگاه گوارش، سرشار از مواد جذب‌شده است؛ کبد بسیاری از آن‌ها را بررسی و پردازش می‌کند."),
("fa-IR-FaridNeural","کبد در تنظیم قند و چربی، ساخت پروتئین‌های مهم خون و تبدیل آمونیاک به اوره نقش دارد."),
("fa-IR-DilaraNeural","همچنین صفرا می‌سازد؛ مایعی که به هضم و جذب چربی‌ها کمک می‌کند."),
("fa-IR-FaridNeural","پس مراقبت از کبد یعنی سبک زندگی متعادل، تغذیه متنوع و پرهیز از مصرف خودسرانه دارو و مکمل. عطاری بهشت فسا، همراه انتخاب آگاهانه.")
]
async def main():
    durations=[]
    for i,(voice,line) in enumerate(LINES,1):
        target=OUT/f"beat-{i:02d}.mp3"
        await edge_tts.Communicate(text=line,voice=voice,rate="-4%",volume="+0%").save(str(target))
        if not target.exists() or target.stat().st_size<1000:
            raise RuntimeError(f"Voice generation failed for beat {i}")
        seconds=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(target)],text=True).strip())
        durations.append(max(120,round((seconds+2.2)*30)))
    (ROOT/"src"/"liver-timing.ts").write_text("export const LIVER_DURATIONS = ["+", ".join(map(str,durations))+"] as const;\n",encoding="utf-8")
    (ROOT/"work-liver-script.json").write_text(json.dumps([{"voice":v,"text":t} for v,t in LINES],ensure_ascii=False,indent=2),encoding="utf-8")
    print("Voice tracks ready; reel duration:",round(sum(durations)/30,1),"seconds")
if __name__=="__main__": asyncio.run(main())
