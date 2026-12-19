#!/usr/bin/env python3
"""Render V6 production ASS captions on a vertical plate for visual QA."""
from __future__ import annotations
import argparse, re, shutil, subprocess, sys
from pathlib import Path

def ass_time(value: str) -> float:
    h, m, rest = value.split(":")
    s, cs = rest.split(".")
    return int(h)*3600 + int(m)*60 + int(s) + int(cs)/100

def main() -> int:
    p=argparse.ArgumentParser()
    p.add_argument("--ass",type=Path,required=True)
    p.add_argument("--output",type=Path,required=True)
    p.add_argument("--fonts-dir",type=Path,required=True)
    a=p.parse_args()
    ffmpeg=shutil.which("ffmpeg")
    if not ffmpeg or not a.ass.is_file() or not a.fonts_dir.is_dir():
        print("Missing FFmpeg, ASS captions, or font directory",file=sys.stderr); return 2
    if not any(x.suffix.lower() in {".ttf",".otf",".ttc"} for x in a.fonts_dir.rglob("*")):
        print("No Persian font files found",file=sys.stderr); return 2
    data=a.ass.read_text(encoding="utf-8-sig")
    if "Style: Small" in data:
        print("FAIL: secondary Small style remains",file=sys.stderr); return 1
    rows=re.findall(r"^Dialogue:\s*[^,]*,([^,]+),([^,]+),",data,re.M)
    if len(rows)!=9: print(f"Expected 9 single-layer cues, got {len(rows)}",file=sys.stderr); return 1
    cues=[(ass_time(x),ass_time(y)) for x,y in rows]
    for i,(start,end) in enumerate(cues):
        if end<=start: print("Invalid cue duration",file=sys.stderr); return 1
        if i and start<cues[i-1][1]: print("Overlapping subtitle cues",file=sys.stderr); return 1
    duration=max(y for _,y in cues)+0.1
    a.output.parent.mkdir(parents=True,exist_ok=True)
    ass=str(a.ass.resolve()).replace("\\","/").replace(":","\\\\:")
    fonts=str(a.fonts_dir.resolve()).replace("\\","/").replace(":","\\\\:")
    vf=f"subtitles=filename='{ass}':fontsdir='{fonts}',format=yuv420p"
    cmd=[ffmpeg,"-hide_banner","-loglevel","error","-y","-f","lavfi","-i",
         f"color=c=0x202820:s=1080x1920:r=30:d={duration:.2f}","-vf",vf,
         "-t",f"{duration:.2f}","-an","-c:v","libx264","-preset","veryfast",
         "-crf","20","-pix_fmt","yuv420p","-movflags","+faststart",str(a.output)]
    run=subprocess.run(cmd,text=True,capture_output=True)
    if run.returncode: print(run.stderr,file=sys.stderr); return run.returncode
    if not a.output.is_file() or a.output.stat().st_size<1024: return 1
    print(f"PASS: {len(rows)} non-overlapping caption cues, {duration:.2f}s preview")
    print("Manual review required for font appearance, RTL shaping and box placement.")
    return 0
if __name__=="__main__": raise SystemExit(main())
