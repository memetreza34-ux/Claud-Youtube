"""Szenen für „Spritpreisdeckel: Warum du kaum sparst“ (Reel 22, EEVEE, lokal und kostenlos).

  blender -b -P blender/spritpreis.py -- <szene> <ordner> <bilder|punkte:letztes> [prozent] [strahlen]
Szenen: nacht, saeule, karte, kurve, cover. Bild 0 = Szenenbeginn, alle Zeiten kommen aus
animationen/src/szenen/reel-22-spritpreisdeckel-zeiten.ts. Vorhandene Bilder werden übersprungen.
„punkte“ rendert nichts, sondern schreibt Bildschirmorte für Beschriftungen nach <ordner>/<szene>.json.
Orange ist nur der Deckel. Höhen sind ausgedacht und im Video als vereinfacht gekennzeichnet.
"""
import json
import math
import random
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import bpy  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402
from gemeinsam import WURZEL, bildstoff, flaeche, kamera, lampe, neu, quader, stoff, welt, zylinder  # noqa: E402

A = sys.argv[sys.argv.index("--") + 1:]
SZENE, ORDNER = A[0], Path(A[1])
PROZENT = int(A[3]) if len(A) > 3 else 100
STRAHLEN = int(A[4]) if len(A) > 4 else 24
s = neu(False, "Medium High Contrast")
s.render.engine = "BLENDER_EEVEE"
s.eevee.taa_render_samples = STRAHLEN
s.eevee.use_raytracing = s.eevee.use_shadows = True
s.eevee.shadow_pool_size = "1024"
s.render.resolution_percentage, s.render.fps = PROZENT, 30
random.seed(7)
R = math.radians
PRIVAT = WURZEL / "animationen/public/reel-22"
TEX = PRIVAT / "tex"
Z = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", (WURZEL / "animationen/src/szenen/reel-22-spritpreisdeckel-zeiten.ts").read_text())}
BEGINN = {"nacht": 0.0, "saeule": Z["seit"] - 0.6, "karte": Z["aber"] - 0.6, "kurve": Z["uebrig"] - 1.05, "cover": 0.0}[SZENE]
JEDES = []  # Funktionen f(bild), laufen vor jedem Bild
PUNKTE = {}  # Name → f() → Weltpunkt


def b(name, plus=0.0):
    """Wortzeit → Bild in dieser Szene."""
    return round((Z[name] + plus - BEGINN) * 30)


def lauf(f, stationen, hart=False):
    """Weicher Wert zwischen Stationen [(bild, wert)]; Werte dürfen Zahlen oder Tupel sein."""
    if f <= stationen[0][0]:
        return stationen[0][1]
    for (f0, a), (f1, e) in zip(stationen, stationen[1:]):
        if f < f1:
            k = (f - f0) / (f1 - f0)
            k = k if hart else k * k * (3 - 2 * k)
            return tuple(x + (y - x) * k for x, y in zip(a, e)) if isinstance(a, tuple) else a + (e - a) * k
    return stationen[-1][1]


def prall(f, ab, von, bis, dauer=14, feder=0.06):
    """Schwere Bewegung: beschleunigt, schlägt an, federt einmal nach."""
    if f <= ab:
        return von
    k = (f - ab) / dauer
    if k < 1:
        return von + (bis - von) * k * k
    n = f - ab - dauer
    return bis + (von - bis) * feder * math.exp(-n / 4) * abs(math.sin(n / 3.0))


# ───────── Stoffe und Werkzeug ─────────
def koernig(m, groesse, staerke, weite=0.01):
    n, l = m.node_tree.nodes, m.node_tree.links
    k, r, h = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeTexNoise"), n.new("ShaderNodeBump")
    r.inputs["Scale"].default_value, r.inputs["Detail"].default_value = groesse, 6
    h.inputs["Strength"].default_value, h.inputs["Distance"].default_value = staerke, weite
    l.new(k.outputs["Object"], r.inputs["Vector"])
    l.new(r.outputs[0], h.inputs["Height"])
    l.new(h.outputs[0], n["Principled BSDF"].inputs["Normal"])
    return m


def leucht(name, farbe, staerke):
    return stoff(name, (0, 0, 0), 0.5, Emission_Color=(*farbe, 1), Emission_Strength=staerke)


def setz(m, feld, wert):
    m.node_tree.nodes["Principled BSDF"].inputs[feld].default_value = (*wert, 1) if isinstance(wert, tuple) else wert


def durch(name, farbe, alpha, leuchten=0.0, rau=0.08):
    """Dünnes Glas: durchsichtig in der Mitte, dicht und glänzend am Rand."""
    m = stoff(name, farbe, rau, Emission_Color=(*farbe, 1), Emission_Strength=leuchten)
    n, l = m.node_tree.nodes, m.node_tree.links
    w, r = n.new("ShaderNodeLayerWeight"), n.new("ShaderNodeMapRange")
    w.inputs[0].default_value = 0.35
    r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = alpha, min(1, alpha + 0.5)
    l.new(w.outputs["Facing"], r.inputs["Value"])
    l.new(r.outputs[0], n["Principled BSDF"].inputs["Alpha"])
    m.surface_render_method = "BLENDED"
    return m


def asphalt():
    """Nasser Asphalt: Körnung mit Pfützen, in denen sich das Licht spiegelt."""
    m = koernig(stoff("Asphalt", (0.012, 0.014, 0.018), 0.5), 9, 0.25, 0.02)
    n, l = m.node_tree.nodes, m.node_tree.links
    k, p, r = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeTexNoise"), n.new("ShaderNodeMapRange")
    p.inputs["Scale"].default_value, p.inputs["Detail"].default_value = 0.55, 3
    for feld, wert in (("From Min", 0.42), ("From Max", 0.60), ("To Min", 0.05), ("To Max", 0.42)):
        r.inputs[feld].default_value = wert
    l.new(k.outputs["Object"], p.inputs["Vector"])
    l.new(p.outputs[0], r.inputs["Value"])
    l.new(r.outputs[0], n["Principled BSDF"].inputs["Roughness"])
    bump = next(q for q in n if q.type == "BUMP")
    st = n.new("ShaderNodeMapRange")
    for feld, wert in (("From Min", 0.45), ("From Max", 0.60), ("To Min", 0.01), ("To Max", 0.35)):
        st.inputs[feld].default_value = wert
    l.new(p.outputs[0], st.inputs["Value"])
    l.new(st.outputs[0], bump.inputs["Strength"])
    return m


def sprit(name, farbe, unten=0.30):
    """Flüssigkeit: unten tief, nach oben heller, mit feinen Schlieren. Farbe über faerben()."""
    m = stoff(name, farbe, 0.10, Coat_Weight=0.6)
    n, l = m.node_tree.nodes, m.node_tree.links
    k, t, r, w, c, h = (n.new("ShaderNode" + q) for q in ("TexCoord", "SeparateXYZ", "MapRange", "TexNoise", "RGB", "HueSaturation"))
    c.name, r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = "Farbe", unten, 1.35
    a = n.new("ShaderNodeMath")
    a.operation = "MULTIPLY_ADD"
    a.inputs[1].default_value, a.inputs[2].default_value = 0.5, -0.25
    w.inputs["Scale"].default_value, w.inputs["Detail"].default_value = 2.2, 3
    e = n.new("ShaderNodeMath")
    l.new(k.outputs["Generated"], t.inputs[0])
    l.new(k.outputs["Object"], w.inputs["Vector"])
    l.new(t.outputs["Z"], r.inputs["Value"])
    l.new(w.outputs[0], a.inputs[0])
    l.new(r.outputs[0], e.inputs[0])
    l.new(a.outputs[0], e.inputs[1])
    l.new(c.outputs[0], h.inputs["Color"])
    l.new(e.outputs[0], h.inputs["Value"])
    for feld in ("Base Color", "Emission Color"):
        l.new(h.outputs[0], n["Principled BSDF"].inputs[feld])
    faerben(m, farbe)
    return m


def faerben(m, farbe):
    m.node_tree.nodes["Farbe"].outputs[0].default_value = (*farbe, 1)


PETROL = (0.010, 0.165, 0.205)
HELL = (0.03, 0.55, 0.66)
ASPHALT = asphalt()
STAHL = koernig(stoff("Stahl", (0.42, 0.44, 0.47), 0.30, 1.0), 40, 0.03, 0.004)
DUNKEL = stoff("Dunkel", (0.018, 0.021, 0.027), 0.45, 0.4)
LACK = stoff("Lack", (0.50, 0.53, 0.56), 0.35, 0.1, Coat_Weight=0.5)
MESSING = koernig(stoff("Messing", (0.55, 0.36, 0.13), 0.28, 1.0), 30, 0.05, 0.004)
ORANGE = (1.0, 0.14, 0.0)
STRICH = leucht("Strich", ORANGE, 1.0)
setz(STRICH, "Specular IOR Level", 0.0)
GLAS = durch("Glas", (0.62, 0.80, 0.86), 0.06)


def leer(name, ort=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    o.location = ort
    bpy.context.collection.objects.link(o)
    return o


def rohr(name, punkte, dicke, mat, rund=False):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", dicke, 6, True
    sp = c.splines.new("BEZIER" if rund else "POLY")
    (sp.bezier_points if rund else sp.points).add(len(punkte) - 1)
    for i, p in enumerate(punkte):
        if rund:
            q = sp.bezier_points[i]
            q.co, q.handle_left_type, q.handle_right_type = p, "AUTO", "AUTO"
        else:
            sp.points[i].co = (*p, 1)
    c.materials.append(mat)
    o = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(o)
    return o


def saeule(name, r, mat, ecken=64):
    """Einheitszylinder mit Fuß im Ursprung, Höhe über scale.z."""
    o = zylinder(name, r, 1, mat, ecken=ecken)
    o.data.transform(__import__("mathutils").Matrix.Translation((0, 0, 0.5)))
    return o


def strich(breite, dicke=0.075, licht=60):
    """Der Deckel: glühender Balken in einer schmalen Stahlfassung, wirft oranges Licht nach unten."""
    o = leer("Deckel")
    for q in (quader("Glut", (breite, dicke * 1.1, dicke), STRICH, rund=dicke * 0.3), quader("Fassung", (breite + 0.05, dicke * 1.5, dicke * 0.5), DUNKEL, (0, 0, dicke * 0.72), rund=0.01)):
        q.parent = o
    l = lampe("AREA", (0, -0.05, -dicke), (0, -0.05, -5), licht, (1.0, 0.30, 0.05), breite, 0.12)
    l.parent = o
    o["licht"] = licht
    return o, l


def fahrt(stationen, mm=40, blende=None, schaerfe=None):
    """Kamera über Stationen (bild, ort, ziel), weich; Schärfe auf dem Ziel oder einem festen Punkt."""
    k = kamera(stationen[0][1], stationen[0][2], mm)
    k.data.clip_start = 0.2
    z = leer("Ziel")
    c = k.constraints.new("TRACK_TO")
    c.target, c.track_axis, c.up_axis = z, "TRACK_NEGATIVE_Z", "UP_Y"
    JEDES.append(lambda f: (setattr(k, "location", lauf(f, [(a, o) for a, o, _ in stationen])), setattr(z, "location", lauf(f, [(a, t) for a, _, t in stationen]))))
    if blende:
        k.data.dof.use_dof, k.data.dof.aperture_fstop, k.data.dof.focus_object = True, blende / 10, z
        if schaerfe:
            q = leer("Schärfe", schaerfe)
            k.data.dof.focus_object = q
    return k


def regen(breite, tiefe, hoehe, anzahl, mitte):
    """Regenfäden als ein Netz, das endlos durchläuft."""
    v, f = [], []
    for _ in range(anzahl):
        x, y, z = random.uniform(-breite, breite) / 2, random.uniform(-tiefe, tiefe) / 2, random.uniform(0, hoehe)
        l, d = random.uniform(0.18, 0.42), random.uniform(0.0025, 0.005)
        n = len(v)
        v += [(x - d, y, z), (x + d, y, z), (x + d + 0.03, y, z + l), (x - d + 0.03, y, z + l)]
        f.append((n, n + 1, n + 2, n + 3))
    me = bpy.data.meshes.new("Regen")
    me.from_pydata(v, [], f)
    m = stoff("Regen", (0.7, 0.8, 0.9), 0.2, Alpha=0.30, Emission_Color=(0.55, 0.68, 0.85, 1), Emission_Strength=0.16)
    m.surface_render_method = "BLENDED"
    me.materials.append(m)
    for i in range(2):
        o = bpy.data.objects.new("Regen", me)
        bpy.context.collection.objects.link(o)
        o.visible_shadow = False
        JEDES.append(lambda f, o=o, i=i: setattr(o, "location", (mitte[0], mitte[1], mitte[2] + i * hoehe - (f * 0.34) % hoehe)))


def tankstelle(klein=False):
    """Tankstelle ohne Marke: Dach mit Lichtfeldern, zwei Zapfsäulen, Verkaufsraum. Ursprung Bodenmitte, Breite 9."""
    o = leer("Tankstelle")
    licht = leucht("Dachlicht", (0.80, 0.93, 1.0), 7.0)
    laden = leucht("Ladenlicht", (1.0, 0.80, 0.52), 1.6)
    t = [quader("Dach", (9.2, 5.4, 0.55), LACK, (0, 0, 4.3), rund=0.05), quader("Dachband", (9.24, 5.44, 0.10), leucht("Dachband", (0.55, 0.80, 0.90), 1.2), (0, 0, 4.16)),
         quader("Insel", (6.6, 1.3, 0.16), stoff("Beton", (0.22, 0.23, 0.24), 0.8), (0, 0, 0.08), rund=0.04)]
    for x in (-3.0, -1.0, 1.0, 3.0):
        for y in (-1.5, 1.3):
            t.append(quader("Lichtfeld", (1.2, 0.8, 0.03), licht, (x, y, 4.01)))
    for x in (-3.4, 3.4):
        t.append(quader("Stütze", (0.34, 0.34, 4.1), STAHL, (x, 0.0, 2.05), rund=0.03))
    for x in (-1.7, 1.7):
        t += [quader("Zapfsäule", (1.0, 0.62, 1.85), LACK, (x, 0, 1.05), rund=0.06), quader("Anzeige", (0.72, 0.02, 0.42), leucht("Anzeige", (0.55, 0.85, 0.95), 1.4), (x, -0.325, 1.58)),
              quader("Sockel", (1.02, 0.64, 0.25), DUNKEL, (x, 0, 0.28), rund=0.03)]
        for d in (-0.32, 0.0, 0.32):
            t.append(quader("Pistole", (0.10, 0.10, 0.34), DUNKEL, (x + d, -0.36, 1.10), (R(16), 0, 0), rund=0.03))
            t.append(rohr("Schlauch", [(x + d, -0.38, 0.98), (x + d + 0.05, -0.56, 0.45), (x + d + 0.02, -0.40, 0.30)], 0.028, DUNKEL, True))
    t += [quader("Laden", (8.4, 2.6, 3.2), stoff("Wand", (0.10, 0.11, 0.13), 0.7), (0, 5.4, 1.6), rund=0.03), quader("Scheibe", (7.2, 0.03, 1.9), laden, (0, 4.08, 1.45))]
    for i in range(6):
        t.append(quader("Sprosse", (0.08, 0.05, 1.95), DUNKEL, (-3.6 + i * 1.44, 4.05, 1.45)))
    for i in range(5):  # Regale und Kasse als Silhouette im Fenster
        t.append(quader("Regal", (0.95, 0.04, random.uniform(0.7, 1.35)), stoff("Regal", (0.05, 0.04, 0.035), 0.9), (-2.88 + i * 1.44, 4.04, 0.95)))
    for q in t:
        q.parent = o
    o["an"] = 1.0
    return o, licht, laden


def bokeh(anzahl, y, breite, hoehe, unten=0.4):
    """Ferne Lichter der Straße, unscharf durch die Kamera."""
    farben = [((1.0, 0.72, 0.42), 5), ((0.70, 0.88, 1.0), 4), ((0.15, 0.62, 0.72), 4), ((0.9, 0.9, 0.85), 3)]
    stoffe = [leucht(f"Fern{i}", f, st) for i, (f, st) in enumerate(farben)]
    for _ in range(anzahl):
        zylinder("Fernlicht", random.uniform(0.05, 0.12), 0.02, random.choice(stoffe), (random.uniform(-breite, breite), y + random.uniform(0, 5), unten + random.uniform(0, hoehe)), (R(90), 0, 0), ecken=20)


# ───────── 1 Nacht: Preistafel, der Deckel kommt herunter ─────────
def preismast(h_tafel=2.55):
    """Zwei Masten als Schiene, dazwischen die Tafel. Der Deckel läuft an den Masten."""
    for x in (-1.42, 1.42):
        quader("Mast", (0.15, 0.20, 8.6), STAHL, (x, 0, 4.3), rund=0.02)
        quader("Nut", (0.05, 0.02, 8.4), DUNKEL, (x, -0.10, 4.3))
    quader("Gehäuse", (2.66, 0.26, 1.72), DUNKEL, (0, 0.02, h_tafel), rund=0.05)
    m = bildstoff("Tafel", TEX / "tafel.png", 0.25)
    n, l = m.node_tree.nodes, m.node_tree.links
    p = n["Principled BSDF"]
    l.new(next(q for q in n if q.type == "TEX_IMAGE").outputs[0], p.inputs["Emission Color"])
    p.inputs["Emission Strength"].default_value = 2.4
    p.inputs["Coat Weight"].default_value = 0.5
    flaeche("Tafel", 2.50, 1.5625, m, (0, -0.118, h_tafel), (R(90), 0, 0))
    return h_tafel + 0.86


def nachtlicht():
    welt((0.035, 0.065, 0.11), 0.35)
    flaeche("Boden", 70, 70, ASPHALT, (0, 20, 0))
    st, licht, laden = tankstelle()
    st.location = (1.7, 8.2, 0)
    st.rotation_euler = (0, 0, R(-10))
    lampe("AREA", (1.7, 7.8, 3.9), (1.7, 7.0, 0), 520, (0.80, 0.92, 1.0), 7.5, 3.5)
    lampe("AREA", (-4.5, -2.5, 6.5), (0, 0, 2.6), 190, (0.45, 0.68, 1.0), 2.2)
    lampe("AREA", (4.5, 2.5, 6.0), (0, 0, 3.4), 260, (0.62, 0.82, 1.0), 1.4)
    bokeh(70, 24, 16, 5)
    return st


def nacht():
    nachtlicht()
    ober = preismast()
    regen(9, 9, 9, 1500, (0, 0, 0))
    d, l = strich(3.1, 0.13, 150)
    spalt = 0.26
    auf = b("spritpreis", -0.02)
    JEDES.append(lambda f: setattr(d, "location", (0, -0.16, prall(f, auf - 19, lauf(f, [(0, ober + 3.5), (auf - 19, ober + 2.9)]), ober + spalt, 19, 0.05))))
    w = b("warum", -0.05)
    sp = lampe("AREA", (0, -0.55, ober + spalt * 0.5), (0, 0.2, ober + spalt * 0.5), 0, (1.0, 0.86, 0.66), 2.6, 0.10)
    JEDES.append(lambda f: setattr(sp.data, "energy", lauf(f, [(w, 0), (w + 8, 30)])))
    PUNKTE["strich"] = lambda: d.location
    fahrt([(0, (0.9, -7.6, 1.15), (0.10, 0, 3.15)), (auf, (0.55, -7.0, 1.35), (0.05, 0, 2.90)), (b("trotzdem"), (0.45, -6.8, 1.50), (0.05, 0, 2.82)), (w, (0.16, -6.5, 2.25), (0.0, 0, 2.80)), (w + 50, (0.05, -6.0, 2.75), (0.0, 0, 2.72))], 38, 5, (0, -0.15, 3.0))


# ───────── 3/4 Säule: woraus der Deckel gemacht ist ─────────
def saeulenszene():
    welt((0.035, 0.065, 0.11), 0.30)
    flaeche("Boden", 60, 60, ASPHALT, (0, 16, 0))
    bokeh(60, 15, 11, 7)
    st, licht, laden = tankstelle()
    st.location, st.rotation_euler = (-1.5, 14, 0), (0, 0, R(8))
    r, fuss = 0.78, 0.62
    zylinder("Fuß", 1.12, 0.34, DUNKEL, (0, 0, 0.17), rund=0.05)
    zylinder("Fußring", 0.98, 0.20, MESSING, (0, 0, 0.44), rund=0.04)
    zylinder("Bodenring", r + 0.08, 0.10, STAHL, (0, 0, 0.57), rund=0.02)
    glas = saeule("Glasrohr", r + 0.05, GLAS)
    glas.location.z, glas.scale.z = fuss, 5.6
    for z in (fuss + 0.02, fuss + 5.58):
        bpy.ops.mesh.primitive_torus_add(major_radius=r + 0.06, minor_radius=0.05, major_segments=96, location=(0, 0, z))
        bpy.context.object.data.materials.append(MESSING)
        bpy.ops.object.shade_smooth()
    for w in (40, 140, 220, 320):  # Haltestangen
        zylinder("Stange", 0.028, 5.6, STAHL, ((r + 0.20) * math.cos(R(w)), (r + 0.20) * math.sin(R(w)), fuss + 2.8))
    for i in range(1, 12):  # Skalenstriche am Glas
        quader("Skala", (0.20 if i % 2 else 0.34, 0.012, 0.016), LACK, (-0.56, -0.64, fuss + i * 0.45), (0, 0, R(-41)))
    # Zapfschlauch
    rohr("Schlauch", [(0.9, 0.1, 0.45), (1.75, -0.1, 0.25), (1.95, -0.15, 1.5), (1.45, -0.1, 2.4), (1.02, -0.05, 2.55)], 0.06, DUNKEL, True)
    quader("Pistole", (0.15, 0.15, 0.62), DUNKEL, (1.08, -0.10, 2.35), (0, R(-20), 0), rund=0.05)
    farben = {"einkauf": PETROL, "aufschlag": (0.62, 0.56, 0.44), "steuer": (0.34, 0.42, 0.62)}
    stoffe = {k: sprit(k, PETROL, 0.30 if k == "einkauf" else 1.33) for k in farben}
    lage = {k: saeule(k, r - 0.02, stoffe[k], 96) for k in farben}
    marke = {"einkauf": b("gross1", -0.05), "aufschlag": b("aufschlag", -0.3), "steuer": b("mehrwert", -0.05)}
    weg, werk, teuer = b("weg", -0.1), b("werktag", -0.35), b("teurer1", -0.15)
    h1 = [(0, 1.15), (weg + 4, 1.15), (weg + 20, 1.78), (b("fester", 0.1), 1.78), (b("fester", 0.1) + 1, 1.78), (werk, 1.78), (werk + 7, 2.28), (werk + 20, 2.28), (werk + 27, 1.42), (werk + 40, 1.42), (werk + 47, 1.80), (teuer, 1.80), (teuer + 26, 2.75)]
    stand = {}

    def schichten(f):
        z = fuss
        fuge = 0.045
        for k, h in (("einkauf", lauf(f, h1)), ("aufschlag", 0.46), ("steuer", 0.38 + 0.11 * lauf(f, h1))):
            an = lauf(f, [(marke[k], 0.0), (marke[k] + 7, 1.0)])
            alle = lauf(f, [(marke["einkauf"] - 4, 0.0), (marke["einkauf"] + 8, 1.0)])
            lage[k].location.z, lage[k].scale.z = z, h
            stand[k] = z + h / 2
            z += h + fuge * alle
            farbe = tuple(x + (y - x) * an for x, y in zip(PETROL, farben[k]))
            faerben(stoffe[k], farbe)
            setz(stoffe[k], "Emission Strength", 0.55 + 1.5 * an * math.exp(-max(0, f - marke[k]) / 9) + 0.25 * an)
        stand["oben"] = z
    JEDES.append(schichten)
    # „Tankrabatt“: ein Messinggewicht drückt die Säule herunter, bis es abgehoben wird
    g = leer("Gewicht")
    for q in (zylinder("Gewicht", 0.66, 0.62, MESSING, (0, 0, 0.33), rund=0.05), zylinder("Kopf", 0.16, 0.20, MESSING, (0, 0, 0.72), rund=0.03), zylinder("Seil", 0.022, 12, STAHL, (0, 0, 6.8))):
        q.parent = g
    JEDES.append(lambda f: setattr(g, "location", (0, 0, stand["oben"] + 0.02 if f < weg else lauf(f, [(weg, fuss + 2.16), (weg + 6, fuss + 2.10), (weg + 40, 9.5)]))))
    PUNKTE["gewicht"] = lambda: g.location + Vector((0, -0.66, 0.33))
    # Der Deckel kommt und liegt danach immer obenauf
    d, l = strich(2.5, 0.12, 120)
    jetzt = b("deckel1", -0.1)
    JEDES.append(lambda f: setattr(d, "location", (0, -0.02, stand["oben"] + 0.075 + prall(f, jetzt - 15, 5.0, 0, 15, 0.02))))
    for k in farben:
        PUNKTE[k] = lambda k=k: Vector((0, -r, stand[k]))
    PUNKTE["strich"] = lambda: d.location
    # feine Blasen steigen in der unteren Schicht auf
    blase = durch("Blase", (0.75, 0.95, 1.0), 0.15, 0.5)
    for _ in range(26):
        w0, r0, t0, g0 = random.uniform(R(200), R(340)), random.uniform(0.70, 0.765), random.random(), random.uniform(0.6, 1.4)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=random.uniform(0.008, 0.022), segments=12, ring_count=8)
        q = bpy.context.object
        q.data.materials.append(blase)
        JEDES.append(lambda f, q=q, w0=w0, r0=r0, t0=t0, g0=g0: setattr(q, "location", (r0 * math.cos(w0) * 1.0, r0 * math.sin(w0) - 0.005, fuss + lauf(f, h1) * ((t0 + f * 0.006 * g0) % 1.0))))
    lampe("AREA", (-3.4, -3.2, 5.6), (0, 0, 2.6), 260, (0.55, 0.78, 1.0), 1.6, 4.5)
    lampe("AREA", (3.2, 1.8, 4.2), (0, 0, 2.4), 300, (1.0, 0.82, 0.60), 0.9, 4.5)
    lampe("AREA", (-2.4, 2.6, 4.2), (0, 0, 2.6), 200, (0.35, 0.80, 0.95), 0.8, 4.0)
    fahrt([(0, (1.5, -9.4, 2.5), (0.15, 0, 1.55)), (weg - 8, (1.2, -8.6, 2.6), (0.12, 0, 1.6)), (b("nur", 0), (0.5, -9.2, 3.2), (0.05, 0, 1.7)), (b("gross1", 0.2), (-0.1, -7.1, 3.2), (0.16, 0, 1.98)), (b("mehrwert", 0.3), (-0.3, -6.9, 3.3), (0.16, 0, 2.05)), (teuer, (-0.5, -7.6, 3.3), (0.25, 0, 2.0)), (teuer + 30, (-0.8, -9.2, 3.5), (0.30, 0, 2.0)), (teuer + 100, (-1.0, -9.0, 3.5), (0.30, 0, 1.95))], 42, 4, (0, -0.6, 2.4))


# ───────── 5–8, 11 Karte: elf Tanks und der Deckel ─────────
HOEHEN = [3.90, 4.00, 4.10, 4.20, 4.30, 4.40, 4.50, 4.65, 4.80, 4.95, 5.55]  # ausgedacht, nach Größe
ORTE = [(390, 112), (270, 262), (200, 480), (418, 372), (112, 192), (400, 655), (92, 362), (258, 150), (466, 240), (170, 592), (276, 655)]
FOLGE = [4, 7, 0, 8, 1, 6, 3, 2, 9, 10, 5]  # Reihenfolge, in der sie aufgehen (Nord nach Süd)


def relief():
    """Deutschland als Platte, Umriss aus der freien Karte von Wikimedia Commons."""
    punkte = json.loads((PRIVAT / "tex/umriss.json").read_text())
    c = bpy.data.curves.new("Relief", "CURVE")
    c.dimensions, c.fill_mode, c.extrude, c.bevel_depth, c.bevel_resolution = "2D", "BOTH", 0.11, 0.025, 2
    for teil in punkte:
        sp = c.splines.new("POLY")
        sp.points.add(len(teil) - 1)
        sp.use_cyclic_u = True
        for q, (x, y) in zip(sp.points, teil):
            q.co = (x, y, 0, 1)
    c.materials.append(koernig(stoff("Relief", (0.050, 0.068, 0.085), 0.42, 0.55), 5, 0.10, 0.03))
    o = bpy.data.objects.new("Relief", c)
    bpy.context.collection.objects.link(o)
    rand = bpy.data.objects.new("Rand", c.copy())
    rand.data.fill_mode, rand.data.extrude, rand.data.bevel_depth = "NONE", 0.0, 0.022
    rand.data.dimensions = "3D"
    rand.data.materials.clear()
    m = leucht("Randlicht", HELL, 1.2)
    rand.data.materials.append(m)
    rand.location.z = 0.14
    bpy.context.collection.objects.link(rand)
    rand.parent = o
    return o, m


def karte():
    welt((0.03, 0.06, 0.10), 0.22)
    flaeche("Boden", 80, 80, stoff("Boden", (0.008, 0.011, 0.015), 0.16), (0, 20, -0.14))
    plan, rand = relief()
    bodenlicht = lampe("AREA", (0, -2, 7), (0, -2, 0), 160, (0.10, 0.55, 0.68), 9.0)
    bodenlicht.data.specular_factor = 0
    ohne_boden = bpy.data.collections.new("Ohne Boden")
    mass = 11.0 / 800.5
    xy = [((x - 296) * mass, (400 - y) * mass) for x, y in ORTE]
    elf, ordnen, schnitt, nein = b("elf", -0.1), b("welcher", -0.1), b("durchschnitt", 0), b("nein", -0.02)
    raus, drei, schicht = b("faellt", -0.12), b("drei", -0.15), b("drei", 1.75)
    tief, absicht, zu = b("richtet", 0.5), b("verhindern", -0.5), b("draufzahlen", -0.3)
    heb = b("hoeher", -0.45)
    YR = -7.0
    tanks = []
    for i, h in enumerate(HOEHEN):
        o = leer(f"Tank{i}")
        m = sprit(f"Sprit{i}", PETROL)
        r = 0.245
        fl = saeule("Sprit", r - 0.015, m)
        fl.scale.z = h
        gl = saeule("Hülle", r + 0.012, GLAS)
        gl.scale.z = h
        t = [fl, gl, zylinder("Sockel", r + 0.05, 0.16, STAHL, (0, 0, 0.02), rund=0.02), zylinder("Kranz", r + 0.028, 0.06, STAHL, (0, 0, h - 0.02), rund=0.012)]
        for j in range(1, int(h / 1.05) + 1):
            if j * 1.05 < h - 0.3:
                t.append(zylinder("Reif", r + 0.02, 0.028, STAHL, (0, 0, j * 1.05)))
        m2 = stoff(f"Aufschlag{i}", (0.62, 0.56, 0.44), 0.15, Coat_Weight=0.5, Emission_Color=(0.62, 0.56, 0.44, 1), Emission_Strength=0.18)
        m3 = stoff(f"Steuer{i}", (0.34, 0.42, 0.62), 0.15, Coat_Weight=0.5, Emission_Color=(0.34, 0.42, 0.62, 1), Emission_Strength=0.18)
        a2, a3 = saeule("Aufschlag", r - 0.005, m2), saeule("Steuer", r - 0.005, m3)
        t += [a2, a3]
        for q in t:
            q.parent = o
        tanks.append((o, m, m2, m3, a2, a3, h))
    S2, S3 = 0.36, 0.46
    oben = [h + S2 + S3 + 0.05 for h in HOEHEN]
    DECKEL = sum(oben[7:10]) / 3
    MITTE = sum(HOEHEN) / 11
    reihe = [((i - 5) * 0.63, YR) for i in range(11)]

    def stelle(f):
        for i, (o, m, m2, m3, a2, a3, h) in enumerate(tanks):
            auf = elf + FOLGE.index(i) * 3
            wach = 0.0 if f < auf else min(1.12, (f - auf) / 7 * 1.12) if f < auf + 7 else lauf(f, [(auf + 7, 1.12), (auf + 12, 1.0)])
            los = ordnen + i * 1.2
            k = lauf(f, [(los, 0.0), (los + 24, 1.0)])
            (x0, y0), (x1, y1) = xy[i], reihe[i]
            o.location = (x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 0.14 * (1 - k) + 1.6 * math.sin(math.pi * k) * (1 - abs(i - 5) / 12))
            o.scale = (1, 1, max(0.001, wach * (0.46 + 0.54 * k)))
            if i == 10:  # der teuerste Tank kippt aus der Reihe und ist danach weg
                n = max(0.0, min(1.0, (f - raus - 7) / 21))
                o.rotation_euler = (0, R(96) * n ** 2.4, 0)
                o.location.x += 0.5 * n
                o.location.z -= 40 if f > raus + 31 else 0
            o.hide_render = f < auf
            hell = 0.55 * math.exp(-max(0, f - auf) / 10) + lauf(f, [(ordnen, 0.5), (ordnen + 30, 0.2)])
            farbe = PETROL
            if i == 10 and f >= raus:
                aus = lauf(f, [(raus, 0), (raus + 3, 0.9), (raus + 5, 0.3), (raus + 9, 1)], True)
                hell, farbe = 0.2 * (1 - aus), tuple(c * (1 - 0.9 * aus) + 0.012 * aus for c in PETROL)
            if i in (7, 8, 9):
                an = drei + (9 - i) * 7
                hell += lauf(f, [(an - 1, 0), (an + 2, 1.5), (an + 14, 0.75), (tief + 20, 0.75), (tief + 50, 0.12)], True)
            elif i != 10:
                hell *= lauf(f, [(drei - 4, 1.0), (drei + 8, 0.35), (tief, 0.35), (tief + 30, 1.5)])
            faerben(m, farbe)
            setz(m, "Emission Strength", hell * 2.6)
            sk = schicht + i * 1.0
            k2, k3 = lauf(f, [(sk, 0.001), (sk + 12, 1.0)]), lauf(f, [(sk + 7, 0.001), (sk + 20, 1.0)])
            a2.location.z, a2.scale.z = h + 0.02, S2 * k2
            a3.location.z, a3.scale.z = h + 0.045 + S2 * k2, S3 * k3
            a2.hide_render, a3.hide_render = f < sk, f < sk + 7
            dunkel = 0.12 if i == 10 else 1.0
            setz(m2, "Emission Strength", 0.16 * dunkel)
            setz(m3, "Emission Strength", 0.16 * dunkel)
            if i == 10:
                setz(m2, "Base Color", (0.10, 0.09, 0.075))
                setz(m3, "Base Color", (0.06, 0.07, 0.10))
    JEDES.append(stelle)
    # Blick auf den billigen Tank: die anderen treten zurück, der Abstand zum Deckel bleibt leer
    da = b("billigen", -0.02)

    def abstand(f):
        ruhe = lauf(f, [(da - 4, 1.0), (da + 10, 0.42)]) if f < b("absicht", 0.6) else 1.0
        for i, (o, m, m2, m3, a2, a3, h) in enumerate(tanks[:10]):
            if i != 1 and f >= da - 4:
                faerben(m, tuple(c * ruhe for c in PETROL))
                setz(m2, "Base Color", tuple(c * ruhe for c in (0.62, 0.56, 0.44)))
                setz(m3, "Base Color", tuple(c * ruhe for c in (0.34, 0.42, 0.62)))
    JEDES.append(abstand)
    # Karte kippt als Kulisse hinter die Reihe
    JEDES.append(lambda f: (setattr(plan, "rotation_euler", (R(90) * lauf(f, [(ordnen, 0.0), (ordnen + 34, 0.94)]), 0, 0)), setattr(plan, "location", (0, lauf(f, [(ordnen, 0.0), (ordnen + 34, -1.0)]), lauf(f, [(ordnen, 0.0), (ordnen + 34, 4.2)]))),
                            setz(rand, "Emission Strength", lauf(f, [(0, 0.0), (18, 2.2), (ordnen, 1.4), (ordnen + 30, 0.35), (tief, 0.35), (tief + 30, 0.10)]))))
    # Deckel: Durchschnitt (falsch), dann Mitte der drei, dann mit den Schichten nach oben
    d, l = strich(7.1, 0.085, 130)
    l.data.specular_factor = 0.15
    mitte3 = sum(HOEHEN[7:10]) / 3
    rast = drei + 26
    hz = [(schnitt - 8, 7.6), (schnitt + 8, MITTE), (nein + 2, MITTE), (nein + 16, 7.4), (rast, 7.4), (rast + 9, mitte3 - 0.05), (rast + 12, mitte3), (schicht + 8, mitte3), (schicht + 32, DECKEL), (zu - 12, DECKEL), (zu + 6, DECKEL - 0.95), (heb, DECKEL - 0.95), (heb + 16, DECKEL)]
    JEDES.append(lambda f: (setattr(d, "location", (0, YR - 0.34, lauf(f, hz))), setattr(l.data, "energy", lauf(f, [(schnitt - 8, 0), (schnitt, 90), (nein, 90), (nein + 3, 0), (rast, 0), (rast + 8, 130)])),
                            setz(STRICH, "Emission Strength", lauf(f, [(schnitt - 8, 0.0), (schnitt, 1.0), (nein, 1.0), (nein + 2, 0.2), (nein + 4, 0.9), (nein + 6, 0.0), (rast - 4, 0.0), (rast - 3, 1.0)], True)),
                            [setattr(q, "hide_render", f < schnitt - 8 or nein + 6 < f < rast - 3) for q in d.children]))
    # Zwei kleine Tankstellen auf Konsolen: eine an einem niedrigen, eine an einem hohen Tank
    lampen = []
    for i in (1, 9):
        st, li, la = tankstelle()
        k = 0.118
        st.scale = (k, k, k)
        x, hoch = reihe[i][0], 0.44 if i == 1 else 0.28  # über dem Untertitelband
        st.location = (x, YR - 0.92, 3.05 + hoch)
        pl = zylinder("Konsole", 0.62, 0.07, STAHL, (x, YR - 0.86, 3.01 + hoch), rund=0.015)
        ar = quader("Arm", (0.10, 0.62, 0.08), STAHL, (x, YR - 0.45, 2.94 + hoch), rund=0.01)
        gl = lampe("POINT", (x, YR - 1.02, 3.47 + hoch), (x, YR, 3), 9, (0.85, 0.93, 1.0), 0.12)
        gl.data.use_shadow = False
        lampen.append((i, st, li, la, gl, pl, ar))

    def kleine(f):
        for i, st, li, la, gl, pl, ar in lampen:
            an = 1.0
            if i == 9:  # Deckel zu tief: das Licht flackert und geht aus, später wieder an
                an = lauf(f, [(zu + 2, 1), (zu + 4, 0.25), (zu + 7, 0.9), (zu + 10, 0.1), (zu + 13, 0.5), (zu + 17, 0), (heb + 10, 0), (heb + 12, 0.8), (heb + 14, 0.2), (heb + 18, 1)], True)
            da = f >= tief - 12
            for q in (*st.children, pl, ar, gl):
                q.hide_render = not da
            setz(li, "Emission Strength", 7.0 * an)
            setz(la, "Emission Strength", 2.0 * an)
            gl.data.energy = 9 * an
            for q in st.children:
                for mt in q.data.materials:
                    if mt and mt.name.startswith(("Dachband", "Anzeige")):
                        setz(mt, "Emission Strength", 1.3 * an)
    JEDES.append(kleine)
    # Möglicher Anstieg: blasse Umrisse über den niedrigen Tanks, sie verblassen wieder
    gz = leucht("Umriss", (0.80, 0.93, 1.0), 1.5)
    wach, weg_ = b("orientieren", -0.5), b("niemand", -1.35)
    geister = []
    for i in range(3):
        q = leer("Umriss")
        q.location = (*reihe[i], oben[i] + 0.02)
        for w in range(10):
            st_ = saeule("Umrissstab", 0.008, gz, 8)
            st_.location = (0.25 * math.cos(R(w * 36 + 18)), 0.25 * math.sin(R(w * 36 + 18)), 0)
            st_.parent = q
        bpy.ops.mesh.primitive_torus_add(major_radius=0.25, minor_radius=0.014, major_segments=64, minor_segments=8, location=(*reihe[i], oben[i]))
        ring = bpy.context.object
        ring.data.materials.append(gz)
        geister.append((i, q, ring))

    def umriss(f):
        g = lauf(f, [(weg_, 1.0), (weg_ + 20, 0.15)]) * (1 - 0.35 * (f > weg_ + 8) * (0.5 + 0.5 * math.sin(f * 0.9)))
        setz(gz, "Emission Strength", 1.5 * g)
        for i, q, ring in geister:
            k = lauf(f, [(wach + i * 4, 0.0), (b("sogar", 0) + i * 3, 1.0)])
            for teil in (ring, *q.children):
                teil.hide_render = k <= 0
            q.scale.z = max(0.001, (DECKEL - 0.06 - oben[i]) * k)
            ring.location.z = oben[i] + (DECKEL - 0.06 - oben[i]) * k
    JEDES.append(umriss)
    # Licht im Spalt, wenn die Kamera beim billigen Tank steht
    sp = lampe("AREA", (reihe[1][0], YR - 1.3, (oben[1] + DECKEL) / 2), (reihe[1][0], YR, (oben[1] + DECKEL) / 2), 0, (1.0, 0.90, 0.74), 1.6, 0.5)
    JEDES.append(lambda f: setattr(sp.data, "energy", lauf(f, [(b("billigen", -0.3), 0), (b("billigen", 0.3), 26), (absicht, 26), (absicht + 10, 0), (b("auch", 0), 0), (b("auch", 0.4), 18)])))
    PUNKTE.update({"deckel": lambda: d.location, "links": lambda: Vector((reihe[1][0] + 0.3, YR - 0.34, d.location.z)), "billig": lambda: Vector((reihe[1][0], YR - 0.25, oben[1])), "vierter": lambda: Vector((reihe[3][0], YR, oben[3])), "hoechster": lambda: Vector((reihe[10][0], YR, HOEHEN[10])), "drei": lambda: Vector((reihe[8][0], YR, HOEHEN[9]))})
    for q in (lampe("AREA", (-7, -9, 11), (0, -3, 1), 1100, (0.50, 0.74, 1.0), 4.0), lampe("AREA", (7, 3, 9), (0, -5, 2), 1000, (1.0, 0.84, 0.64), 2.5), lampe("AREA", (0, -17, 6), (0, -7, 3), 300, (0.72, 0.86, 1.0), 6.0, 2.0)):
        q.light_linking.receiver_collection = ohne_boden
    vorn = (0.0, YR - 15.6, 4.6)
    X1, X9 = reihe[1][0], reihe[9][0]
    fahrt([(0, (0.0, -12.6, 16.2), (0.1, -1.9, 0.0)), (elf + 20, (0.0, -13.0, 15.4), (0.1, -1.6, 0.2)), (ordnen + 4, (0.2, -13.4, 14.8), (0.1, -1.6, 0.3)), (ordnen + 40, vorn, (0, YR, 2.0)), (nein, (0.25, YR - 15.0, 4.7), (0.1, YR, 2.1)), (raus + 14, (0.9, YR - 14.2, 4.9), (0.35, YR, 2.35)), (drei - 8, (0.8, YR - 13.0, 4.8), (0.3, YR, 2.6)), (drei + 16, (1.5, YR - 8.3, 4.7), (1.35, YR, 3.95)), (schicht - 6, (1.4, YR - 8.0, 4.7), (1.3, YR, 3.95)), (schicht + 34, (-0.3, YR - 12.9, 4.6), (-0.3, YR, 2.9)),
           (b("billigen", -0.1), (X1 + 0.9, YR - 6.3, 4.35), (X1 + 0.32, YR, 4.0)), (absicht - 6, (X1 + 0.6, YR - 5.9, 4.3), (X1 + 0.28, YR, 4.05)), (absicht + 26, (X9 - 1.0, YR - 6.4, 4.3), (X9 - 0.34, YR, 4.05)), (zu + 4, (X9 - 0.95, YR - 6.2, 4.25), (X9 - 0.34, YR, 4.0)), (heb - 8, (X9 - 0.55, YR - 5.6, 4.1), (X9 - 0.24, YR, 3.95)), (heb + 50, (X9 - 0.7, YR - 6.3, 4.3), (X9 - 0.30, YR, 4.05)),
           (b("auch", -1.2), (-1.5, YR - 6.3, 4.1), (-2.15, YR, 4.15)), (b("liegt", 0), (-1.9, YR - 5.8, 4.2), (-2.2, YR, 4.2)), (b("niemand", 1.5), (-2.4, YR - 5.4, 4.3), (-2.3, YR, 4.25))], 40, 6)


# ───────── 9/10 Kurve und Münzen ─────────
def muenze(name="2"):
    """Zweifarbige Münze mit Rand und Ziffer, ohne Länderseite."""
    gold, silber = koernig(stoff("Münzgold", (0.60, 0.42, 0.16), 0.30, 1.0), 40, 0.12, 0.003), koernig(stoff("Münzsilber", (0.60, 0.61, 0.62), 0.28, 1.0), 40, 0.12, 0.003)
    o = leer("Münze")
    ring, kern, rand = zylinder("Außen", 0.60, 0.10, silber, rund=0.012, ecken=96), zylinder("Kern", 0.43, 0.108, gold, rund=0.008, ecken=96), None
    bpy.ops.mesh.primitive_torus_add(major_radius=0.575, minor_radius=0.022, major_segments=96, minor_segments=10, location=(0, 0, 0.05))
    rand = bpy.context.object
    rand.data.materials.append(silber)
    bpy.ops.object.shade_smooth()
    teile = [ring, kern, rand]
    dunkel = stoff("Prägung", (0.13, 0.075, 0.02), 0.45, 0.8)
    for text, groesse, x, y in ((name, 0.74, -0.12, 0.0), ("EURO", 0.17, 0.20, -0.02)):
        bpy.ops.object.text_add(location=(x, y, 0.052))
        t = bpy.context.object
        t.data.body, t.data.size, t.data.extrude, t.data.bevel_depth, t.data.align_x, t.data.align_y = text, groesse, 0.010, 0.003, "CENTER", "CENTER"
        t.data.materials.append(dunkel)
        teile.append(t)
    for q in teile:
        q.parent = o
    return o


def kurve():
    welt((0.03, 0.06, 0.10), 0.25)
    flaeche("Boden", 60, 60, ASPHALT, (0, 16, 0))
    DK, B = 5.15, 2.95
    zeichne, spitze, fort = 3, b("sonst", -0.1), b("abseits", -0.15)

    def preis(u):
        wert = 3.95 + 0.42 * math.sin(u * 9.5 + 0.6) + 0.20 * math.sin(u * 23 + 1.0)
        return wert + 2.25 * math.exp(-((u - 0.70) / 0.052) ** 2)
    us = [i / 400 for i in range(401)]
    pts = [(-B + 2 * B * u, 0, preis(u)) for u in us]
    licht, tot = leucht("Preislicht", (0.10, 0.72, 0.86), 4.2), leucht("Spitze", (0.75, 0.92, 1.0), 3.2)
    drin = [(x, y, min(z, DK - 0.09)) for x, y, z in pts]
    k = rohr("Preis", drin, 0.042, licht)
    k.data.bevel_factor_mapping_end = "SPLINE"
    JEDES.append(lambda f: setattr(k.data, "bevel_factor_end", lauf(f, [(zeichne, 0.0), (spitze - 8, 0.62), (spitze + 12, 0.78), (spitze + 40, 1.0)])))
    # Glasfläche unter der Kurve gibt ihr Gewicht
    v, fl = [], []
    for x, y, z in drin:
        v += [(x, 0.03, 0.25), (x, 0.03, z)]
    fl = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(400)]
    flm = stoff("Fläche", (0.01, 0.10, 0.13), 0.2, Alpha=0.42, Emission_Color=(*HELL, 1), Emission_Strength=0.10)
    flm.surface_render_method = "BLENDED"
    me = bpy.data.meshes.new("Fläche")
    me.from_pydata(v, [], fl)
    me.materials.append(flm)
    wand = bpy.data.objects.new("Fläche", me)
    bpy.context.collection.objects.link(wand)
    ganz = [v.co.copy() for v in me.vertices]

    def fuellen(f):
        n = int(k.data.bevel_factor_end * 400)
        for i in range(401):
            j = min(i, n)
            me.vertices[2 * i].co, me.vertices[2 * i + 1].co = ganz[2 * j], ganz[2 * j + 1]
    JEDES.append(fuellen)
    JEDES.append(lambda f: (setz(licht, "Emission Strength", 4.2 * lauf(f, [(fort - 4, 1), (fort + 14, 0.0)])), setz(flm, "Emission Strength", 0.10 * lauf(f, [(fort - 4, 1), (fort + 14, 0)])), [setattr(q, "hide_render", f > fort + 14) for q in (k, wand)]))
    kappe = [p for p in pts if p[2] >= DK + 0.05]
    mx, mz = sum(p[0] for p in kappe) / len(kappe), DK
    sk = rohr("Spitze", [(x - mx, y, z - mz) for x, y, z in kappe], 0.042, tot)
    sv = [(x - mx, 0.02, z - mz) for x, y, z in kappe]
    sf = bpy.data.meshes.new("Spitzenfläche")
    sf.from_pydata(sv, [], [tuple(range(len(sv)))])
    sf.materials.append(leucht("Spitzenlicht", (0.45, 0.85, 1.0), 0.55))
    voll = bpy.data.objects.new("Spitzenfläche", sf)
    bpy.context.collection.objects.link(voll)
    voll.parent = sk

    def kappen(f):
        """Die gekappte Spitze löst sich, fällt nach vorn und wird dort zur ersten Münze."""
        n = lauf(f, [(fort - 15, 0.0), (fort + 8, 1.0)])
        oben_ = Vector((mx, 0, mz + 0.14 * lauf(f, [(spitze + 6, 0), (spitze + 12, 1)])))
        ziel = Vector((-0.92, -7.10, 0.45))
        sk.location = oben_ + (ziel - oben_) * n + Vector((0, 0, 1.5 * math.sin(math.pi * n)))
        sk.scale = [1 - 0.5 * n] * 3
        sk.hide_render = f < spitze - 1 or f > fort + 8
        voll.hide_render = f < spitze + 8 or f > fort + 8
        sk.data.bevel_factor_end = lauf(f, [(spitze - 1, 0.0), (spitze + 8, 1.0)])
    JEDES.append(kappen)
    d, l = strich(7.4, 0.11, 130)
    JEDES.append(lambda f: setattr(d, "location", (0, -0.02, DK + lauf(f, [(0, 0.5), (16, 0)]))))
    PUNKTE["deckel"] = lambda: Vector((0, 0, DK))
    PUNKTE["spitze"] = lambda: Vector((mx, 0, mz + 0.8))
    # Jahreskalender und Münzen stehen vorn auf dem Asphalt, zunächst im Dunkeln
    KY = -7.0
    kal = leer("Kalender", (0, KY + 1.15, 0))
    kal.scale = (0.72, 0.72, 0.72)
    JEDES.append(lambda f: [setattr(q, "hide_render", f < fort - 6) for q in kal.children])
    kal.rotation_euler = (R(-9), 0, R(4))
    for q in (quader("Kalenderplatte", (3.5, 0.07, 3.04), LACK, (0, 0.045, 1.55), rund=0.02), flaeche("Kalenderblatt", 3.4, 2.94, bildstoff("Kalenderdruck", TEX / "kalender.png", 0.6), (0, 0.002, 1.55), (R(90), 0, 0)),
              quader("Fuß", (0.10, 1.1, 0.06), STAHL, (-1.2, 0.5, 0.05)), quader("Fuß", (0.10, 1.1, 0.06), STAHL, (1.2, 0.5, 0.05))):
        q.parent = kal
    faelle = [(fort + 10, (-0.92, KY - 0.10, 0.055), (0, 0, R(14))), (b("achthundert", 0.1), (0.02, KY - 0.36, 0.055), (0, 0, R(-9))), (b("sechs", 0.0), (-0.42, KY + 0.10, 0.165), (R(5), R(-4), R(28)))]
    for f0, ort, dreh in faelle:
        m = muenze()

        def fall(f, m=m, f0=f0, ort=ort, dreh=dreh):
            n = f - f0
            h = 5.0 * max(0, -n / 12) ** 2 if n < 0 else 0.34 * abs(math.sin(n / 4.2)) * math.exp(-n / 5)
            kipp = max(0, -n / 12) * 2.4 if n < 0 else 0.35 * math.sin(n / 2.6) * math.exp(-n / 6)
            m.location = (ort[0], ort[1], ort[2] + h)
            m.rotation_euler = (dreh[0] + kipp, dreh[1] + kipp * 0.6, dreh[2] + kipp * 0.3)
            for q in m.children:
                q.hide_render = n < (-3 if f0 == fort + 10 else -14)
        JEDES.append(fall)
    # die vierte rollt herein und bleibt auf der Kante stehen: 6 bis 8 Euro
    m4, r4 = muenze(), b("acht", 0.12)

    def rollt(f):
        k4 = lauf(f, [(r4 - 20, 0.0), (r4, 1.0)])
        x = 3.7 - 2.75 * k4
        m4.location = (x, KY + 0.02, 0.60)
        m4.rotation_mode = "YXZ"
        m4.rotation_euler = (R(90 - 15 * lauf(f, [(r4 - 12, 0), (r4 + 6, 1)])), (x - 0.95) / 0.60 - 0.06 * math.sin((f - r4) / 4) * math.exp(-max(0, f - r4) / 9), R(-16))
        for q in m4.children:
            q.hide_render = f < r4 - 21
    JEDES.append(rollt)
    zg = [(0, 0), (fort - 6, 0), (fort + 14, 1)]
    for ort, ziel, w, farbe, g in (((-3.2, KY - 3.4, 4.6), (-0.1, KY, 0.5), 330, (1.0, 0.88, 0.70), 1.1), ((3.4, KY + 0.4, 2.8), (0, KY - 0.4, 0.4), 170, (0.55, 0.80, 1.0), 1.0), ((1.4, KY - 5.2, 1.5), (0.6, KY, 0.5), 150, (1.0, 0.94, 0.84), 2.6), ((1.9, KY - 4.0, 4.4), (0.95, KY, 0.6), 210, (1.0, 0.90, 0.74), 1.6)):
        q = lampe("AREA", ort, ziel, 0, farbe, g)
        JEDES.append(lambda f, q=q, w=w: setattr(q.data, "energy", w * lauf(f, zg)))
    ja = b("ganzen", -0.1)
    schein = lampe("SPOT", (0, KY - 4.6, 3.0), (-1.5, KY + 1.1, 1.6), 0, (1.0, 0.92, 0.78), 0.1)
    schein.data.spot_size, schein.data.spot_blend = R(26), 0.9
    JEDES.append(lambda f: (setattr(schein.data, "energy", lauf(f, [(ja - 4, 0), (ja + 6, 520), (ja + 60, 520)])), setattr(schein, "rotation_euler", (Vector((lauf(f, [(ja, -1.6), (ja + 34, 1.4)]), KY + 1.15, 1.7)) - schein.location).to_track_quat("-Z", "Y").to_euler())))
    lampe("AREA", (-5, -4, 7), (0, 0, 4), 120, (0.5, 0.74, 1.0), 3.0)
    fahrt([(0, (-0.9, -14.6, 4.1), (0.0, 0, 3.55)), (spitze, (0.1, -13.6, 4.3), (0.15, 0, 3.75)), (fort - 10, (0.5, -13.2, 4.4), (0.25, 0, 3.75)), (fort + 16, (0.35, KY - 6.9, 3.5), (0.05, KY, 0.66)), (ja, (0.1, KY - 6.2, 3.2), (0.05, KY, 0.68)), (ja + 80, (0.0, KY - 6.5, 3.0), (0.0, KY, 0.74))], 40, 7)


# ───────── Cover ─────────
def cover():
    nachtlicht()
    ober = preismast()
    regen(9, 9, 9, 1100, (0, 0, 0))
    d, l = strich(3.1, 0.15, 190)
    d.location = (0, -0.16, ober + 0.26)
    fahrt([(0, (0.55, -6.3, 1.9), (0.0, 0, 3.25))], 38, 5, (0, -0.15, 3.0))


SZENEN = {"cover": cover, "nacht": nacht, "saeule": saeulenszene, "karte": karte, "kurve": kurve}
SZENEN[SZENE]()
if "Ohne Boden" in bpy.data.collections:  # große Lampen sollen sich nicht im glatten Boden spiegeln
    for q in s.objects:
        if q.type in ("MESH", "CURVE") and q.name != "Boden":
            bpy.data.collections["Ohne Boden"].objects.link(q)


def stell(f):
    s.frame_set(f)
    for g in JEDES:
        g(f)
    bpy.context.view_layer.update()


ORDNER.mkdir(parents=True, exist_ok=True)
if A[2].startswith("punkte"):
    letzte, aus = int(A[2].split(":")[1]), {k: [] for k in PUNKTE}
    for f in range(0, letzte + 1, 3):
        stell(f)
        for k, p in PUNKTE.items():
            c = world_to_camera_view(s, s.camera, Vector(p()))
            aus[k].append([round(c.x * 1080), round((1 - c.y) * 1920)])
    (ORDNER / f"{SZENE}.json").write_text(json.dumps(aus, separators=(",", ":")))
    sys.exit()
# Nachbearbeitung: sanfter Lichthof um den Deckel, Entrauschen nur bei der Probe
ng = bpy.data.node_groups.new("Nachbearbeitung", "CompositorNodeTree")
ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
s.compositing_node_group, s.render.use_compositing = ng, True
rl, gl, ra = ng.nodes.new("CompositorNodeRLayers"), ng.nodes.new("CompositorNodeGlare"), ng.nodes.new("NodeGroupOutput")
gl.inputs["Type"].default_value = "Bloom"
for feld, wert in (("Threshold", 0.85), ("Strength", 0.32), ("Size", 0.45)):
    gl.inputs[feld].default_value = wert
ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
ng.links.new(gl.outputs[0], ra.inputs[0])
bilder = []
for t in A[2].split(","):
    t, _, schritt = t.partition("/")
    a, _, e = t.partition("-")
    bilder += range(int(a), int(e or a) + 1, int(schritt or 1))
for f in bilder:
    z = ORDNER / f"{f:04d}.png"
    if z.exists() and z.stat().st_size > 1000:
        continue
    stell(f)
    s.render.filepath = str(z)
    bpy.ops.render.render(write_still=True)
