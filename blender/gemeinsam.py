"""Gemeinsame Helfer für Blender-Standbilder (Cycles, Metal, lokal und kostenlos).

Aufruf:  blender -b -P blender/szene1_akte.py -- <a|b> <ziel.png> [entwurf]
Fotos und Texturen liegen privat in animationen/public/phase-08a/ und kommen nie ins Repo.
"""
import json
import math
import random
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

WURZEL = Path(__file__).resolve().parent.parent
MAT = WURZEL / "animationen/public/phase-08a"


def argumente():
    a = sys.argv[sys.argv.index("--") + 1:]
    return a[0], a[1], len(a) > 2 and a[2] == "entwurf"


def neu(entwurf, licht="Medium High Contrast", belichtung=0.0, proben=320):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    p = bpy.context.preferences.addons["cycles"].preferences
    p.compute_device_type = "METAL"
    p.get_devices()
    for d in p.devices:
        d.use = d.type == "METAL"
    s.cycles.device = "GPU"
    s.cycles.samples = 48 if entwurf else proben
    s.cycles.use_adaptive_sampling = True
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.sample_clamp_indirect = 8
    s.cycles.max_bounces = 10
    s.render.resolution_x, s.render.resolution_y = 1080, 1920
    s.render.resolution_percentage = 50 if entwurf else 100
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - " + licht
    s.view_settings.exposure = belichtung
    s.world = bpy.data.worlds.new("Welt")
    s.world.use_nodes = True
    return s


def welt(farbe, staerke):
    bg = bpy.context.scene.world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*farbe, 1)
    bg.inputs[1].default_value = staerke


def bild(name, daten=False):
    i = bpy.data.images.load(str(MAT / name), check_existing=True)
    if daten:
        i.colorspace_settings.name = "Non-Color"
    return i


def stoff(name, farbe=(0.8, 0.8, 0.8), rau=0.5, metall=0.0, **mehr):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*farbe, 1)
    b.inputs["Roughness"].default_value = rau
    b.inputs["Metallic"].default_value = metall
    for k, v in mehr.items():
        b.inputs[k.replace("_", " ")].default_value = v
    return m


def bildstoff(name, datei, rau=0.5, rau_datei=None, normal=None, kachel=1.0, drehen=0.0, normstaerke=0.6, faktor=1.0, saettigung=1.0, ton=None, gamma=1.0, **mehr):
    m = stoff(name, rau=rau, **mehr)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    uv = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (kachel, kachel, 1)
    mp.inputs["Rotation"].default_value = (0, 0, drehen)
    l.new(uv.outputs["UV"], mp.inputs[0])

    def tex(d, daten):
        t = n.new("ShaderNodeTexImage")
        t.image = bild(d, daten)
        t.interpolation = "Cubic"
        l.new(mp.outputs[0], t.inputs[0])
        return t

    c = tex(datei, False).outputs[0]
    if faktor != 1 or saettigung != 1:
        h = n.new("ShaderNodeHueSaturation")
        h.inputs["Saturation"].default_value = saettigung
        h.inputs["Value"].default_value = faktor
        l.new(c, h.inputs["Color"])
        c = h.outputs[0]
    if ton:  # Holz beizen: Kontrast der Maserung anheben, dann einfärben
        g = n.new("ShaderNodeGamma")
        g.inputs[1].default_value = gamma
        l.new(c, g.inputs[0])
        mi = n.new("ShaderNodeMixRGB")
        mi.blend_type = "MULTIPLY"
        mi.inputs[0].default_value = 1
        mi.inputs[2].default_value = (*ton, 1)
        l.new(g.outputs[0], mi.inputs[1])
        c = mi.outputs[0]
    l.new(c, b.inputs["Base Color"])
    if rau_datei:
        l.new(tex(rau_datei, True).outputs[0], b.inputs["Roughness"])
    if normal:
        nm = n.new("ShaderNodeNormalMap")
        nm.inputs[0].default_value = normstaerke
        l.new(tex(normal, True).outputs[0], nm.inputs[1])
        l.new(nm.outputs[0], b.inputs["Normal"])
    return m


def flaeche(name, b, h, mat, ort=(0, 0, 0), dreh=(0, 0, 0), teile=1, form=None, kachel=1.0):
    """Rechteck in der XY-Ebene mit UV 0..1; form(u, v) -> Höhe in m."""
    nx = teile
    ny = max(1, round(teile * h / b))
    v, f, uvs = [], [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, w = i / nx, j / ny
            v.append(((u - 0.5) * b, (w - 0.5) * h, form(u, w) if form else 0))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            f.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    uv = me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth = teile > 1
        for li in p.loop_indices:
            vi = me.loops[li].vertex_index
            uvs.append(vi)
            uv.data[li].uv = ((vi % (nx + 1)) / nx * kachel, (vi // (nx + 1)) / ny * kachel)
    o = bpy.data.objects.new(name, me)
    o.location, o.rotation_euler = ort, dreh
    o.data.materials.append(mat)
    bpy.context.collection.objects.link(o)
    return o


def quader(name, masse, mat, ort=(0, 0, 0), dreh=(0, 0, 0), rund=0.0, segmente=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=ort, rotation=dreh)
    o = bpy.context.object
    o.name = name
    o.scale = masse
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if rund:
        mod = o.modifiers.new("Rundung", "BEVEL")
        mod.width, mod.segments = rund, segmente
        bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def zylinder(name, r, h, mat, ort=(0, 0, 0), dreh=(0, 0, 0), rund=0.0, ecken=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=ecken, location=ort, rotation=dreh)
    o = bpy.context.object
    o.name = name
    if rund:
        mod = o.modifiers.new("Rundung", "BEVEL")
        mod.width, mod.segments = rund, 3
    bpy.ops.object.shade_auto_smooth()
    o.data.materials.append(mat)
    return o


def lampe(art, ort, ziel, staerke, farbe=(1, 1, 1), groesse=0.3, hoehe=None):
    d = bpy.data.lights.new(art, art)
    d.energy, d.color = staerke, farbe
    if art == "AREA":
        d.shape = "RECTANGLE" if hoehe else "SQUARE"
        d.size = groesse
        if hoehe:
            d.size_y = hoehe
    elif art == "SUN":
        d.angle = groesse
    else:
        d.shadow_soft_size = groesse
    o = bpy.data.objects.new(art, d)
    o.location = ort
    o.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    return o


def kamera(ort, ziel, mm=50, blende=None, schaerfe=None, rolle=0.0, shift=(0, 0)):
    c = bpy.data.cameras.new("Kamera")
    c.sensor_fit = "VERTICAL"
    c.sensor_height = 36
    c.lens = mm
    c.clip_start = 0.001
    c.shift_x, c.shift_y = shift
    o = bpy.data.objects.new("Kamera", c)
    o.location = ort
    q = (Vector(ziel) - Vector(ort)).to_track_quat("-Z", "Y")
    o.rotation_euler = q.to_euler()
    if rolle:
        o.rotation_euler.rotate_axis("Z", rolle)
    bpy.context.collection.objects.link(o)
    bpy.context.scene.camera = o
    if blende:
        c.dof.use_dof = True
        c.dof.aperture_fstop = blende
        c.dof.aperture_blades = 9
        blick = (Vector(ziel) - Vector(ort)).normalized()
        c.dof.focus_distance = (Vector(schaerfe or ziel) - Vector(ort)).dot(blick)
    return o


def rendern(ziel, punkte=None):
    """Rendert und legt Bildschirmkoordinaten (1080 × 1920) benannter Punkte daneben ab."""
    s = bpy.context.scene
    bpy.context.view_layer.update()
    if punkte:
        aus = {}
        for k, p in punkte.items():
            c = world_to_camera_view(s, s.camera, Vector(p))
            aus[k] = [round(c.x * 1080, 1), round((1 - c.y) * 1920, 1)]
        Path(ziel).with_suffix(".json").write_text(json.dumps(aus, indent=1))
        print(aus)
    s.render.filepath = str(ziel)
    bpy.ops.render.render(write_still=True)
