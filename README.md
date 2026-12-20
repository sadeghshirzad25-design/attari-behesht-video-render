# Attari Behesht Video Render

A small FFmpeg rendering engine for assembling approved image and audio assets into vertical MP4 videos, governed by the Attari Behesht creative-production standard.

## Creative production system
The brand's base visual grammar is **hybrid**, with mandatory topic-specific style variation. The production contract defines the fixed brand identity, style library, topic-to-style routing, anti-repetition check, health-content safeguards, QA gates, delivery package and publication lock.

Read [docs/PRODUCTION_STANDARD.md](docs/PRODUCTION_STANDARD.md) before producing any new reel or story.

### Topic-aware style selector
Choose a creative direction from the topic and the last five dominant styles (newest first):

    python creative_selector.py --topic "سته ضروریه" --history-json '["documentary","macro_botanical"]'

The selector returns a JSON creative brief with a dominant style, up to two supporting techniques, a hook direction, visual rules and production constraints. It does not generate media or publish content.

## Current technical status
- Generic rendering code assembles local images, audio and ASS captions into MP4.
- The topic-aware selector routes a subject to a visual style and avoids recent dominant-style repetition.
- Persian subtitle generation validates cue order/timing and relies on FFmpeg/libass plus an installed Persian-capable font for shaping.
- GitHub Actions validates Python tests and renders a synthetic MP4 fixture.
- The current FFmpeg renderer is not a full motion-graphics, 3D or live-footage editing suite; those creative elements must be produced as approved assets/clips and then assembled, or implemented in a later renderer upgrade.
- No API keys, credentials, or external storage integration are included in this repository.
- Rendering is separate from publishing. No social account is connected here.

## Local usage
Requirements: Python 3.11+ and FFmpeg available on PATH.

Create a JSON manifest with image paths relative to the manifest directory:

    {
      "images": [
        {"path": "assets/scene-01.jpg", "duration": 4},
        {"path": "assets/scene-02.jpg", "duration": 4}
      ],
      "audio": "assets/voiceover.mp3"
    }

Run:

    python render.py --manifest job.json --output output/reel.mp4

The renderer normalizes video to 1080x1920, 30 FPS, H.264/AAC, and writes MP4 fast-start metadata. Audio is optional. Remote URLs are not downloaded. Image and audio paths are restricted to files inside the manifest directory.

## Persian subtitle preparation
Create a manifest containing the full reel duration and ordered subtitle cues:

    {
      "duration": 58,
      "subtitles": [
        {"start": 0.4, "end": 3.8, "text": "هزار سال پیش، پزشکی بود..."},
        {"start": 4.0, "end": 8.5, "text": "او محمد زکریای رازی بود."}
      ]
    }

Generate an ASS subtitle track:

    python persian_subtitles.py --manifest job.json --output output/captions.ass --font Vazirmatn --font-size 58

Burn it into an FFmpeg render with the subtitles filter, for example:

    -vf "subtitles=output/captions.ass:fontsdir=assets/fonts"

Install a Persian-capable font (Vazirmatn or Estedad) in `assets/fonts`. Inspect the actual rendered frames at phone size; passing timing validation does not prove that the visual layout is correct.

## GitHub Actions
The workflow runs tests on pushes and pull requests to main, and manual dispatch. It validates the renderer; it does not generate creative assets, store finished media externally, schedule, or publish.

## Safety and publication
- Health claims require editorial review and clear separation between traditional perspectives and modern clinical evidence.
- Every final video must pass technical and visual QA.
- Publishing remains disabled unless the owner explicitly authorizes it for the specific content.
- Paid media generation or usage charges require prior owner approval.
