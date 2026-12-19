#!/usr/bin/env python3
"""Extract evenly spaced frames from rendered MP4 into a visual review sheet."""
import argparse, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageDraw
p=argparse.ArgumentParser()
p.add_argument("--video",type=Path,required=True); p.add_argument("--output",type=Path,required=True); p.add_argument("--count",type=int,default=8)
a=p.parse_args()
if not a.video.is_file(): raise SystemExit(f"video missing: {a.video}")
r=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(a.video)],capture_output=True,text=True,check=True)
duration=float(r.stdout.strip())
if duration<1 or a.count<2: raise SystemExit("invalid duration or frame count")
tiles=[]
with tempfile.TemporaryDirectory() as tmp:
 for i in range(a.count):
  t=duration*(i+.5)/a.count; out=Path(tmp)/f"frame-{i:02d}.jpg"
  subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-ss",f"{t:.3f}","-i",str(a.video),"-frames:v","1","-q:v","2",str(out),"-y"],check=True)
  im=Image.open(out).convert("RGB"); im.thumbnail((270,480),Image.Resampling.LANCZOS)
  tile=Image.new("RGB",(290,525),"white"); tile.paste(im,((290-im.width)//2,8))
  ImageDraw.Draw(tile).text((12,495),f"{t:.1f}s",fill="black"); tiles.append(tile)
cols=4; rows=(len(tiles)+cols-1)//cols
sheet=Image.new("RGB",(cols*290,rows*525),(232,232,232))
for i,tile in enumerate(tiles): sheet.paste(tile,((i%cols)*290,(i//cols)*525))
a.output.parent.mkdir(parents=True,exist_ok=True); sheet.save(a.output,quality=92)
print(f"Created {len(tiles)} MP4 frame previews: {a.output}")
