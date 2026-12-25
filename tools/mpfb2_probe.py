"""Cloud-only MPFB2 system-asset, skin, rig and character assembly probe.

This creates a technical adult-male test character, not the approved Attari Behesht
Hakim master. It is not ready for a reel.
"""
import os
import sys
import traceback
import importlib
import bpy

os.makedirs("artifacts", exist_ok=True)
log_path = os.path.abspath("artifacts/mpfb2-probe.log")

def log(message):
    print(message)
    with open(log_path, "a", encoding="utf-8") as handle:
        handle.write(str(message) + "\n")

def dynamic_import(package_suffix, symbol):
    for module_name in list(sys.modules.keys()):
        if module_name.endswith(package_suffix):
            module = importlib.import_module(module_name)
            if hasattr(module, symbol):
                return getattr(module, symbol)
    raise RuntimeError("Could not locate " + symbol + " in " + package_suffix)

try:
    log("BLENDER_VERSION=" + bpy.app.version_string)
    assert bpy.app.version >= (4, 2, 0), "Blender 4.2+ is required"

    candidates = [name for name in sys.modules if name.endswith(".mpfb")]
    if not candidates:
        importlib.import_module("bl_ext.mpfb_probe.mpfb")
        candidates = [name for name in sys.modules if name.endswith(".mpfb")]
    if not candidates:
        raise RuntimeError("MPFB2 extension module was not loaded")
    mpfb = sys.modules[candidates[0]]
    if not isinstance(mpfb.MPFB_CONTEXTUAL_INFORMATION, dict):
        raise RuntimeError("MPFB2 extension did not initialize contextual information")
    log("MPFB2_EXTENSION_REGISTER=OK")

    HumanService = dynamic_import("mpfb.services.humanservice", "HumanService")
    AssetService = dynamic_import("mpfb.services.assetservice", "AssetService")
    LocationService = dynamic_import("mpfb.services.locationservice", "LocationService")
    FaceService = dynamic_import("mpfb.services.faceservice", "FaceService")
    log("MPFB2_SERVICES_IMPORT=OK")

    assets_zip = "/tmp/makehuman_system_assets.zip"
    if not os.path.isfile(assets_zip):
        raise RuntimeError("Official MakeHuman system assets ZIP is missing")

    LocationService.ensure_relevant_directories_exist()
    user_data = LocationService.get_user_data()
    log("MPFB_USER_DATA=" + user_data)

    install_result = AssetService.install_asset_pack_zip(assets_zip, user_data, "BLOCK")
    ok, error_status, was_fixed, details = install_result
    log("SYSTEM_ASSET_INSTALL=" + str(ok))
    log("SYSTEM_ASSET_ERROR=" + str(error_status))
    log("SYSTEM_ASSET_FIXED=" + str(was_fixed))
    if not ok:
        raise RuntimeError("System asset installation failed: " + str(error_status))

    beard_zip = "/tmp/bodyparts05.zip"
    if not os.path.isfile(beard_zip):
        raise RuntimeError("CC0 Bodyparts 05 beard pack ZIP is missing")
    beard_result = AssetService.install_asset_pack_zip(beard_zip, user_data, "BLOCK")
    beard_ok, beard_error, beard_fixed, beard_details = beard_result
    log("BEARD_ASSET_INSTALL=" + str(beard_ok))
    log("BEARD_ASSET_ERROR=" + str(beard_error))
    if not beard_ok:
        raise RuntimeError("CC0 beard asset installation failed: " + str(beard_error))

    premium_beard_zip = "/tmp/bodyparts06.zip"
    if not os.path.isfile(premium_beard_zip):
        raise RuntimeError("CC-BY Bodyparts 06 beard pack ZIP is missing")
    premium_beard_result = AssetService.install_asset_pack_zip(premium_beard_zip, user_data, "BLOCK")
    premium_beard_ok, premium_beard_error, premium_beard_fixed, premium_beard_details = premium_beard_result
    log("BODYParts06_INSTALL=" + str(premium_beard_ok))
    log("BODYParts06_ERROR=" + str(premium_beard_error))
    if not premium_beard_ok:
        raise RuntimeError("Bodyparts 06 installation failed: " + str(premium_beard_error))

    skins_zip = "/tmp/skins02.zip"
    if not os.path.isfile(skins_zip):
        raise RuntimeError("CC0 Skins 02 pack ZIP is missing")
    skins_result = AssetService.install_asset_pack_zip(skins_zip, user_data, "BLOCK")
    skins_ok, skins_error, skins_fixed, skins_details = skins_result
    log("SKINS02_INSTALL=" + str(skins_ok))
    log("SKINS02_ERROR=" + str(skins_error))
    if not skins_ok:
        raise RuntimeError("Skins 02 installation failed: " + str(skins_error))

    visemes_zip = "/tmp/visemes02.zip"
    if not os.path.isfile(visemes_zip):
        raise RuntimeError("Official Visemes 02 asset pack ZIP is missing")
    visemes_result = AssetService.install_asset_pack_zip(visemes_zip, user_data, "BLOCK")
    visemes_ok, visemes_error, visemes_fixed, visemes_details = visemes_result
    log("VISEMES02_INSTALL=" + str(visemes_ok))
    log("VISEMES02_ERROR=" + str(visemes_error))
    if not visemes_ok:
        raise RuntimeError("Visemes 02 installation failed: " + str(visemes_error))

    faceunits_zip = "/tmp/faceunits01.zip"
    if not os.path.isfile(faceunits_zip):
        raise RuntimeError("Official Faceunits 01 asset pack ZIP is missing")
    faceunits_result = AssetService.install_asset_pack_zip(faceunits_zip, user_data, "BLOCK")
    faceunits_ok, faceunits_error, faceunits_fixed, faceunits_details = faceunits_result
    log("FACEUNITS01_INSTALL=" + str(faceunits_ok))
    log("FACEUNITS01_ERROR=" + str(faceunits_error))
    if not faceunits_ok:
        raise RuntimeError("Faceunits 01 installation failed: " + str(faceunits_error))

    robe_zip = "/tmp/suits02.zip"
    if not os.path.isfile(robe_zip):
        raise RuntimeError("CC0 Suits 02 robe pack ZIP is missing")
    robe_result = AssetService.install_asset_pack_zip(robe_zip, user_data, "BLOCK")
    robe_ok, robe_error, robe_fixed, robe_details = robe_result
    log("ROBE_ASSET_INSTALL=" + str(robe_ok))
    log("ROBE_ASSET_ERROR=" + str(robe_error))
    if not robe_ok:
        raise RuntimeError("CC0 robe asset installation failed: " + str(robe_error))

    AssetService.update_all_asset_lists()
    skin_path = AssetService.find_asset_absolute_path("old_caucasian_male.mhmat", asset_subdir="skins")
    if skin_path is None:
        raise RuntimeError("Expected natural male skin from Skins 02 was not found")
    log("SKIN_ASSET_FOUND=" + skin_path)

    basemesh = HumanService.create_human()
    if basemesh is None or basemesh.type != "MESH" or len(basemesh.data.vertices) <= 0:
        raise RuntimeError("MPFB2 did not create a valid human mesh")
    basemesh.name = "HAKIM_TECHNICAL_ASSET_TEST"
    log("BASEMESH_VERTICES=" + str(len(basemesh.data.vertices)))

    TargetService = dynamic_import("mpfb.services.targetservice", "TargetService")
    macro_info = TargetService.get_default_macro_info_dict()
    macro_info["age"] = 0.88
    age_target_stack = TargetService.calculate_target_stack_from_macro_info_dict(macro_info)
    log("AGE_MACRO_TARGET_COUNT=" + str(len(age_target_stack)))
    if not age_target_stack:
        raise RuntimeError("MPFB2 did not produce age macro targets")
    normalized_age_targets = [
        {"target": entry[0], "value": entry[1]}
        for entry in age_target_stack
    ]
    TargetService.bulk_load_targets(basemesh, normalized_age_targets)
    bpy.context.view_layer.update()
    shape_keys = basemesh.data.shape_keys.key_blocks if basemesh.data.shape_keys else []
    active_age_keys = [key.name for key in shape_keys if key.name.lower() != "basis" and key.value > 0.001]
    log("AGE_SHAPE_KEYS_ACTIVE=" + str(len(active_age_keys)))
    if not active_age_keys:
        raise RuntimeError("Age macro targets were not applied to the human base mesh")

    HumanService.set_character_skin(skin_path, basemesh, skin_type="GAMEENGINE")
    log("SKIN_APPLICATION=OK")

    rig = HumanService.add_builtin_rig(basemesh, "default")
    if rig is None:
        raise RuntimeError("Default MPFB rig was not created")
    log("DEFAULT_RIG=OK")

    requested_assets = [
        ("eyes", "low-poly.mhclo", "Eyes"),
        ("eyebrows", "eyebrow001.mhclo", "Eyebrows"),
        ("eyelashes", "eyelashes01.mhclo", "Eyelashes"),
        ("tongue", "tongue01.mhclo", "Tongue"),
        ("teeth", "teeth_base.mhclo", "Teeth"),
        ("hair", "short02.mhclo", "Hair"),
        ("clothes", "grinsegold_full_beard.mhclo", "Beard"),
        ("clothes", "donitz_monk_robe.mhclo", "Clothes"),
    ]
    added = []
    for subdir, filename, asset_type in requested_assets:
        path = AssetService.find_asset_absolute_path(filename, asset_subdir=subdir)
        if path is None:
            log("ASSET_MISSING=" + subdir + "/" + filename)
            continue
        HumanService.add_mhclo_asset(path, basemesh, asset_type=asset_type, material_type="GAMEENGINE")
        added.append(asset_type)
        log("ASSET_ADDED=" + asset_type + ":" + filename)

    if "Eyes" not in added or "Hair" not in added or "Clothes" not in added:
        raise RuntimeError("Required visual assets were not all added: " + ",".join(added))

    FaceService.load_targets(basemesh, load_microsoft_visemes=False, load_meta_visemes=True, load_arkit_faceunits=False)
    expected_visemes = set(dynamic_import("mpfb.services.faceservice", "META_VISEMES"))
    actual_keys = set(basemesh.data.shape_keys.key_blocks.keys()) if basemesh.data.shape_keys else set()
    missing_visemes = sorted(expected_visemes - actual_keys)
    log("VISEMES02_KEYS_FOUND=" + str(len(expected_visemes & actual_keys)))
    log("VISEMES02_KEYS_MISSING=" + ",".join(missing_visemes))
    if missing_visemes:
        raise RuntimeError("Missing Meta viseme shape keys: " + ",".join(missing_visemes))

    basis_key = basemesh.data.shape_keys.key_blocks.get("Basis")
    if basis_key is None:
        raise RuntimeError("Base mesh has no Basis shape key")
    viseme_delta_summary = []
    for viseme_name in sorted(expected_visemes):
        viseme_key = basemesh.data.shape_keys.key_blocks.get(viseme_name)
        deltas = [(point.co - basis_key.data[index].co).length for index, point in enumerate(viseme_key.data)]
        changed = sum(1 for delta in deltas if delta > 0.00001)
        max_delta = max(deltas) if deltas else 0.0
        log("VISEME_DELTA=" + viseme_name + ";changed_vertices=" + str(changed) + ";max_delta=" + format(max_delta, ".6f"))
        if viseme_name == "viseme_sil":
            if changed != 0:
                raise RuntimeError("Silence viseme should preserve the neutral mouth shape")
            log("VISEME_SILENCE_NEUTRAL=OK")
            continue
        if changed == 0 or max_delta <= 0.00001:
            raise RuntimeError("Viseme shape key has no geometric deformation: " + viseme_name)
        viseme_delta_summary.append(viseme_name)
    log("VISEMES02_GEOMETRY_DEFORMATION=OK")

    FaceService.load_targets(basemesh, load_microsoft_visemes=False, load_meta_visemes=False, load_arkit_faceunits=True)
    expected_faceunits = set(dynamic_import("mpfb.services.faceservice", "ARKIT_FACEUNITS"))
    keys_after_faceunits = set(basemesh.data.shape_keys.key_blocks.keys()) if basemesh.data.shape_keys else set()
    missing_faceunits = sorted(expected_faceunits - keys_after_faceunits)
    log("FACEUNITS01_KEYS_FOUND=" + str(len(expected_faceunits & keys_after_faceunits)))
    log("FACEUNITS01_KEYS_MISSING=" + ",".join(missing_faceunits))
    if missing_faceunits:
        raise RuntimeError("Missing ARKit face-unit shape keys: " + ",".join(missing_faceunits))
    active_faceunits = []
    for faceunit_name in sorted(expected_faceunits):
        faceunit_key = basemesh.data.shape_keys.key_blocks.get(faceunit_name)
        deltas = [(point.co - basis_key.data[index].co).length for index, point in enumerate(faceunit_key.data)]
        changed = sum(1 for delta in deltas if delta > 0.00001)
        if changed:
            active_faceunits.append(faceunit_name)
        log("FACEUNIT_DELTA=" + faceunit_name + ";changed_vertices=" + str(changed) + ";max_delta=" + format(max(deltas) if deltas else 0.0, ".6f"))
    log("FACEUNITS01_GEOMETRY_ACTIVE=" + str(len(active_faceunits)))
    if not active_faceunits:
        raise RuntimeError("No ARKit face-unit target changes the base mesh geometry")

    FaceService.interpolate_targets(basemesh)
    bpy.context.view_layer.update()
    child_viseme_counts = {}
    child_faceunit_counts = {}
    for child in bpy.context.scene.objects:
        if child.type == "MESH" and child != basemesh and child.data.shape_keys:
            count = sum(1 for key in child.data.shape_keys.key_blocks if key.name in expected_visemes)
            face_count = sum(1 for key in child.data.shape_keys.key_blocks if key.name in expected_faceunits)
            if count:
                child_viseme_counts[child.name] = count
            if face_count:
                child_faceunit_counts[child.name] = face_count
    log("VISEMES02_CHILD_MESH_COUNTS=" + "|".join(name + ":" + str(count) for name, count in sorted(child_viseme_counts.items())))
    log("FACEUNITS01_CHILD_MESH_COUNTS=" + "|".join(name + ":" + str(count) for name, count in sorted(child_faceunit_counts.items())))
    if not child_viseme_counts:
        raise RuntimeError("Viseme targets were not interpolated to any attached facial mesh")
    if not child_faceunit_counts:
        raise RuntimeError("ARKit face units were not interpolated to any attached facial mesh")
    log("VISEMES02_INTERPOLATION=OK")
    log("FACEUNITS01_INTERPOLATION=OK")

    object_summary = []
    for obj in bpy.context.scene.objects:
        object_summary.append(obj.name + ":" + obj.type)
    armatures = [obj.name for obj in bpy.context.scene.objects if obj.type == "ARMATURE"]
    mesh_objects = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    material_names = sorted({slot.material.name for obj in mesh_objects for slot in obj.material_slots if slot.material})
    log("SCENE_OBJECTS=" + "|".join(object_summary))
    log("ARMATURE_OBJECTS=" + "|".join(armatures))
    log("MESH_OBJECT_COUNT=" + str(len(mesh_objects)))
    log("MATERIAL_NAMES=" + "|".join(material_names))
    for obj in mesh_objects:
        armature_modifiers = [modifier.object.name for modifier in obj.modifiers if modifier.type == "ARMATURE" and modifier.object]
        weighted_vertices = sum(1 for vertex in obj.data.vertices if any(group.weight > 0.0001 for group in vertex.groups))
        log(
            "MESH_RIG_QC="
            + obj.name
            + ";parent="
            + (obj.parent.name if obj.parent else "NONE")
            + ";armature_modifiers="
            + (",".join(armature_modifiers) if armature_modifiers else "NONE")
            + ";vertex_groups="
            + str(len(obj.vertex_groups))
            + ";weighted_vertices="
            + str(weighted_vertices)
            + ";total_vertices="
            + str(len(obj.data.vertices))
        )
    if not armatures:
        raise RuntimeError("No armature object found in scene after rig creation")
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath("artifacts/mpfb2-probe.blend"))
    log("CHARACTER_ASSET_ASSEMBLY=OK")
    log("ADDED_ASSET_TYPES=" + ",".join(added))
    log("BEARD_ASSET_TEST=" + ("OK" if "Beard" in added else "MISSING"))
    log("BEARD_ASSET_SELECTED=grinsegold_full_beard")
    log("SKIN_ASSET_SELECTED=old_caucasian_male_control")
    log("ROBE_ASSET_TEST=" + ("OK" if "Clothes" in added else "MISSING"))
    log("BLEND_SAVE=OK")
except Exception:
    log("MPFB2_PROBE=FAILED")
    log(traceback.format_exc())
    raise
