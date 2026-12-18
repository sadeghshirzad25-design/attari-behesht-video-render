#!/usr/bin/env python3
"""Verify Mixkit Free License pages and prepare portrait frames for the air-health reel."""
from pathlib import Path
from html import unescape
import json,re,subprocess,urllib.request
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"poc"/"motion-canvas"/"public"
OUT.mkdir(parents=True,exist_ok=True)
SOURCES=[
 {"id":"mixkit-28342","page":"https://mixkit.co/free-stock-video/slow-aerial-tour-through-a-mist-covered-forest-28342/","title":"Slow aerial tour through a mist-covered forest","file":"air-01.jpg"},
 {"id":"mixkit-50864","page":"https://mixkit.co/free-stock-video/landscape-of-a-coniferous-forest-in-the-morning-mist-50864/","title":"Landscape of a coniferous forest in the morning mist","file":"air-02.jpg"},
 {"id":"mixkit-100190","page":"https://mixkit.co/free-stock-video/misty-mountains-and-clouds-100190/","title":"Misty Mountains and Clouds","file":"air-03.jpg"},
]
def get(url):
 req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0 (compatible; AttariBeheshtAssetCheck/1.0)"})
 with urllib.request.urlopen(req,timeout=60) as r:return r.read(),r.headers.get("Content-Type","").lower()
def preview(html,page):
 plain=re.sub(r"<[^>]+>"," ",html)
 plain=re.sub(r"\\s+"," ",unescape(plain)).lower()
 if not all(x in plain for x in ("free download","commercial or personal use","mixkit stock video free license")):
  raise RuntimeError("Commercial Free License not verified: "+page)
 for pat in [r"<meta[^>]+property=[\"']og:image[\"'][^>]+content=[\"']([^\"']+)",r"<meta[^>]+content=[\"']([^\"']+)[\"'][^>]+property=[\"']og:image[\"']"]:
  m=re.search(pat,html,re.I)
  if m:
   u=unescape(m.group(1)).replace("&amp;","&")
   if u.startswith("https://"):return u
 raise RuntimeError("Open Graph image unavailable: "+page)
report=[]
for item in SOURCES:
 raw,ct=get(item["page"])
 html=raw.decode("utf-8","replace")
 u=preview(html,item["page"])
 img,mt=get(u)
 if not mt.startswith("image/") or len(img)<10000:raise RuntimeError("Invalid image "+item["id"])
 tmp=OUT/(item["id"]+"-preview");tmp.write_bytes(img)
 target=OUT/item["file"]
 subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(tmp),"-frames:v","1","-vf","scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1","-q:v","2",str(target)],check=True)
 tmp.unlink(missing_ok=True)
 if not target.exists() or target.stat().st_size<20000:raise RuntimeError("Portrait frame failed "+item["id"])
 report.append({"id":item["id"],"title":item["title"],"source_page":item["page"],"license":"Mixkit Stock Video Free License","commercial_use":"Verified on individual detail page","portrait_frame":item["file"]})
 print("Prepared",item["id"],flush=True)
(OUT/"AIR_ASSET_ATTRIBUTION.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
