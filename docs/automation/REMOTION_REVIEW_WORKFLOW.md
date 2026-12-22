# Remotion Editorial Review Workflow

This workflow is the higher-fidelity editorial route alongside the generic manifest-based FFmpeg review workflow.

## What it does

- Runs only when manually dispatched from the proposal branch.
- Checks out the Remotion renderer at a pinned, reviewed commit: `be5b0f189b6ddbcd4964e95c7cc2145ae65cec1b`.
- Supports the existing `general-stock`, `skincare`, `gut-brain`, and topic-specific `liver` compositions. The liver profile uses a dedicated Remotion composition and fresh Pexels assets; ammonia-to-urea, kidney and bile-flow explanations are drawn as animated vector diagrams.
- Downloads the configured Pexels footage, creates Iranian Persian narration with Edge TTS, renders with Remotion, validates H.264/AAC and 1080x1920, and creates a contact sheet.
- Uploads an artifact containing the MP4, script/timing where available, source attribution, technical probe, contact sheet, and a review-only status marker.

## Safety boundary

- No Google Drive upload is performed.
- No Zernio action is performed.
- No scheduling or publishing is possible in this workflow.
- No paid generation provider or API key is used.
- Pexels availability and Edge TTS service availability are external dependencies; a failed download or TTS call stops the workflow instead of substituting unrelated media.
- Human review of visual quality, narration, factual claims, and media licensing remains required before commercial publication.

## How this relates to the generic workflow

`cloud-reel-review.yml` remains the generic FFmpeg renderer for a prepared manifest and supplied media. This Remotion workflow is the preferred route for the three editorial compositions already implemented on the pinned renderer branch. It is not yet a universal Remotion template for arbitrary new topics: a new topic requires its own scene composition and asset-preparation adapter.

## Manual inputs

- `project_id`: unique safe ID for the review artifact.
- `editorial_profile`: one of the three existing compositions.

The renderer revision is pinned to the `liver-editorial-pipeline` commit `96b56c05c38463581beb682ebd6595ce8a9c3b45` for reproducibility. Updating the Remotion renderer requires a deliberate review and a corresponding pin update here.
