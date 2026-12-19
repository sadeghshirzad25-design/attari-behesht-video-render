#!/usr/bin/env python3
"""Fail-closed semantic and technical gate for the sleep/wake reel assets."""
import json, re, sys, subprocess
from pathlib import Path
from PIL import Image

ROOT=Path("projects/sleep-wake/assets")
records=json.loads((ROOT/"ATTRIBUTION.json").read_text(encoding="utf-8"))
rules={
 "dawn": {"need":["sunrise","sun rise","dawn","morning","sunset"],"ban":["montage","horse","wildlife","animal"]},
 "cycle":{"need":["day and night","day-night","sunrise","sunset","twilight","dusk"],"ban":["earthrise","lunar","moon","saturn","cassini","space","planet"]},
 "clock":{"need":["alarm clock","bedside clock","nightstand clock","bedroom clock"],"ban":["antique","museum","pendulum","gilded"]},
 "light":{"need":["bedside lamp","nightstand lamp","bedroom lamp","table lamp"],"ban":["museum","antique","street lamp"]},
 "phone":{"need":["smartphone","mobile phone","cell phone","cellphone"],"ban":["lock screen","notification","blackview","before pin"]},
 "leaf":{"need":["leaf","leaves","foliage","dew"],"ban":["microscope","microscopy","pond weed","micrograph"]}
}
errors=[]
by_scene={x.get("scene"):x for x in records}
for scene,rule in rules.items():
 r=by_scene.get(scene)
 if not r:
  errors.append(f"{scene}: attribution missing"); continue
 text=(r.get("commons_title","")+" "+r.get("description","")).lower()
 if any(x in text for x in rule["ban"]):
  errors.append(f"{scene}: forbidden subject in attribution: {r.get('commons_title')}")
 if not any(x in text for x in rule["need"]):
  errors.append(f"{scene}: no strong scene match: {r.get('commons_title')}")
 image=ROOT/r.get("file","")
 if not image.is_file():
  errors.append(f"{scene}: image file missing"); continue
 try:
  with Image.open(image) as im:
   if im.size!=(1080,1920): errors.append(f"{scene}: unexpected image size {im.size}")
 except Exception as e: errors.append(f"{scene}: image unreadable: {e}")
if errors:
 print("QUALITY GATE: FAIL")
 for e in errors: print(" - "+e)
 sys.exit(1)
print("QUALITY GATE: PASS — all six scenes have matching attribution and valid 1080x1920 images.")
