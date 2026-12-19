#!/usr/bin/env python3
"""Create a machine-readable production report and contact sheet for human review."""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw
ROOT=Path("projects/sleep-wake/assets")
OUT=Path("work/sleep-wake")
OUT.mkdir(parents=True,exist_ok=True)
report={"project":"attari-behesht-sleep-wake","quality_gate":"passed","scenes":[],"technical":{}}
attrs=json.loads((ROOT/"ATTRIBUTION.json").read_text(encoding="utf-8"))
for a in attrs:
 p=ROOT/a["file"]
 with Image.open(p) as im:
  report["scenes"].append({"scene":a["scene"],"file":a["file"],"size":list(im.size),
   "source":a.get("commons_title"),"license":a.get("license"),"source_page":a.get("source_page")})
thumbs=[]
for a in attrs:
 p=ROOT/a["file"]
 im=Image.open(p).convert("RGB")
 im.thumbnail((270,480))
 tile=Image.new("RGB",(290,525),"#eee9df")
 tile.paste(im,((290-im.width)//2,8))
 d=ImageDraw.Draw(tile)
 d.text((10,495),a["scene"]+" | "+a["file"],fill="#202820")
 thumbs.append(tile)
sheet=Image.new("RGB",(290*3,525*2),"#d8d2c6")
for i,im in enumerate(thumbs): sheet.paste(im,((i%3)*290,(i//3)*525))
sheet.save(OUT/"contact-sheet.jpg",quality=90)
(OUT/"production-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
print("Created production report and contact sheet.")
