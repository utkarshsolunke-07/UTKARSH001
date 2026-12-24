"""
UTKARSH v5.0 — Procedural 3D Hero & Emblem Generator for Blender 5.3
Renders a multi-color iridescent crystal prism, metallic orbital rings,
and floating geometric satellites with colored 3-point studio lighting.

Usage:
  blender --background --python scripts/generate_blender_assets.py
"""
import math
import os
import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BASE_DIR = os.path.dirname(SCRIPT_DIR)
ASSETS_DIR = os.path.join(BASE_DIR, "assets")
os.makedirs(ASSETS_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_emissive_mat(name, color, strength=4.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1.0)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_glass_mat(name, color=(0.18, 0.85, 0.72), rough=0.06, ior=1.52):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.25
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["IOR"].default_value = ior
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = 0.85
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 1.0
    if "Coat Roughness" in bsdf.inputs:
        bsdf.inputs["Coat Roughness"].default_value = 0.03
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (0.08, 0.45, 0.40, 1.0)
        bsdf.inputs["Emission Strength"].default_value = 0.55
    return mat


def make_metal_mat(name, color, rough=0.16, emit_color=None, emit_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.94
    bsdf.inputs["Roughness"].default_value = rough
    if emit_color and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emit_color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    return mat


def add_area_light(name, location, target, energy, size, color):
    bpy.ops.object.light_add(type="AREA", location=location)
    light_obj = bpy.context.active_object
    light_obj.name = name
    light_obj.data.energy = energy
    light_obj.data.size = size
    light_obj.data.color = color
    direction = (target[0] - location[0], target[1] - location[1], target[2] - location[2])
    from mathutils import Vector
    light_obj.rotation_euler = Vector(direction).to_track_quat("-Z", "Y").to_euler()
    return light_obj


def build_scene():
    clear_scene()
    scene = bpy.context.scene

    # World: deep obsidian-indigo gradient background
    world = bpy.data.worlds.new("UtkarshWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.025, 0.030, 0.048, 1.0)
    bg.inputs["Strength"].default_value = 0.65

    # Materials
    mat_crystal = make_glass_mat("EmeraldCrystal", (0.12, 0.88, 0.72), rough=0.05)
    mat_gold = make_metal_mat("AmberGold", (0.95, 0.68, 0.24), rough=0.14, emit_color=(0.95, 0.60, 0.16), emit_strength=0.45)
    mat_violet = make_metal_mat("RoyalViolet", (0.58, 0.34, 0.96), rough=0.16, emit_color=(0.56, 0.28, 0.98), emit_strength=0.8)
    mat_cyan = make_emissive_mat("NeonCyan", (0.18, 0.90, 0.98), strength=3.6)
    mat_rose = make_emissive_mat("JewelRose", (0.96, 0.32, 0.56), strength=3.2)
    mat_emerald_glow = make_emissive_mat("EmeraldGlow", (0.18, 0.95, 0.70), strength=4.2)

    # Central sculpted diamond/octahedron crystal (stretched vertically like the UTKARSH logo)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1.25, location=(0, 0, 0))
    crystal = bpy.context.active_object
    crystal.name = "UtkarshCrystalCore"
    crystal.scale = (0.95, 0.95, 1.42)
    crystal.rotation_euler = (math.radians(8), math.radians(-12), math.radians(24))
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.modifier_add(type="BEVEL")
    crystal.modifiers["Bevel"].width = 0.04
    crystal.modifiers["Bevel"].segments = 2
    crystal.data.materials.append(mat_crystal)

    # Inner glowing emerald core octahedron
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.48, location=(0, 0, 0))
    core = bpy.context.active_object
    core.name = "InnerGlowCore"
    core.scale = (0.85, 0.85, 1.25)
    core.data.materials.append(mat_emerald_glow)

    # Gold outer bezel ring
    bpy.ops.mesh.primitive_torus_add(
        major_radius=2.05, minor_radius=0.055,
        major_segments=96, minor_segments=24,
        location=(0, 0, 0),
        rotation=(math.radians(66), math.radians(18), math.radians(-22))
    )
    ring1 = bpy.context.active_object
    ring1.name = "GoldOrbitalRing"
    bpy.ops.object.shade_smooth()
    ring1.data.materials.append(mat_gold)

    # Violet tilted orbital ring
    bpy.ops.mesh.primitive_torus_add(
        major_radius=2.42, minor_radius=0.042,
        major_segments=96, minor_segments=24,
        location=(0, 0, 0),
        rotation=(math.radians(-58), math.radians(32), math.radians(40))
    )
    ring2 = bpy.context.active_object
    ring2.name = "VioletOrbitalRing"
    bpy.ops.object.shade_smooth()
    ring2.data.materials.append(mat_violet)

    # Thin glowing cyan orbital ring
    bpy.ops.mesh.primitive_torus_add(
        major_radius=1.72, minor_radius=0.020,
        major_segments=96, minor_segments=16,
        location=(0, 0, 0),
        rotation=(math.radians(78), math.radians(-24), math.radians(12))
    )
    ring3 = bpy.context.active_object
    ring3.name = "CyanEnergyRing"
    bpy.ops.object.shade_smooth()
    ring3.data.materials.append(mat_cyan)

    # Floating multi-color geometric satellites
    satellites = [
        ("SatCyan", (2.15, -0.45, 0.95), 0.22, mat_cyan, "ICO"),
        ("SatGold", (-2.05, -0.60, 0.72), 0.26, mat_gold, "ICO"),
        ("SatRose", (1.65, 0.75, -1.15), 0.19, mat_rose, "ICO"),
        ("SatViolet", (-1.55, 0.45, -1.25), 0.21, mat_violet, "ICO"),
        ("SatEmerald", (0.85, -1.85, 1.32), 0.14, mat_emerald_glow, "UV"),
        ("SatTiny1", (-0.95, -1.40, 1.48), 0.10, mat_cyan, "UV"),
        ("SatTiny2", (2.60, 0.35, -0.25), 0.11, mat_rose, "UV"),
        ("SatTiny3", (-2.55, -0.20, -0.45), 0.12, mat_emerald_glow, "UV"),
    ]
    for name, loc, rad, mat, kind in satellites:
        if kind == "ICO":
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=rad, location=loc)
        else:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=rad, location=loc)
            bpy.ops.object.shade_smooth()
        obj = bpy.context.active_object
        obj.name = name
        obj.rotation_euler = (loc[0] * 0.6, loc[1] * 0.9, loc[2] * 0.5)
        obj.data.materials.append(mat)

    # Dark subtle reflective studio floor below
    bpy.ops.mesh.primitive_plane_add(size=24, location=(0, 0, -2.55))
    floor = bpy.context.active_object
    floor.name = "StudioFloor"
    floor_mat = make_metal_mat("ObsidianFloor", (0.04, 0.045, 0.07), rough=0.35)
    floor.data.materials.append(floor_mat)

    # Colored 3-point + rim studio lights
    add_area_light("KeyEmerald", (-4.2, -3.8, 3.6), (0, 0, 0), energy=420, size=3.2, color=(0.25, 1.0, 0.80))
    add_area_light("FillViolet", (4.5, -2.5, 2.2), (0, 0, 0), energy=360, size=3.0, color=(0.66, 0.42, 1.0))
    add_area_light("RimAmber", (0.4, 4.2, 3.4), (0, 0, 0), energy=480, size=2.5, color=(1.0, 0.72, 0.30))
    add_area_light("UnderCyan", (0.0, -2.0, -2.0), (0, 0, 0), energy=180, size=2.8, color=(0.25, 0.85, 1.0))

    # Camera
    bpy.ops.object.camera_add(location=(0.0, -6.9, 0.95))
    cam = bpy.context.active_object
    cam.name = "HeroCamera"
    cam.data.lens = 42
    from mathutils import Vector
    cam.rotation_euler = Vector((0.0, 6.9, -0.95)).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam

    # Render settings — Cycles CPU with fast clean samples
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 24
    scene.cycles.use_denoising = False
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 90
    scene.view_settings.view_transform = "AgX"

    # Save .blend source file
    blend_path = os.path.join(ASSETS_DIR, "utkarsh_v5_scene.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print(f"Saved Blender project: {blend_path}")

    # Render 1: Hero artwork (1280x720)
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    hero_path = os.path.join(ASSETS_DIR, "hero-archive.jpg")
    scene.render.filepath = hero_path
    bpy.ops.render.render(write_still=True)
    print(f"Rendered hero artwork: {hero_path}")

    # Render 2: Square Emblem (720x720 closer angle)
    cam.location = (0.0, -5.6, 0.65)
    cam.rotation_euler = Vector((0.0, 5.6, -0.65)).to_track_quat("-Z", "Y").to_euler()
    scene.render.resolution_x = 720
    scene.render.resolution_y = 720
    emblem_path = os.path.join(ASSETS_DIR, "gem-emblem.jpg")
    scene.render.filepath = emblem_path
    bpy.ops.render.render(write_still=True)
    print(f"Rendered gem emblem: {emblem_path}")


if __name__ == "__main__":
    build_scene()
