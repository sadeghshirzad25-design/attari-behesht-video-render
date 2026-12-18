#!/usr/bin/env python3
"""Fetch distinct Wikimedia Commons photo plates and create Persian narration."""
from __future__ import annotations
import asyncio, json, subprocess, math
from pathlib import Path

ROOT = Path("projects/sleep-wake")
ASSETS = ROOT / "assets"
# Six original, text-free editorial illustrations are generated locally.
# This removes the unreliable external image-search dependency and keeps the reel reproducible.
SCENES = [
    ("01-dawn.jpg", "dawn"),
    ("02-day-night.jpg", "cycle"),
    ("03a-clock.jpg", "clock"),
    ("03b-curtain.jpg", "light"),
    ("03c-phone.jpg", "phone"),
    ("04-morning-leaf.jpg", "leaf"),
]

def make_scene(kind: str, dest: Path):
    from PIL import Image, ImageDraw, ImageFilter
    W, H = 1080, 1920
    palettes = {
      "dawn": ((17,31,43),(211,151,104)),
      "cycle": ((9,19,39),(62,103,130)),
      "clock": ((26,30,35),(153,111,72)),
      "light": ((26,31,35),(201,148,91)),
      "phone": ((9,17,28),(91,101,110)),
      "leaf": ((18,39,34),(193,166,111))
    }
    top, bottom = palettes[kind]
    im = Image.new("RGB",(W,H)); px=im.load()
    for y in range(H):
      t=y/(H-1)
      c=tuple(int(top[i]*(1-t)+bottom[i]*t) for i in range(3))
      for x in range(W): px[x,y]=c
    d=ImageDraw.Draw(im,"RGBA")
    # atmospheric light and depth
    glow=Image.new("RGBA",(W,H),(0,0,0,0)); gd=ImageDraw.Draw(glow)
    if kind in ("dawn","light","leaf"):
      gd.ellipse((300,330,1120,1150),fill=(255,203,139,100))
    elif kind=="cycle":
      gd.ellipse((150,350,930,1130),fill=(78,145,189,90))
    glow=glow.filter(ImageFilter.GaussianBlur(95)); im=Image.alpha_composite(im.convert("RGBA"),glow); d=ImageDraw.Draw(im,"RGBA")
    if kind=="dawn":
      # cinematic bedroom silhouette, window, curtains, bed
      d.rectangle((180,260,900,1170),fill=(18,30,38,120),outline=(230,206,171,180),width=10)
      d.rectangle((220,300,860,1130),fill=(242,185,126,65))
      d.line((540,300,540,1130),fill=(245,223,191,180),width=12)
      d.polygon([(180,260),(360,280),(315,1200),(150,1260)],fill=(32,45,49,220))
      d.polygon([(900,260),(740,280),(780,1200),(960,1260)],fill=(32,45,49,220))
      d.ellipse((610,550,770,710),fill=(255,224,164,210))
      d.rectangle((0,1370,1080,1920),fill=(15,22,28,245))
      d.polygon([(100,1460),(980,1460),(1080,1740),(0,1740)],fill=(74,83,78,255))
      d.rounded_rectangle((160,1320,930,1580),radius=55,fill=(178,157,127,255))
    elif kind=="cycle":
      # globe with illuminated day/night terminator and orbital rings
      d.ellipse((130,390,950,1210),fill=(36,95,137,255),outline=(180,213,225,230),width=8)
      d.pieslice((130,390,950,1210),270,90,fill=(8,17,42,235))
      d.arc((60,320,1020,1280),205,335,fill=(225,190,126,200),width=5)
      d.arc((100,360,980,1240),20,160,fill=(127,184,199,160),width=4)
      for x,y,r in [(360,650,80),(610,830,110),(470,990,48)]:
        d.ellipse((x-r,y-r,x+r,y+r),fill=(83,135,110,170))
      for x,y in [(260,510),(790,680),(700,1040),(360,870)]:
        d.ellipse((x-7,y-7,x+7,y+7),fill=(255,226,164,230))
    elif kind=="clock":
      d.ellipse((170,420,910,1160),fill=(24,29,33,255),outline=(214,181,129,255),width=24)
      d.ellipse((220,470,860,1110),fill=(224,211,184,255),outline=(92,75,55,255),width=8)
      for a in range(12):
        ang=math.radians(a*30-90); x1=540+270*math.cos(ang); y1=790+270*math.sin(ang)
        x2=540+294*math.cos(ang); y2=790+294*math.sin(ang)
        d.line((x1,y1,x2,y2),fill=(55,48,39,255),width=9)
      d.line((540,790,540,575),fill=(42,42,38,255),width=18)
      d.line((540,790,700,880),fill=(42,42,38,255),width=14)
      d.ellipse((520,770,560,810),fill=(179,137,83,255))
      d.rectangle((0,1300,1080,1920),fill=(31,27,24,240))
    elif kind=="light":
      d.rectangle((120,260,960,1260),fill=(12,24,31,90),outline=(220,198,160,190),width=14)
      d.rectangle((170,310,910,1210),fill=(255,194,120,45))
      d.polygon([(120,260),(340,280),(290,1300),(70,1330)],fill=(43,51,48,235))
      d.polygon([(960,260),(740,280),(790,1300),(1010,1330)],fill=(43,51,48,235))
      d.ellipse((580,600,860,880),fill=(255,190,105,95))
      d.line((0,1480,1080,1480),fill=(195,154,103,140),width=8)
      d.rounded_rectangle((650,1210,830,1500),radius=45,fill=(50,47,42,255))
      d.polygon([(570,1250),(910,1250),(830,1040),(650,1040)],fill=(215,172,111,255))
    elif kind=="phone":
      d.rounded_rectangle((310,400,770,1260),radius=65,fill=(3,7,13,255),outline=(186,165,132,255),width=12)
      d.rounded_rectangle((340,455,740,1195),radius=35,fill=(23,43,59,255))
      d.ellipse((480,620,600,740),fill=(99,140,159,130))
      d.line((400,850,680,850),fill=(206,192,166,100),width=8)
      d.line((430,900,650,900),fill=(206,192,166,75),width=6)
      d.ellipse((510,1210,570,1270),outline=(202,180,145,220),width=5)
      d.rectangle((0,1400,1080,1920),fill=(42,34,29,245))
      d.ellipse((100,1350,980,1530),fill=(75,59,46,255))
    elif kind=="leaf":
      d.line((540,1530,690,500),fill=(65,112,76,255),width=28)
      for box,ang in [((270,680,650,960),-1),((520,880,930,1180),1),((220,1080,600,1390),-1),((520,470,820,760),1)]:
        d.ellipse(box,fill=(73,127,83,245),outline=(180,192,132,220),width=8)
      d.ellipse((630,350,840,560),fill=(255,216,150,180))
      for x,y in [(340,750),(760,980),(430,1190),(700,600)]:
        d.ellipse((x,y,x+18,y+42),fill=(231,226,198,190))
      d.rectangle((0,1580,1080,1920),fill=(14,32,28,170))
    # subtle film grain, vignette and warm border
    vign=Image.new("L",(W,H),0); vd=ImageDraw.Draw(vign)
    vd.ellipse((-260,-180,W+260,H+180),fill=235)
    vign=vign.filter(ImageFilter.GaussianBlur(140))
    dark=Image.new("RGBA",(W,H),(0,0,0,75)); dark.putalpha(Image.eval(vign,lambda p: 75-(p*75//255)))
    im=Image.alpha_composite(im,dark)
    ImageDraw.Draw(im).rounded_rectangle((28,28,W-28,H-28),radius=28,outline=(220,190,139,100),width=3)
    im.convert("RGB").save(dest,"JPEG",quality=94,optimize=True)


async def make_voice():
    import edge_tts
    narration = [
      ("fa-IR-FaridNeural", "01-farid.mp3", "تا حالا شده بعد از یک خواب خوب، احساس کنی ذهنت روشن‌تره و روزت رو بهتر شروع می‌کنی؟ خواب فقط خاموشی بدن نیست."),
      ("fa-IR-DilaraNeural", "02-dilara.mp3", "در نگاه طب ایرانی، تعادل خواب و بیداری یکی از پایه‌های مهم حفظ تندرستیه؛ یعنی نه کم‌خوابیِ مداوم و نه خوابِ بی‌نظم و افراطی."),
      ("fa-IR-FaridNeural", "03-farid.mp3", "برای شروع، ساعت خواب و بیداری‌ات رو تا جای ممکن منظم نگه دار. شب‌ها نور محیط رو کمتر کن و پیش از خواب، فاصله‌ای از صفحه‌نمایش گوشی بگیر."),
      ("fa-IR-DilaraNeural", "04-dilara.mp3", "قرار نیست همه‌چیز یک‌شبه تغییر کنه. از یک عادت کوچک شروع کن و چند شب به خودت فرصت بده."),
      ("fa-IR-FaridNeural", "05-farid.mp3", "عطاری بهشت؛ پیشگیری راحت‌تر از درمان است.")
    ]
    for voice, name, text in narration:
        await edge_tts.Communicate(text, voice, rate="-4%", volume="+0%").save(str(ASSETS/name))
    parts = []
    for i, item in enumerate(narration):
        part = ASSETS/item[1]
        if i:
            gap = ASSETS/f"gap-{i}.mp3"
            subprocess.run(["ffmpeg","-y","-f","lavfi","-i","anullsrc=r=48000:cl=stereo",
                            "-t","0.28",str(gap)], check=True, capture_output=True)
            parts.append(gap)
        parts.append(part)
    listing = ASSETS/"voice-list.txt"
    listing.write_text("".join("file '" + p.name + "'\n" for p in parts), encoding="utf-8")
    subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",str(listing),
                    "-c:a","aac","-b:a","192k","-ar","48000",str(ASSETS/"narration.m4a")],
                   check=True, capture_output=True)
    for p in parts:
        if p.name.startswith("gap-"): p.unlink(missing_ok=True)
    listing.unlink(missing_ok=True)

def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS/"fonts").mkdir(exist_ok=True)
    for filename, scene in SCENES:
        make_scene(scene, ASSETS/filename)
        print("Generated original scene", filename, scene)
    asyncio.run(make_voice())
    manifest = {
      "duration":58, "motion":"push_in",
      "images":[{"path":"01-dawn.jpg","duration":9},{"path":"02-day-night.jpg","duration":12},
                {"path":"03a-clock.jpg","duration":5},{"path":"03b-curtain.jpg","duration":6},
                {"path":"03c-phone.jpg","duration":7},{"path":"04-morning-leaf.jpg","duration":19}],
      "audio":"narration.m4a", "subtitles":"captions.ass", "fonts_dir":"fonts"
    }
    cues = [
      {"start":0,"end":9,"text":"خواب خوب، شروع یک روز بهتر"},
      {"start":9,"end":21,"text":"تعادل خواب و بیداری"},
      {"start":21,"end":26,"text":"زمان منظم"},
      {"start":26,"end":32,"text":"نور کمتر"},
      {"start":32,"end":39,"text":"فاصله از گوشی"},
      {"start":39,"end":58,"text":"عطاری بهشت؛ پیشگیری راحت‌تر از درمان است"}
    ]
    capdata = {"duration":58,"subtitles":cues}
    (ASSETS/"captions.json").write_text(json.dumps(capdata, ensure_ascii=False, indent=2), encoding="utf-8")
    subprocess.run(["python","persian_subtitles.py","--manifest",str(ASSETS/"captions.json"),
                    "--output",str(ASSETS/"captions.ass"),"--font","Noto Naskh Arabic"], check=True)
    (ASSETS/"manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Created image plates, narration and manifest.")

if __name__ == "__main__":
    main()
