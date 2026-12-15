#!/usr/bin/env python3
"""Build a Persian influenza-awareness reel from role-matched, verified footage."""
from __future__ import annotations
import asyncio, json, subprocess, sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / "work" / "mixkit-validation"
ASSETS = WORK / "assets"
REPORT = WORK / "validation_report.json"
OUT = WORK / "reel-props.json"

SCENE_TEMPLATES = [
    {"role":"opening","kicker":"این روزها سرفه و تب زیاد شده","title":"سرماخوردگی یا آنفولانزا؟","sub":"این دو بیماری شبیه‌اند، اما یکی نیستند.","spoken":"سرماخوردگی و آنفولانزا شبیه‌اند، اما یکی نیستند.","tag":"تفاوت را بدانیم"},
    {"role":"fever","kicker":"به شروع علائم توجه کنید","title":"شروع علائم یکسان نیست","sub":"سرماخوردگی اغلب تدریجی است؛ آنفولانزا معمولاً ناگهانی‌تر شروع می‌شود.","spoken":"سرماخوردگی اغلب تدریجی است؛ آنفولانزا ناگهانی‌تر.","tag":"شروع بیماری"},
    {"role":"symptoms","kicker":"علائم تنفسی را بشناسیم","title":"سرفه و آبریزش بینی","sub":"این نشانه‌ها در هر دو دیده می‌شوند؛ تشخیص قطعی فقط با علائم نیست.","spoken":"سرفه و آبریزش بینی در هر دو دیده می‌شود.","tag":"علائم"},
    {"role":"supportive_care","kicker":"مراقبت حمایتی مهم است","title":"استراحت و مایعات","sub":"نوشیدن مایعات، استراحت و ماندن در خانه هنگام بیماری مهم است.","spoken":"هنگام بیماری استراحت کنیم، مایعات کافی بنوشیم و در خانه بمانیم.","tag":"مراقبت"},
    {"role":"medical_guidance","kicker":"چه زمانی باید کمک بگیریم؟","title":"در گروه پرخطر هستید؟","sub":"سالمندان، بارداران و بیماران زمینه‌ای با شروع علائم زود با پزشک تماس بگیرند.","spoken":"اگر سالمند، باردار یا دارای بیماری زمینه‌ای هستید، زود با پزشک تماس بگیرید.","tag":"هشدار"},
    {"role":"botanical","kicker":"از طبیعت، آگاهانه انتخاب کنیم","title":"از طبیعت، آگاهانه انتخاب کنیم","sub":"برای شناخت گیاهان و نوشیدنی‌های گرم، همراه عطاری بهشت باشید.","spoken":"برای انتخاب آگاهانه، همراه عطاری بهشت باشید.","tag":"همراه شما"}
]
NARRATION = (
    "سرماخوردگی اغلب تدریجی است؛ آنفولانزا ناگهانی‌تر. "
    "سرفه و آبریزش بینی در هر دو دیده می‌شود؛ تشخیص قطعی فقط با علائم نیست. "
    "استراحت و مایعات مهم‌اند. افراد پرخطر زود با پزشک تماس بگیرند. "
    "تنگی نفس یا درد قفسه سینه؟ فوراً کمک بگیرید. "
    "برای انتخاب آگاهانه، همراه عطاری بهشت باشید."
)

async def main():
    if not REPORT.is_file():
        raise RuntimeError("Validation report is missing; do not build a reel from unverified media.")
    report = json.loads(REPORT.read_text(encoding="utf-8"))
    verified = {x["scene_role"]: x for x in report}
    required_roles = [x["role"] for x in SCENE_TEMPLATES]
    if len(report) != len(required_roles) or set(verified) != set(required_roles):
        raise RuntimeError("The role-based footage report is incomplete or contains duplicate/missing roles.")
    scenes = []
    used_ids = set()
    for template in SCENE_TEMPLATES:
        row = verified[template["role"]]
        clip_id = row["id"]
        clip_name = Path(row["file"]).name
        clip = ASSETS / clip_name
        if clip_id in used_ids:
            raise RuntimeError("Each scene must use a distinct footage asset.")
        used_ids.add(clip_id)
        source = row.get("source", "Mixkit")
        valid_mixkit = source == "Mixkit" and row.get("license") == "Mixkit Stock Video Free License" and row.get("license_check") == "passed on individual detail page"
        valid_pexels = source == "Pexels" and row.get("license") == "Pexels License" and row.get("license_check", "").startswith("Pexels page marked Free; official commercial-use license verified")
        valid_generated = source == "Generated" and row.get("license") == "Original motion graphic" and row.get("license_check", "").startswith("Generated in-house with FFmpeg and Remotion")
        if not (valid_mixkit or valid_pexels or valid_generated):
            raise RuntimeError(f"Scene asset has no verified commercial license: {clip_id}")
        minimum_size = 1_000 if valid_generated else 100_000
        if not clip.is_file() or clip.stat().st_size < minimum_size:
            raise RuntimeError(f"Validated scene clip is missing or unexpectedly small: {clip}")
        scenes.append({**template, "file": clip_name})
    voice = ASSETS / "voiceover.mp3"
    await edge_tts.Communicate(
        text=NARRATION, voice="fa-IR-FaridNeural", rate="+20%", volume="+0%"
    ).save(str(voice))
    normalized = voice.with_name("voiceover-normalized.mp3")
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(voice), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
         "-ar", "48000", "-b:a", "192k", str(normalized)],
        check=True, capture_output=True
    )
    normalized.replace(voice)
    if not voice.is_file() or voice.stat().st_size < 1024:
        raise RuntimeError("Persian voice-over generation failed.")
    duration = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(voice)], text=True
    ).strip())
    if duration > 24.0:
        raise RuntimeError(f"Voice-over is too long for the 24-second reel: {duration:.2f}s")
    props = {"scenes": scenes, "voiceover": "assets/voiceover.mp3"}
    OUT.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")
    attribution = [
        {"id":x["id"], "source":x.get("source", "Mixkit"), "author":x.get("author", ""),
         "scene_role":x["scene_role"], "title":x["title"],
         "source_page":x["source_page"], "license":x["license"],
         "license_check":x["license_check"], "commercial_use_verified":True}
        for x in report if x.get("source") in ("Mixkit", "Pexels")
    ]
    (WORK / "ATTRIBUTION.json").write_text(
        json.dumps(attribution, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Prepared six role-matched licensed scenes and Persian voiceover ({duration:.2f}s).")
    print(f"Remotion input props: {OUT}")
    return 0

if __name__ == "__main__":
    try:
        raise SystemExit(asyncio.run(main()))
    except Exception as exc:
        print(f"Mixkit reel manifest failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
