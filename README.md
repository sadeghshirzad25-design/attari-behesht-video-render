# Attari Behesht Video Render

A scene-based FFmpeg rendering engine for mixed still-image and live-video assets, audio, Persian ASS captions and the Attari Behesht brand mark.

## Creative production system
The brand's base visual grammar is **hybrid**, with mandatory topic-specific style variation. The production contract defines the fixed brand identity, style library, topic-to-style routing, anti-repetition check, health-content safeguards, QA gates, delivery package and publication lock.

Read [docs/PRODUCTION_STANDARD.md](docs/PRODUCTION_STANDARD.md) before producing any new reel or story.

### Topic-aware style selector
Choose a creative direction from the topic and the last five dominant styles (newest first):

    python creative_selector.py --topic "سته ضروریه" --history-json '["documentary","macro_botanical"]'

The selector returns a JSON creative brief with a dominant style, up to two supporting techniques, a hook direction, visual rules and production constraints. It does not generate media or publish content.

## Mixed-media rendering
Use `scenes` to combine still images and video clips in one reel. Legacy `images` manifests remain supported.

    {
      "scenes": [
        {"path": "assets/botanical-macro.jpg", "duration": 4, "motion": "push_in"},
        {"path": "assets/real-footage.mp4", "duration": 5},
        {"path": "assets/diagram.png", "duration": 4, "motion": "pull_out"}
      ],
      "audio": "assets/voiceover.mp3",
      "subtitles": "captions.ass",
      "fonts_dir": "assets/fonts",
      "logo": "assets/attari-behesht-logo.png"
    }

Supported still-image motion: `push_in`, `pull_out`, `static`. Video clips are looped or trimmed to their requested scene duration and default to static framing. Each scene is center-cropped to a vertical 9:16 frame. Scene boundaries currently use hard cuts; transitions, generated 3D assets, motion-graphics authoring and media acquisition are not yet automated by this renderer.

Run:

    python render.py --manifest job.json --output output/reel.mp4

Requirements: Python 3.11+ and FFmpeg available on PATH. The renderer outputs 1080x1920, 30 FPS, H.264/AAC MP4 with fast-start metadata. Audio is optional. Remote URLs are not downloaded. Asset paths are restricted to files inside the manifest directory.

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

    python persian_subtitles.py --manifest captions.json --output captions.ass --font Vazirmatn --font-size 58

Install a Persian-capable font (Vazirmatn or Estedad) in `assets/fonts`. Inspect the actual rendered frames at phone size; passing timing validation does not prove that the visual layout is correct.

## Validation
GitHub Actions runs unit tests and creates a synthetic mixed-media reel containing still images, a video clip and an audio track. It verifies MP4 streams, vertical dimensions and duration. CI validates the renderer, not the editorial quality of a real reel.

## Current technical limits
- The renderer assembles locally supplied assets; it does not yet search for trends, acquire licensed footage, generate voice, create 3D scenes or author motion graphics.
- The topic-aware selector chooses a creative brief; it does not generate media.
- No API keys, credentials, or external storage integration are included in this repository.
- Rendering is separate from publishing. No social account is connected here.

## Safety and publication
- Health claims require editorial review and clear separation between traditional perspectives and modern clinical evidence.
- Every final video must pass technical and visual QA.
- Publishing remains disabled unless the owner explicitly authorizes it for the specific content.
- Paid media generation or usage charges require prior owner approval.
