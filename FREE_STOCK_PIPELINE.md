# Free-stock production route

This repository now includes an experimental, no-paid-video-API production route.

## What it does
1. Searches Wikimedia Commons for real botanical video footage.
2. Accepts only CC0, CC BY, CC BY-SA, or public-domain material.
3. Downloads up to three clips and records creator, source page, and license in `ATTRIBUTION.json`.
4. Generates Iranian Persian narration with the existing Edge TTS adapter.
5. Builds a Persian-captioned vertical 1080x1920 MP4 using the existing FFmpeg renderer.

## Run locally
Install FFmpeg, Noto fonts, and the dependencies in `requirements-caption.txt` and `requirements-voice.txt`, then run:

```bash
python create_free_stock_reel.py
python render.py --manifest work/free-stock-reel/job.json --output work/free-stock-reel/attari-behesht-reel.mp4
```

## Run in GitHub Actions
Open Actions → **Build Attari Behesht free-stock reel** → Run workflow. The MP4 and attribution record are uploaded as an artifact for seven days.

## Important limits
- This route uses real stock footage, not generative AI footage. It is the zero-paid-API baseline.
- Commons availability and source-site access can vary. The workflow fails rather than substituting synthetic colour cards if it cannot find at least two eligible clips.
- Review every source license and attribution record before commercial publication.
- Edge TTS is a community integration and depends on external service availability.
- This workflow only builds an artifact. It never publishes to Instagram or any other social account.
- This is an experimental workflow on the `improve-motion-audio` branch. It does not modify `main`.
