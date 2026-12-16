# Topic-driven reel packages

Each topic is a self-contained JSON brief. The renderer must read scene timing, Persian on-screen copy, narration, visual briefs, brand direction, safety constraints, and source references from the selected topic file. It must not reuse another topic's footage by default.

## Required production gates

1. Validate the topic JSON and total scene duration.
2. Acquire fresh, licensed footage for each visual brief; record creator, source page, and license in an attribution manifest.
3. Reject assets that contain embedded captions, watermarks, unrelated subjects, or poor visual quality.
4. Generate Persian narration and validate pronunciation, duration, and audio loudness.
5. Render 1080x1920 H.264/AAC with RTL-safe Persian typography, animated captions, restrained motion, and the official logo.
6. Produce a review artifact plus probe report and asset attribution.
7. Keep publishing disabled until the exact rendered file receives explicit approval.

Medical topics require source-backed claims, a safety review, and a visible educational disclaimer. Herbal products must not be presented as substitutes for vaccination, diagnosis, or evidence-based treatment.
