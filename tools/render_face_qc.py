"""Render internal face-rig and component-isolation QC frames from the MPFB2 test character."""
import os
import bpy
from mathutils import Vector

blend_path = os.path.abspath("artifacts/mpfb2-probe.blend")
out_dir = os.path.abspath("artifacts/face-qc")
os.makedirs(out_dir, exist_ok=True)
if not os.path.isfile(blend_path):
    raise RuntimeError("Missing MPFB2 probe blend: " + blend_path)
bpy.ops.wm.open_mainfile(filepath=blend_path)
scene = bpy.context.scene
base = bpy.data.objects.get("HAKIM_TECHNICAL_ASSET_TEST")
if base is None or base.type != "MESH":
    raise RuntimeError("Technical base human mesh not found")

world_points = [base.matrix_world @ vertex.co for vertex in base.data.vertices]
min_x = min(p.x for p in world_points); max_x = max(p.x for p in world_points)
min_y = min(p.y for p in world_points); max_y = max(p.y for p in world_points)
min_z = min(p.z for p in world_points); max_z = max(p.z for p in world_points)
center_x = (min_x + max_x) * 0.5
center_y = (min_y + max_y) * 0.5
height = max_z - min_z
head_z = min_z + height * 0.91
target = Vector((center_x, center_y, head_z))

for obj in list(scene.objects):
    if obj.type in {"CAMERA", "LIGHT"} or obj.name == "Cube":
        bpy.data.objects.remove(obj, do_unlink=True)

base = bpy.data.objects.get("HAKIM_TECHNICAL_ASSET_TEST")
mesh_objects = [obj for obj in scene.objects if obj.type == "MESH"]
if base is None or base not in mesh_objects:
    raise RuntimeError("Base human mesh was lost while preparing the QC scene")

camera_data = bpy.data.cameras.new("FaceQC_Camera")
camera = bpy.data.objects.new("FaceQC_Camera", camera_data)
scene.collection.objects.link(camera)
scene.camera = camera
camera.data.lens = 78
camera.data.clip_start = 0.01
camera.data.clip_end = 100

def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat("-Z", "Y").to_euler()

def add_area(name, location, energy, size, color):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy; data.shape = "DISK"; data.size = size; data.color = color
    obj = bpy.data.objects.new(name, data); scene.collection.objects.link(obj)
    obj.location = Vector(location); aim(obj, target)

add_area("FaceQC_Key", (center_x - 2.4, center_y - 3.0, head_z + 2.1), 650, 2.0, (1.0, 0.82, 0.68))
add_area("FaceQC_Fill", (center_x + 2.5, center_y - 2.0, head_z + 0.4), 380, 2.5, (0.66, 0.79, 1.0))
add_area("FaceQC_Rim", (center_x + 0.4, center_y + 2.0, head_z + 1.5), 700, 1.8, (1.0, 0.9, 0.72))
if scene.world is None:
    scene.world = bpy.data.worlds.new("FaceQC_World")
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = (0.025, 0.035, 0.045, 1.0)
    bg.inputs["Strength"].default_value = 0.35
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys() else "BLENDER_EEVEE"
scene.render.resolution_x = 384; scene.render.resolution_y = 384; scene.render.resolution_percentage = 100
if hasattr(scene, "eevee"):
    scene.eevee.taa_render_samples = 8
scene.render.image_settings.file_format = "PNG"; scene.render.image_settings.color_mode = "RGBA"
scene.render.film_transparent = False
scene.view_settings.view_transform = "AgX"
scene.camera.data.dof.use_dof = False

def reset_keys():
    for obj in mesh_objects:
        if obj.data.shape_keys:
            for key in obj.data.shape_keys.key_blocks:
                if key.name != "Basis":
                    key.value = 0.0

def set_key(name, value=1.0):
    found = False
    for obj in mesh_objects:
        if obj.data.shape_keys:
            key = obj.data.shape_keys.key_blocks.get(name)
            if key:
                key.value = value; found = True
    if not found:
        raise RuntimeError("Requested QC shape key is missing: " + name)

def render_front(label, keys=None):
    reset_keys()
    for key_name, value in (keys or {}).items():
        set_key(key_name, value)
    camera.location = target + Vector((0.0, -0.95, 0.0))
    aim(camera, target)
    scene.render.filepath = os.path.join(out_dir, label + ".png")
    bpy.ops.render.render(write_still=True)
    print("FACE_QC_RENDER=OK;" + label)

def render_case(label, angle, keys=None):
    reset_keys()
    for key_name, value in (keys or {}).items():
        set_key(key_name, value)
    distance = 0.95
    offsets = {
        "front": Vector((0.0, -distance, 0.0)),
        "three_quarter": Vector((distance * 0.72, -distance * 0.72, 0.0)),
        "profile": Vector((distance, 0.0, 0.0)),
    }
    if angle not in offsets:
        raise RuntimeError("Unknown camera angle: " + angle)
    camera.location = target + offsets[angle]
    aim(camera, target)
    scene.render.filepath = os.path.join(out_dir, label + ".png")
    bpy.ops.render.render(write_still=True)
    print("FACE_QC_RENDER=OK;" + label)

render_case("neutral_front", "front")
render_case("neutral_three_quarter", "three_quarter")
render_case("neutral_profile", "profile")
render_case("smile_front", "front", {"mouthSmileLeft": 0.75, "mouthSmileRight": 0.75})
render_case("frown_front", "front", {"mouthFrownLeft": 0.75, "mouthFrownRight": 0.75})
render_case("blink_front", "front", {"eyeBlinkLeft": 1.0, "eyeBlinkRight": 1.0})
render_case("jaw_open_front", "front", {"jawOpen": 0.8})
render_case("speech_aa_front", "front", {"viseme_aa": 1.0})

# Component-isolation frames identify which attached asset causes visible defects.
all_visibility = {obj.name: obj.hide_render for obj in mesh_objects}
isolation_targets = {
    "isolate_no_hair": "short02",
    "isolate_no_eyes": "low-poly",
    "isolate_no_eyelashes": "eyelashes01",
    "isolate_no_eyebrows": "eyebrow001",
}
rendered_count = 8
for label, token in isolation_targets.items():
    for obj in mesh_objects:
        obj.hide_render = all_visibility[obj.name]
    matched = [obj for obj in mesh_objects if token in obj.name]
    if not matched:
        print("FACE_QC_SKIP_MISSING_COMPONENT=" + token)
        continue
    for obj in matched:
        obj.hide_render = True
    render_front(label)
    rendered_count += 1
for obj in mesh_objects:
    obj.hide_render = all_visibility[obj.name]

# Render only the base human mesh to isolate its skin/material from attached assets.
for obj in mesh_objects:
    obj.hide_render = (obj != base)
render_front("isolate_base_only")
rendered_count += 1
for obj in mesh_objects:
    obj.hide_render = all_visibility[obj.name]

# Pairwise isolation: render the base mesh with exactly one attached component.
# This is more diagnostic than hiding one component from the full assembled character.
pair_targets = [
    ("low-poly", "eyes"),
    ("eyebrow001", "eyebrows"),
    ("eyelashes01", "eyelashes"),
    ("tongue01", "tongue"),
    ("teeth_base", "teeth"),
    ("short02", "hair"),
    ("donitz_monk_robe", "robe"),
]
for token, label in pair_targets:
    if not any(token in obj.name for obj in mesh_objects):
        print("FACE_QC_SKIP_MISSING_PAIR=" + token)
        continue
    for obj in mesh_objects:
        obj.hide_render = (obj != base and token not in obj.name)
    render_front("pair_base_plus_" + label)
    rendered_count += 1
for obj in mesh_objects:
    obj.hide_render = all_visibility[obj.name]
print("FACE_QC_RENDER_COUNT=" + str(rendered_count))

