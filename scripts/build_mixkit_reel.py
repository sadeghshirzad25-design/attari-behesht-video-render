#!/usr/bin/env python3
"""Build a topic-specific Persian reel manifest from already validated Mixkit clips.
Voice timing guard: narration is deliberately compressed to fit the 18-second composition.
"""
from __future__ import annotations
import asyncio, json, subprocess, sys
from pathlib import Path
import edge_tts

ROOT=Path(__file__).resolve().parents[1]
WORK=ROOT/"work"/"mixkit-validation"
ASSETS=WORK/"assets"
REPORT=WORK/"validation_report.json"
OUT=WORK/"reel-props.json"

SCENES=[
 {"file":"mixkit-994.mp4","kicker":"شناخت گیاهان دارویی","title":"هر گیاه، ویژگی خودش را دارد","sub":"برای انتخاب درست، از شناخت نام و ویژگی‌های گیاه شروع کنیم.","spoken":"برای انتخاب درست، اول باید خود گیاه را بشناسیم.","tag":"شناخت"},
 {"file":"mixkit-125.mp4","kicker":"به ظاهر اکتفا نکنید","title":"نام گیاه را دقیق بپرسید","sub":"نام رایج و نام دقیق محصول، از اشتباه در انتخاب جلوگیری می‌کند.","spoken":"نام گیاه و مشخصات محصول را دقیق بررسی کنیم.","tag":"دقت"},
 {"file":"mixkit-77.mp4","kicker":"بخش مصرفی اهمیت دارد","title":"برگ، گل یا ریشه؟","sub":"بخش‌های مختلف یک گیاه، کاربرد و شیوه آماده‌سازی یکسانی ندارند.","spoken":"برگ، گل و ریشه را نباید یکسان در نظر گرفت.","tag":"شناخت بخش گیاه"},
 {"file":"mixkit-1887.mp4","kicker":"روش آماده‌سازی","title":"روش مصرف را یاد بگیرید","sub":"دم‌کردن، جوشاندن و آماده‌سازی هر گیاه می‌تواند متفاوت باشد.","spoken":"روش آماده‌سازی را از منبع معتبر و آگاه بپرسیم.","tag":"آماده‌سازی"},
 {"file":"mixkit-5028.mp4","kicker":"یک نکته مهم","title":"مصرف بیشتر، بهتر نیست","sub":"مقدار و شرایط مصرف را جدی بگیریم؛ طبیعی بودن به معنی بی‌خطر بودن نیست.","spoken":"طبیعی بودن به معنی بی‌خطر بودن برای همه نیست.","tag":"احتیاط"},
 {"file":"mixkit-94.mp4","kicker":"انتخاب آگاهانه از شناخت شروع می‌شود","title":"عطاری بهشت","sub":"برای شناخت بهتر گیاهان و انتخاب مسئولانه، همراه شما هستیم.","spoken":"برای انتخاب آگاهانه‌تر، عطاری بهشت در کنار شماست.","tag":"همراه شما"},
]
NARRATION=("برای انتخاب درست، گیاه را بشناسیم. "
"نام و مشخصاتش را بررسی کنیم. "
"برگ، گل و ریشه یکسان نیستند. "
"روش آماده‌سازی را درست یاد بگیریم. "
"طبیعی بودن، همیشه به معنی بی‌خطر بودن نیست. "
"عطاری بهشت؛ همراه انتخاب آگاهانه.")

async def main():
    if not REPORT.is_file():
        raise RuntimeError("Validation report is missing; do not build a reel from unverified media.")
    report=json.loads(REPORT.read_text(encoding="utf-8"))
    verified={x["id"]:x for x in report}
    ids=[Path(x["file"]).stem for x in SCENES]
    if len(set(ids))!=6:
        raise RuntimeError("Each of the six scenes must use a distinct asset.")
    for scene in SCENES:
        clip_id=Path(scene["file"]).stem
        row=verified.get(clip_id)
        clip=ASSETS/scene["file"]
        if not row or row.get("license")!="Mixkit Stock Video Free License" or row.get("license_check")!="passed on individual detail page":
            raise RuntimeError(f"Scene asset has no verified commercial license: {clip_id}")
        if not clip.is_file() or clip.stat().st_size<100_000:
            raise RuntimeError(f"Validated scene clip is missing: {clip}")
    voice=ASSETS/"voiceover.mp3"
    await edge_tts.Communicate(text=NARRATION,voice="fa-IR-FaridNeural",rate="+8%",volume="+0%").save(str(voice))
    if not voice.is_file() or voice.stat().st_size<1024:
        raise RuntimeError("Persian voice-over generation failed.")
    duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(voice)],text=True).strip())
    if duration>18.0:
        raise RuntimeError(f"Voice-over is too long for the 18-second reel: {duration:.2f}s")
    props={"scenes":SCENES,"voiceover":"assets/voiceover.mp3"}
    OUT.write_text(json.dumps(props,ensure_ascii=False,indent=2),encoding="utf-8")
    attribution=[{"id":x["id"],"title":x["title"],"source_page":x["source_page"],"license":x["license"],"commercial_use_verified":True} for x in report]
    (WORK/"ATTRIBUTION.json").write_text(json.dumps(attribution,ensure_ascii=False,indent=2),encoding="utf-8")
    print(f"Prepared six unique licensed Mixkit scenes and Persian voiceover ({duration:.2f}s).")
    print(f"Remotion input props: {OUT}")
    return 0

if __name__=="__main__":
    try: raise SystemExit(asyncio.run(main()))
    except Exception as exc:
        print(f"Mixkit reel manifest failed: {exc}",file=sys.stderr)
        raise SystemExit(1)
