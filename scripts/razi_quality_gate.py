#!/usr/bin/env python3
"""Technical QC gate for the Attari Behesht Razi vertical reel."""
from pathlib import Path
import json, subprocess, sys, re
video=Path(sys.argv[1]) if len(sys.argv)>1 else Path("work/razi/attari-behesht-razi.mp4")
out=video.parent/"quality-report.json"
def run(args):
 return subprocess.run(args,capture_output=True,text=True,check=True)
probe=json.loads(run(["ffprobe","-v","error","-show_entries","format=duration:stream=codec_type,codec_name,width,height","-of","json",str(video)]).stdout)
vs=next(x for x in probe["streams"] if x["codec_type"]=="video")
a=next(x for x in probe["streams"] if x["codec_type"]=="audio")
duration=float(probe["format"]["duration"])
vol=run(["ffmpeg","-hide_banner","-i",str(video),"-af","volumedetect","-f","null","-"]).stderr
mean=float(re.search(r"mean_volume: ([\-0-9.]+) dB",vol).group(1))
peak=float(re.search(r"max_volume: ([\-0-9.]+) dB",vol).group(1))
sil=run(["ffmpeg","-hide_banner","-i",str(video),"-af","silencedetect=noise=-55dB:d=1.25","-f","null","-"]).stderr
silences=len(re.findall(r"silence_start:",sil))
checks={
 "file_exists":video.exists() and video.stat().st_size>1_000_000,
 "vertical_full_hd":(vs.get("width"),vs.get("height"))==(1080,1920),
 "h264_video":vs.get("codec_name")=="h264",
 "aac_audio":a.get("codec_name")=="aac",
 "duration_40_to_65_seconds":40<=duration<=65,
 "audio_mean_in_range":-25.0<=mean<=-15.0,
 "audio_peak_has_headroom":-8.0<=peak<=-0.5,
 "no_excessive_long_silences":silences<=2,
}
report={"video":str(video),"duration_seconds":round(duration,3),"resolution":f"{vs.get('width')}x{vs.get('height')}","video_codec":vs.get("codec_name"),"audio_codec":a.get("codec_name"),"audio_mean_db":mean,"audio_peak_db":peak,"long_silence_events":silences,"checks":checks,"passed":all(checks.values()),"note":"Automated technical QC only; Persian typography, subtitle overlap, pronunciation and editorial accuracy still require human visual/audio review."}
out.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
print(json.dumps(report,ensure_ascii=False,indent=2))
if not report["passed"]: raise SystemExit("Razi production quality gate failed")
