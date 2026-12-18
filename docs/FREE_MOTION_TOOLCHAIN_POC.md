# Free Motion Toolchain POC — Attari Behesht

This branch is an isolated evaluation track. It does not replace the current Remotion/FFmpeg pipeline and does not publish content.

## Non-negotiable constraints
- Zero subscription fees, paid credits, or paid rendering APIs.
- Commercial-use rights must be checked for every software component, font, footage clip, sound, and model.
- No automatic Instagram publishing. Any Zernio handoff remains a draft-only, explicit opt-in step.
- Preserve the approved Iranian Persian narration, brand logo, RTL typography, and existing reel compositions.

## Candidate tool roles
- Motion Canvas: programmatic 2D/vector motion graphics and voice-synchronized explanatory scenes.
- Cavalry: artist-authored procedural 2D motion, typography, and reusable animated elements. Current individual free access requires a Canva account.
- Blender: 3D assets, botanical product scenes, camera moves, lighting, particles, and compositing.
- FFmpeg: final assembly, audio muxing, format normalization, and technical validation.
- Existing Remotion project: retained as a baseline and for compositions already proven in this repository.
- Kdenlive: optional manual finishing tool; not a required dependency in cloud rendering.

## Proposed isolated evaluation
1. Create a 15–20 second sample about one botanical subject using the same approved voiceover and brand palette.
2. Build one Motion Canvas scene (animated labels, callouts, diagram, and kinetic typography).
3. Build one Blender scene (a simple botanical macro scene with camera movement and controlled lighting).
4. Export transparent or image-sequence assets where practical; assemble with FFmpeg.
5. Compare against the current Remotion baseline at 1080x1920, 30 fps, H.264/AAC.

## Acceptance gates
- Runs on a clean GitHub Actions Ubuntu runner without paid services or API credits.
- No new secret/API key is required.
- Persian RTL text is legible and correctly shaped.
- Audio remains synchronized and is not clipped.
- Brand logo is present and not distorted.
- All source media have recorded origin and commercial-use permission.
- Output passes ffprobe checks and a six-frame visual review.
- No publishing step is enabled by this experiment.

## Hardware and cost notes
Blender rendering can be expensive in CPU time on GitHub-hosted runners. Start with low-poly assets, Eevee, short duration, and low sample counts. Do not promise unlimited free cloud rendering: runner quotas and artifact retention limits still apply.

## Current status
- Branch created from remotion-editorial-v1.
- Evaluation plan documented.
- No production source files changed yet.
- No render has been claimed as complete.
