# Attari Behesht Video Render

A small FFmpeg rendering engine for assembling image and audio assets into vertical MP4 videos.

## Current status
- The renderer creates vertical 1080x1920, 30 FPS H.264/AAC MP4 files.
- The CI workflow runs unit tests, renders a synthetic technical sample, validates its codecs/dimensions, and stores the MP4 as a short-lived GitHub Actions artifact.
- The optional Persian voice-over helper supports two Iranian Persian voices: `fa-IR-FaridNeural` and `fa-IR-DilaraNeural`.
- Voice generation is separate from rendering. It uses the community `edge-tts` package and the Edge Read Aloud service; it is not the official Azure Speech API and depends on external network/service availability.
- No API keys, credentials, or social publishing integrations are included.

## Local video rendering
Requirements: Python 3.11+ and FFmpeg available on PATH.

Create a JSON manifest and place referenced media files under the manifest directory:

    {
      "images": [
        {"path": "assets/scene-01.jpg", "duration": 4},
        {"path": "assets/scene-02.jpg", "duration": 4}
      ],
      "audio": "assets/voiceover.mp3",
      "motion": "push_in"
    }

Run:

    python render.py --manifest job.json --output output/reel.mp4

Audio is optional. Remote URLs are not downloaded. Image and audio paths are restricted to files inside the manifest directory.

## Persian voice-over
Install the optional dependency:

    python -m pip install -r requirements-voice.txt

Generate an MP3 from Persian text:

    python voiceover.py --text "متن فارسی گویندگی" --voice fa-IR-FaridNeural --output assets/voiceover.mp3

Available voices:
- `fa-IR-FaridNeural` — male
- `fa-IR-DilaraNeural` — female

You can also use `--text-file` with a UTF-8 text file. The default speaking rate and pitch are unchanged; optional `--rate` and `--pitch` arguments are available. The included GitHub Actions workflow can generate a short sample for either voice when manually dispatched. Listen to the result before selecting a production voice; voice quality and availability are not guaranteed.

## GitHub Actions
- The main CI workflow tests and renders a synthetic technical sample. It does not publish content.
- The separate **Persian voice sample** workflow is manually triggered and uploads a short MP3 artifact.
- Artifacts are temporary and expire after three days.

## Safety
Rendering and voice generation are separate from publishing. No social account is connected to this repository. No video or audio is published automatically. Every final asset must be reviewed and explicitly approved before publication.
