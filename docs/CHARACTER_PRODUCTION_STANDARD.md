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


## Selected free character toolchain (research decision)

Primary base-character tool: **MPFB2 (MakeHuman Plugin for Blender)**, an actively maintained free/open-source Blender human generator. MPFB2 requires Blender 4.2 or newer and supports parametric modeling, automatic rigging, Rigify, IK/FK, procedural skin/eye materials, and asset libraries. It is a starting mesh and rig, not a finished premium character; the art direction, facial refinement, clothing, hair, textures, lighting, and shot rendering still require deliberate customization.

Official resources:
- MPFB overview: https://static.makehumancommunity.org/mpfb/about.html
- Getting started: https://static.makehumancommunity.org/mpfb/docs/getting_started.html
- Lip sync: https://static.makehumancommunity.org/mpfb/docs/lipsync/index.html
- Source: https://github.com/makehumancommunity/mpfb2

The official getting-started guide specifies Blender 4.2+, installation of MPFB2, and the makehuman system assets pack for skin, eyes, and teeth. Add suitable hair, clothing, skin, and face assets only after the character proportions and rig are approved.

For mouth animation, MPFB documents a separate lip-sync add-on workflow using its visemes02 shape-key pack (15 mouth shapes). The lip-sync add-on is a separate project, so its Blender-version compatibility must be verified before adoption; do not promise phoneme-accurate Persian lip sync until a real test passes.

## Attari Behesht art direction for the two models

### Hakim
- Persian/Iranian male appearance, apparent age around 65; dignified, warm, intelligent expression.
- Natural white/grey hair and a carefully shaped white beard; avoid a generic wizard caricature.
- Deep forest-green outer robe with restrained cream underlayer and fine woven textile detail; no fantasy armor or exaggerated ornaments.
- Distinctive but natural facial proportions, realistic skin roughness and age detail without caricature.

### Apprentice
- Persian/Iranian male appearance, apparent age around 22; curious, attentive and energetic.
- Dark, neatly kept hair; clean-shaven or very light natural facial hair.
- Restrained cream and warm-brown traditional clothing with woven fabric detail.
- A visibly younger face and different silhouette from Hakim; do not reuse the same base face with only beard/hair changes.

### Visual treatment
- Target a premium stylized-realistic animated-film look, not photoreal uncanny valley and not flat vector/cartoon geometry.
- Use physically based materials, soft key/fill/rim lighting, controlled depth of field, subtle filmic color management, and carefully art-directed Persian apothecary environments.
- Build and approve identity turnarounds before animation. Turnaround views must be rendered from the same model and rig, with fixed camera and lighting, not separate generated faces.
- Camera coverage for episodes: wide two-shot, medium dialogue coverage, close-up reaction, profile/three-quarter, and botanical insert shots.

## Next implementation gate

The current repository does not yet contain MPFB2, Blender project files, approved character presets, custom clothing/hair, or a tested rendering script. Do not claim the 3D pipeline is implemented until these assets exist and a headless Blender test renders successfully in GitHub Actions. Keep the existing Remotion renderer operational during this parallel character-development phase.

## Current repository state

The current StoryEngine draws both people as simple inline SVG geometry. The repository currently contains the official logo asset but no approved character models, turnarounds, rigs, or character image sequences. MPFB2/Blender is the selected free/open-source development route, but it has not yet been installed or integrated into CI. The existing SVG figures are placeholders only.
