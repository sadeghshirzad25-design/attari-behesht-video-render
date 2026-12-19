# Attari Behesht Video Render

A small FFmpeg rendering engine for assembling approved image and audio assets into vertical MP4 videos.

## Current status
- Generic rendering code only; no private brand assets or customer records.
- The first GitHub Actions workflow runs automated tests only.
- No API keys, credentials, or external storage integration are included.
- R2 transfer and remote dispatch are deferred until separately reviewed.

## Local usage
Requirements: Python 3.11+ and FFmpeg available on PATH.

Create a JSON manifest like this and place the referenced media files under the manifest directory:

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

## GitHub Actions
The workflow runs tests on pushes and pull requests to main, and manual dispatch. It has read-only repository permissions. It does not render or publish media.

## Safety
Rendering is separate from publishing. No social account is connected. Every final video must be reviewed and explicitly approved before publication.

## Persian subtitle preparation
Create a manifest containing the full reel duration and ordered subtitle cues:

```json
{
  "duration": 58,
  "subtitles": [
    {"start": 0.4, "end": 3.8, "text": "هزار سال پیش، پزشکی بود..."},
    {"start": 4.0, "end": 8.5, "text": "او محمد زکریای رازی بود."}
  ]
}
```

Generate an ASS subtitle track:

```bash
python persian_subtitles.py --manifest job.json --output output/captions.ass --font Vazirmatn --font-size 58
```

Burn it into an FFmpeg render with the subtitles filter, for example:
`-vf "subtitles=output/captions.ass:fontsdir=assets/fonts"`.
Install a Persian-capable font (Vazirmatn or Estedad) in `assets/fonts`.

### Persian rendering smoke test
Before using a subtitle track in a final reel, run the FFmpeg smoke test:

```bash
python persian_render_smoke.py --output output/persian-smoke.mp4 --font Vazirmatn --fonts-dir assets/fonts
```

The smoke test checks that the local FFmpeg build exposes the subtitles filter, that the selected font directory contains a TTF/OTF/TTC file, and that FFmpeg can produce a sample MP4 from Persian ASS captions. It deliberately does not claim that successful encoding proves correct glyph shaping or RTL appearance. Open the sample MP4 and visually verify joined letters, right-to-left order, half-space, punctuation, line placement, and font rendering before approving a production render.

The subtitle builder validates cue timing, ordering, empty captions, and excessive line length. It does not verify visual line wrapping; inspect rendered frames before approval.
