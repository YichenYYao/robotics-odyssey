"""Build the campus evidence kiosks in Blender and export textured GLBs."""
import bpy
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "project-displays"
IMG = ROOT / "assets" / "project-evidence"
OUT.mkdir(parents=True, exist_ok=True)

def material(name, color, metallic=0.0, roughness=0.4):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Roughness"].default_value = roughness
    return m

def cube(name, loc, scale, mat, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Soft manufactured edges", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj

frame = material("Powder coated sage metal", (0.16, 0.27, 0.25), 0.58, 0.28)
trim = material("Warm anodized trim", (0.73, 0.79, 0.69), 0.35, 0.3)
base = material("Dark kiosk footing", (0.09, 0.14, 0.14), 0.25, 0.42)

for key in ["gazebo", "mujoco", "isaac", "carla", "matlab", "vision", "deep", "learning", "agents", "vla", "infra"]:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    # Freestanding presentation kiosk, authored in meters. The screen faces +Z.
    cube("Foot", (0, 0.16, 0), (1.18, 0.32, 0.84), base, 0.11)
    cube("Pedestal", (0, 0.82, -0.08), (0.48, 1.18, 0.36), frame, 0.08)
    cube("Screen bezel", (0, 2.30, 0), (4.78, 2.86, 0.32), frame, 0.12)
    cube("Metal accent", (0, 0.17, 0.435), (0.94, 0.055, 0.018), trim, 0.015)

    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 2.30, 0.166))
    screen = bpy.context.object
    screen.name = "Actual project evidence screen"
    screen.dimensions = (4.48, 2.52, 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    screen.data.materials.clear()
    mat = bpy.data.materials.new("Embedded project screenshot")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()
    tex = nodes.new("ShaderNodeTexImage")
    image = bpy.data.images.load(str(IMG / f"{key}.png"), check_existing=False)
    image.pack()
    tex.image = image
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Strength"].default_value = 0.8
    output = nodes.new("ShaderNodeOutputMaterial")
    mat.node_tree.links.new(tex.outputs["Color"], emission.inputs["Color"])
    mat.node_tree.links.new(emission.outputs["Emission"], output.inputs["Surface"])
    screen.data.materials.append(mat)

    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            obj.select_set(True)
    bpy.context.view_layer.objects.active = screen
    path = OUT / f"{key}.glb"
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", use_selection=True,
                              export_apply=True, export_image_format="AUTO", export_materials="EXPORT")
    print(f"Exported {path} ({path.stat().st_size} bytes)")
