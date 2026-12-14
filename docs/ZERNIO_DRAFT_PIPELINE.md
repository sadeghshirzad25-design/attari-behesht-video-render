# Render-to-Zernio Draft Handoff

## Purpose

This runbook defines the repeatable, draft-only handoff for Attari Behesht Instagram reels. The successful Remotion base and visual system must be preserved; new reels change the topic, scene assets, narration, and captions without casually replacing the base composition.

## Current render pipeline

- Repository: `sadeghshirzad25-design/attari-behesht-video-render`
- Branch: `remotion-editorial-v1`
- Workflow: `.github/workflows/remotion-render.yml`
- Trigger: push to the render branch or manual workflow dispatch.
- The workflow renders a vertical MP4, validates H.264 video + AAC audio, 1080x1920 dimensions, and a minimum duration, then uploads an Actions artifact.
- Actions artifacts currently expire after 7 days. They are temporary build outputs, not permanent media hosting.

## Required handoff after a successful render

1. Read the latest workflow run and require `status=completed` and `conclusion=success`.
2. Retrieve the artifact from that exact run. Do not use an older artifact or assume that a successful run means the media is ready.
3. Inspect the render probe. Require a playable MP4, H.264 video, AAC audio, 1080x1920, and a duration appropriate to the reel.
4. Store the exact MP4 at a version-specific, stable media URL (a GitHub Release asset is the current method). Keep the release tag and filename unique per reel.
5. Validate the public media URL with Zernio before creating a post.
6. Create an Instagram post with `isDraft=true`, the verified account ID, caption, and media URL.
7. Read the created post back and require `status=draft`. Record the post ID, render run ID, artifact ID, release URL, and draft ID.
8. Never schedule or publish as part of this handoff. Publishing requires separate explicit user approval.

## Duplicate and failure controls

- One logical reel must map to one render run, one version-specific release asset, and one Zernio draft.
- If a create call has an uncertain result, read/list posts before retrying. Do not blindly create a second draft.
- If media validation fails, do not create the draft; inspect the media URL and artifact first.
- If the render fails or its artifact is missing, stop and report the exact run status and failure.
- Keep the approved v10 composition as the visual baseline; do not overwrite or regress it.

## Automation boundary

The GitHub Actions workflow currently performs rendering, technical validation, and artifact upload. The Zernio draft handoff is currently executed by the connected Zernio integration after the render is verified; this avoids manual operation in the Zernio interface.

A fully event-driven GitHub-to-Zernio handoff would require a dedicated Zernio API key stored as a GitHub Actions repository secret (for example `ZERNIO_API_KEY`) and a small post-render step calling the Zernio create-post API with `isDraft: true`. Do not place an API key in source code or logs. Until that secret is configured securely, use the verified assistant-run handoff above. The workflow must remain draft-only; never add automatic publishing.

## Verified example: v11

- Topic: seasonal quince tea educational reel.
- GitHub Actions run: `49232695169` (completed successfully).
- Artifact: `16725263737`.
- MP4: 18.048 seconds, 1080x1920, H.264/AAC, 18,580,945 bytes.
- Stable release tag: `attari-behesht-v11-quince-tea`.
- Zernio Instagram draft ID: `6b1f99fdf288cd4a69528ba4`.
- Draft status was read back and confirmed as `draft`.

## API reference

- Zernio API: https://docs.zernio.com/
- Create post endpoint: https://docs.zernio.com/
