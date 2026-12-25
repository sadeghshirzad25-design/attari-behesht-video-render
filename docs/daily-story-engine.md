# Daily Story Engine

This branch adds a reusable, self-contained Remotion composition for the Attari Behesht story format.

## Current prototype

- Composition: `DailyStoryReel`
- Format: 1080x1920, 30 fps, 42 seconds
- Two reusable vector characters: Hakim and apprentice
- Frame-driven idle motion, blinking, mouth movement and gesture animation
- Persian dialogue and scene titles
- Per-scene Edge TTS audio generation using the repository voice profiles Farid and Dilara
- MP4 validation requires 1080x1920 video and AAC audio
- Existing official logo asset restored from the repository's byte-preserved base64 source
- Brand footer and contact information
- No external image-generation API, paid model, stock footage, or social publishing dependency

## Render

The GitHub Actions workflow `.github/workflows/daily-story-render.yml` runs on pushes to this branch or manual dispatch. It validates the MP4 dimensions and duration and uploads a seven-day preview artifact.

## Deliberate limitations of this first pass

The prototype uses vector characters, not final approved character artwork. Dialogue is generated as per-scene Farid/Dilara audio and displayed as scene-level Persian captions. Word-level timed captions, refined character artwork, and a reviewed visual preview remain to be completed. The workflow does not publish to Instagram or create a Zernio draft.
