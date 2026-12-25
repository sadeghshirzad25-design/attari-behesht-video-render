# Character Production Standard — Attari Behesht

Status: specification only. No character artwork is approved or included yet.

## Non-negotiable quality goal

The recurring Hakim and Apprentice must remain recognizably the same people in every shot, camera angle, expression, and episode. A front-facing portrait must never be mirrored, skewed, or rotated to fake a profile view. Do not use the current geometric SVG figures as final character artwork.

## Preferred production route

Use a genuinely rigged 3D character or a professionally authored 2.5D layered character with separately authored camera-angle artwork. The production route must be free/open-source and renderable in GitHub Actions so the owner's phone and older laptop are not used for rendering.

For a 3D route, keep a single canonical model and rig per character; render frames through a reproducible headless Blender pipeline, then composite the rendered frames in Remotion. For a 2.5D route, use authored angle-specific views and never synthesize unseen angles by rotating a flat image.

## Required identity views — each character

- Front / full face
- Front three-quarter left and right
- Profile left and right
- Rear three-quarter left and right
- Back of head / rear view
- Full-body front, three-quarter, profile, and rear

## Required expression and pose coverage

Expressions: neutral, speaking (multiple mouth shapes), listening, curious, surprised, thoughtful, warm smile, concerned.

Poses: relaxed standing, seated teaching, asking, explaining with one hand, holding a botanical specimen, pointing, listening, and walking/turning.

## Character continuity rules

- Preserve age, facial proportions, skin tone, eye shape, nose, lips, jaw, hairline, beard silhouette, and distinctive details.
- Preserve costume silhouette, fabric palette, trims, and accessories between shots.
- Use consistent camera/lens, lighting references, and color management for turnaround renders.
- Keep transparent backgrounds for character renders; shadows and environmental lighting should be separate compositing layers where practical.
- Do not let text, logos, or brand marks be baked into character artwork.

## Delivery and technical requirements

- Master model: editable source file plus textures, rig, and license/source attribution.
- Turnaround review: high-resolution contact sheet with all required angles and a neutral expression.
- Animation test: a short sequence showing head turn, blink, speech shapes, hand gesture, and a camera cut between front, three-quarter, and profile.
- Render output: transparent PNG sequence or another lossless format with alpha; stable frame naming and deterministic settings.
- Verify every camera angle at full resolution before approving the character for episode production.

## Quality gate

Do not replace the current StoryEngine character art or mark a reel as publication-ready until:
1. both character turnarounds are reviewed and approved;
2. front, three-quarter, and profile shots preserve identity;
3. a motion test passes visual review;
4. no angle is a stretched or mirrored substitute for a separately authored view.

## Current repository state

The current StoryEngine draws both people as simple inline SVG geometry. The repository currently contains the official logo asset but no approved character models, turnarounds, rigs, or character image sequences. The existing SVG figures are therefore placeholders only.
