#!/usr/bin/env python3
"""Fail-closed semantic and technical gate for the sleep/wake reel assets."""
import json, sys
from pathlib import Path
from PIL import Image

ROOT=Path("projects/sleep-wake/assets")
records=json.loads((ROOT/"ATTRIBUTION.json").read_text(encoding="utf-8"))
rules={
 "dawn": {"need":["sunrise","sun rise","dawn"],"ban":["montage","horse","wildlife","animal","screenshot","document","pdf"]},
 "cycle":{"need":["sunrise","sunset","twilight","dusk","day and night"],"ban":["earthrise","lunar","moon","saturn","space","planet","screenshot","document","pdf"]},
 "clock":{"need":["alarm clock","bedside clock","nightstand clock","bedroom clock","timepiece","clock"],"ban":["antique","museum","pendulum","gilded","screenshot","document","pdf"]},
 "light":{"need":["bedside lamp","nightstand lamp","bedroom lamp","table lamp","lamp"],"ban":["museum","antique","street lamp","screenshot","document","pdf"]},
 "phone":{"need":["smartphone","mobile phone","cell phone","cellphone"],"ban":["lock screen","notification","blackview","before pin","screenshot","document","dissertation","thesis","pdf","webpage"]},
 "leaf":{"need":["leaf","leaves","foliage"],"ban":["microscope","microscopy","pond weed","micrograph","screenshot","document","pdf"]}
}
errors=[]
by_scene={x.get("scene"):x for x in records}
seen=set()
for scene,rule in rules.items():
 r=by_scene.get(scene)
 if not r:
  errors.append(f"{scene}: attribution missing"); continue
 provider=r.get("source_provider","Wikimedia Commons")
 title=r.get("source_title") or r.get("commons_title","")
 semantic=title.lower()
 if provider=="Wikimedia Commons" and Path(title).suffix.lower() not in {".jpg",".jpeg",".png",".webp"}:
  errors.append(f"{scene}: source is not a raster photo: {title}")
 if any(x in semantic for x in rule["ban"]):
  errors.append(f"{scene}: forbidden subject/document in source title: {title}")
 if not any(x in semantic for x in rule["need"]):
  errors.append(f"{scene}: scene subject absent from source title: {title}")
 source_key=r.get("source_url") or r.get("source_page") or title
 if source_key in seen:
  errors.append(f"{scene}: duplicate source image: {source_key}")
 seen.add(source_key)
 image=ROOT/r.get("file","")
 if not image.is_file():
  errors.append(f"{scene}: image file missing"); continue
 try:
  with Image.open(image) as im:
   if im.size!=(1080,1920): errors.append(f"{scene}: unexpected image size {im.size}")
 except Exception as e: errors.append(f"{scene}: image unreadable: {e}")
 if provider!="Wikimedia Commons" and not r.get("license_url"):
  errors.append(f"{scene}: fallback source license URL missing")
if errors:
 print("QUALITY GATE: FAIL")
 for e in errors: print(" - "+e)
 sys.exit(1)
print("QUALITY GATE: PASS — six distinct, semantically matched raster photos have valid 1080x1920 images and source/license metadata.")
