# Attari Behesht Cloud Reel Pipeline — Proposal

Status: proposal only; this branch does not change `main` or enable publishing.

## Goal

Turn the existing renderer into a cloud-based, review-first reel production line. The owner should not need to run FFmpeg, install software, or manually move files between production stages.

## What already exists

Repository inspection found working GitHub Actions patterns for:
- Python 3.11 + FFmpeg rendering and MP4 stream/dimension/duration validation (`.github/workflows/ci.yml`).
- Persian font installation and Edge TTS voice generation (`.github/workflows/ibn-sina-render.yml` and `.github/workflows/sette-zaruriye-full-render.yml`).
- Remotion rendering and artifact upload for review (`ibn-sina-render.yml`).
- Manifest-based FFmpeg rendering, quality-gate scripts, contact sheets, and artifact upload (`sleep-wake-render.yml`).

These are useful building blocks, but they are currently separate topic-specific workflows. There is not yet a single end-to-end orchestrator that researches topics, obtains approved media, renders, stores in Drive, and hands a draft to Zernio.

## Proposed pipeline

1. **Topic and script preparation (assistant-led, not a GitHub job initially)**
   - Research a timely topic and verify health claims against reliable sources.
   - Produce a Persian script, scene list, visual prompts, voice plan, caption text, and source/attribution list.
   - Keep health claims educational; no diagnosis, treatment promises, or unsupported product claims.

2. **Asset acquisition / generation (provider adapters)**
   - Accept approved generated clips, original images, or licensed stock media.
   - Each asset must have a stable local path, source/provider, license/attribution, duration, and intended scene.
   - Do not assume a provider is free or has a usable API until tested. No paid calls without explicit approval.
   - Never commit API keys, signed download URLs, cookies, or private media links.

3. **Normalized production manifest**
   - One JSON manifest per reel, validated before rendering.
   - Include topic ID, target duration, 1080x1920 output, scenes, durations, motion, audio, Persian captions, logo path, and attribution.
   - Reject missing assets, invalid paths, empty narration, and unsupported codecs before starting a render.

4. **Cloud render**
   - Run on GitHub Actions with pinned Python/Node dependencies and FFmpeg.
   - Reuse `render.py` / Remotion where appropriate instead of duplicating render logic.
   - Keep topic-specific workflows as thin wrappers around shared validation/render steps.

5. **Quality gate**
   - Verify MP4 exists and is non-empty.
   - Verify H.264 video, AAC audio, 1080x1920, expected duration, and playable output.
   - Check that Persian captions and official logo assets exist.
   - Generate a contact sheet and a technical report.
   - Upload review MP4, contact sheet, captions, manifest, and attribution as GitHub Actions artifacts.

6. **Review and storage**
   - Initial release: artifact-only, review required.
   - Next phase: upload approved output to the Google Drive folder `فایلهای ساخته شده و منتشر نشده`.
   - Keep an explicit review status and production log to prevent duplicates.

7. **Publishing handoff (locked)**
   - Later integration may create a Zernio draft or scheduled item.
   - No auto-publish workflow, public post, or scheduling action is enabled by this proposal.
   - Publishing must remain disabled until the owner explicitly grants permission.

## Suggested workflow inputs

- `project_id`: stable unique reel ID.
- `topic`: Persian topic title.
- `manifest_path`: validated manifest path in the checkout.
- `render_profile`: `review_1080x1920`.
- `upload_drive`: default false until Drive integration is tested.
- `create_zernio_draft`: default false until Zernio integration is tested.

The first implementation should only accept a prepared manifest and render it. Research and asset generation should be connected later through separate adapters after provider cost, licensing, language support, and reliability have been checked.

## Secrets and safety

- Store provider credentials only in GitHub Actions Secrets or environment-scoped secrets.
- Use least-privilege tokens and avoid printing secrets in logs.
- Do not place signed CDN URLs in committed workflow YAML. Existing topic-specific workflows should be migrated away from expiring signed URLs before reuse.
- Keep the official logo as a managed repository asset rather than embedding large base64 payloads in workflow files.
- Keep publishing credentials separate from render credentials.
- No changes to the default branch and no publishing side effects in this proposal.

## Implementation phases

### Phase A — shared cloud render foundation
- Add a reusable workflow for manifest validation, render, quality gate, contact sheet, and artifact upload.
- Add a sample manifest and tests.
- Run a synthetic-media smoke test in CI.

### Phase B — asset adapters
- Add one provider at a time only after checking free quota, commercial-use rights, Persian output, API availability, and failure handling.
- Support user-approved Magnific assets as inputs without depending on expiring signed URLs.

### Phase C — Drive delivery
- Upload only final review artifacts to the specified unpublished folder.
- Record Drive file IDs and prevent duplicate uploads.

### Phase D — Zernio draft handoff
- Create drafts only, with publishing disabled.
- Require explicit owner approval before any publish-capable action is introduced.

## Acceptance criteria

- A workflow can be started without a local laptop.
- A valid manifest produces a playable 1080x1920 MP4 and a contact sheet.
- Invalid manifests fail before expensive steps.
- Every media asset has provenance/attribution metadata.
- No secrets or temporary signed URLs are committed.
- No output is published or scheduled automatically.
- The default branch remains untouched until the proposal is reviewed and accepted.

## Current limitations / open engineering tasks

- There is no verified unified topic-research API in this repository.
- No asset-generation provider adapter is currently proven end-to-end.
- Google Drive upload and Zernio handoff are not yet part of the inspected workflows.
- Existing workflow-specific asset scripts need review before extracting shared components.
- A cloud workflow can remove local rendering work, but cannot guarantee fully autonomous media generation until provider access, quotas, licensing, and API reliability are confirmed.


## Phase A implementation status

A first manual-only workflow has been added at `.github/workflows/cloud-reel-review.yml` on the proposal branch.

It:
- Accepts a project ID and repository-relative manifest path.
- Rejects unsafe IDs and path traversal.
- Requires 3–24 scenes, narration audio, Persian ASS captions, and a logo path.
- Uses the existing `render.py` renderer on a GitHub-hosted runner.
- Validates H.264/AAC, 1080x1920, duration, and non-empty output.
- Creates a contact sheet and uploads a 14-day review artifact.

This workflow is intentionally not auto-triggered and has not been run against a real project manifest yet. It requires the manifest and all referenced assets to exist in the repository checkout. Drive and Zernio are not connected in this phase.
