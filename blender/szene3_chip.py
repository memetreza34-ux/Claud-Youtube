"""Szene 3 – KI-Agenten sollten einen Chip verbessern: a = Prüfplatz, b = dieselben Bauteile feiern Hochzeit.

Boden: echtes Mikroskopfoto eines Rechenzentrums-Chips (Nvidia GP100, Fritzchens Fritz, CC0).
Figuren: nur echte Bauformen – Widerstand (schwarz), Keramikkondensator (hell), Golddraht, Prüfnadeln.
"""
import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from gemeinsam import *  # noqa: F403

zustand, ziel, entwurf = argumente()
fest = zustand == "b"
random.seed(1512)
s = neu(entwurf, licht="High Contrast", belichtung=-0.15 if fest else -0.05)
welt((1.0, 0.62, 0.36) if fest else (0.70, 0.85, 1.0), 0.10 if fest else 0.16)

# ── Chipoberfläche ──
boden = bildstoff("Chip", "tex/garten.jpg", rau=0.42, metall=0.25, saettigung=0.72, faktor=0.80 if fest else 0.95)
n, l = boden.node_tree.nodes, boden.node_tree.links
b = n["Principled BSDF"]
b.inputs["Thin Film Thickness"].default_value = 420
b.inputs["Thin Film IOR"].default_value = 1.45
b.inputs["Coat Weight"].default_value = 0.22
b.inputs["Coat Roughness"].default_value = 0.12
hoehe = n.new("ShaderNodeTexImage")
hoehe.image = bild("tex/garten-h.png", True)
fein = n.new("ShaderNodeTexImage")
fein.image = bild("tex/garten.jpg")
uv = n.new("ShaderNodeTexCoord")
bump = n.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.55
bump.inputs["Distance"].default_value = 0.004
l.new(uv.outputs["UV"], hoehe.inputs[0])
l.new(uv.outputs["UV"], fein.inputs[0])
l.new(fein.outputs[0], bump.inputs["Height"])
l.new(bump.outputs[0], b.inputs["Normal"])
LAENGE, BREITE = 2.6, 2.6 * 9471 / 12884
flaeche("Chip", BREITE, LAENGE, boden, (0, LAENGE / 2 - 0.55, 0))
quader("Träger", (BREITE + 0.02, LAENGE + 0.02, 0.05), stoff("Silizium", (0.08, 0.085, 0.10), 0.25, 0.6), (0, LAENGE / 2 - 0.55, -0.0262))

# ── Bauteile ──
zinn = stoff("Zinn", (0.80, 0.79, 0.77), 0.24, 1.0)
keramik = stoff("Keramik", (0.83, 0.70, 0.52), 0.42)
schwarz = stoff("Widerstand", (0.013, 0.013, 0.016), 0.28, Coat_Weight=0.5)
gold = stoff("Golddraht", (1.0, 0.66, 0.25), 0.16, 1.0)
wolfram = stoff("Nadel", (0.55, 0.56, 0.58), 0.20, 1.0)
schleier = stoff("Schleier", (0.98, 0.97, 0.95), 0.6, Alpha=0.62, Transmission_Weight=0.15, Sheen_Weight=0.6)
licht = bpy.data.materials.new("Lichterkette")
licht.use_nodes = True
e = licht.node_tree.nodes["Principled BSDF"]
e.inputs["Emission Color"].default_value = (1.0, 0.62, 0.25, 1)
e.inputs["Emission Strength"].default_value = 26

TB, TH = 0.034, 0.068


def bauteil(art, ort, dreh=0.0, stehend=True, kipp=0.0, g=1.0):
    """Widerstand oder Kondensator mit verzinnten Kappen, aufrecht oder liegend."""
    halter = bpy.data.objects.new(art, None)
    bpy.context.collection.objects.link(halter)
    t = TB * (0.62 if art == "widerstand" else 0.9)
    k = [quader("Körper", (TB * 0.97, t * 0.97, TH * 0.62), schwarz if art == "widerstand" else keramik, (0, 0, TH / 2), rund=0.0016)]
    for z in (TH * 0.115, TH * 0.885):
        k.append(quader("Kappe", (TB, t, TH * 0.23), zinn, (0, 0, z), rund=0.0034))
    for o in k:
        o.parent = halter
    halter.scale = (g, g, g)
    halter.location = ort
    halter.rotation_euler = (0, kipp, dreh) if stehend else (math.radians(90), 0, dreh)
    if not stehend:
        halter.location.z = t / 2
    return halter


def brautschleier(halter):
    v, f = [], []
    ringe, ecken = 16, 44
    for i in range(ringe + 1):
        q = i / ringe
        r = 0.004 + TB * 0.60 * min(1, q * 3.2) ** 0.5 + 0.017 * q ** 2.2
        z = TH * 1.03 - TH * 1.0 * max(0, q - 0.10) ** 1.05 / 0.9 ** 1.05
        for j in range(ecken):
            a = math.radians(-52 + 284 * j / (ecken - 1))
            w = 1 + 0.10 * q ** 1.5 * math.sin(a * 11 + 1.3)
            v.append((r * w * math.cos(a), r * w * math.sin(a), z))
    for i in range(ringe):
        for j in range(ecken - 1):
            a = i * ecken + j
            f.append((a, a + 1, a + ecken + 1, a + ecken))
    me = bpy.data.meshes.new("Schleier")
    me.from_pydata(v, [], f)
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(schleier)
    o = bpy.data.objects.new("Schleier", me)
    bpy.context.collection.objects.link(o)
    o.parent = halter
    o.rotation_euler = (0, 0, math.pi)  # offen nach vorn, der Stoff fällt nach hinten


def draht(punkte, r=0.0022, mat=gold):
    c = bpy.data.curves.new("Draht", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u = "3D", r, 4, 12
    sp = c.splines.new("NURBS")
    sp.points.add(len(punkte) - 1)
    for p, q in zip(sp.points, punkte):
        p.co = (*q, 1)
    sp.use_endpoint_u, sp.order_u = True, 3
    o = bpy.data.objects.new("Draht", c)
    c.materials.append(mat)
    bpy.context.collection.objects.link(o)


def kugel(ort, r, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=ort, segments=20, ring_count=12)
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)


def kette(a, z, durchhang, lampen):
    """Golddraht hängt zwischen zwei Nadeln durch, daran kleine LEDs."""
    p = lambda t: tuple(a[k] + (z[k] - a[k]) * t - (4 * durchhang * t * (1 - t) if k == 2 else 0) for k in range(3))  # noqa: E731
    draht([p(i / 24) for i in range(25)], 0.0012)
    for i in range(lampen):
        q = p((i + 0.5) / lampen)
        kugel((q[0], q[1], q[2] - 0.007), 0.0062, licht)


def nadel(spitze, richtung, laenge=1.1):
    """Prüfnadel: feine Spitze, dann Schaft."""
    d = Vector(richtung).normalized()
    v0 = Vector(spitze)
    for r1, r2, a, c in ((0.0016, 0.011, 0, 0.30), (0.011, 0.013, 0.30, laenge)):
        bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=c - a, vertices=40, location=v0 + d * (a + c) / 2, rotation=d.to_track_quat("Z", "Y").to_euler())
        bpy.ops.object.shade_smooth()
        bpy.context.object.data.materials.append(wolfram)
    return lambda t: tuple(v0 + d * t)


# Nadeln stehen in beiden Zuständen an derselben Stelle: erst prüfen sie, dann tragen sie die Lichterketten.
nadeln = {}
for i, y in enumerate((-0.02, 0.295, 0.61)):
    for k in (-1, 1):
        nadeln[k, i] = nadel((k * 0.155, y, 0.001), (k * 0.26, 0.10, 0.90))

REIHEN = [-0.18 + 0.105 * i for i in range(10)]
SPALTEN = (0.088, 0.128, 0.182, 0.222)

if not fest:
    # Arbeit: jedes Teil liegt ausgerichtet an seinem Platz
    for y in REIHEN:
        for k in (-1, 1):
            for j, x in enumerate(SPALTEN):
                bauteil("widerstand" if (j < 2) == (k > 0) else "kondensator", (k * x, y - 0.034, 0), 0, stehend=False)
    lampe("AREA", (-0.6, 1.9, 1.2), (0, 0.4, 0), 13, (0.70, 0.88, 1.0), 1.0)
    lampe("AREA", (0.9, -0.4, 0.9), (0, 0.3, 0), 3.5, (0.90, 0.95, 1.0), 0.5)
    lampe("SUN", (-0.6, 0.5, 0.75), (0, 0, 0), 1.6, (0.92, 0.96, 1.0), 0.02)
else:
    # Dieselben Teile stehen auf und bilden Paare
    for r, y in enumerate(REIHEN[:-3]):
        for k in (-1, 1):
            for a, c in ((SPALTEN[0], SPALTEN[1]), (SPALTEN[2], SPALTEN[3])):
                braut_innen = random.random() < 0.5
                for x, art in ((a, "kondensator" if braut_innen else "widerstand"), (c, "widerstand" if braut_innen != (random.random() < 0.18) else "kondensator")):
                    zur_mitte = math.radians(random.uniform(-10, 10))
                    neig = (0.055 if x == a else -0.055) * k
                    h = bauteil(art, (k * x + random.gauss(0, 0.001), y + random.gauss(0, 0.004), 0), zur_mitte, kipp=neig, g=random.uniform(0.93, 1.06))
                    if art == "kondensator":
                        brautschleier(h)
    # Paar vor dem Bogen
    b1 = bauteil("kondensator", (-0.025, 0.60, 0), 0.10, kipp=0.05, g=1.3)
    brautschleier(b1)
    bauteil("widerstand", (0.027, 0.60, 0), -0.08, kipp=-0.05, g=1.36)
    # Bogen aus Bonddraht
    for j in range(7):
        y, rr, hh = 0.685 + 0.008 * j, 0.098 + 0.0035 * math.sin(j * 2.1), 0.205 + 0.008 * math.sin(j * 1.7)
        draht([(-rr, y, 0), (-rr * 1.04, y, hh * 0.45), (-rr * 0.86, y, hh * 0.92), (0, y, hh * 1.12), (rr * 0.86, y, hh * 0.92), (rr * 1.04, y, hh * 0.45), (rr, y, 0)], 0.0021)
    for j in range(17):
        a = math.pi * j / 16
        kugel((0.098 * math.cos(a), 0.68, 0.045 + 0.172 * math.sin(a)), 0.0058, licht)
    # Lichterketten von Nadel zu Nadel
    for i in range(3):
        kette(nadeln[-1, i](0.33), nadeln[1, i](0.33), 0.075, 13)
    for k in (-1, 1):
        for i in range(2):
            kette(nadeln[k, i](0.33), nadeln[k, i + 1](0.33), 0.05, 7)
    # Goldflitter auf dem Weg
    flitter = [stoff(f"Flitter{i}", c, 0.25, 0.9) for i, c in enumerate(((1.0, 0.62, 0.22), (1.0, 0.80, 0.55), (0.95, 0.42, 0.20)))]
    for _ in range(260):
        g = random.uniform(0.0018, 0.0042)
        flaeche("Flitter", g, g * 1.4, random.choice(flitter), (random.gauss(0, 0.021), random.uniform(-0.45, 0.66), 0.0012), (random.gauss(0, 0.4), random.gauss(0, 0.4), random.uniform(0, 3)))
    lampe("SUN", (-0.42, 1.0, 0.36), (0, 0, 0), 4.6, (1.0, 0.60, 0.30), 0.02)
    lampe("AREA", (0.0, 2.2, 0.9), (0, 0.5, 0), 9, (1.0, 0.50, 0.22), 1.2)
    lampe("AREA", (0.5, -1.0, 0.8), (0, 0.3, 0), 4.5, (0.66, 0.74, 1.0), 0.8)

# ── Himmel: heller Prüfplatz oder Abendlicht ──
m = bpy.data.materials.new("Himmel")
m.use_nodes = True
n, l = m.node_tree.nodes, m.node_tree.links
n.clear()
u, sep, r = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeSeparateXYZ"), n.new("ShaderNodeValToRGB")
em, o = n.new("ShaderNodeEmission"), n.new("ShaderNodeOutputMaterial")
l.new(u.outputs["UV"], sep.inputs[0])
l.new(sep.outputs[1], r.inputs[0])
l.new(r.outputs[0], em.inputs[0])
l.new(em.outputs[0], o.inputs[0])
farben = ((0.30, (1.0, 0.34, 0.07)), (0.40, (0.95, 0.38, 0.13)), (0.52, (0.42, 0.13, 0.17)), (0.80, (0.045, 0.045, 0.14))) if fest else ((0.30, (0.42, 0.66, 0.80)), (0.38, (0.16, 0.36, 0.52)), (0.52, (0.04, 0.12, 0.21)), (0.85, (0.012, 0.035, 0.075)))
r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = farben[0][0], (*farben[0][1], 1)
r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = farben[-1][0], (*farben[-1][1], 1)
for p, c in farben[1:-1]:
    r.color_ramp.elements.new(p).color = (*c, 1)
em.inputs[1].default_value = 1.35 if fest else 1.2
flaeche("Himmel", 6, 4, m, (0, 3.4, 0.6), (math.radians(90), 0, 0))

if fest:
    sonne = bpy.data.materials.new("Sonne")
    sonne.use_nodes = True
    q = sonne.node_tree.nodes["Principled BSDF"]
    q.inputs["Emission Color"].default_value = (1.0, 0.50, 0.16, 1)
    q.inputs["Emission Strength"].default_value = 9
    zylinder("Sonne", 0.20, 0.001, sonne, (0.0, 3.35, 0.02), (math.radians(90), 0, 0))
    kamera((0.030, -0.655, 0.315), (0.0, 0.34, 0.062), 43, 2.2, (0, 0.46, 0.05))
else:
    # steil von oben wie durchs Mikroskop: Chipmuster, Raster und Prüfnadeln
    kamera((0.16, -0.50, 0.86), (0.015, 0.215, 0.0), 40, 2.0, (0, 0.10, 0.02), rolle=math.radians(-7))
rendern(ziel, {"paar": (0, 0.60, 0.10), "vorn": (0, -0.1, 0), "nadel": nadeln[1, 0](0.40)})
