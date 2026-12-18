#!/usr/bin/env python3
"""Generate the approved Iranian-Persian two-voice narration for the air-health reel."""
from pathlib import Path
import asyncio, json, subprocess
import edge_tts

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "poc" / "motion-canvas" / "output"
VOICE_DIR = OUT / "voice"
VOICE_DIR.mkdir(parents=True, exist_ok=True)
LINES = [
    ("fa-IR-FaridNeural", "در طب ایرانی، هوا یکی از ارکان مهم تندرستی به شمار می‌آید. ما هر روز و هر لحظه آن را تنفس می‌کنیم؛ پس کیفیت هوای پیرامون، بخشی از مراقبت روزانه از خودمان است. هوای تازه و محیطی با تهویهٔ مناسب، انتخابی ساده اما ارزشمند است."),
    ("fa-IR-DilaraNeural", "برای بهتر کردن هوای خانه، سه عادت را به خاطر بسپاریم: یک؛ در زمان مناسب، فضای خانه را تهویه کنیم. دو؛ از دود سیگار، سوختن مواد و خوشبوکننده‌های دودزا در فضای بسته دوری کنیم. سه؛ هنگام آلودگی هوا، فعالیت بیرون را کمتر و زمان آن را هوشمندانه انتخاب کنیم. کیفیت هوا را از منابع معتبر محلی پیگیری کنیم. این‌ها جایگزین توصیهٔ پزشکی نیستند؛ قدم‌هایی ساده برای توجه بیشتر به هوایی است که نفس می‌کشیم. عطاری بهشت؛ با نگاهی آگاهانه به سبک زندگی سالم."),
]
def run(args): subprocess.run(args, check=True)
def probe(path):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(path)],text=True).strip())
async def main():
    for i,(voice,txt) in enumerate(LINES,1):
        p=VOICE_DIR/f"narration-{i:02d}.mp3"
        await edge_tts.Communicate(txt,voice=voice,rate="-4%",volume="+0%").save(str(p))
        if not p.is_file() or p.stat().st_size<1024: raise RuntimeError("Empty narration: "+voice)
    source=next((p for p in sorted(OUT.rglob("*.mp4")) if p.name!="attari-behesht-intro-vo.mp4"),None)
    if source is None: raise RuntimeError("Rendered source MP4 missing")
    duration=probe(source)
    if duration<35: raise RuntimeError(f"Topic reel unexpectedly short: {duration:.2f}s")
    final=source.parent/"attari-behesht-air-reel.mp4"
    graph=("[1:a]volume=1.25,adelay=900|900[a1];"
           "[2:a]volume=1.25,adelay=17500|17500[a2];"
           f"[a1][a2]amix=inputs=2:duration=longest:dropout_transition=0,apad,atrim=0:{duration:.3f},"
           f"afade=t=out:st={max(0,duration-1):.3f}:d=1,loudnorm=I=-16:TP=-1.5:LRA=11[aout]")
    run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(source),"-i",str(VOICE_DIR/"narration-01.mp3"),"-i",str(VOICE_DIR/"narration-02.mp3"),"-filter_complex",graph,"-map","0:v:0","-map","[aout]","-c:v","copy","-c:a","aac","-b:a","160k","-movflags","+faststart","-t",f"{duration:.3f}",str(final)])
    audio=subprocess.check_output(["ffprobe","-v","error","-select_streams","a:0","-show_entries","stream=codec_name","-of","csv=p=0",str(final)],text=True).strip()
    if audio!="aac" or final.stat().st_size<150000: raise RuntimeError("Narrated reel validation failed")
    (OUT/"VOICE_QA.json").write_text(json.dumps({"topic":"هوا؛ نخستین رکن سلامتی","voice_ids":[v for v,_ in LINES],"rate":"-4%","audio_codec":audio,"video_duration_seconds":round(probe(final),3),"note":"Automated technical checks only; human listening and visual review required. Publishing not authorized."},ensure_ascii=False,indent=2),encoding="utf-8")
    print(f"Topic reel ready: {final.name} ({probe(final):.2f}s)",flush=True)
if __name__=="__main__": asyncio.run(main())
