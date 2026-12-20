#!/usr/bin/env python3
"""Build the six-principles Attari Behesht reel from six distinct scene assets."""
from pathlib import Path
import subprocess, json

ROOT=Path("work/sette")
OUT=ROOT/"attari-behesht-sette-zaruriye-review.mp4"
W,H,FPS=1080,1920,30

def run(args):
    subprocess.run(args,check=True)

def video_segment(src,dst,duration):
    run(["ffmpeg","-hide_banner","-loglevel","error","-y","-stream_loop","-1","-i",str(src),
         "-t",str(duration),"-vf",f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},setsar=1,format=yuv420p",
         "-an","-c:v","libx264","-preset","veryfast","-crf","20","-r",str(FPS),str(dst)])

def still_segment(src,dst,duration):
    frames=round(duration*FPS)
    run(["ffmpeg","-hide_banner","-loglevel","error","-y","-loop","1","-framerate",str(FPS),"-i",str(src),
         "-t",str(duration),"-vf",f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},zoompan=z='min(zoom+0.0007,1.07)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS},setsar=1,format=yuv420p",
         "-an","-c:v","libx264","-preset","veryfast","-crf","20","-r",str(FPS),str(dst)])

def end_card(dst,duration):
    run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","lavfi","-i",
         f"color=c=0x26352B:s={W}x{H}:r={FPS}:d={duration}",
         "-vf","format=yuv420p","-an","-c:v","libx264","-preset","veryfast","-crf","20",str(dst)])

def main():
    a=ROOT/"assets"; seg=ROOT/"segments"; seg.mkdir(parents=True,exist_ok=True)
    # A four-beat hook uses brief flashes; each of the six teaching sections below
    # then receives its own distinct scene and is never duplicated as a main scene.
    plan=[
      ("air.mp4","video",1.0),("food.mp4","video",1.0),
      ("movement.mp4","video",1.0),("sleep.mp4","video",1.0),
      ("air.mp4","video",7.0),("food.mp4","video",7.0),
      ("movement.mp4","video",7.0),("sleep.mp4","video",7.0),
      ("stream.png","still",8.0),("emotion.png","still",8.0)]
    paths=[]
    for i,(name,kind,dur) in enumerate(plan):
        p=seg/f"{i:02d}.mp4"
        (video_segment if kind=="video" else still_segment)(a/name,p,dur)
        paths.append(p)
    outro=seg/"10-end-card.mp4"
    end_card(outro,8.0)
    paths.append(outro)
    listing=seg/"concat.txt"
    listing.write_text("".join(f"file '{p.resolve()}'\n" for p in paths),encoding="utf-8")
    raw=ROOT/"picture.mp4"
    run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",str(listing),
         "-c","copy","-an",str(raw)])
    # Single-layer Persian captions: no box, with a restrained dark drop shadow for contrast.
    ass=ROOT/"captions.ass"
    header="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,Noto Sans Arabic,56,&H00F4EBDD,&H000000FF,&H00202A23,&H00000000,0,0,0,0,100,100,0,0,1,0,2,2,90,90,280,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    cues=[
      (0.20,3.8,"۶ اصل؛ یک نگاه جامع به تندرستی"),
      (4.1,10.7,"۱. هوا و محیط\\Nکیفیت هوایی که تنفس می‌کنیم"),
      (11.0,17.6,"۲. خوردنی‌ها و آشامیدنی‌ها\\Nانتخاب، مقدار و نظم تغذیه"),
      (18.0,24.6,"۳. حرکت و سکون\\Nتعادل فعالیت و استراحت"),
      (25.0,31.6,"۴. خواب و بیداری\\Nخواب کافی و نظم شبانه‌روزی"),
      (32.0,39.6,"۵. استفراغ و احتباس\\Nدفع و نگهداشت؛ یک مفهوم تاریخی"),
      (40.0,47.6,"۶. اعراض نفسانی\\Nشادی، اندوه، خشم و آرامش"),
      (48.0,51.8,"تندرستی، حاصل توجه به مجموعه‌ای از عادت‌های روزانه است"),
      (52.0,55.8,"{\\pos(540,1370)}عطاری بهشت؛ همراه شما در مسیر سبک زندگی سالم")
    ]
    def ts(s):
        h=int(s//3600); m=int((s%3600)//60); sec=s%60
        return f"{h}:{m:02d}:{sec:05.2f}"
    with ass.open("w",encoding="utf-8") as f:
        f.write(header)
        for start,end,text in cues:
            f.write(f"Dialogue: 0,{ts(start)},{ts(end)},Main,,0,0,0,,{text}\n")
    # Brand logo is placed only on a clean, dedicated olive end card.
    filt=f"[0:v]subtitles=filename='{ass.as_posix()}':fontsdir='/usr/share/fonts/truetype/noto'[sub];[1:v]scale=-1:230[logo];[sub][logo]overlay=(W-w)/2:H-h-250:enable='between(t,48,56)'[v]"
    run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(raw),"-loop","1","-i",str(a/"logo.webp"),
         "-i",str(a/"voiceover.mp3"),"-filter_complex",filt,"-map","[v]","-map","2:a:0","-t","56",
         "-af","loudnorm=I=-16:TP=-1.5:LRA=11,apad","-c:v","libx264","-preset","veryfast","-crf","19",
         "-r",str(FPS),"-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart",str(OUT)])
    print(json.dumps({"output":str(OUT),"bytes":OUT.stat().st_size,"duration":56,"resolution":"1080x1920","unique_principle_scenes":6}))
if __name__=="__main__": main()
