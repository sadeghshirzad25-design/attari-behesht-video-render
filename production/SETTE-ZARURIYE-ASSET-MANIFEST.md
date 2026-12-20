# Sette Zaruriye Recap — Asset Manifest

Status: IN PROGRESS — reference reel recovered; four topic-specific moving scenes and four supporting stills are generated; two new clips visually reviewed. Voiceover and official logo build completed; full reel render and audio listen-through remain pending.
Publication: DISABLED. No scheduling or publishing without explicit owner approval.

## Recovered approved reference reel — Ibn Sina V5
- Recovered from GitHub Actions artifact `attari-behesht-ibn-sina-reel-review`, run `49619013083`, artifact ID `16918530592`.
- Downloaded and extracted successfully in this session.
- File: `attari-behesht-ibn-sina.mp4`; 30.058667 seconds; H.264 video, 1080x1920; AAC stereo audio, 48 kHz.
- GitHub validation step passed for dimensions, codecs and duration.
- The video itself contains the finished narration, music, visual sequence and official Attari Behesht logo.
- Extracted a separate MP3 audio reference for listening/voice comparison; this is the Ibn Sina narration, not the new Sette Zaruriye script.
- Successful production script: `scripts/create_ibn_sina_assets.py` on branch `remotion-editorial-v1`.
- Confirmed Persian TTS voice: Microsoft Edge TTS `fa-IR-FaridNeural`, rate `-5%`, volume `+0%`.
- Confirmed official logo source in that branch: `public/assets/logo.webp.b64`, decoded by the workflow to `public/assets/logo.webp`.
- The artifact ZIP included the rendered MP4, `ATTRIBUTION.json`, and `probe.json`; it did not include the original separate narration MP3 or standalone logo file.
- The video artifact has been copied to `/mnt/data/attari-behesht-ibn-sina-reference.mp4`; extracted voice reference to `/mnt/data/ibn-sina-voice-reference.mp3`.
- Contact sheet reviewed at five time points: the style uses topic-matched Pexels footage, dark olive/cream overlays, Persian RTL titles/subtitles, official logo and footer. It is the visual/voice reference, not an audio track to reuse for the new script.

## Locked production format
- Vertical 9:16, 1080x1920 final export
- Target duration: 60–65 seconds
- Documentary-cinematic, premium, varied motion footage; not a static slideshow
- Persian RTL captions; preserve safe areas and leave the top UI area clear
- Official Attari Behesht logo is required in the final brand sequence
- Voice: natural Iranian Persian; no unsupported medical or therapeutic claims
- Reuse the proven TTS voice settings above for the new script if the same Edge TTS service is available in GitHub Actions.

## Generated video assets
| Asset | Creation | Intended use | Status |
|---|---|---|---|
| Serene early-morning landscape | Magnific: BhnyNkDoQR | هوا و محیط | Completed; 5.04s, 720x1280, frames visually reviewed; suitable |
| Balanced meal and water | Magnific: gOHovNmSXO | خوردنی‌ها و آشامیدنی‌ها | Completed; 5.04s, 720x1280, frames visually reviewed; suitable |
| ai_create-an-8-second-premium_1037d8679449.mp4 | upload_ref: upl_aw0ipKqICHqRwy1x9G44ig | Movement / activity visual | Selected in picker, not confirmed; visual review pending |
| ai_create-an-8-second-premium_2dbe438cfb78.mp4 | upload_ref: upl_f9zpVEHjI0GueZK0M9x41w | Rest / recovery visual | Selected in picker, not confirmed; visual review pending |
| ai_create-an-8-second-premium_bdca2ba4b2cd.mp4 | upload_ref: upl_xZ3mX1cJsmcAj9Oo2xzUDA | Movement-to-rest transition / alternate | Selected in picker, not confirmed; superseded by reviewed new movement clip |

| Close low tracking shot of a person walking in a tree-lined garden | Magnific: YM4OP4kWeC | Movement and rest | Completed; 5.04s, 720x1280; contact sheet reviewed, suitable |
| Blue-hour bedroom transitioning to sunrise | Magnific: O615krFynm | Sleep and wakefulness | Completed; 5.04s, 720x1280; contact sheet reviewed, suitable |

## Generated still-image assets
| Asset | Creation | Intended use | Review |
|---|---|---|---|
| Person walking on tree-lined path | Magnific: XmzO6yLBfo | حرکت و سکون بدنی | Visually reviewed; suitable |
| Quiet bedroom at blue hour | Magnific: WD9jUsMcXe | خواب و بیداری | Visually reviewed; suitable |
| Seated person in calm sunlit room | Magnific: mET6A3MhJQ | اعراض نفسانی | Visually reviewed; suitable |
| Clear stream flowing over stones | Magnific: LwudtoVswO | استفراغ و احتباس, abstract metaphor only | Visually reviewed; suitable |

## Editorial map
1. 00–04 — Hook: air, balanced food, walking, title “۶ اصل برای زندگی سالم‌تر”
2. 04–11 — هوا و محیط
3. 11–18 — خوردنی‌ها و آشامیدنی‌ها
4. 18–25 — حرکت و سکون بدنی
5. 25–32 — خواب و بیداری
6. 32–41 — استفراغ و احتباس; use abstract, non-graphic motion graphics only; explain as a historical concept, not a recommendation to induce vomiting or detox
7. 41–50 — اعراض نفسانی; show emotional states with restrained, respectful visual metaphors
8. 50–65 — Synthesis, brand end card, official logo

## Production blockers
- Magnific TTS returned: “Voiceover generation is not available for this account right now.” No credits were charged; do not retry this TTS request.
- Free daily Grok Imagine 1.5 5-second video uses are exhausted for today. Image generation remains available.
- The four stills are visual assets, not animated footage; they need motion treatment if used in the final edit.
- No final 1080x1920 Sette Zaruriye recap reel exists yet.

## Remaining production assets
- Emotional-state scene remains a still-image motion treatment; additional moving footage is optional after daily video quota reset
- [x] Official logo recovered and included in the voiceover review artifact.
- [x] Generate the Iranian Persian narration candidate using confirmed `fa-IR-FaridNeural` settings (55.896s MP3); listen-through still pending.
- Final rendered MP4 and full playback review.

## Review gates
- [x] Replace unconfirmed picker selections with generated and reviewed movement and sleep/wake clips
- [x] Visually inspect generated air/environment and food/drink video scenes
- [x] Generate and visually inspect four supporting stills
- [x] Visually inspect the new movement and sleep/wake clips; both suitable
- [x] Recover and validate Ibn Sina V5 reference MP4
- [x] Identify the proven TTS voice and settings from the original production script
- [x] Recover official logo for the render workspace
- [x] Generate narration candidate; [ ] listen through and approve pronunciation/pacing
- [ ] Burn in / verify Persian RTL subtitles and connected glyphs
- [ ] Render 1080x1920 MP4 and inspect the full video, audio, safe areas, logo, and pacing
- [ ] Present final cut for owner approval
- [ ] Keep publishing disabled until explicit approval

## Important terminology
“استفراغ و احتباس” is used here as a historical medical-philosophy term referring to elimination and retention. Do not frame it as advice to induce vomiting, purge, or perform a detox.
