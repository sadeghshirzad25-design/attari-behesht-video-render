# Free-stock production route

This experimental route produces a real-footage Attari Behesht reel without a paid video-generation API.

## Pipeline
1. Download three curated botanical clips from Pexels' free stock video library.
2. Record each source page and creator in `ATTRIBUTION.json`.
3. Generate Iranian Persian narration with the existing Edge TTS adapter.
4. Render Persian captions and a vertical 1080x1920 MP4 with FFmpeg.

## Run locally
Install FFmpeg, Noto fonts, and the dependencies in `requirements-caption.txt` and `requirements-voice.txt`, then run:

```bash
python create_free_stock_reel.py
python render.py --manifest work/free-stock-reel/job.json --output work/free-stock-reel/attari-behesht-reel.mp4
```

## Run in GitHub Actions
The workflow runs on changes to this experimental branch or can be dispatched manually. The MP4 and attribution record are uploaded as an artifact for seven days.

## Limits and safety
- This is real stock footage, not AI-generated footage. It is the no-paid-API baseline.
- Pexels URLs and download behavior can change; the workflow fails rather than substituting synthetic colour cards.
- Pexels footage is free to use under the Pexels License, subject to its restrictions. Review current license terms and each source page before commercial publication.
- Edge TTS is a community integration and depends on external service availability.
- This workflow only builds a review artifact. It never publishes to Instagram or any other social account.
- This is an experimental workflow on `improve-motion-audio`; it does not merge or modify `main`.
