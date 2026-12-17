from pathlib import Path
import urllib.request, json
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/"public/assets"
OUT=ROOT/"work/biruni"
ASSETS.mkdir(parents=True,exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)
url="https://upload.wikimedia.org/wikipedia/commons/2/2b/Al_saydana.jpg"
target=ASSETS/"biruni-saydana-cover.jpg"
req=urllib.request.Request(url,headers={"User-Agent":"AttariBeheshtReel/1.0 (educational historical reel)"})
with urllib.request.urlopen(req,timeout=60) as response:
    data=response.read()
if len(data)<50000 or not data.startswith(bytes.fromhex("ffd8ff")):
    raise RuntimeError("The al-Saydana cover image failed validation")
target.write_bytes(data)
credits={
 "title":"Al-Saydana fi al-Tibb (book cover)",
 "creator":"Redintellect",
 "source":"Wikimedia Commons",
 "source_page":"https://commons.wikimedia.org/wiki/File:Al_saydana.jpg",
 "original_file":url,
 "license":"CC BY-SA 4.0",
 "license_url":"https://creativecommons.org/licenses/by-sa/4.0/",
 "changes":"Cropped and animated for a vertical educational reel"
}
(OUT/"SAYDANA-COVER-CREDIT.json").write_text(json.dumps(credits,ensure_ascii=False,indent=2))
print("Downloaded and validated al-Saydana cover:",len(data),"bytes")
