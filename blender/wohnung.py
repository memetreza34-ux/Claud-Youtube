"""Modellwohnung für „Was ein Rauchmelder über dich verrät“ (EEVEE, lokal und kostenlos).

  blender -b -P blender/wohnung.py -- <szene> <ordner> <bilder> [prozent] [strahlen]
Szenen: decke, schlaf, kueche, wohnen, heizung, thermostat, flur. Bilder: 0-120 | 30,60. Vorhandene Bilder werden übersprungen,
nach einer Änderung einen neuen Ordner nehmen. Alles Modell, kein Nachbau des echten Geräts.
"""
import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import bpy  # noqa: E402
from gemeinsam import bildstoff, flaeche, kamera, lampe, neu, quader, stoff, welt, zylinder  # noqa: E402

A = sys.argv[sys.argv.index("--") + 1:]
SZENE, ORDNER = A[0], Path(A[1])
PROZENT = int(A[3]) if len(A) > 3 else 100
STRAHLEN = int(A[4]) if len(A) > 4 else 48
s = neu(False, "Medium High Contrast")
s.render.engine = "BLENDER_EEVEE"
s.eevee.taa_render_samples = STRAHLEN
s.eevee.use_raytracing = True
s.eevee.use_shadows = True
s.eevee.shadow_ray_count, s.eevee.shadow_step_count = 3, 8
s.eevee.ray_tracing_options.use_denoise = True
s.render.resolution_percentage = PROZENT
s.render.fps = 30
random.seed(4)
R = math.radians
B, T, H = 3.3, 2.9, 2.45  # Raum: Breite, Tiefe, Höhe


# ───────── Stoffe ─────────
def koernig(m, groesse, staerke, weite=0.004):
    """Feine Oberfläche: Rauschen als Höhe, damit Putz und Stoff nicht wie Plastik wirken."""
    n, l = m.node_tree.nodes, m.node_tree.links
    k = n.new("ShaderNodeTexCoord")
    r = n.new("ShaderNodeTexNoise")
    r.inputs["Scale"].default_value = groesse
    r.inputs["Detail"].default_value = 6
    b = n.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = staerke
    b.inputs["Distance"].default_value = weite
    l.new(k.outputs["Object"], r.inputs["Vector"])
    l.new(r.outputs[0], b.inputs["Height"])
    l.new(b.outputs[0], n["Principled BSDF"].inputs["Normal"])
    return m


WAND = koernig(stoff("Wand", (0.60, 0.56, 0.49), 0.9), 60, 0.12)
WAND2 = koernig(stoff("Wand dunkel", (0.12, 0.20, 0.22), 0.9), 60, 0.12)
DECKE = koernig(stoff("Decke", (0.72, 0.69, 0.63), 0.95), 45, 0.7, 0.006)
WEISS = stoff("Lack", (0.80, 0.78, 0.73), 0.35)
PLASTIK = stoff("Gehäuse", (0.86, 0.85, 0.82), 0.32)
DUNKEL = stoff("Dunkel", (0.02, 0.022, 0.026), 0.5)
STAHL = stoff("Stahl", (0.62, 0.63, 0.65), 0.28, 1.0)
HOLZ = bildstoff("Holz", "tex/w002c.png", 0.45, "tex/w002r.png", "tex/w002n.png", 1.0, ton=(0.95, 0.66, 0.42))
NUSS = bildstoff("Nuss", "tex/w002c.png", 0.45, "tex/w002r.png", "tex/w002n.png", 1.0, ton=(0.48, 0.27, 0.15))
BODEN = bildstoff("Boden", "tex/w002c.png", 0.4, "tex/w002r.png", "tex/w002n.png", 2.2, ton=(0.62, 0.40, 0.25))
ORANGE = stoff("Band", (1.0, 0.24, 0.02), 0.4)
FILZ = koernig(stoff("Filz", (0.018, 0.017, 0.018), 0.95), 220, 0.6, 0.002)
KUGEL = stoff("Kugel", (0.88, 0.87, 0.84), 0.42)
LEINEN = koernig(stoff("Leinen", (0.70, 0.68, 0.63), 0.95), 260, 0.5, 0.002)
DECKBETT = koernig(stoff("Bettdecke", (0.10, 0.17, 0.27), 0.95), 260, 0.5, 0.002)
POLSTER = koernig(stoff("Polster", (0.42, 0.16, 0.07), 0.95), 200, 0.7, 0.003)
GRUEN = stoff("Blatt", (0.05, 0.16, 0.06), 0.5)
FLIESE = stoff("Fliese", (0.55, 0.62, 0.60), 0.18)


def leucht(name, farbe, staerke):
    return stoff(name, (0, 0, 0), 0.5, Emission_Color=(*farbe, 1), Emission_Strength=staerke)


def glatt(o, stufen=2):
    m = o.modifiers.new("Glatt", "SUBSURF")
    m.levels = m.render_levels = stufen
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def drehkoerper(name, profil, mat, ort, ecken=96):
    v, f = [], []
    for r, z in profil:
        v += [(r * math.cos(2 * math.pi * i / ecken), r * math.sin(2 * math.pi * i / ecken), z) for i in range(ecken)]
    for j in range(len(profil) - 1):
        f += [(j * ecken + i, j * ecken + (i + 1) % ecken, (j + 1) * ecken + (i + 1) % ecken, (j + 1) * ecken + i) for i in range(ecken)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    o.location = ort
    bpy.context.collection.objects.link(o)
    for p in me.polygons:
        p.use_smooth = True
    return o


def keil(o, eigenschaft, werte, art="BEZIER"):
    """werte: [(bild, wert), …]"""
    for f, w in werte:
        setattr(o, eigenschaft, w)
        o.keyframe_insert(eigenschaft, frame=f)
    return o


# ───────── Dinge ─────────
def melder(x, y, z=H, g=1.0, led=(0.1, 1.0, 0.25), hell=6):
    """Schlichter runder Melder, eigene Form ohne Marke. Hängt mit dem Teller an der Decke."""
    p = [(0.0, 0), (0.060, 0), (0.060, -0.010), (0.056, -0.012), (0.056, -0.016), (0.0585, -0.018), (0.0585, -0.034), (0.052, -0.044), (0.040, -0.049), (0.017, -0.0505), (0.0165, -0.049), (0.0, -0.049)]
    k = drehkoerper("Melder", [(r * g, h * g) for r, h in p], PLASTIK, (x, y, z))
    for i in range(36):  # Schlitze ringsum
        w = 2 * math.pi * i / 36
        quader("Schlitz", (0.0055 * g, 0.004 * g, 0.010 * g), DUNKEL, (x + 0.0583 * g * math.cos(w), y + 0.0583 * g * math.sin(w), z - 0.026 * g), (0, 0, w + math.pi / 2), 0.0008 * g, 2)
    m = leucht("Leuchte", led, hell)
    zylinder("Leuchte", 0.0032 * g, 0.003 * g, m, (x + 0.030 * g, y - 0.018 * g, z - 0.0495 * g), ecken=24)
    return k, m


def hut(ort, dreh=(0, 0, 0), g=1.0):
    krone = [(0.0, 0.118), (0.045, 0.122), (0.082, 0.112), (0.095, 0.090), (0.103, 0.045), (0.108, 0.006), (0.150, 0.000), (0.178, 0.010), (0.180, 0.014), (0.150, 0.006), (0.10, 0.004)]
    k = drehkoerper("Hut", [(r * g, h * g) for r, h in krone], FILZ, ort)
    b = drehkoerper("Hutband", [(0.1095 * g, 0.012 * g), (0.1065 * g, 0.044 * g)], ORANGE, ort)
    for v in k.data.vertices:  # Kniff oben
        if v.co.z > 0.10 * g:
            v.co.z -= 0.030 * g * math.exp(-(v.co.x / (0.028 * g)) ** 2)
    for o in (k, b):
        o.rotation_euler = dreh
    return k


def raum(wand=WAND, boden=BODEN, fenster=None):
    """Offener Kasten. fenster = (x, z, b, h) in der Rückwand."""
    flaeche("Boden", B, T, boden, (0, 0, 0))
    quader("Platte", (B + 0.36, T + 0.20, 0.16), DUNKEL, (0, 0, -0.085), rund=0.01)
    quader("Decke", (B + 0.36, T + 0.10, 0.12), DECKE, (0, 0, H + 0.06))
    for v in (-1, 1):
        quader("Seite", (0.14, T, H), wand, (v * (B / 2 + 0.07), 0, H / 2))
        quader("Leiste", (0.016, T, 0.09), WEISS, (v * (B / 2 - 0.008), 0, 0.045), rund=0.003)
        quader("Kante", (0.18, 0.02, H + 0.12), DUNKEL, (v * (B / 2 + 0.07), -T / 2 - 0.01, H / 2 + 0.02), rund=0.004)
    quader("Kante", (B + 0.36, 0.02, 0.12), DUNKEL, (0, -T / 2 - 0.01, H + 0.06), rund=0.004)
    y = T / 2 + 0.07
    if not fenster:
        quader("Rückwand", (B, 0.14, H), wand, (0, y, H / 2))
        quader("Leiste", (B, 0.016, 0.09), WEISS, (0, T / 2 - 0.008, 0.045), rund=0.003)
        return None
    fx, fz, fb, fh = fenster
    l, r, u, o = fx - fb / 2, fx + fb / 2, fz - fh / 2, fz + fh / 2
    for x0, x1, z0, z1 in ((-B / 2, l, 0, H), (r, B / 2, 0, H), (l, r, 0, u), (l, r, o, H)):
        quader("Rückwand", (x1 - x0, 0.14, z1 - z0), wand, ((x0 + x1) / 2, y, (z0 + z1) / 2))
    quader("Leiste", (B, 0.016, 0.09), WEISS, (0, T / 2 - 0.008, 0.045), rund=0.003)
    quader("Fensterbank", (fb + 0.12, 0.20, 0.03), WEISS, (fx, T / 2 - 0.03, u - 0.015), rund=0.006)
    for x in (l + 0.025, r - 0.025):
        quader("Rahmen", (0.05, 0.07, fh), WEISS, (x, y, fz), rund=0.005)
    for z in (u + 0.025, o - 0.025):
        quader("Rahmen", (fb, 0.07, 0.05), WEISS, (fx, y, z), rund=0.005)
    return l, r, u, o


def fluegel(fenster, seite, winkel):
    """Fensterflügel an der linken (-1) oder rechten (1) Seite, winkel = [(bild, grad)]."""
    l, r, u, o = fenster
    b, h = (r - l) / 2 - 0.05, o - u - 0.10
    a = bpy.data.objects.new("Angel", None)
    a.location = (l + 0.05 if seite < 0 else r - 0.05, T / 2 + 0.035, (u + o) / 2)
    bpy.context.collection.objects.link(a)
    d = -seite
    teile = [quader("Flügel", (0.045, 0.045, h), WEISS, (d * 0.022, 0, 0), rund=0.005), quader("Flügel", (0.045, 0.045, h), WEISS, (d * (b - 0.022), 0, 0), rund=0.005)]
    teile += [quader("Flügel", (b, 0.045, 0.045), WEISS, (d * b / 2, 0, z), rund=0.005) for z in (-h / 2 + 0.022, h / 2 - 0.022)]
    teile.append(quader("Griff", (0.018, 0.05, 0.10), STAHL, (d * (b - 0.022), -0.04, 0), rund=0.006))
    for t in teile:
        t.parent = a
    for f, g in winkel:
        a.rotation_euler = (0, 0, seite * -R(g))
        a.keyframe_insert("rotation_euler", frame=f)


def himmel(farben, staerken, tag=None):
    """Leuchtende Fläche hinter dem Fenster mit Stadtkante. farben/staerken = [(bild, wert)]"""
    m = leucht("Himmel", farben[0][1], staerken[0][1])
    b = m.node_tree.nodes["Principled BSDF"]
    for f, c in farben:
        b.inputs["Emission Color"].default_value = (*c, 1)
        b.inputs["Emission Color"].keyframe_insert("default_value", frame=f)
    for f, w in staerken:
        b.inputs["Emission Strength"].default_value = w
        b.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
    flaeche("Himmel", 14, 6, m, (0, 7.5, 0.35), (R(90), 0, 0)).visible_shadow = False
    haus = leucht("Haus", (0.030, 0.042, 0.075), 1)
    an = leucht("Fensterlicht", (1.0, 0.62, 0.25), 2.2)
    if tag:  # morgens liegen die Häuser im Dunst, ihre Lichter sind aus
        h, a = (x.node_tree.nodes["Principled BSDF"].inputs for x in (haus, an))
        for f, c, w, q in ((tag - 1, (0.030, 0.042, 0.075), 2.2, (1.0, 0.62, 0.25)), (tag, (0.62, 0.40, 0.30), 1, (0.50, 0.32, 0.25)), (tag + 80, (0.56, 0.64, 0.74), 1, (0.44, 0.52, 0.62))):
            h["Emission Color"].default_value = (*c, 1)
            h["Emission Color"].keyframe_insert("default_value", frame=f)
            a["Emission Color"].default_value = (*q, 1)
            a["Emission Color"].keyframe_insert("default_value", frame=f)
            a["Emission Strength"].default_value = w
            a["Emission Strength"].keyframe_insert("default_value", frame=f)
    for i in range(9):
        b, h = random.uniform(0.9, 1.5), random.uniform(1.0, 2.3)
        x = -5.2 + i * 1.3
        o = quader("Haus", (b, 0.4, h + 3), haus, (x, 6.6 + random.uniform(-0.3, 0.3), h / 2 - 1.5 + 0.3))
        o.visible_shadow = False
        for _ in range(5):
            quader("Licht", (0.10, 0.02, 0.13), an, (x + random.uniform(-0.35, 0.35) * b, 6.05, random.uniform(0.3, h)))


def licht_keile(o, werte):
    for f, w in werte:
        o.data.energy = w
        o.data.keyframe_insert("energy", frame=f)
    return o


def vorhang(x, z0, z1, b, mat, wehen=None):
    def form(u, v):
        return 0.028 * math.sin(u * math.pi * 11) * (0.55 + 0.45 * (1 - v)) + 0.008 * math.sin(u * 47)
    o = flaeche("Vorhang", b, z1 - z0, mat, (x, T / 2 - 0.10, (z0 + z1) / 2), (R(90), 0, 0), teile=90, form=form)
    if wehen:
        ab, bis = wehen
        o.shape_key_add(name="ruhig")
        for k in range(2):
            q = o.shape_key_add(name=f"weht{k}")
            for p in q.data:
                tief = max(0, 0.5 - p.co.y / (z1 - z0))
                p.co.z += tief ** 1.6 * (0.42 + 0.08 * math.sin(p.co.x * 9 + k * 2.4)) * (1 if k == 0 else 0.55)
                p.co.x += tief ** 2 * 0.05 * math.sin(p.co.y * 5 + k * 2)
            for f in range(ab, bis + 1, 3):
                t = (f - ab) / 30
                auf = min(1, t / 0.7)
                q.value = max(0, auf * (0.5 + 0.38 * math.sin(t * 2.6 + k * 1.9)))
                q.keyframe_insert("value", frame=f)
    return o


def pflanze(x, y, g=1.0):
    drehkoerper("Topf", [(0.0, 0.0), (0.10 * g, 0.0), (0.135 * g, 0.24 * g), (0.12 * g, 0.24 * g), (0.115 * g, 0.21 * g), (0, 0.21 * g)], stoff("Ton", (0.45, 0.17, 0.08), 0.8), (x, y, 0))
    for i in range(16):
        w, la, nei = i * 2.4, random.uniform(0.35, 0.65) * g, random.uniform(0.25, 0.95)
        v, f = [], []
        for j in range(9):
            t = j / 8
            r = la * t * math.sin(nei * (0.4 + 0.9 * t))
            z = 0.21 * g + la * t * math.cos(nei * (0.4 + 0.9 * t))
            br = 0.045 * g * math.sin(math.pi * min(1, t * 0.95 + 0.05)) ** 0.7
            for q in (-1, 1):
                v.append((x + r * math.cos(w) - q * br * math.sin(w), y + r * math.sin(w) + q * br * math.cos(w), z))
        f = [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(8)]
        me = bpy.data.meshes.new("Blatt")
        me.from_pydata(v, [], f)
        me.materials.append(GRUEN)
        o = bpy.data.objects.new("Blatt", me)
        bpy.context.collection.objects.link(o)
        for p in me.polygons:
            p.use_smooth = True


def heizkoerper(x, z=0.36, b=1.2, h=0.52, y=None):
    y = T / 2 - 0.09 if y is None else y
    n = round(b / 0.062)
    for i in range(n):
        quader("Rippe", (0.050, 0.075, h), WEISS, (x - b / 2 + (i + 0.5) * b / n, y, z), rund=0.020, segmente=5)
    for v in (-1, 1):
        quader("Rohr", (b, 0.035, 0.040), WEISS, (x, y, z + v * (h / 2 - 0.06)), rund=0.015)
    zylinder("Ventil", 0.024, 0.09, WEISS, (x + b / 2 + 0.055, y - 0.01, z + h / 2 - 0.06), (0, R(90), 0), 0.006)
    zylinder("Zulauf", 0.010, z + h / 2 - 0.05, STAHL, (x + b / 2 + 0.03, y, (z + h / 2 - 0.05) / 2))


def bild_an_wand(x, z, b, h, farben):
    quader("Bilderrahmen", (b, 0.03, h), NUSS, (x, T / 2 - 0.015, z), rund=0.004)
    quader("Passepartout", (b - 0.05, 0.01, h - 0.05), WEISS, (x, T / 2 - 0.032, z))
    for i, f in enumerate(farben):
        quader("Motiv", (b - 0.16, 0.004, (h - 0.16) / len(farben)), stoff(f"Motiv{x}{i}", f, 0.8), (x, T / 2 - 0.039, z + (h - 0.16) * ((len(farben) - 1) / 2 - i) / len(farben)))


def tischlampe(ort, werte, farbe=(1.0, 0.62, 0.30)):
    x, y, z = ort
    drehkoerper("Lampenfuß", [(0, 0), (0.055, 0), (0.055, 0.012), (0.012, 0.022), (0.010, 0.17), (0, 0.17)], STAHL, ort)
    m = stoff("Schirm", (0.75, 0.62, 0.45), 0.9, Emission_Color=(*farbe, 1), Emission_Strength=0)
    e = m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    for f, w in werte:
        e.default_value = w * 0.16
        e.keyframe_insert("default_value", frame=f)
    drehkoerper("Schirm", [(0.105, 0.14), (0.070, 0.29)], m, ort)
    return licht_keile(lampe("POINT", (x, y - 0.02, z + 0.22), (x, y, 0), werte[0][1], farbe, 0.05), werte)


def tisch_grund():
    """Dunkle Werkbank, auf der das Modell steht."""
    flaeche("Bank", 30, 30, stoff("Bank", (0.010, 0.012, 0.016), 0.36), (0, 0, -0.17))


def blick(ab, bis, von_ort, bis_ort, von_ziel, bis_ziel, mm=50, blende=None):
    """Weiche Kamerafahrt zwischen zwei Standpunkten."""
    k = kamera(von_ort, von_ziel, mm)
    z = bpy.data.objects.new("Ziel", None)
    bpy.context.collection.objects.link(z)
    c = k.constraints.new("TRACK_TO")
    c.target, c.track_axis, c.up_axis = z, "TRACK_NEGATIVE_Z", "UP_Y"
    for f, o, t in ((ab, von_ort, von_ziel), (bis, bis_ort, bis_ziel)):
        k.location, z.location = o, t
        k.keyframe_insert("location", frame=f)
        z.keyframe_insert("location", frame=f)
    if blende:
        k.data.dof.use_dof, k.data.dof.aperture_fstop, k.data.dof.focus_object = True, blende, z
    return k


# Der Raum sitzt im oberen Bilddrittel, darunter bleibt Platz für Streifen und Untertitel.
FRONT = dict(von_ort=(-0.10, -8.6, 1.30), bis_ort=(0.12, -7.9, 1.28), von_ziel=(0, 0, 0.05), bis_ziel=(0.02, 0, 0.13))


# ───────── Szenen ─────────
def ermittler(ort, g=1.0):
    """Der Strichermittler von hinten: weißer Kugelkopf, Fedora mit orangem Band, hoher Kragen (figur/MASTER)."""
    x, y, z = ort
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.118 * g, segments=64, ring_count=32, location=(x, y, z))
    kopf = bpy.context.object
    kopf.data.materials.append(KUGEL)
    bpy.ops.object.shade_smooth()
    h = hut((x, y - 0.012 * g, z + 0.050 * g), (R(-9), R(4), 0), 1.12 * g)
    mantel = koernig(stoff("Mantel", (0.020, 0.022, 0.028), 0.85), 240, 0.6, 0.002)
    kragen = drehkoerper("Kragen", [(0.118 * g, 0.055 * g), (0.122 * g, 0.050 * g), (0.135 * g, -0.06 * g), (0.155 * g, -0.13 * g)], mantel, (x, y, z - 0.085 * g))
    di = kragen.modifiers.new("Dicke", "SOLIDIFY")
    di.thickness = 0.012 * g
    schulter = drehkoerper("Schulter", [(0.10 * g, 0.0), (0.17 * g, -0.02 * g), (0.27 * g, -0.07 * g), (0.33 * g, -0.16 * g), (0.35 * g, -0.8 * g)], mantel, (x, y, z - 0.17 * g))
    schulter.scale = (1.0, 0.62, 1.0)
    return kopf, h, kragen, schulter


def strahl(laenge, grad):
    """Sichtbarer Lichtkegel der Taschenlampe: leuchtender Mantel, der nach vorn und zum Rand ausläuft."""
    m = bpy.data.materials.new("Strahl")
    m.use_nodes = True
    m.surface_render_method = "BLENDED"
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    aus, mix, tr, em = (n.new("ShaderNode" + x) for x in ("OutputMaterial", "MixShader", "BsdfTransparent", "Emission"))
    em.inputs[0].default_value, em.inputs[1].default_value = (1.0, 0.84, 0.62, 1), 1.0
    ko, tz, lw, mu, rp = (n.new("ShaderNode" + x) for x in ("TexCoord", "SeparateXYZ", "LayerWeight", "Math", "MapRange"))
    l.new(ko.outputs["Object"], tz.inputs[0])
    l.new(tz.outputs[2], rp.inputs[0])
    for k, w in zip(range(1, 5), (-laenge, 0, 0.0, 0.16)):
        rp.inputs[k].default_value = w
    lw.inputs[0].default_value = 0.5
    kehr = n.new("ShaderNodeMath")
    kehr.operation, kehr.inputs[0].default_value = "SUBTRACT", 1
    l.new(lw.outputs["Facing"], kehr.inputs[1])
    mu.operation = "MULTIPLY"
    l.new(kehr.outputs[0], mu.inputs[0])
    l.new(rp.outputs[0], mu.inputs[1])
    l.new(mu.outputs[0], mix.inputs[0])
    l.new(tr.outputs[0], mix.inputs[1])
    l.new(em.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], aus.inputs[0])
    o = drehkoerper("Strahl", [(0.022, 0), (0.022 + laenge * math.tan(R(grad / 2)), -laenge)], m, (0, 0, 0))
    o.visible_shadow = False
    return o


def decke():
    """Einstieg: Der Strichermittler leuchtet die dunkle Decke ab, findet den Melder, die Kamera fährt an ihm vorbei nach oben."""
    welt((0.05, 0.08, 0.14), 0.16)
    flaeche("Decke", 9, 9, DECKE, (0, 0, H), (R(180), 0, 0))
    quader("Wand", (9, 0.1, 3), WAND2, (0, 1.9, H - 1.5))
    quader("Stuck", (9, 0.07, 0.07), WEISS, (0, 1.83, H - 0.035), rund=0.02)
    _, m = melder(0, 0.35, g=3.6, hell=0)
    e = m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    for f, w in ((0, 0), (39, 0), (41, 60), (52, 60), (56, 6), (92, 6), (94, 60), (104, 6), (240, 6)):
        e.default_value = w
        e.keyframe_insert("default_value", frame=f)
    # Figur von hinten, rechte Hand hält die Lampe
    fx, fy, fz = -0.13, -1.12, 1.42
    ermittler((fx, fy, fz), 1.0)
    leder = stoff("Leder", (0.012, 0.012, 0.014), 0.38)
    lampe_ort = (0.30, -0.92, 1.44)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.052, segments=48, ring_count=24, location=(0.30, -0.95, 1.39))
    bpy.context.object.data.materials.append(leder)
    bpy.ops.object.shade_smooth()
    aermel = zylinder("Ärmel", 0.052, 0.36, bpy.data.materials["Mantel"], (0.235, -1.02, 1.235), (R(-22), R(20), 0), 0.02)
    aermel.data.polygons.foreach_set("use_smooth", [True] * len(aermel.data.polygons))
    l = lampe("SPOT", lampe_ort, (0, 0, H), 210, (1.0, 0.90, 0.74), 0.02)
    l.data.spot_size, l.data.spot_blend = R(30), 0.30
    z = bpy.data.objects.new("Lichtziel", None)
    bpy.context.collection.objects.link(z)
    l.rotation_euler = (0, 0, 0)
    c = l.constraints.new("TRACK_TO")
    c.target, c.track_axis, c.up_axis = z, "TRACK_NEGATIVE_Z", "UP_Y"
    for f, o in ((-14, (-1.3, 1.5, H)), (4, (-0.80, 0.80, H)), (18, (0.28, 0.20, H)), (28, (-0.05, 0.37, H)), (60, (0.0, 0.34, H)), (120, (0.05, 0.36, H)), (240, (-0.02, 0.34, H))):
        z.location = o
        z.keyframe_insert("location", frame=f)
    griff = drehkoerper("Taschenlampe", [(0, 0.23), (0.024, 0.23), (0.026, 0.225), (0.026, 0.06), (0.040, 0.02), (0.040, 0.0), (0.034, 0.0), (0.030, 0.012), (0, 0.012)], STAHL, (0, 0, 0))
    for o in (griff, strahl(1.25, 27)):
        o.parent = l
    figur = bpy.data.collections.new("Figur")
    for o in bpy.data.objects:
        if o.name.startswith(("Sphere", "Hut", "Kragen", "Schulter", "Ärmel", "Taschenlampe")):
            figur.objects.link(o)
    vorher = set(bpy.data.objects)
    lampe("AREA", (-0.75, -0.75, 1.75), (fx, fy, fz + 0.05), 20, (1.0, 0.42, 0.08), 0.25)
    lampe("AREA", (0.55, -0.55, 1.95), (fx, fy, fz + 0.08), 5, (0.60, 0.72, 1.0), 0.30)
    lampe("AREA", (0.5, -2.7, 2.2), (fx, fy, fz + 0.05), 16, (0.60, 0.72, 1.0), 0.8)
    for o in set(bpy.data.objects) - vorher:
        o.light_linking.receiver_collection = figur
    lampe("AREA", (-2.4, 0.9, 1.5), (0, 0.35, H), 9, (1.0, 0.42, 0.10), 0.7)
    k = blick(0, 1, (0.10, -2.75, 1.16), (0.10, -2.75, 1.16), (0.02, -0.2, 1.76), (0.02, -0.2, 1.76), 30)
    z = k.constraints[0].target
    for f, o, zi in ((0, (0.14, -2.86, 1.60), (0.02, -0.2, 1.90)), (26, (0.12, -2.68, 1.62), (0.02, -0.2, 1.93)), (74, (0.10, -0.62, 1.50), (0.0, 0.26, 2.22)), (240, (0.04, -0.42, 1.60), (0.0, 0.29, 2.26))):
        k.location, z.location = o, zi
        k.keyframe_insert("location", frame=f)
        z.keyframe_insert("location", frame=f)


def schlaf():
    """Nacht: jemand schläft. Ab Bild 150 ist Morgen, das Fenster geht auf."""
    M = 150
    f = raum(WAND2, fenster=(0.62, 1.42, 1.15, 1.25))
    welt((0.10, 0.16, 0.30), 0.25)
    himmel([(0, (0.03, 0.07, 0.20)), (M - 1, (0.03, 0.07, 0.20)), (M, (1.0, 0.62, 0.34)), (M + 90, (0.62, 0.80, 1.0))], [(0, 0.5), (M - 1, 0.5), (M, 1.2), (M + 60, 1.5)], M)
    fluegel(f, -1, [(0, 0), (M + 6, 0), (M + 30, 78), (M + 120, 84)])
    fluegel(f, 1, [(0, 0), (M + 12, 0), (M + 34, 66), (M + 120, 72)])
    vorhang(-0.12, 0.55, 2.28, 0.50, LEINEN, (M + 14, M + 150))
    vorhang(1.36, 0.55, 2.28, 0.46, LEINEN, (M + 20, M + 150))
    zylinder("Stange", 0.012, 2.1, STAHL, (0.62, T / 2 - 0.10, 2.29), (0, R(90), 0))
    # Bett steht quer, Kopfende links
    quader("Bett", (2.05, 1.15, 0.24), NUSS, (-0.52, 0.42, 0.20), rund=0.015)
    quader("Kopfteil", (0.07, 1.22, 0.92), NUSS, (-1.56, 0.42, 0.52), rund=0.02)
    glatt(quader("Matratze", (1.96, 1.08, 0.20), LEINEN, (-0.52, 0.42, 0.40), rund=0.05), 1)
    k = quader("Kissen", (0.42, 0.74, 0.16), LEINEN, (-1.24, 0.42, 0.57), (0, R(-10), 0), rund=0.06, segmente=6)
    glatt(k, 1)

    def huegel(u, v):  # Körper unter der Decke, zum Rand fällt sie ab
        x, y = u * 2 - 1, v * 2 - 1
        koerper = 0.22 * math.exp(-(y / 0.42) ** 2) * (0.62 + 0.38 * math.cos(x * 2.0 - 0.3))
        rand = -0.26 * max(0, abs(y) - 0.78) / 0.22 - 0.10 * max(0, x - 0.86) / 0.14
        falten = 0.012 * math.sin(x * 13 + 3 * math.sin(y * 4)) + 0.010 * math.sin(y * 17 + x * 5) + 0.006 * math.sin(x * 29 - y * 11)
        return koerper + rand + falten
    d = flaeche("Bettdecke", 1.52, 1.26, DECKBETT, (-0.30, 0.42, 0.515), teile=110, form=huegel)
    di = d.modifiers.new("Dicke", "SOLIDIFY")
    di.thickness = 0.035
    schlaefer = zylinder("Kopf", 0.01, 0.01, KUGEL, (0, 0, -3))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.165, segments=64, ring_count=32, location=(-1.12, 0.40, 0.74))
    kopf = bpy.context.object
    kopf.data.materials.append(KUGEL)
    bpy.ops.object.shade_smooth()
    # geschlossene Augen: zwei schmale Bögen zur Kamera hin
    augen = []
    for dx in (-0.055, 0.055):
        p = []
        for i in range(9):
            t = i / 8 * 2 - 1
            ax, az = dx + t * 0.030, -0.004 - 0.012 * (1 - t * t)
            p.append((ax, -math.sqrt(max(0, 0.167 ** 2 - ax * ax - az * az)), az))
        cu = bpy.data.curves.new("Auge", "CURVE")
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", 0.0055, 4
        sp = cu.splines.new("POLY")
        sp.points.add(8)
        for q, c in zip(sp.points, p):
            q.co = (*c, 1)
        cu.materials.append(DUNKEL)
        o = bpy.data.objects.new("Auge", cu)
        o.parent = kopf
        bpy.context.collection.objects.link(o)
        augen.append(o)
    kopf.rotation_euler = (R(-22), R(-14), R(8))
    for i in range(0, M, 6):  # Atem hebt die Decke
        d.scale = (1, 1, 1 + 0.10 * math.sin(i / 30 * 2 * math.pi / 3.4))
        d.keyframe_insert("scale", frame=i)
    for o in (kopf, *augen):  # morgens ist das Bett leer
        o.hide_render = False
        o.keyframe_insert("hide_render", frame=M - 1)
        o.hide_render = True
        o.keyframe_insert("hide_render", frame=M)
    d.scale = (1, 1, 1)
    d.keyframe_insert("scale", frame=M - 1)
    d.scale = (0.96, 1.0, 0.35)
    d.keyframe_insert("scale", frame=M)
    for c in d.animation_data.action.layers[0].strips[0].channelbags[0].fcurves if hasattr(d.animation_data.action, "layers") else []:
        for kp in c.keyframe_points:
            if kp.co.x == M - 1:
                kp.interpolation = "CONSTANT"
    schlaefer.hide_render = True
    # Nachttisch vorn links mit Hut, Lampe
    quader("Nachttisch", (0.42, 0.40, 0.46), NUSS, (-1.30, -0.62, 0.25), rund=0.012)
    quader("Lade", (0.36, 0.01, 0.17), HOLZ, (-1.30, -0.825, 0.34), rund=0.006)
    zylinder("Knauf", 0.014, 0.03, STAHL, (-1.30, -0.84, 0.34), (R(90), 0, 0))
    hut((-1.27, -0.62, 0.485), (R(4), 0, R(20)), 0.98)
    # Kommode rechts mit Lampe und Pflanze
    quader("Kommode", (0.78, 0.42, 0.72), NUSS, (1.20, 0.30, 0.40), rund=0.012)
    for z in (0.22, 0.44, 0.64):
        quader("Lade", (0.70, 0.01, 0.18), HOLZ, (1.20, 0.085, z), rund=0.006)
        zylinder("Knauf", 0.014, 0.03, STAHL, (1.20, 0.07, z), (R(90), 0, 0))
    tischlampe((1.36, 0.30, 0.76), [(0, 15), (M - 1, 15), (M, 0)])
    flaeche("Teppich", 1.9, 0.75, koernig(stoff("Teppich", (0.46, 0.33, 0.20), 1.0), 150, 1.0, 0.008), (0.25, -0.65, 0.008))
    bild_an_wand(-0.98, 1.62, 0.62, 0.46, [(0.72, 0.36, 0.12), (0.10, 0.20, 0.28), (0.05, 0.09, 0.14)])
    melder(-0.35, -0.15, g=1.9)
    licht_keile(lampe("AREA", (0.62, 2.3, 2.0), (-0.3, 0, 0.5), 40, (0.42, 0.60, 1.0), 1.1), [(0, 110), (M - 1, 110), (M, 60)])
    licht_keile(lampe("SUN", (2.4, 4.6, 3.2), (-0.2, 0, 0.2), 0, (1.0, 0.72, 0.44), 0.02), [(0, 0), (M - 1, 0), (M, 9), (M + 60, 13)])
    fuell = licht_keile(lampe("AREA", (0, -3.6, 3.2), (0, 0, 0.9), 26, (0.55, 0.68, 1.0), 2.4), [(0, 62), (M - 1, 62), (M, 230), (M + 60, 330)])
    for f, c in ((M - 1, (0.55, 0.68, 1.0)), (M, (1.0, 0.80, 0.62)), (M + 60, (1.0, 0.92, 0.82))):
        fuell.data.color = c
        fuell.data.keyframe_insert("color", frame=f)
    sperre = flaeche("Sperre", 40, 30, DUNKEL, (0, T / 2, H + 0.13 + 15), (R(90), 0, 0))
    sperre.visible_camera = sperre.visible_glossy = sperre.visible_diffuse = False
    tisch_grund()
    blick(0, 290, **FRONT)


def topf(x, y, z):
    drehkoerper("Topf", [(0, 0), (0.115, 0), (0.12, 0.008), (0.12, 0.14), (0.126, 0.143), (0.126, 0.148), (0.114, 0.148), (0.112, 0.105), (0, 0.105)], STAHL, (x, y, z))
    for v in (-1, 1):
        quader("Henkel", (0.05, 0.02, 0.012), STAHL, (x + v * 0.142, y, z + 0.115), rund=0.005)


def kueche():
    f = raum(WAND, fenster=(-0.92, 1.60, 0.90, 0.95))
    welt((0.10, 0.12, 0.22), 0.22)
    himmel([(0, (0.30, 0.13, 0.22))], [(0, 0.55)])
    fluegel(f, -1, [(0, 0)])
    fluegel(f, 1, [(0, 0)])
    # Zeile an der Rückwand
    for i, x in enumerate((-1.32, -0.66, 0.0, 0.66, 1.32)):
        if i == 3:
            quader("Herd", (0.65, 0.60, 0.80), STAHL, (x, 1.12, 0.46), rund=0.008)
            quader("Glas", (0.50, 0.01, 0.34), DUNKEL, (x, 0.815, 0.40), rund=0.004)
            zylinder("Griff", 0.010, 0.52, STAHL, (x, 0.78, 0.63), (0, R(90), 0))
            quader("Kochfeld", (0.60, 0.52, 0.012), DUNKEL, (x, 1.10, 0.905), rund=0.004)
            zylinder("Glut", 0.10, 0.003, leucht("Glut", (1.0, 0.12, 0.01), 5), (x - 0.02, 1.05, 0.913))
            for k in range(4):
                zylinder("Knopf", 0.018, 0.03, DUNKEL, (x - 0.18 + k * 0.12, 0.80, 0.77), (R(90), 0, 0))
        else:
            quader("Schrank", (0.65, 0.58, 0.80), stoff(f"Front{i}", (0.10, 0.19, 0.19), 0.5), (x, 1.13, 0.46), rund=0.008)
            quader("Front", (0.60, 0.015, 0.70), stoff(f"Tür{i}", (0.13, 0.25, 0.25), 0.45), (x, 0.835, 0.47), rund=0.006)
            quader("Griff", (0.14, 0.02, 0.014), STAHL, (x, 0.815, 0.76), rund=0.005)
    for a, b in ((-B / 2, 0.34), (0.985, B / 2)):
        quader("Platte", (b - a, 0.64, 0.04), HOLZ, ((a + b) / 2, 1.12, 0.885), rund=0.006)
    for i in range(22):
        for j in range(4):
            quader("Fliese", (0.142, 0.012, 0.072), FLIESE, (-B / 2 + 0.08 + i * 0.15, T / 2 - 0.004, 0.955 + j * 0.080), rund=0.004, segmente=2)
    # Dunstabzug und Regal
    quader("Haube", (0.62, 0.42, 0.10), STAHL, (0.66, 1.22, 1.62), rund=0.01)
    quader("Kamin", (0.24, 0.24, 0.80), STAHL, (0.66, 1.31, 2.06), rund=0.006)
    quader("Regal", (0.55, 0.20, 0.03), HOLZ, (1.30, 1.34, 1.55), rund=0.004)
    for i in range(5):
        drehkoerper("Glas", [(0, 0), (0.036, 0), (0.038, 0.10), (0.030, 0.115), (0, 0.115)], stoff(f"Glas{i}", [(0.55, 0.20, 0.04), (0.30, 0.34, 0.10), (0.60, 0.44, 0.22), (0.38, 0.08, 0.04), (0.16, 0.10, 0.06)][i], 0.25), (1.10 + i * 0.098, 1.34, 1.565))
    topf(0.64, 1.05, 0.915)
    zylinder("Brett", 0.13, 0.018, NUSS, (-0.10, 1.00, 0.915), rund=0.004)
    for i in range(3):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.036, location=(-0.16 + i * 0.062, 0.98 + 0.03 * (i % 2), 0.955))
        bpy.context.object.data.materials.append(stoff(f"Tomate{i}", (0.55, 0.035, 0.015), 0.22))
        bpy.ops.object.shade_smooth()
    quader("Spüle", (0.46, 0.36, 0.014), STAHL, (-0.92, 1.10, 0.905), rund=0.02)
    # Esstisch vorn links mit Hut
    zylinder("Tischplatte", 0.46, 0.035, HOLZ, (-0.80, -0.35, 0.74), rund=0.008, ecken=96)
    zylinder("Tischbein", 0.035, 0.72, DUNKEL, (-0.80, -0.35, 0.37))
    zylinder("Tischfuß", 0.24, 0.02, DUNKEL, (-0.80, -0.35, 0.012), rund=0.005)
    hut((-0.94, -0.42, 0.76), (0, 0, R(-25)), 0.95)
    drehkoerper("Teller", [(0, 0.004), (0.08, 0.004), (0.125, 0.020), (0.128, 0.022), (0.08, 0.0), (0, 0)], WEISS, (-0.58, -0.44, 0.759))
    # Hängelampe über dem Tisch
    zylinder("Kabel", 0.004, 0.70, DUNKEL, (-0.80, -0.35, H - 0.35))
    drehkoerper("Hängelampe", [(0.012, 0.20), (0.05, 0.18), (0.15, 0.05), (0.17, 0.0), (0.163, 0.0), (0.14, 0.05), (0.04, 0.17)], stoff("Emaille", (0.55, 0.16, 0.03), 0.35), (-0.80, -0.35, 1.58))
    zylinder("Birne", 0.045, 0.05, leucht("Birne", (1.0, 0.70, 0.36), 25), (-0.80, -0.35, 1.63), rund=0.02)
    lampe("POINT", (-0.80, -0.35, 1.54), (0, 0, 0), 30, (1.0, 0.68, 0.36), 0.06)
    lampe("AREA", (0.66, 1.08, 1.55), (0.66, 1.05, 0.9), 9, (1.0, 0.82, 0.58), 0.35)
    lampe("AREA", (0.4, -3.6, 3.0), (0, 0, 0.9), 62, (1.0, 0.78, 0.56), 2.4)
    lampe("AREA", (1.5, -0.4, 2.2), (0.6, 1.0, 0.9), 14, (1.0, 0.74, 0.48), 0.5)
    melder(0.30, -0.10, g=1.9)
    tisch_grund()
    blick(0, 150, **FRONT)


def wohnen(kalt=False, auf=False):
    """Niemand da: Das Licht geht aus, die Leuchte am Melder bleibt."""
    f = raum(WAND, fenster=(0.35, 1.45, 1.30, 1.15))
    welt((0.10, 0.15, 0.28), 0.22)
    himmel([(0, (0.06, 0.12, 0.30) if not kalt else (0.55, 0.70, 0.95))], [(0, 0.6 if not kalt else 1.6)], None if not kalt else -90)
    fluegel(f, -1, [(0, 82 if auf else 0)])
    fluegel(f, 1, [(0, 70 if auf else 0)])
    vorhang(-0.48, 0.10, 2.28, 0.52, LEINEN, (0, 150) if auf else None)
    vorhang(1.18, 0.10, 2.28, 0.52, LEINEN, (6, 150) if auf else None)
    zylinder("Stange", 0.012, 2.4, STAHL, (0.35, T / 2 - 0.10, 2.29), (0, R(90), 0))
    heizkoerper(0.35, 0.42, 1.0, 0.50)
    # Sofa links
    for m, o in (((1.45, 0.72, 0.22), (-0.72, 0.52, 0.26)), ((1.45, 0.20, 0.50), (-0.72, 0.86, 0.56)), ((0.18, 0.74, 0.40), (-1.46, 0.52, 0.42)), ((0.18, 0.74, 0.40), (0.02, 0.52, 0.42))):
        quader("Sofa", m, POLSTER, o, rund=0.07, segmente=6)
    for x in (-1.05, -0.38):
        quader("Sitz", (0.64, 0.62, 0.15), POLSTER, (x, 0.46, 0.43), rund=0.055, segmente=6)
    quader("Kissen", (0.36, 0.13, 0.34), LEINEN, (-1.16, 0.68, 0.66), (R(-14), 0, R(10)), rund=0.06, segmente=6)
    for x in (-1.36, -0.08):
        zylinder("Fuß", 0.022, 0.15, NUSS, (x, 0.24, 0.075))
    # Couchtisch, Teppich, Stehlampe, Pflanze
    flaeche("Teppich", 2.3, 1.2, koernig(stoff("Teppich", (0.40, 0.34, 0.26), 1.0), 150, 1.0, 0.008), (-0.45, -0.35, 0.008))
    quader("Couchtisch", (0.80, 0.46, 0.04), HOLZ, (-0.60, -0.42, 0.36), rund=0.008)
    for x in (-0.94, -0.26):
        for y in (-0.60, -0.24):
            zylinder("Bein", 0.014, 0.34, DUNKEL, (x, y, 0.17))
    quader("Buch", (0.22, 0.16, 0.030), stoff("Buch", (0.30, 0.05, 0.03), 0.7), (-0.74, -0.42, 0.395), (0, 0, 0.3), rund=0.003)
    drehkoerper("Tasse", [(0, 0), (0.034, 0), (0.038, 0.08), (0.034, 0.08), (0.031, 0.01), (0, 0.01)], WEISS, (-0.42, -0.38, 0.38))
    zylinder("Lampenfuß", 0.13, 0.02, DUNKEL, (1.32, 0.55, 0.012), rund=0.005)
    zylinder("Lampenstab", 0.010, 1.45, STAHL, (1.32, 0.55, 0.74))
    aus = [(0, 26), (16, 26), (18, 0)] if not kalt else [(0, 0)]
    m = stoff("Stehschirm", (0.75, 0.62, 0.45), 0.9, Emission_Color=(1.0, 0.62, 0.30, 1), Emission_Strength=0)
    e = m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    for b, w in aus:
        e.default_value = w * 0.09
        e.keyframe_insert("default_value", frame=b)
    drehkoerper("Stehschirm", [(0.20, 1.42), (0.13, 1.72)], m, (1.32, 0.55, 0))
    licht_keile(lampe("POINT", (1.32, 0.52, 1.56), (0, 0, 0), 0, (1.0, 0.64, 0.32), 0.07), aus)
    pflanze(1.28, -0.55, 1.05)
    bild_an_wand(-1.02, 1.62, 0.76, 0.54, [(0.60, 0.30, 0.10), (0.75, 0.52, 0.26), (0.12, 0.22, 0.26)])
    melder(-0.20, -0.15, g=1.9, hell=9)
    fuell = lampe("AREA", (0.3, -3.6, 3.0), (0, 0, 0.9), 40, (1.0, 0.78, 0.56), 2.4)
    licht_keile(fuell, [(0, 44), (16, 44), (18, 0)] if not kalt else [(0, 0)])
    lampe("AREA", (0.2, -3.6, 3.2), (0, 0, 0.9), 30 if not kalt else 300, (0.45, 0.62, 1.0) if not kalt else (0.80, 0.90, 1.0), 2.4)
    lampe("AREA", (0.35, 2.3, 2.1), (-0.2, 0, 0.3), 50 if not kalt else 170, (0.45, 0.64, 1.0) if not kalt else (0.72, 0.86, 1.0), 1.2)
    if kalt:
        for o in bpy.data.objects:
            if o.name.startswith("Stehschirm"):
                o.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0
    tisch_grund()


def fenster_offen():
    wohnen(True, True)
    s.render.resolution_x, s.render.resolution_y = 1280, 576
    blick(0, 90, (0.05, -3.4, 1.45), (0.12, -3.05, 1.45), (0.28, 1.2, 1.42), (0.30, 1.2, 1.42), 62)


def heizung():
    wohnen(True)
    for o in list(bpy.data.objects):
        if o.name.startswith(("Pflanze", "Vorhang")):
            o.hide_render = o.name.startswith("Vorhang")
    s.render.resolution_x, s.render.resolution_y = 1280, 576
    blick(0, 90, (0.98, -0.62, 0.72), (0.90, -0.50, 0.70), (0.42, 1.36, 0.46), (0.42, 1.36, 0.46), 50, 4.0)


def thermostat():
    """Heizung aus: Der Drehknopf dreht sich von 3 auf 0."""
    wohnen(True)
    for o in list(bpy.data.objects):
        if o.name.startswith(("Vorhang", "Ventil", "Zulauf")):
            o.hide_render = True
    s.render.resolution_x, s.render.resolution_y = 1280, 576
    x, y, z = 0.935, T / 2 - 0.17, 0.61
    zylinder("Anschluss", 0.020, 0.10, STAHL, (x, y + 0.075, z), (R(90), 0, 0), 0.004)
    zylinder("Querrohr", 0.012, 0.11, STAHL, (x - 0.05, y + 0.085, z), (0, R(90), 0), 0.002)
    zylinder("Rücklauf", 0.012, 0.60, STAHL, (x, y + 0.085, z - 0.30), rund=0.002)
    zylinder("Kragen", 0.050, 0.030, WEISS, (x, y + 0.045, z), (R(90), 0, 0), 0.005)
    dreh = bpy.data.objects.new("Dreh", None)
    bpy.context.collection.objects.link(dreh)
    dreh.location = (x, y, z)
    teile = [zylinder("Knopf", 0.045, 0.060, WEISS, (0, 0, 0), (R(90), 0, 0), 0.006)]
    for i in range(20):
        a = 2 * math.pi * i / 20
        teile.append(quader("Griff", (0.007, 0.050, 0.006), WEISS, (0.0455 * math.sin(a), 0.002, 0.0455 * math.cos(a)), (0, a, 0), rund=0.002))
    schwarz = stoff("Ziffern", (0.02, 0.022, 0.028), 0.6)
    for i in range(6):
        a = R(52 * i)
        t = bpy.data.curves.new("Ziffer", "FONT")
        t.body, t.size, t.align_x, t.align_y, t.extrude = str(i), 0.024, "CENTER", "CENTER", 0.0004
        o = bpy.data.objects.new("Ziffer", t)
        bpy.context.collection.objects.link(o)
        o.data.materials.append(schwarz)
        o.location, o.rotation_euler = (0.029 * math.sin(a), -0.0308, 0.029 * math.cos(a)), (R(90), a, 0)
        teile.append(o)
    for o in teile:
        o.parent = dreh
    for b, w in ((0, -156), (6, -156), (22, 0)):
        dreh.rotation_euler = (0, R(w), 0)
        dreh.keyframe_insert("rotation_euler", frame=b)
    quader("Marke", (0.008, 0.006, 0.016), stoff("Marke", (0.85, 0.16, 0.02), 0.5), (x, y + 0.026, z + 0.058), rund=0.002)
    lampe("AREA", (x + 0.25, y - 0.6, z + 0.45), (x, y, z), 3, (1.0, 0.93, 0.84), 0.25)
    blick(0, 60, (x - 0.10, y - 0.35, z + 0.028), (x - 0.085, y - 0.325, z + 0.024), (x - 0.040, y, z + 0.004), (x - 0.036, y, z + 0.004), 50, 5.6)


def leer():
    wohnen(True)
    s.render.resolution_x, s.render.resolution_y = 1280, 576
    blick(0, 90, (-0.25, -4.3, 1.20), (-0.18, -3.95, 1.16), (-0.12, 0, 0.92), (-0.12, 0, 0.92), 58)


def streifenbild(ziel):
    """Messstreifen als Textur: Papier, feines Raster, eine Tintenlinie. 4096 × 512."""
    import numpy as np
    b, h = 4096, 512
    p = np.ones((h, b, 3)) * np.array([0.93, 0.89, 0.80])
    for x in range(0, b, 64):
        p[:, x:x + 3] *= 0.86 if x % 256 else 0.70
    for y in range(32, h, 64):
        p[y:y + 3] *= 0.88
    x = np.arange(b) / b * 6 * math.pi
    y = 0.42 + 0.20 * np.exp(-((x % (2 * math.pi) - 1.6) / 0.7) ** 2) + 0.30 * np.exp(-((x % (2 * math.pi) - 4.6) / 0.28) ** 2) - 0.16 * np.exp(-((x % (2 * math.pi) - 2.9) / 0.25) ** 2) + 0.0025 * np.sin(x * 9)
    yy = np.arange(h)[:, None] / h
    d = np.abs(yy - y[None]) / np.sqrt(1 + (np.gradient(y) * b / h) ** 2)[None]
    t = np.clip(1.6 - d * h / 6, 0, 1)[..., None]
    p = p * (1 - t) + np.array([0.06, 0.30, 0.66]) * t
    i = bpy.data.images.new("Streifen", b, h)
    i.pixels = np.concatenate([p, np.ones((h, b, 1))], 2).astype("f").ravel()
    i.filepath_raw, i.file_format = str(ziel), "PNG"
    i.save()
    return i


def flur():
    """Schluss: Der Streifen wartet an der Schwelle der Wohnungstür. Ab Bild 105 läuft er darunter hinaus."""
    ab = 105
    welt((0.10, 0.13, 0.22), 0.16)
    flaeche("Boden", 3.0, 7, BODEN, (0, 0, 0))
    y = 1.6
    for x0, x1, z0, z1 in ((-1.5, -0.52, 0, 2.9), (0.52, 1.5, 0, 2.9), (-0.52, 0.52, 2.12, 2.9)):
        quader("Wand", (x1 - x0, 0.14, z1 - z0), WAND2, ((x0 + x1) / 2, y + 0.07, (z0 + z1) / 2))
    for v in (-1, 1):
        quader("Seite", (0.14, 7, 2.9), WAND2, (v * 1.42, 0, 1.45))
        quader("Leiste", (0.018, 7, 0.10), WEISS, (v * 1.342, 0, 0.05), rund=0.004)
        quader("Zarge", (0.08, 0.20, 2.14), WEISS, (v * 0.50, y + 0.03, 1.07), rund=0.008)
    quader("Zarge", (1.08, 0.20, 0.08), WEISS, (0, y + 0.03, 2.12), rund=0.008)
    lack = koernig(stoff("Türlack", (0.23, 0.085, 0.035), 0.38), 30, 0.12, 0.002)
    quader("Tür", (0.92, 0.05, 2.055), lack, (0, y + 0.05, 1.052), rund=0.006)
    for z, h in ((1.52, 0.80), (0.60, 0.72)):
        for x in (-0.21, 0.21):
            quader("Füllung", (0.32, 0.022, h), lack, (x, y + 0.022, z), rund=0.009)
    zylinder("Klinke", 0.011, 0.13, STAHL, (0.35, y - 0.045, 1.02), (0, R(90), 0), 0.004)
    zylinder("Rosette", 0.026, 0.02, STAHL, (0.40, y + 0.015, 1.02), (R(90), 0, 0), 0.003)
    zylinder("Klinkenhals", 0.010, 0.06, STAHL, (0.40, y - 0.02, 1.02), (R(90), 0, 0))
    zylinder("Spion", 0.012, 0.02, STAHL, (0, y + 0.015, 1.50), (R(90), 0, 0), 0.003)
    quader("Schwelle", (0.92, 0.16, 0.014), STAHL, (0, y + 0.06, 0.006), rund=0.004)
    flaeche("Treppenhaus", 3, 4, leucht("Treppenhaus", (1.0, 0.72, 0.40), 3.0), (0, y + 1.4, 1.2), (R(90), 0, 0))
    # Garderobe mit Hut rechts
    quader("Hakenleiste", (0.02, 0.8, 0.10), NUSS, (1.335, 0.85, 1.72), rund=0.005)
    zylinder("Haken", 0.012, 0.14, STAHL, (1.27, 0.85, 1.72), (0, R(90), 0), 0.004)
    hut((1.20, 0.85, 1.66), (0, R(68), 0), 1.05)
    # Der Streifen
    i = streifenbild(ORDNER.parent / "streifen.png")
    m = stoff("Streifen", rau=0.8)
    n, l = m.node_tree.nodes, m.node_tree.links
    te, mp, co = n.new("ShaderNodeTexImage"), n.new("ShaderNodeMapping"), n.new("ShaderNodeTexCoord")
    te.image, te.extension = i, "REPEAT"
    l.new(co.outputs["UV"], mp.inputs[0])
    l.new(mp.outputs[0], te.inputs[0])
    l.new(te.outputs[0], n["Principled BSDF"].inputs["Base Color"])
    mp.inputs["Rotation"].default_value = (0, 0, 0)
    br, la, spitze = 0.40, 4.6, y - 0.10
    N = 160
    v, f = [], []
    for j in range(N + 1):
        for q in (0, 1):
            v.append(((q - 0.5) * br, -la * (1 - j / N), 0.0))
    for j in range(N):
        f.append((2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2))
    me = bpy.data.meshes.new("Streifen")
    me.from_pydata(v, [], f)
    uv = me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices:
            vi = me.loops[li].vertex_index
            uv.data[li].uv = ((vi // 2) / N * la / (br * 8), 1 - vi % 2)
    me.materials.append(m)
    o = bpy.data.objects.new("Streifen", me)
    bpy.context.collection.objects.link(o)
    o.location = (0, spitze, 0.006)
    # vorn eine leichte Welle, solange er wartet
    o.shape_key_add(name="flach")
    w = o.shape_key_add(name="welle")
    for p in w.data:
        d = -p.co.y
        p.co.z += 0.050 * math.exp(-((d - 0.34) / 0.17) ** 2) + 0.020 * math.exp(-((d - 0.95) / 0.20) ** 2)
        p.co.z += 0.022 * math.exp(-(d / 0.07) ** 2)
    for b, k in ((0, 0.4), (18, 1.0), (32, 0.75), (ab - 14, 0.85), (ab - 3, 1.15), (ab + 8, 0.0)):
        w.slider_max = 2
        w.value = k
        w.keyframe_insert("value", frame=b)
    for b, yy in ((0, spitze - 0.75), (24, spitze), (ab - 14, spitze), (ab - 3, spitze - 0.07), (ab + 10, spitze + 0.55), (ab + 75, spitze + 2.4)):
        o.location.y = yy
        o.keyframe_insert("location", frame=b)
    lampe("AREA", (0, y + 0.5, 0.10), (0, 0.2, 0.0), 10, (1.0, 0.72, 0.40), 0.8, 0.10)
    lampe("AREA", (-0.6, -2.2, 2.7), (0, 1.2, 0.8), 85, (1.0, 0.78, 0.54), 0.9)
    lampe("SPOT", (0.5, -0.9, 2.7), (0, 1.0, 0.0), 120, (1.0, 0.86, 0.66), 0.08).data.spot_size = R(46)
    lampe("AREA", (1.1, 0.2, 2.5), (1.2, 0.9, 1.6), 5, (1.0, 0.45, 0.14), 0.3)
    blick(0, 210, (0.06, -3.1, 1.40), (0.0, -2.75, 1.22), (0.0, 1.5, 0.62), (0.0, 1.5, 0.55), 40)


{"decke": decke, "schlaf": schlaf, "kueche": kueche, "wohnen": lambda: (wohnen(), blick(0, 130, **FRONT)), "fenster": fenster_offen, "heizung": heizung, "thermostat": thermostat, "leer": leer, "flur": flur}[SZENE]()
# Entrauschen: wenige Strahlen reichen dann, ohne dass Ecken im Film flimmern
ng = bpy.data.node_groups.new("Entrauschen", "CompositorNodeTree")
ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
s.compositing_node_group, s.render.use_compositing = ng, True
s.view_layers[0].use_pass_normal = s.view_layers[0].use_pass_diffuse_color = True
rl, dn, ra = ng.nodes.new("CompositorNodeRLayers"), ng.nodes.new("CompositorNodeDenoise"), ng.nodes.new("NodeGroupOutput")
ng.links.new(rl.outputs["Image"], dn.inputs["Image"])
ng.links.new(rl.outputs["Normal"], dn.inputs["Normal"])
ng.links.new(rl.outputs["Diffuse Color"], dn.inputs["Albedo"])
ng.links.new(dn.outputs[0], ra.inputs[0])
if SZENE in ("schlaf", "kueche", "wohnen"):  # darunter liegt im Film der Messstreifen auf dunklem Grund
    s.render.use_border, s.render.border_min_y = True, 0.40
ORDNER.mkdir(parents=True, exist_ok=True)
bilder = []
for t in A[2].split(","):
    a, _, b = t.partition("-")
    bilder += range(int(a), int(b or a) + 1)
for f in bilder:
    z = ORDNER / f"{f:04d}.png"
    if z.exists() and z.stat().st_size > 1000:
        continue
    s.frame_set(f)
    s.render.filepath = str(z)
    bpy.ops.render.render(write_still=True)
