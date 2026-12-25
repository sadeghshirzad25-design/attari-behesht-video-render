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
