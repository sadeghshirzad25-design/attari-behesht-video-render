#!/usr/bin/env python3
"""Add the approved Iranian-Persian two-voice cast to the Motion Canvas intro POC."""
from pathlib import Path
import asyncio, json, subprocess
import edge_tts

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "poc" / "motion-canvas" / "output"
VOICE_DIR = OUT / "voice"
VOICE_DIR.mkdir(parents=True, exist_ok=True)

# Short brand-intro copy, not medical advice or a product claim.
LINES = [
    ("fa-IR-FaridNeural", "عطاری بهشت؛ جایی برای آشنایی بیشتر با گیاهان و میراث دانایی."),
    ("fa-IR-DilaraNeural", "با نگاهی آگاهانه به طبیعت، برای انتخابی سنجیده‌تر در سبک زندگی سالم."),
]

def run(args):
    subprocess.run(args, check=True)

def probe(path):
    value = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ], text=True).strip()
    return float(value)

async def main():
    for index, (voice, text) in enumerate(LINES, 1):
        target = VOICE_DIR / f"narration-{index:02d}.mp3"
        await edge_tts.Communicate(text, voice=voice, rate="-4%", volume="+0%").save(str(target))
        if not target.is_file() or target.stat().st_size < 1024:
            raise RuntimeError(f"Voice service returned an empty clip: {voice}")
    source = next((p for p in sorted(OUT.rglob("*.mp4")) if p.name != "attari-behesht-intro-vo.mp4"), None)
    if source is None:
        raise RuntimeError("Rendered Motion Canvas source MP4 was not found.")
    duration = probe(source)
    if duration < 12:
        raise RuntimeError(f"Unexpectedly short source render: {duration:.2f}s")
    final = source.parent / "attari-behesht-intro-vo.mp4"
    # Place Farid near the opening and Dilara in the second half; preserve the
    # original visual duration, add gentle fade-out and conservative loudness.
    delay2 = 8500
    graph = (
        "[1:a]volume=1.35,adelay=900|900[a1];"
        f"[2:a]volume=1.35,adelay={delay2}|{delay2}[a2];"
        f"[a1][a2]amix=inputs=2:duration=longest:dropout_transition=0,"
        f"apad,atrim=0:{duration:.3f},afade=t=out:st={max(0,duration-1.0):.3f}:d=1.0,"
        "loudnorm=I=-16:TP=-1.5:LRA=11[aout]"
    )
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(source), "-i", str(VOICE_DIR / "narration-01.mp3"),
        "-i", str(VOICE_DIR / "narration-02.mp3"),
        "-filter_complex", graph, "-map", "0:v:0", "-map", "[aout]",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
        "-movflags", "+faststart", "-t", f"{duration:.3f}", str(final)
    ])
    if not final.exists() or final.stat().st_size < 100_000:
        raise RuntimeError("Narrated MP4 failed output validation.")
    audio_stream = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream=codec_name", "-of", "csv=p=0", str(final)
    ], text=True).strip()
    if audio_stream != "aac":
        raise RuntimeError("Narrated MP4 does not contain the expected AAC audio stream.")
    (OUT / "VOICE_QA.json").write_text(json.dumps({
        "voice_ids": [v for v, _ in LINES],
        "rate": "-4%", "volume": "+0%",
        "audio_codec": audio_stream, "video_duration_seconds": round(probe(final), 3),
        "note": "Automated technical checks passed. Human listening review is still required; this is a brand-intro POC, not a finished topic reel. Publishing is not authorized."
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Narrated preview ready: {final.name} ({probe(final):.2f}s)", flush=True)

if __name__ == "__main__":
    asyncio.run(main())
