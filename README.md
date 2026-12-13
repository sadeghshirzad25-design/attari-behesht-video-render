# Attari Behesht Video Render

An FFmpeg-based renderer for vertical social videos with mixed image/video scenes, motion, Persian captions, and voice-over.

## Current capabilities
- 1080x1920 vertical MP4, 30 FPS, H.264/AAC.
- Mixed image and video scenes in one reel.
- Image scenes support subtle push-in, pull-out, or static motion.
- Scene transitions support a short fade or a direct cut.
- Persian RTL captions are rendered with Pillow/libraqm and Noto fonts.
- Optional Iranian Persian voices: `fa-IR-FaridNeural` and `fa-IR-DilaraNeural`.
- Rendering and voice generation do not publish to social accounts.

## Mixed-media manifest
Place every local asset inside the manifest directory:

    {
      "scenes": [
        {"type": "video", "path": "assets/herb-closeup.mp4", "duration": 4},
        {"type": "image", "path": "assets/product.jpg", "duration": 3, "motion": "push_in"},
        {"type": "video", "path": "assets/shop-detail.mp4", "duration": 4}
      ],
      "audio": "assets/voiceover.mp3",
      "transition": "fade",
      "captions": [
        {"text": "انتخاب آگاهانه، قدمی برای سبک زندگی سالم", "start": 0.5, "duration": 3.0}
      ]
    }

Supported scene types are `image` and `video`. Image scenes support `push_in`, `pull_out`, or `static`. The top-level transition is `fade` or `cut`. Every scene duration must be between 0.5 and 30 seconds. Local assets only; remote URLs are not fetched. Legacy manifests using the `images` array remain supported.

## Local setup
Install FFmpeg, Noto fonts, and Pillow with libraqm support:

    python -m pip install -r requirements-caption.txt

Render:

    python render.py --manifest job.json --output output/reel.mp4

## Persian voice-over
Install `requirements-voice.txt` and run `voiceover.py` with either supported Iranian Persian voice. Edge TTS is a community integration and depends on external service availability.

## CI
Manual workflow dispatch also creates Persian voice samples. The main render test mixes a short synthetic video clip and an image, applies transitions and Persian captions, verifies output streams, and stores the MP4 artifact for three days.

## Safety
No social account is connected to this renderer. No video or audio is published automatically. Use properly licensed assets and review every final output before publication.
