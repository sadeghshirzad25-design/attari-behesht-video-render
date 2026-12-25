# MPFB2 Cloud Validation

## Verified on 2026-12-25

Repository branch: `daily-story-engine`

A GitHub Actions runner successfully:
- installed Blender 4.2.0;
- built and installed the MPFB2 Blender extension;
- installed the official MakeHuman System Assets pack;
- installed the CC0 Bodyparts 05 pack used for facial-hair assets;
- created a 19,158-vertex human base mesh;
- applied the older-male skin material;
- created the default rig;
- attached eyes, eyebrows, eyelashes, tongue, teeth, hair, beard and a temporary test outfit;
- saved a real `.blend` artifact.

Latest validated beard-test run:
- Run: [51744725322](https://github.com/sadeghshirzad25-design/attari-behesht-video-render/actions/runs/51744725322)
- Artifact: `mpfb2-cloud-probe`
- Artifact ID: `17832388977`

The probe log explicitly recorded:
`SYSTEM_ASSET_INSTALL=True`
`BEARD_ASSET_INSTALL=True`
`SKIN_APPLICATION=OK`
`DEFAULT_RIG=OK`
`ASSET_ADDED=Beard:wdg_scruffy_beard.mhclo`
`CHARACTER_ASSET_ASSEMBLY=OK`
`BLEND_SAVE=OK`

## Important limitations

This is a technical assembly proof, not an approved Attari Behesht character. The outfit is a temporary generic suit. The model has not yet been artistically customized to the approved Hakim or apprentice designs. Hair/beard color, face shape, age details, custom robes, expression range, multi-view consistency, animation deformation and Persian lip-sync remain unapproved and unverified.

## Next gates

1. Inspect the generated scene hierarchy, armature and material slots programmatically.
2. Build Hakim and apprentice as separate master assets, with distinct age/face/hair/beard styling.
3. Replace the temporary suit with bespoke forest-green and cream robes for Hakim and a separate apprentice outfit.
4. Validate the same character from front, three-quarter, profile and rear views.
5. Test facial expressions, body gestures and Persian visemes before connecting the assets to the Remotion reel pipeline.

Do not replace the current Remotion SVG characters or publish a reel until the 3D masters pass the visual and motion review.

## Structural scene QC

A subsequent successful QC run `51745213535` inspected the saved Blender scene and confirmed:
- one armature object named `HAKIM_TECHNICAL_ASSET_TEST.rig`;
- ten mesh objects in the scene (base mesh plus attached eyes, brows, lashes, tongue, teeth, hair, beard and outfit);
- distinct material slots/names for the body and attached assets.

This validates that MPFB2 is assembling separate rigged mesh objects, not merely writing a base mesh file. It still does not validate render quality, facial likeness, cloth deformation or animation.

## Historical robe candidate

The official CC0 `suits02` pack includes `donitz_monk_robe` and hood variants. A cloud test has been added to determine whether the robe can serve as a base garment after removing or avoiding the hood and recoloring the material. This is only a candidate, not an approved final costume.

## Verified costume and speech asset research (2026-12-25)

- The official MakeHuman Community `Suits 02` pack is CC0 and is listed as 183 MB.
- Its published asset inventory includes `donitz_monk_robe`, `donitz_monk_robe_hood`, `donitz_monk_robe_hood_down`, and `donitz_monk_robe_hood_off`.
- Verified official primary download URL: `https://files.makehumancommunity.org/asset_packs/suits02/suits02_cc0.zip`.
- Verified official secondary mirror URL: `https://files2.makehumancommunity.org/asset_packs/suits02/suits02_cc0.zip`.
- The current cloud workflow is configured to fetch the primary URL. The robe's actual successful installation and fit remain pending the active cloud run.
- Official `Visemes 02` is a separate CC0 functional asset pack (about 0.1 MB) described as Meta/Oculus-style common targets. Installation and target loading are now verified in run `51746795957`.
- Neither asset pack establishes Persian phoneme accuracy. That requires an explicit Persian speech/viseme timing test after the character mouth shapes are loaded and animated.

Official references:
- https://static.makehumancommunity.org/assets/assetpacks/suits02.html
- https://static.makehumancommunity.org/assets/assetpacks/visemes02.html

## Age-morph test debugging

The first age-morph attempt successfully generated 16 macro target entries, but the MPFB2 API returns each entry as a two-item pair `[target_path, weight]`, whereas `bulk_load_targets` expects dictionaries with `target` and `value` keys. The probe now normalizes those entries before calling `bulk_load_targets`.

The age-morph result is not yet considered verified. The next run must produce a saved .blend file and explicit success markers after the normalized target stack is applied. The workflow now checks for the artifact and those markers, so a Python exception caught by Blender cannot be mistaken for a successful cloud build.

## Confirmed robe-pack installation

The completed cloud run `51745414418` installed the official system asset pack, beard pack, and Suits 02 robe pack. Its log explicitly reports `ROBE_ASSET_INSTALL=True` and `ROBE_ASSET_ERROR=None`. This confirms archive download and MPFB2 asset-pack installation only; it does not yet confirm that the robe mesh was attached to the human or that it fits/deforms correctly. The same run stopped at the age-target API mismatch before assembling the character. The corrected probe is being rerun with strict workflow checks.


## Confirmed age morph, robe attachment and saved character scene (2026-12-25)

The corrected cloud run completed successfully:
- Run: [51745721324](https://github.com/sadeghshirzad25-design/attari-behesht-video-render/actions/runs/51745721324)
- Artifact: `mpfb2-cloud-probe`
- Artifact ID: `17832798747`
- Saved Blender file: `mpfb2-probe.blend` (about 10.1 MB)

The extracted probe log confirms:
- `SYSTEM_ASSET_INSTALL=True`, `BEARD_ASSET_INSTALL=True`, `ROBE_ASSET_INSTALL=True`;
- `AGE_MACRO_TARGET_COUNT=16`;
- `AGE_SHAPE_KEYS_ACTIVE=8` after applying the normalized age target stack;
- `SKIN_APPLICATION=OK` and `DEFAULT_RIG=OK`;
- `ASSET_ADDED=Beard:wdg_scruffy_beard.mhclo`;
- `ASSET_ADDED=Clothes:donitz_monk_robe.mhclo`;
- one armature, ten mesh objects, distinct material names;
- `CHARACTER_ASSET_ASSEMBLY=OK` and `BLEND_SAVE=OK`.

This is the first successful proof that the age macro is applied as active shape keys and the historical robe is attached to the human scene. It remains a technical test character, not the final Hakim master. No visual fit, cloth deformation, facial likeness, custom color treatment, multi-angle quality, animation, or Persian lip-sync has been approved. The current robe asset is a generic starting point and must be artistically adapted rather than accepted as the final costume.

## Rig-weight and Visemes 02 validation (2026-12-25)

The completed cloud run `51746795957` (commit `90337f0cefdd36c14a6d4346aaf634cbb463cae9`, artifact `17833696739`) passed the full headless MPFB2 probe. The extracted log confirms:
- `VISEMES02_INSTALL=True` and `VISEMES02_ERROR=None`;
- `VISEMES02_KEYS_FOUND=15` and no missing Meta viseme keys;
- `VISEMES02_INTERPOLATION=OK`;
- child-mesh viseme shape-key counts: robe 2, eyebrows 6, eyelashes 2, hair 13, teeth 8, tongue 8;
- the body base mesh carries the 15 Meta viseme keys; the attached mouth-related meshes (teeth and tongue) receive propagated shape keys;
- all attached meshes, including hair, beard and robe, have an armature modifier and nonzero vertex weights for every vertex in the inspected meshes. The body base mesh has 19,158/19,158 weighted vertices; robe 10,233/10,233; beard 2,300/2,300.
- `CHARACTER_ASSET_ASSEMBLY=OK` and `BLEND_SAVE=OK`.

This confirms the technical availability of the common Meta mouth targets and their propagation to several attached meshes. It does NOT prove that every shape key deforms the face attractively, that lip motion matches spoken Persian, or that the character is visually approved. The child meshes do not all carry all 15 targets, which is expected for assets that do not need every facial deformation. The probe still uses a generic technical test human, not the finished Hakim or apprentice.

## Next implementation gates

1. Add deformation-delta checks and a rendered mouth-shape contact sheet for the base face, teeth and tongue; ensure the shape keys visibly move the correct geometry.
2. Build two distinct master characters from the verified base: Hakim (older, white hair/beard, forest-green and cream custom robe) and apprentice (young, dark hair, separate outfit).
3. Add a dedicated face/hair/beard material and proportion pass; do not rely on the generic starter skin or stock costume appearance.
4. Measure actual Persian speech timing and mouth-shape coverage using Farid and Dilara audio. The Meta target set is only a starting set and does not guarantee Persian phoneme accuracy.
5. Validate consistent identity across front, three-quarter, profile and rear views, then test facial expressions and body gestures.
6. Only after these checks, integrate the masters into the Remotion story engine. Keep the existing SVG pipeline as fallback until the 3D assets pass review.


## Viseme geometry QC correction and Faceunits 01 (2026-12-25)

Run `51747096342` confirmed that 14 of the 15 Meta viseme targets move the base face geometry. The remaining target, `viseme_sil`, correctly has zero geometric delta: it represents silence / a neutral mouth and must not deform the face. The first strict geometry gate incorrectly treated this intentional neutral target as a failure. The probe was corrected in commit `a48db0400776395f6e484249a3edc5a987b56dfa`: silence is now explicitly expected to remain neutral, while the other 14 targets must deform geometry.

The next cloud probe also adds the official CC0 Faceunits 01 pack (52 ARKit-style facial units) and checks target availability, nonzero geometry changes, and interpolation to child meshes. Official pack description and license are documented at:
- https://static.makehumancommunity.org/assets/assetpacks/faceunits01.html
- https://static.makehumancommunity.org/assets/assetpacks.html

The asset download step now caches the official ZIP packs and uses bounded download timeouts with a secondary mirror fallback, to reduce repeated setup time and avoid indefinite network waits. Faceunits 01 validation is pending; no claim of Persian phoneme accuracy or final character quality is made.


## Full facial rig target validation passed (2026-12-25)

Successful cloud run: `51747421443`  
Artifact: `17833222354` (`mpfb2-cloud-probe`, 17.7 MB)  
Commit under test: `a48db0400776395f6e484249a3edc5a987b56dfa`

Verified from the uploaded `mpfb2-probe.log`:
- `VISEMES02_KEYS_FOUND=15`, no missing Meta viseme keys.
- All 14 non-neutral speech visemes changed base-mesh geometry; `viseme_sil` correctly remained neutral (`changed_vertices=0`).
- `VISEMES02_GEOMETRY_DEFORMATION=OK`.
- `FACEUNITS01_INSTALL=True`; `FACEUNITS01_KEYS_FOUND=52`, no missing ARKit face-unit keys.
- All 52 ARKit face-unit keys changed base-mesh geometry (`FACEUNITS01_GEOMETRY_ACTIVE=52`).
- Both viseme and face-unit targets interpolated to attached meshes: `VISEMES02_INTERPOLATION=OK`, `FACEUNITS01_INTERPOLATION=OK`.
- One armature, 10 mesh objects including the base human and attached assets; all nine attached character meshes have an armature modifier and 100% vertex-weight coverage.
- CC0 system assets, beard pack, robe pack and both facial target packs installed; `CHARACTER_ASSET_ASSEMBLY=OK`, `BLEND_SAVE=OK`.

Important limits: this was still a technical test character, not the finished Hakim or apprentice. The test verifies target presence, geometric changes, interpolation and rig weights; it does not yet verify attractive facial expressions, deformation quality under motion, Persian viseme mapping, cloth simulation, final materials, multi-angle identity consistency or animation quality.

Next quality gate: render controlled internal Blender diagnostics from the technical model (neutral, blink, smile, frown, jaw-open, and representative speech shapes), inspect them for clipping and deformation, then build the two distinct master characters with approved proportions, face, hair, beard and wardrobe. Only after that should the multi-angle turnarounds and Persian Farid/Dilara speech test be integrated into Remotion.


## First face-QC renderer attempt and correction (2026-12-25)

The underlying character build and all rig/face-target tests passed in run `51747791875`, but the first diagnostic render attempt failed before producing images. The log identified a Blender RNA `ReferenceError`: the renderer removed the default Cube and then reused a stale Python wrapper from the mesh-object list. This was a renderer-side object-lifetime bug, not a character rig or facial target failure.

Corrected in commit `29336d7e1298595a3b55bd786ed2180aea2c078b` by reacquiring live mesh references after removing default scene objects. The workflow path filter was also updated in commit `f3e6a9de7a401aa2b57ea0dfb9c35e3237a3a090` so edits to `tools/render_face_qc.py` trigger the cloud test. A rerun is in progress; the eight diagnostic images remain pending until the rerun artifact is inspected.


## Second face-QC render attempt and EGL runtime correction (2026-12-25)

After the stale Blender object reference was fixed, the technical character build completed successfully again in run `51748105954`. The render process then aborted before producing QC images because the cloud runner lacked the EGL runtime library (`libEGL.so.1`). This is an operating-system rendering dependency, not a model or rig failure.

The workflow now installs `libegl1` and `libgles2` alongside the existing graphics dependencies (commit `f4374acf27145ac333a47bc1b53e5aa27799d916`). The next cloud run must still verify that Eevee renders all eight diagnostic views; visual quality has not yet been assessed.
