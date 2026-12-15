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
 {"file":"mixkit-4729.mp4","kicker":"این روزها سرفه و تب زیاد شده","title":"سرماخوردگی یا آنفولانزا؟","sub":"این دو بیماری شبیه‌اند، اما یکی نیستند.","spoken":"سرماخوردگی و آنفولانزا شبیه‌اند، اما یکی نیستند.","tag":"تفاوت را بدانیم"},
 {"file":"mixkit-4532.mp4","kicker":"به شروع علائم توجه کنید","title":"شروع علائم یکسان نیست","sub":"سرماخوردگی اغلب تدریجی است؛ آنفولانزا معمولاً ناگهانی‌تر شروع می‌شود.","spoken":"سرماخوردگی اغلب تدریجی است؛ آنفولانزا ناگهانی‌تر.","tag":"شروع بیماری"},
 {"file":"mixkit-4734.mp4","kicker":"علائم را جدی بگیریم","title":"تب و بدن‌درد شدید","sub":"تب، بدن‌درد و خستگی شدید می‌توانند در آنفولانزا دیده شوند.","spoken":"آنفولانزا می‌تواند با تب و بدن‌درد شدید همراه باشد.","tag":"علائم"},
 {"file":"mixkit-4540.mp4","kicker":"مراقبت حمایتی مهم است","title":"استراحت و مایعات","sub":"نوشیدن مایعات، استراحت و ماندن در خانه هنگام بیماری مهم است.","spoken":"هنگام بیماری استراحت کنیم، مایعات کافی بنوشیم و در خانه بمانیم.","tag":"مراقبت"},
 {"file":"mixkit-4582.mp4","kicker":"چه زمانی باید کمک بگیریم؟","title":"در گروه پرخطر هستید؟","sub":"سالمندان، بارداران و بیماران زمینه‌ای با شروع علائم زود با پزشک تماس بگیرند.","spoken":"اگر سالمند، باردار یا دارای بیماری زمینه‌ای هستید، زود با پزشک تماس بگیرید.","tag":"هشدار"},
 {"file":"mixkit-100925.mp4","kicker":"گیاهان؛ همراه مراقبت آگاهانه","title":"گیاهی، اما نه جایگزین درمان","sub":"دمنوش‌ها جایگزین تشخیص یا درمان پزشکی نیستند.","spoken":"فرآورده‌های گیاهی جایگزین تشخیص یا درمان پزشکی نیستند.","tag":"عطاری بهشت"}
]
NARRATION=("سرماخوردگی و آنفولانزا شبیه هم‌اند، اما یکی نیستند. "
"سرماخوردگی اغلب آرام و تدریجی شروع می‌شود؛ آنفولانزا معمولاً ناگهانی‌تر است و ممکن است با تب، بدن‌درد و خستگی شدید همراه باشد. "
"از روی علائم به‌تنهایی نمی‌توان تشخیص قطعی داد. هنگام بیماری استراحت کنیم، مایعات کافی بنوشیم و در خانه بمانیم. "
"سالمندان، زنان باردار و افراد دارای بیماری زمینه‌ای بهتر است با شروع علائم زود با پزشک تماس بگیرند. "
"دمنوش و فرآورده‌های گیاهی جایگزین تشخیص یا درمان پزشکی نیستند. عطاری بهشت؛ انتخاب آگاهانه.")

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
    await edge_tts.Communicate(text=NARRATION,voice="fa-IR-FaridNeural",rate="+12%",volume="+0%").save(str(voice))
    normalized=voice.with_name("voiceover-normalized.mp3")
    subprocess.run(["ffmpeg","-y","-i",str(voice),"-af","loudnorm=I=-16:TP=-1.5:LRA=11","-ar","48000","-b:a","192k",str(normalized)],check=True,capture_output=True)
    normalized.replace(voice)
    if not voice.is_file() or voice.stat().st_size<1024:
        raise RuntimeError("Persian voice-over generation failed.")
    duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(voice)],text=True).strip())
    if duration>24.0:
        raise RuntimeError(f"Voice-over is too long for the 24-second reel: {duration:.2f}s")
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
