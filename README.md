# Attari Behesht Video Render

A small FFmpeg rendering engine for assembling approved image and audio assets into vertical MP4 videos.

## Current status
- Generic rendering code only; no private brand assets or customer records.
- Local rendering is supported and tested in GitHub Actions.
- Optional R2 job transfer is implemented but requires separately provisioned R2 credentials.
- No API keys, credentials, or external storage secrets are committed to this repository.
- Remote workflow dispatch and Cloudflare Worker orchestration are not yet connected.

## Local usage
Requirements: Python 3.11+, FFmpeg, and Python dependencies from `requirements.txt`.

Create a JSON manifest and place referenced media files under the manifest directory:

    {
      "images": [
        {"path": "assets/scene-01.jpg", "duration": 4},
        {"path": "assets/scene-02.jpg", "duration": 4}
      ],
      "audio": "assets/voiceover.mp3"
    }

Run:

    python -m pip install -r requirements.txt
    python render.py --manifest job.json --output output/reel.mp4

The renderer outputs 1080x1920, 30 FPS, H.264/AAC MP4. Audio is optional. Local paths are restricted to files inside the manifest directory.

## Optional Cloudflare R2 mode

The R2 mode downloads a JSON manifest and its relative assets from one bucket, renders the MP4, then uploads the result. The manifest and media objects must share a common folder structure; for example:

- `jobs/reel-001/job.json`
- `jobs/reel-001/assets/scene-01.png`
- `jobs/reel-001/assets/voiceover.mp3`

The output key is supplied separately. Required environment variables (store as CI secrets; never commit values):

- `R2_ENDPOINT_URL` — account-specific S3 API endpoint.
- `R2_BUCKET` — dedicated bucket name.
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`

Example:

    python render.py --r2-input-key jobs/reel-001/job.json --r2-output-key outputs/reel-001.mp4

The R2 credential should be scoped to object read/write on the dedicated bucket only. Do not enable public bucket access for this workflow. The renderer enforces a 256 KiB manifest limit, 50 MiB per-asset limit, 200 MiB combined input limit, and prevents output keys from overwriting job inputs. This repository does not create buckets, keys, secrets, or dispatch jobs.

## GitHub Actions
The workflow installs dependencies, runs unit tests, and performs a real local FFmpeg render smoke test. Repository permissions remain read-only. No R2 secrets are referenced by CI.

## Safety
Rendering is separate from publishing. No social account is connected. Every final video must be reviewed and explicitly approved before publication.
