# AVICENNA-QA-01 — اگر شاگرد ابن‌سینا بودی

بسته آماده‌سازی ریلز تاریخی-علمی برای «عطاری بهشت فسا».

## وضعیت
- سناریو و زمان‌بندی آماده شده‌اند.
- این شاخه فقط شامل فایل‌های تولید و الگوهاست.
- هیچ رندر، انتشار، merge یا deploy انجام نشده است.
- رسانه‌ها و لوگوی رسمی هنوز باید در پوشه assets قرار گیرند.

## مشخصات خروجی
- عمودی 1080×1920، 30fps، H.264
- مدت هدف: 50 ثانیه
- دو صدای فارسی: Farid و Dilara
- تدوین ترکیبی: نماهای تاریخی متحرک + موشن‌گرافیک علمی
- زیرنویس فارسی از فایل captions.srt

## فایل‌ها
- `job.template.json`: الگوی Manifest موتور رندر؛ مسیرهای رسانه عمداً جای‌نگهدار هستند.
- `shotlist.json`: شرح نماها، زمان و حرکت دوربین.
- `voiceover-farid.txt`: دیالوگ‌های شاگرد.
- `voiceover-dilara.txt`: دیالوگ‌های حکیم.
- `captions.srt`: زیرنویس زمان‌بندی‌شده.

## رسانه‌های موردنیاز
پس از تهیه رسانه‌های دارای مجوز، این فایل‌ها را در مسیرهای زیر قرار دهید:
- `assets/avicenna/scene-01-library.mp4`
- `assets/avicenna/scene-02-dream.mp4`
- `assets/avicenna/scene-03-pain.mp4`
- `assets/avicenna/scene-04-herbs.mp4`
- `assets/avicenna/scene-05-ending.mp4`
- `assets/avicenna/voiceover-mix.mp3`

لوگوی رسمی باید بدون تغییر در مونتاژ پایانی قرار گیرد؛ فایل لوگو در این بسته بازطراحی یا جایگزین نشده است.

## نکته تاریخی و علمی
دیالوگ‌ها بازآفرینی نمایشی‌اند و نقل‌قول مستقیم از ابن‌سینا نیستند. ادعاهای علمی باید پیش از انتشار بازبینی شوند. نمایش مسیر عصبی و خواب، توضیح علمی امروزی است و نباید به‌عنوان دانسته‌های عصب‌شناسی ابن‌سینا معرفی شود.

## فرمان رندر
پس از جایگزینی مسیرهای رسانه در Manifest و تأیید مالک:
`python render.py --manifest job.json --output output/avicenna-qa-01.mp4`

این بسته به‌تنهایی رندر را آغاز نمی‌کند.

## Media and voice pipeline
- `media-sources.md` records five selected Pexels clips and their creators.
- `dialogue.json` contains the timed Farid/Dilara dialogue.
- `generate_dialogue_audio.py` generates the two Iranian Persian voices and mixes them at the caption start times. It checks each line against the next dialogue slot and fails rather than silently overlapping long lines.
- The custom workflow installs the optional Edge TTS dependency, generates the audio mix, attaches it to the manifest, then resolves the Pexels CDN media through the existing allowlist.
- The selected footage and audio are still untested in a full GitHub Actions run. The first dispatch will consume runner time and produce an MP4 artifact; do not dispatch until the owner explicitly approves a render.
