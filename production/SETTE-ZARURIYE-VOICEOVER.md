# Voiceover Recording Sheet — Sette Zaruriyeh Recap

Project: Attari Behesht  
Target duration: 60–65 seconds  
Delivery: Natural Iranian Persian; warm, calm, confident, documentary narration.

## Recording text with performance cues

[0:00–0:04 | inviting, concise]
برای حفظ تندرستی، در طب ایرانی به شش اصل مهم توجه می‌شد؛

[brief pause]

شش بخشی از زندگی روزمره که هنوز هم می‌توانیم درباره‌شان فکر کنیم.

[0:04–0:11 | clear]
اول، هوا و محیط؛ کیفیت هوایی که تنفس می‌کنیم.

[0:11–0:18]
دوم، خوردنی‌ها و آشامیدنی‌ها؛ انتخاب، مقدار و نظم تغذیه.

[0:18–0:25]
سوم، حرکت و سکون؛ تعادل میان فعالیت بدنی و استراحت.

[0:25–0:32]
چهارم، خواب و بیداری؛ خواب کافی و نظم شبانه‌روزی.

[0:32–0:41 | articulate the historical term; do not rush]
پنجم، استفراغ و احتباس؛ یعنی دفع مواد زائد و نگهداشت مواد ضروری.

[0:41–0:50]
و ششم، اعراض نفسانی؛ حالت‌هایی مانند شادی، اندوه، خشم و آرامش.

[0:50–1:05 | slightly warmer, memorable close]
پیام این شش اصل ساده است: تندرستی فقط به یک عامل وابسته نیست؛ مجموعه‌ای از عادت‌های روزانه ما در آن نقش دارند.

[short pause]

عطاری بهشت؛ همراه شما در مسیر سبک زندگی سالم.

## Review requirement
- Treat the generated MP3 as a candidate only. Listen to the complete file before mixing; confirm natural Iranian pronunciation, pacing, pauses, and that no words are clipped. Do not mark the voice stage approved from a successful build alone.

## Confirmed voice synthesis profile
- Microsoft Edge TTS
- Voice: `fa-IR-FaridNeural`
- Rate: `-5%`
- Volume: `+0%`
- This is the exact voice profile used by the successful Ibn Sina V5 asset-preparation script.
- Workflow: `.github/workflows/sette-zaruriye-voiceover.yml`; creates a review artifact with MP3, source narration text and recovered official logo.
- The generated MP3 is a review candidate and must be listened to before final editing.

## Pronunciation and editorial notes
- «اعراض نفسانی»: pronounce clearly as e'rāz-e nafsāni; avoid swallowing the ezafe.
- «استفراغ و احتباس»: historical terminology in this context. Immediately explain it as دفع مواد زائد و نگهداشت مواد ضروری; do not imply induced vomiting or recommend a purging practice.
- Use a natural Iranian Persian accent and conversational cadence, not a formal newsreader voice.
- Record two complete takes with identical pacing; choose the cleaner, more human-sounding take.
- Keep breaths natural; remove mouth clicks and harsh sibilance without over-processing.
- Music should sit well below the voice. Do not use synthetic vocal doubling.
- Final timing may be adjusted by up to ±2 seconds per section to fit the selected footage, while preserving the full meaning.


Build status note: narration generation validated successfully in GitHub Actions; logo retrieval is corrected to use the V5 production branch.
