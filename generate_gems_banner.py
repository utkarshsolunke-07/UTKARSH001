"""
Renders a crisp, museum-grade Cyberpunk 2077 faceted gemstone banner
for the UTKARSH Hidden Gems section -> assets/gems-banner.jpg
"""
import math
import os
import bpy
from mathutils import Vector

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PATH = os.path.join(BASE_DIR, "assets", "gems-banner.jpg")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# Deep obsidian night background
world = bpy.data.worlds.new("GemsWorld")
scene.world = world
nt = world.node_tree
bg = nt.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = (0.012, 0.016, 0.032, 1.0)
    bg.inputs["Strength"].default_value = 0.7


def make_emissive(name, color, strength=8.0):
    m = bpy.data.materials.new(name)
    mnt = m.node_tree
    mnt.nodes.clear()
    out = mnt.nodes.new("ShaderNodeOutputMaterial")
    em = mnt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1.0)
    em.inputs["Strength"].default_value = strength
    mnt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m


# Build a crisp multi-ring brilliant-cut gemstone mesh
verts = []
faces = []
segs = 12
r_table = 0.62
r_girdle = 1.18
z_table = 0.62
z_girdle = 0.14
z_culet = -1.18

# Center top & bottom
idx_top = len(verts); verts.append((0, 0, z_table + 0.02))
idx_bot = len(verts); verts.append((0, 0, z_culet))

ring_table = []
ring_girdle = []
for i in range(segs):
    a = 2 * math.pi * i / segs
    ring_table.append(len(verts))
    verts.append((math.cos(a) * r_table, math.sin(a) * r_table, z_table))
for i in range(segs):
    a = 2 * math.pi * (i + 0.5) / segs
    ring_girdle.append(len(verts))
    verts.append((math.cos(a) * r_girdle, math.sin(a) * r_girdle, z_girdle))

for i in range(segs):
    n = (i + 1) % segs
    # Table facets
    faces.append((idx_top, ring_table[i], ring_table[n]))
    # Crown facets
    faces.append((ring_table[i], ring_girdle[i], ring_table[n]))
    faces.append((ring_table[n], ring_girdle[i], ring_girdle[n]))
    # Pavilion facets
    faces.append((ring_girdle[i], idx_bot, ring_girdle[n]))

mesh = bpy.data.meshes.new("BrilliantGemMesh")
mesh.from_pydata(verts, [], faces)
mesh.update()
gem = bpy.data.objects.new("BrilliantGem", mesh)
scene.collection.objects.link(gem)
gem.location = (0, 0, 0.25)
gem.rotation_euler = (math.radians(14), math.radians(-18), math.radians(12))

# Sapphire-cyan metallic/glass jewel material
mat_gem = bpy.data.materials.new("CyberGemMat")
bsdf = mat_gem.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (0.04, 0.72, 1.0, 1.0)
bsdf.inputs["Metallic"].default_value = 0.65
bsdf.inputs["Roughness"].default_value = 0.06
bsdf.inputs["IOR"].default_value = 2.417
if "Coat Weight" in bsdf.inputs:
    bsdf.inputs["Coat Weight"].default_value = 1.0
    bsdf.inputs["Coat Roughness"].default_value = 0.02
if "Emission Color" in bsdf.inputs:
    bsdf.inputs["Emission Color"].default_value = (0.0, 0.68, 0.96, 1.0)
    bsdf.inputs["Emission Strength"].default_value = 0.85
gem.data.materials.append(mat_gem)

# Subtle wireframe facet glow cage slightly larger
cage = gem.copy()
cage.data = gem.data.copy()
cage.scale = (1.015, 1.015, 1.015)
scene.collection.objects.link(cage)
mod = cage.modifiers.new("Wire", "WIREFRAME")
mod.thickness = 0.014
cage.data.materials.clear()
cage.data.materials.append(make_emissive("GoldEdge", (1.0, 0.90, 0.10), 6.5))

# Floating neon halo rings
bpy.ops.mesh.primitive_torus_add(
    major_radius=1.82, minor_radius=0.028, major_segments=96, minor_segments=16,
    location=(0, 0, 0.12), rotation=(math.radians(74), math.radians(12), math.radians(-15))
)
r1 = bpy.context.active_object
bpy.ops.object.shade_smooth()
r1.data.materials.append(make_emissive("CyanRing", (0.0, 0.94, 1.0), 7.5))

bpy.ops.mesh.primitive_torus_add(
    major_radius=2.22, minor_radius=0.020, major_segments=96, minor_segments=16,
    location=(0, 0, 0.12), rotation=(math.radians(82), math.radians(-18), math.radians(24))
)
r2 = bpy.context.active_object
bpy.ops.object.shade_smooth()
r2.data.materials.append(make_emissive("MagentaRing", (1.0, 0.08, 0.42), 6.0))

# Glossy dark pedestal floor
bpy.ops.mesh.primitive_plane_add(size=18, location=(0, 0, -1.25))
floor = bpy.context.active_object
fmat = bpy.data.materials.new("ObsidianGlass")
fbsdf = fmat.node_tree.nodes.get("Principled BSDF")
fbsdf.inputs["Base Color"].default_value = (0.018, 0.022, 0.04, 1.0)
fbsdf.inputs["Metallic"].default_value = 0.85
fbsdf.inputs["Roughness"].default_value = 0.14
floor.data.materials.append(fmat)

# Colored Cyberpunk studio lights
def area(name, loc, color, energy, size=2.4):
    bpy.ops.object.light_add(type="AREA", location=loc)
    l = bpy.context.active_object
    l.name = name
    l.data.color = color
    l.data.energy = energy
    l.data.size = size
    l.rotation_euler = (Vector((0, 0, 0.2)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

area("KeyCyan", (-3.8, -3.5, 2.8), (0.0, 0.95, 1.0), 420)
area("FillMagenta", (4.0, -2.2, 2.2), (1.0, 0.12, 0.48), 380)
area("RimYellow", (0.2, 3.8, 3.2), (1.0, 0.92, 0.12), 460)

# Camera
bpy.ops.object.camera_add(location=(0.0, -5.6, 0.65))
cam = bpy.context.active_object
cam.data.lens = 46
cam.rotation_euler = (Vector((0, 0, 0.15)) - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = cam

# Fast, ultra-clean Cycles render (denoiser enabled if supported, else 32 samples)
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 28
scene.cycles.use_denoising = False
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.image_settings.file_format = "JPEG"
scene.render.image_settings.quality = 92
scene.view_settings.view_transform = "AgX"
scene.render.filepath = OUT_PATH

bpy.ops.render.render(write_still=True)
print(f"Saved: {OUT_PATH}")
