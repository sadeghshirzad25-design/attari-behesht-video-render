# Attari Behesht Video Render

A small FFmpeg rendering engine for assembling image and audio assets into vertical MP4 videos.

## Current status
- The renderer creates vertical 1080x1920, 30 FPS H.264/AAC MP4 files.
- Persian captions are rendered as transparent PNG overlays using Pillow with libraqm shaping and Noto Arabic fonts.
- Caption timing is controlled by the manifest; captions appear in the lower safe area and use a restrained dark translucent panel.
- Optional Persian voice-over generation supports `fa-IR-FaridNeural` and `fa-IR-DilaraNeural`.
- Voice generation uses the community `edge-tts` package and Edge Read Aloud service; it is not the official Azure Speech API and depends on external service availability.
- No API keys, credentials, or social publishing integrations are included.

## Local video rendering
Requirements: Python 3.11+, FFmpeg, Pillow with libraqm support, and a Persian-capable font (for example Noto Sans Arabic).

Install caption dependency:

    python -m pip install -r requirements-caption.txt

Example manifest:

    {
      "images": [
        {"path": "assets/scene-01.jpg", "duration": 4},
        {"path": "assets/scene-02.jpg", "duration": 4}
      ],
      "audio": "assets/voiceover.mp3",
      "motion": "push_in",
      "captions": [
        {"text": "سلام به عطاری بهشت", "start": 0.0, "duration": 2.5},
        {"text": "آگاهی، کیفیت و انتخاب بهتر", "start": 2.5, "duration": 3.0}
      ]
    }

Run:

    python render.py --manifest job.json --output output/reel.mp4

Caption times are in seconds and must fit within the total image duration. Keep each caption concise (up to 180 characters); split longer narration into multiple timed captions. The optional `font` manifest field can point to a local Persian/Arabic font file.

## Persian voice-over
Install the optional dependency:

    python -m pip install -r requirements-voice.txt

Generate an MP3:

    python voiceover.py --text "متن فارسی گویندگی" --voice fa-IR-FaridNeural --output assets/voiceover.mp3

Available voices: `fa-IR-FaridNeural` (male) and `fa-IR-DilaraNeural` (female). Listen to samples before selecting a production voice.

## GitHub Actions
- Pushes and pull requests to `main` run tests and render a synthetic MP4 with Persian captions.
- Manual dispatch also generates both Persian voice samples.
- Artifacts are temporary and expire after three days.

## Safety
Rendering and voice generation are separate from publishing. No social account is connected to this repository. No video or audio is published automatically. Every final asset must be reviewed and explicitly approved before publication.
