#!/usr/bin/env python3
"""Build a branded 8-second motion-graphic explainer for herb storage factors."""
from pathlib import Path
import math, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont

W,H,FPS,DURATION=1080,1920,30,8
BG=(14,29,23); GOLD=(205,177,119); CREAM=(247,243,231); MUTED=(170,181,164)
FONT="/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf"
LATIN_FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def fa(draw, xy, text, size, fill, anchor="mm"):
    font=ImageFont.truetype(FONT,size,layout_engine=ImageFont.Layout.RAQM)
    draw.text(xy,text,font=font,fill=fill,anchor=anchor,direction="rtl",language="fa")

def latin(draw, xy, text, size, fill, anchor="mm"):
    font=ImageFont.truetype(LATIN_FONT,size)
    draw.text(xy,text,font=font,fill=fill,anchor=anchor,direction="ltr")

def frame(t):
    im=Image.new("RGB",(W,H)); px=im.load()
    for y in range(H):
        k=y/H
        c=tuple(int(BG[i]*(1-k*.13)) for i in range(3))
        for x in range(W): px[x,y]=c
    d=ImageDraw.Draw(im)
    d.line((100,260,980,260),fill=(83,91,67),width=2)
    fa(d,(W//2,180),"چهار عامل مهم در نگهداری گیاه",54,CREAM)
    fa(d,(W//2,330),"کیفیت، بعد از برداشت هم نیاز به مراقبت دارد",30,MUTED)
    labels=[("نور","دور از نور مستقیم"),("رطوبت","محیط خشک و مناسب"),("گرما","دور از حرارت"),("زمان","نگهداری اصولی")]
    centers=[(300,690),(780,690),(300,1190),(780,1190)]
    for i,((title,sub),(cx,cy)) in enumerate(zip(labels,centers)):
        p=max(0,min(1,(t-i*1.55)/1.15))
        if p<=0: continue
        r=int((108+8*math.sin(t*2.2+i))*p)
        d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=GOLD,width=4)
        # minimal bespoke symbols
        if i==0: # sun
            d.ellipse((cx-34,cy-34,cx+34,cy+34),outline=CREAM,width=5)
            for a in range(0,360,45):
                angle=a+t*22
                x1=cx+52*math.cos(math.radians(angle)); y1=cy+52*math.sin(math.radians(angle))
                x2=cx+78*math.cos(math.radians(angle)); y2=cy+78*math.sin(math.radians(angle))
                d.line((x1,y1,x2,y2),fill=GOLD,width=5)
        elif i==1: # drop
            d.polygon([(cx,cy-62),(cx-43,cy+4),(cx-35,cy+43),(cx,cy+63),(cx+35,cy+43),(cx+43,cy+4)],outline=CREAM,fill=None)
            d.arc((cx-36,cy+2,cx+36,cy+56),0,180,fill=GOLD,width=4)
        elif i==2: # heat
            d.rounded_rectangle((cx-16,cy-60,cx+16,cy+42),radius=15,outline=CREAM,width=5)
            d.ellipse((cx-31,cy+25,cx+31,cy+87),outline=GOLD,width=5)
            d.line((cx,cy-22,cx,cy+48),fill=GOLD,width=9)
        else: # clock
            d.ellipse((cx-63,cy-63,cx+63,cy+63),outline=CREAM,width=5)
            angle=t*0.9
            d.line((cx,cy,cx+38*math.sin(angle),cy-38*math.cos(angle)),fill=GOLD,width=6)
            d.line((cx,cy,cx+32*math.cos(angle+1.1),cy+32*math.sin(angle+1.1)),fill=GOLD,width=6)
        fa(d,(cx,cy+165),title,48,CREAM)
        fa(d,(cx,cy+222),sub,27,MUTED)
    # active progression line
    d.line((180,1530,900,1530),fill=(75,88,68),width=5)
    progress=min(1,max(0,t/DURATION))
    d.line((180,1530,180+720*progress,1530),fill=GOLD,width=6)
    fa(d,(W//2,1640),"شناخت و نگهداری درست، بخشی از انتخاب آگاهانه است",31,GOLD)
    fa(d,(W//2,1765),"عطاری بهشت فسا",42,CREAM)
    latin(d,(W//2,1820),"@attaribehesht.ir",25,MUTED)
    return im

def main():
    out=Path("assets/herb-quality/storage-factors.mp4"); out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        td=Path(td)
        for n in range(FPS*DURATION): frame(n/FPS).save(td/f"{n:04d}.jpg",quality=94)
        subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-framerate",str(FPS),"-i",str(td/"%04d.jpg"),"-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart",str(out)],check=True)
    print(f"Created {out}")
if __name__=="__main__": main()
