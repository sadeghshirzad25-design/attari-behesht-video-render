"""Cloud-only diagnostic probe for the official MPFB2 Python API.

This creates a neutral test human only to verify the pipeline. It is NOT an
approved Attari Behesht character master and must never be used in a reel.
"""
import os
import sys
import traceback
import bpy

os.makedirs("artifacts", exist_ok=True)
log_path = os.path.abspath("artifacts/mpfb2-probe.log")

def log(message):
    print(message)
    with open(log_path, "a", encoding="utf-8") as handle:
        handle.write(str(message) + "\n")

try:
    log("BLENDER_VERSION=" + bpy.app.version_string)
    assert bpy.app.version >= (4, 2, 0), "Blender 4.2+ is required"

    # Use the same dynamic import pattern documented by MPFB2's own
    # script_samples/01_create_a_basic_human.py.
    import importlib
    modules = list(sys.modules.keys())
    package = next((name for name in modules if name.endswith(".mpfb")), None)
    if package is None:
        # Legacy add-on package name when installed in scripts/addons.
        package = "mpfb"

    human_module = importlib.import_module(package + ".services.humanservice")
    HumanService = getattr(human_module, "HumanService")
    log("MPFB2_HUMAN_SERVICE_IMPORT=OK")

    human = HumanService.create_human()
    if human is None:
        raise RuntimeError("HumanService.create_human() returned None")
    human.name = "MPFB2_DIAGNOSTIC_ONLY"
    log("MPFB2_CREATE_HUMAN=OK")
    log("CREATED_OBJECT=" + human.name)

    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath("artifacts/mpfb2-probe.blend"))
    log("BLEND_SAVE=OK")
except Exception:
    log("MPFB2_PROBE=FAILED")
    log(traceback.format_exc())
    raise
