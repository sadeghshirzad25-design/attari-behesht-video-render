#!/usr/bin/env python3
"""Prepare licensed Pexels clips and Persian narration for the Ibn Sina reel."""
from pathlib import Path
import asyncio, json, urllib.request

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public" / "assets"
OUT = ROOT / "work" / "ibn-sina"
ASSETS.mkdir(parents=True, exist_ok=True)
OUT.mkdir(parents=True, exist_ok=True)

CLIPS = [
    {"id": 13721415, "file": "manuscript.mp4", "creator": "Lina Kanaan", "page": "https://www.pexels.com/video/turning-pages-in-book-13721415/", "description": "Close-up of a book with Arabic script pages turning"},
    {"id": 30845605, "file": "walking.mp4", "creator": "Matthias Groeneveld", "page": "https://www.pexels.com/video/solitary-walk-in-misty-forest-at-dawn-30845605/", "description": "Solitary walk in misty forest at dawn"},
    {"id": 9096925, "file": "food.mp4", "creator": "Timur Weber", "page": "https://www.pexels.com/video/person-putting-food-on-plate-9096925/", "description": "Close-up of a plated meal; checked for a clear food subject and no Ramadan greeting overlay"},
    {"id": 36604163, "file": "sleep.mp4", "creator": "Monserrat Reynoso", "page": "https://www.pexels.com/video/woman-settling-to-sleep-in-a-cozy-bedroom-36604163/", "description": "A person settling into bed in a clearly recognizable cozy bedroom, directly matching the sleep and rest section"},
]
NARRATION = """هزار سال پیش، ابن‌سینا در کتاب قانون، دربارهٔ نگهداری تندرستی از چند اصل مهم سخن گفت.
یکی از آن‌ها، حرکت و فعالیت متناسب با توان بدن بود؛ نه بی‌تحرکی و نه افراط.
اصل دیگر، توجه به خوراک و نوشیدنی و رعایت اندازه و کیفیت آن‌ها بود.
خواب و بیداری منظم هم بخشی از تدبیر زندگی روزانه به شمار می‌آمد.
این‌ها بازخوانی تاریخی‌اند، نه نسخهٔ درمانی. برای شناخت بیشتر میراث حکیمان و دنیای گیاهان، همراه عطاری بهشت باشید."""

def download(item):
    target = ASSETS / item["file"]
    req = urllib.request.Request(
        f'https://www.pexels.com/download/video/{item["id"]}/',
        headers={"User-Agent":"Mozilla/5.0", "Referer":item["page"], "Accept":"video/mp4,*/*"}
    )
    with urllib.request.urlopen(req, timeout=90) as response, target.open("wb") as f:
        while True:
            chunk = response.read(1024 * 1024)
            if not chunk: break
            f.write(chunk)
    if not target.exists() or target.stat().st_size < 100_000:
        raise RuntimeError(f"Invalid or empty Pexels download: {item['id']}")
    return target

async def main():
    for clip in CLIPS:
        print("Downloading", clip["id"], clip["description"])
        download(clip)
    import edge_tts
    voice = edge_tts.Communicate(NARRATION, voice="fa-IR-FaridNeural", rate="-5%", volume="+0%")
    await voice.save(str(ASSETS / "ibn-sina-voice.mp3"))
    if (ASSETS / "ibn-sina-voice.mp3").stat().st_size < 1024:
        raise RuntimeError("Persian narration audio is empty")
    attribution = [{"source":"Pexels","creator":c["creator"],"description":c["description"],"source_page":c["page"],"license":"Pexels License; verify current terms before commercial use"} for c in CLIPS]
    (OUT / "ATTRIBUTION.json").write_text(json.dumps(attribution,ensure_ascii=False,indent=2),encoding="utf-8")
    print("Prepared four topic-matched clips and Persian voice-over.")
if __name__ == "__main__":
    asyncio.run(main())
