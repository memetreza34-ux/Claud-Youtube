"""Szene 2 – Geheime Wahl: a = 83 Karten in Parteifarben vor der Urne, b = dieselben 83 Stimmen, weiß und gezählt."""
import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from gemeinsam import *  # noqa: F403

if __name__ == "__main__":
    zustand, ziel, entwurf = argumente()
else:  # szene2_film.py holt sich nur die Bauteile
    zustand, ziel, entwurf = None, None, False
random.seed(83)
s = neu(entwurf, belichtung=0.25)
welt((0.75, 0.84, 1.0), 0.35)

holz = bildstoff("Holz", "tex/w002c.png", rau_datei="tex/w002r.png", normal="tex/w002n.png", normstaerke=0.4, ton=(0.98, 0.95, 0.86), gamma=1.2, saettigung=0.80)
weiss = [stoff(f"Zettel{i}", (0.83 + i * 0.02, 0.82 + i * 0.02, 0.785 + i * 0.022), 0.8) for i in range(4)]
orange = stoff("Orange", (1.0, 0.26, 0.015), 0.45)
acryl = stoff("Acryl", (0.93, 0.97, 0.98), 0.03, Transmission_Weight=1.0, IOR=1.3)
metall = stoff("Metall", (0.72, 0.73, 0.75), 0.28, 1.0)

# Fraktion, Sitze, Farbe. Reihenfolge ist ein Schema, nicht die echte Sitzordnung.
FRAKTIONEN = [
    ("Linke", 8, (0.42, 0.004, 0.10)), ("BSW", 5, (0.23, 0.035, 0.30)), ("SPD", 8, (0.72, 0.012, 0.012)),
    ("Grüne", 8, (0.045, 0.32, 0.035)), ("CDU", 15, (0.014, 0.014, 0.016)), ("AfD", 39, (0.0, 0.27, 0.66)),
]
RADIEN = [0.150, 0.205, 0.260, 0.315, 0.370, 0.425]
STUFE = 0.034


def hintergrund(y, breite, hoehe_mitte, staerke, datei="bild/saal-1803.jpg"):
    m = bpy.data.materials.new("Saal")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    t = n.new("ShaderNodeTexImage")
    t.image = bild(datei)
    g = n.new("ShaderNodeGamma")
    g.inputs[1].default_value = 0.82
    e = n.new("ShaderNodeEmission")
    e.inputs[1].default_value = staerke
    o = n.new("ShaderNodeOutputMaterial")
    l.new(t.outputs[0], g.inputs[0])
    l.new(g.outputs[0], e.inputs[0])
    l.new(e.outputs[0], o.inputs[0])
    return flaeche("Saal", breite, breite * 2 / 3, m, (0, y, hoehe_mitte), (math.radians(90), 0, 0))


def raenge():
    """Halbrunde Stufen aus Holz wie im Plenarsaal."""
    for i, r in enumerate(RADIEN):
        innen, aussen = r - 0.027, (r + 0.028 if i < len(RADIEN) - 1 else r + 0.05)
        h = (i + 1) * STUFE
        v, f, n = [], [], 96
        for k in range(n + 1):
            a = math.radians(4 + 172 * k / n)
            for rr in (innen, aussen):
                for z in (0, h):
                    v.append((rr * math.cos(a), rr * math.sin(a), z))
        for k in range(n):
            a, b = k * 4, k * 4 + 4
            f += [(a + 1, a + 3, b + 3, b + 1), (a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3)]
        f += [(0, 2, 3, 1), (n * 4, n * 4 + 1, n * 4 + 3, n * 4 + 2)]
        me = bpy.data.meshes.new("Rang")
        me.from_pydata(v, [], f)
        uv = me.uv_layers.new()
        for p in me.polygons:
            for li in p.loop_indices:
                c = me.vertices[me.loops[li].vertex_index].co
                w = math.atan2(c.y, c.x)
                uv.data[li].uv = (w * 0.45 + i * 0.17, (math.hypot(c.x, c.y) + c.z) * 1.1)
        me.materials.append(holz)
        o = bpy.data.objects.new("Rang", me)
        bpy.context.collection.objects.link(o)
        mod = o.modifiers.new("Kante", "BEVEL")
        mod.width, mod.segments, mod.limit_method = 0.0012, 2, "ANGLE"


def karte(mat, ort, dreh, b=0.047, h=0.056, spreiz=0.017):
    """Aufgestellte, gefaltete Karte: vorn und hinten eine Fläche, oben der Falz."""
    v, f = [], []
    prof = [(-spreiz, 0), (-spreiz * 0.45, h * 0.6), (-0.0012, h * 0.985), (0, h), (0.0012, h * 0.985), (spreiz * 0.45, h * 0.6), (spreiz, 0)]
    for px in (-b / 2, b / 2):
        for y, z in prof:
            v.append((px, y, z))
    n = len(prof)
    for i in range(n - 1):
        f.append((i, n + i, n + i + 1, i + 1))
    me = bpy.data.meshes.new("Karte")
    me.from_pydata(v, [], f)
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new("Karte", me)
    o.location, o.rotation_euler = ort, (0, 0, dreh)
    mo = o.modifiers.new("Dicke", "SOLIDIFY")
    mo.thickness = 0.0009
    bpy.context.collection.objects.link(o)
    return o


def plaetze():
    """83 Plätze auf sechs Reihen, nach Winkel sortiert, damit die Fraktionen Keile bilden."""
    summe = sum(RADIEN)
    je = [round(83 * r / summe) for r in RADIEN]
    je[-1] += 83 - sum(je)
    aus = []
    for i, (r, n) in enumerate(zip(RADIEN, je)):
        rand = 14 if i else 18
        for k in range(n):
            aus.append((180 - rand - (180 - 2 * rand) * k / (n - 1), i, r))
    assert len(aus) == 83
    return sorted(aus, key=lambda p: (-p[0], p[1]))


def parlament():
    stoffe = {n: stoff("F " + n, c, 0.78) for n, _, c in FRAKTIONEN}
    folge = [n for n, z, _ in FRAKTIONEN for _ in range(z)]
    mitten = {}
    for (w, i, r), name in zip(plaetze(), folge):
        a = math.radians(w)
        p = (r * math.cos(a), r * math.sin(a), (i + 1) * STUFE)
        karte(stoffe[name], p, a - math.pi / 2 + random.gauss(0, 0.05))
        mitten.setdefault(name, []).append(p)
    return {k: tuple(sum(c) / len(v) for c in zip(*v)) for k, v in mitten.items()}


def urne(ort, dreh, offen=False, masse=(0.105, 0.085, 0.12)):
    b, t, h = masse
    e = bpy.data.objects.new("Urne", None)
    bpy.context.collection.objects.link(e)
    d = 0.004
    teile = [
        quader("vorn", (b, d, h), acryl, (0, -t / 2, h / 2), rund=0.0008), quader("hinten", (b, d, h), acryl, (0, t / 2, h / 2), rund=0.0008),
        quader("links", (d, t - d * 1.1, h), acryl, (-b / 2 + d / 2, 0, h / 2), rund=0.0008), quader("rechts", (d, t - d * 1.1, h), acryl, (b / 2 - d / 2, 0, h / 2), rund=0.0008),
        quader("Boden", (b + 0.006, t + 0.010, 0.006), metall, (0, 0, 0.003), rund=0.001),
    ]
    if not offen:
        # Deckel aus zwei Hälften, dazwischen der Schlitz
        for k in (-1, 1):
            teile.append(quader("Deckel", (b + 0.008, t / 2 - 0.0005, 0.007), metall, (0, k * (t / 4 + 0.0035), h + 0.0035), rund=0.0012))
        for k in (-1, 1):
            teile.append(quader("Deckelrand", (0.018, 0.008, 0.007), metall, (k * (b / 2 - 0.005), 0, h + 0.0035), rund=0.0008))
    for o in teile:
        o.parent = e
    e.location, e.rotation_euler = ort, (0, 0, dreh)
    return e


ZB, ZT, ZD = 0.105, 0.074, 0.00215  # gefalteter Zettel (A6 halbiert), dicker als echt, damit man zählen kann


def zettel(ort, dreh):
    m = random.choice(weiss)
    for k in (0, 1):
        o = quader("Zettel", (ZB - 0.0006 * k, ZT - 0.001 * k, ZD * 0.40), m, (ort[0], ort[1], ort[2] + ZD * (0.24 + 0.48 * k)), (0, 0, dreh), rund=0.0003, segmente=2)
        o.name = "Zettel"


def stoss(n, x, y, dreh, trenner=None):
    z = 0
    for i in range(n):
        if trenner == i:
            c, si = math.cos(dreh), math.sin(dreh)
            quader("Trenner", (ZB + 0.050, ZT * 0.86, 0.0016), orange, (x + c * -0.029, y + si * -0.029, z + 0.0008), (0, 0, dreh), rund=0.0004)
            z += 0.0017
        # die Stimmen über der Trennkarte liegen etwas verdreht, damit man sie als eigene Gruppe sieht
        oben = trenner is not None and i >= trenner
        zettel((x + random.gauss(0, 0.0007) + 0.003 * oben, y + random.gauss(0, 0.0007) - 0.002 * oben, z), dreh + random.gauss(0, 0.012 + 0.02 * oben) + 0.13 * oben)
        z += ZD
    return z


def lage(mitte, w, versatz):
    c, si = math.cos(w), math.sin(w)
    return mitte[0] + c * versatz[0] - si * versatz[1], mitte[1] + si * versatz[0] + c * versatz[1]


def druck(text, groesse, schnitt, mat, mitte, w, versatz, z, seite="CENTER"):
    bpy.ops.object.text_add()
    o = bpy.context.object
    o.data.body, o.data.size, o.data.align_x, o.data.align_y = text, groesse, seite, "CENTER"
    o.data.font = bpy.data.fonts.load(f"/System/Library/Fonts/Supplemental/Arial {schnitt}.ttf", check_existing=True)
    o.data.extrude = 0.00003
    o.scale.y = 1.4  # gegen die flache Sicht gestreckt
    o.data.materials.append(mat)
    o.location, o.rotation_euler = (*lage(mitte, w, versatz), z), (0, 0, w)


def kreuz(mat, mitte, w, versatz, z):
    x, y = lage(mitte, w, versatz)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.0068, minor_radius=0.00042, major_segments=64, minor_segments=8, location=(x, y, z), rotation=(0, 0, w))
    bpy.context.object.scale.z = 0.2
    bpy.context.object.data.materials.append(mat)
    for k in (-1, 1):
        quader("Strich", (0.0125, 0.0011, 0.0001), mat, (x, y, z + 0.0001), (0, 0, w + k * math.pi / 4))


if zustand:
    flaeche("Pult", 1.7, 1.7, holz, (0, 0.1, 0), kachel=1.3)

if zustand == "a":
    raenge()
    m = parlament()
    urne((0, -0.045, 0), 0)
    quader("Stimmzettel", (0.074, 0.0016, 0.052), weiss[3], (0.004, -0.045, 0.139), (0, math.radians(5), 0), rund=0.0004)
    hintergrund(1.45, 3.0, 0.03, 1.5, "bild/saal-1825.jpg")
    lampe("SUN", (-0.75, 0.75, 0.80), (0, 0.2, 0), 3.4, (1.0, 0.86, 0.68), 0.03)
    lampe("AREA", (0.3, 1.0, 1.1), (0, 0.15, 0.1), 16, (0.80, 0.90, 1.0), 1.3)
    lampe("AREA", (0.4, -1.0, 0.8), (0, 0.15, 0.1), 7, (1.0, 0.93, 0.84), 1.0)
    kamera((0.0, -1.34, 0.72), (0.0, 0.24, 0.235), 47, 4.0, (0, 0.10, 0.08))
    punkte = {**{k: (v[0], v[1], v[2] + 0.06) for k, v in m.items()}, "Urne": (0, -0.045, 0.13)}
elif zustand == "b":
    raenge()
    parlament()
    for o in list(bpy.context.collection.objects):
        if not o.name.startswith("Pult") and o.parent is None:
            o.location.y += 0.34
    hintergrund(1.75, 3.0, 0.10, 1.5, "bild/saal-1825.jpg")
    d44, d34, d5 = math.radians(-14), math.radians(9), math.radians(17)
    h44 = stoss(44, 0.050, -0.030, d44, 39)
    h34 = stoss(34, -0.078, 0.065, d34)
    h5 = stoss(5, -0.052, -0.083, d5)
    # Aufdruck liegt auf dem Papier: Trennkarte „39“ (so viele Sitze hat die AfD) und die drei Ergebnisse
    druckfarbe = stoff("Druck", (0.006, 0.006, 0.007), 0.9, Specular_IOR_Level=0.1)
    druck("39", 0.027, "Black", druckfarbe, (0.050, -0.030), d44, (-0.0815, -0.001), 39 * ZD + 0.0018)
    for name, (x, y), w, z in (("Siegmund", (0.053, -0.032), d44 + 0.13, h44), ("Andere", (-0.078, 0.065), d34, h34), ("Enthaltung", (-0.052, -0.083), d5, h5)):
        kreuz(druckfarbe, (x, y), w, (-0.040, 0.0), z + 0.00004)
        druck(name, 0.0135 if len(name) < 12 else 0.0102, "Bold", druckfarbe, (x, y), w, (-0.028, 0.0), z + 0.00004, "LEFT")
    lampe("SUN", (-0.85, 0.35, 0.62), (0, 0, 0), 3.8, (1.0, 0.84, 0.64), 0.02)
    lampe("AREA", (0.5, 0.9, 0.9), (0, 0, 0.05), 9, (0.78, 0.89, 1.0), 1.1)
    lampe("AREA", (0.35, -0.7, 0.35), (0, 0, 0.05), 1.8, (1.0, 0.93, 0.84), 0.6)
    kamera((-0.040, -0.57, 0.250), (-0.004, 0.0, 0.106), 50, 6.5, (0.0, -0.020, 0.06))
    punkte = {"h44": (0.05, -0.03, h44), "h34": (-0.078, 0.065, h34), "h5": (-0.066, -0.075, h5),
              "trenner": (0.05 - 0.08 * math.cos(d44), -0.03 - 0.08 * math.sin(d44), 39 * ZD), "h39r": (0.10, -0.05, 39 * ZD)}

if zustand:
    rendern(ziel, punkte)
