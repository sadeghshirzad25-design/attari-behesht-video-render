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
