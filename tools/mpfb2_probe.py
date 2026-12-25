"""Cloud-only diagnostic probe for the official MPFB2 Python API.

Creates a neutral diagnostic human only to validate the cloud pipeline. This
is NOT an approved Attari Behesht character master and must never be used in a reel.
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
        handle.write(str(message) + "\\n")

try:
    log("BLENDER_VERSION=" + bpy.app.version_string)
    assert bpy.app.version >= (4, 2, 0), "Blender 4.2+ is required"

    # MPFB2 must be registered before importing services. register() fills
    # MPFB_CONTEXTUAL_INFORMATION, which LogService reads during import.
    sys.path.insert(0, "/tmp/mpfb2/src")
    import mpfb
    mpfb.register()
    if not isinstance(mpfb.MPFB_CONTEXTUAL_INFORMATION, dict):
        raise RuntimeError("MPFB2 register() did not initialize contextual information")
    log("MPFB2_ADDON_REGISTER=OK")

    # Match the dynamic import strategy in MPFB2's official sample.
    def dynamic_import(package_suffix, symbol):
        for module_name in list(sys.modules.keys()):
            if module_name.endswith(package_suffix):
                module = importlib.import_module(module_name)
                if hasattr(module, symbol):
                    return getattr(module, symbol)
        raise RuntimeError("Could not locate " + symbol + " in " + package_suffix)

    HumanService = dynamic_import("mpfb.services.humanservice", "HumanService")
    log("MPFB2_HUMAN_SERVICE_IMPORT=OK")

    human = HumanService.create_human()
    if human is None:
        raise RuntimeError("HumanService.create_human() returned None")
    human.name = "MPFB2_DIAGNOSTIC_ONLY"
    log("MPFB2_CREATE_HUMAN=OK")
    log("CREATED_OBJECT=" + human.name)
    log("VERTEX_COUNT=" + str(len(human.data.vertices)))

    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath("artifacts/mpfb2-probe.blend"))
    log("BLEND_SAVE=OK")
except Exception:
    log("MPFB2_PROBE=FAILED")
    log(traceback.format_exc())
    raise
