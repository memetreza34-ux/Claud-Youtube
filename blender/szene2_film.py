"""Phase 09 – Bewegungsprobe: 83 Sitze -> 83 anonyme Stimmen -> 44 Stimmen neben 39 Sitzen.

  blender -b -P blender/szene2_film.py -- <profil> <ordner> <bilder>      Bilder: 0-239 | 30,95,200 | 0-239/4
Fortsetzen: denselben Befehl noch einmal. Nach Änderungen an Code, Texturen oder Profil einen neuen Ordner nehmen.
Farbe steht nur für Sitze. Die Karten verlieren ihre Farbe, bevor sie die Urne erreichen; wohin eine Karte
danach geht, ist ausgelost. Die 39 blauen Plättchen sind Sitze und liegen neben den Stimmen, nie darin.
"""
import json
import math
import random
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import bpy  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402

T0 = time.time()
from fortsetzen import bild_sichern, kennung, ordner_oeffnen, png_ganz, schreiben  # noqa: E402
from gemeinsam import bildstoff, flaeche, lampe, quader, stoff  # noqa: E402
from szene2_wahl import FRAKTIONEN, STUFE, hintergrund, plaetze, raenge, s, urne  # noqa: E402

FPS, BILDER = 30, 240
PROFILE = {
    # Name: Verfahren, Strahlen, Rauschgrenze, Auflösung in %, Lichtwege
    "referenz": ("CYCLES", 320, 0.01, 100, 10),
    "c128": ("CYCLES", 128, 0.02, 100, 8),
    "c64": ("CYCLES", 64, 0.04, 100, 6),
    "c32": ("CYCLES", 32, 0.08, 100, 5),
    "film": ("CYCLES", 40, 0.06, 100, 12),  # gewählt: wenige Strahlen, aber genug Wege durch das Acryl
    "c64-75": ("CYCLES", 64, 0.04, 75, 6),
    "eevee64": ("BLENDER_EEVEE", 64, 0, 100, 0),
    "eevee32": ("BLENDER_EEVEE", 32, 0, 100, 0),
    "eevee16": ("BLENDER_EEVEE", 16, 0, 100, 0),
    "entwurf": ("BLENDER_EEVEE", 8, 0, 40, 0),
}

# Zeiten in Sekunden
AB_KARTEN, KARTEN_STREU, FLUG1 = 0.60, 1.25, 0.80
URNE_WEG, URNE_DAUER = 2.82, 0.48
AB_SORT, SORT_STREU, FLUG2 = 2.95, 0.80, 0.48
AB_SITZE, SITZE_STREU, FLUG3 = 4.55, 0.65, 0.58
LINIE, LINIE_DAUER = 5.70, 0.30
HEBEN, HEBEN_DAUER = 5.90, 0.45

URNE = (0.0, -0.17)
UM = (0.128, 0.104, 0.130)  # Urnenmaße
G = 1.45  # Karten werden auf dem Weg zum Stapel größer, damit man sie zählen kann
DICKE = 0.0021
ZD = DICKE * G
STAPEL = {"44": (0.075, -0.300), "34": (-0.104, -0.285), "5": (-0.027, -0.335)}
SITZE = (0.156, -0.300)
HUB = 0.017


def weich(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


def anteil(t, ab, dauer):
    return min(1, max(0, (t - ab) / dauer))


def misch(a, b, k):
    return tuple(p + (q - p) * k for p, q in zip(a, b))


def bezier(p, t):
    u = 1 - t
    return tuple(u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d for a, b, c, d in zip(*p))


# ───────── Stoffe ─────────
def papier():
    """Ein Stoff für alle Karten, die Farbe kommt je Bild aus dem Objekt."""
    m = stoff("Papier", rau=0.75)
    n, l = m.node_tree.nodes, m.node_tree.links
    i = n.new("ShaderNodeObjectInfo")
    l.new(i.outputs["Color"], n["Principled BSDF"].inputs["Base Color"])
    return m


PAPIER = papier()
LINIENSTOFF = stoff("Linie", (1.0, 0.16, 0.0), 0.6, Emission_Color=(1.0, 0.13, 0.0, 1), Emission_Strength=0.55)


def kartenform():
    """Gefaltete Karte mit zwei Formen: aufgestellt (Sitzplatz) und zusammengelegt (Stimmzettel)."""
    b, h, spreiz, d = 0.047, 0.056, 0.017, DICKE * 0.40
    steh = [(-spreiz, 0), (-spreiz * 0.45, h * 0.6), (-0.0012, h * 0.985), (0, h), (0.0012, h * 0.985), (spreiz * 0.45, h * 0.6), (spreiz, 0)]
    u, o = DICKE * 0.24, DICKE * 0.76
    flach = [(-h / 2, u), (h * 0.1, u), (h / 2 - 0.0008, u), (h / 2, DICKE / 2), (h / 2 - 0.0008, o), (h * 0.1, o), (-h / 2, o)]
    v = [(x, y, z) for x in (-b / 2, b / 2) for y, z in steh]
    k = len(steh)
    me = bpy.data.meshes.new("Karte")
    me.from_pydata(v, [], [(i, k + i, k + i + 1, i + 1) for i in range(k - 1)])
    me.materials.append(PAPIER)
    ob = bpy.data.objects.new("Karte", me)
    bpy.context.collection.objects.link(ob)
    ob.shape_key_add(name="steht")
    s2 = ob.shape_key_add(name="flach")
    for i, (x, y, z) in enumerate((x, y, z) for x in (-b / 2, b / 2) for y, z in flach):
        s2.data[i].co = (x, y, z)
    mo = ob.modifiers.new("Dicke", "SOLIDIFY")
    mo.thickness, mo.offset = d, 0
    return ob


def setze(o, f, ort=None, dreh=None, farbe=None, flach=None, g=None):
    if ort is not None:
        o.location = ort
        o.keyframe_insert("location", frame=f)
    if dreh is not None:
        o.rotation_euler = dreh
        o.keyframe_insert("rotation_euler", frame=f)
    if farbe is not None:
        o.color = (*farbe, 1)
        o.keyframe_insert("color", frame=f)
    if g is not None:
        o.scale = (g, g, g)
        o.keyframe_insert("scale", frame=f)
    if flach is not None:
        kb = o.data.shape_keys.key_blocks["flach"]
        kb.value = flach
        kb.keyframe_insert("value", frame=f)


def spanne(ab, bis):
    return range(max(0, math.floor(ab * FPS)), min(BILDER, math.ceil(bis * FPS)) + 1)


# ───────── Aufbau ─────────
holz = bildstoff("Holz film", "tex/w002c.png", rau_datei="tex/w002r.png", normal="tex/w002n.png", normstaerke=0.4, ton=(0.98, 0.95, 0.86), gamma=1.2, saettigung=0.80)
flaeche("Pult", 2.7, 2.7, holz, (0, -0.40, 0), kachel=2.07)
raenge()
hintergrund(1.60, 3.5, 0.10, 1.5, "bild/saal-1825.jpg")
kasten = urne((*URNE, 0), 0, masse=UM)

for m in bpy.data.materials:
    if m.name.startswith("Acryl"):
        m.use_raytrace_refraction = True
        m.thickness_mode = "SLAB"
        m.node_tree.nodes["Principled BSDF"].inputs["IOR"].default_value = 1.12
        # Cycles ohne Kaustik lässt durch Acryl kein Licht: für Schatten- und Streustrahlen ist es deshalb einfach klar
        n, l = m.node_tree.nodes, m.node_tree.links
        weg, klar, mix, oder = n.new("ShaderNodeLightPath"), n.new("ShaderNodeBsdfTransparent"), n.new("ShaderNodeMixShader"), n.new("ShaderNodeMath")
        klar.inputs[0].default_value = (0.90, 0.94, 0.95, 1)
        oder.operation = "MAXIMUM"
        l.new(weg.outputs["Is Shadow Ray"], oder.inputs[0])
        l.new(weg.outputs["Is Diffuse Ray"], oder.inputs[1])
        l.new(oder.outputs[0], mix.inputs[0])
        l.new(n["Principled BSDF"].outputs[0], mix.inputs[1])
        l.new(klar.outputs[0], mix.inputs[2])
        l.new(mix.outputs[0], n["Material Output"].inputs[0])
farben = [(n, c) for n, z, c in FRAKTIONEN for _ in range(z)]
wuerfel = random.Random(9)
start = [AB_KARTEN + KARTEN_STREU * i / 82 for i in range(83)]
wuerfel.shuffle(start)
rang = {i: k for k, i in enumerate(sorted(range(83), key=lambda i: start[i]))}  # Reihenfolge an der Urne
ziele = ["44"] * 44 + ["34"] * 34 + ["5"] * 5
wuerfel.shuffle(ziele)
hoch = {"44": 0, "34": 0, "5": 0}
stapelplatz = {}
for k in range(83):  # k = Reihenfolge beim Auszählen, die oberste Karte zuerst
    n = ziele[k]
    stapelplatz[82 - k] = (n, hoch[n], k)
    hoch[n] += 1

sitze = []
for i, ((w, reihe, r), (name, c)) in enumerate(zip(plaetze(), farben)):
    a = math.radians(w)
    platz = (r * math.cos(a), r * math.sin(a), (reihe + 1) * STUFE)
    dreh0 = a - math.pi / 2 + wuerfel.gauss(0, 0.04)
    q = quader("Sitz", (0.047, 0.046, DICKE * 0.94), PAPIER, (platz[0], platz[1], platz[2] + DICKE / 2), (0, 0, a - math.pi / 2), rund=0.0003, segmente=2)
    q.color = (*c, 1)
    if name == "AfD":
        sitze.append((q, tuple(q.location), a - math.pi / 2))

    o = kartenform()
    platz = (platz[0], platz[1], platz[2] + DICKE)
    hell = 0.80 + wuerfel.random() * 0.06
    weiss = (hell, hell * 0.985, hell * 0.945)
    setze(o, 0, platz, (0, 0, dreh0), c, 0.0, 1.0)

    # 1. Flug: vom Sitz über den Schlitz, unterwegs geht die Farbe verloren
    ab, k = start[i], rang[i]
    schlitz = (URNE[0] + wuerfel.uniform(-0.034, 0.034), URNE[1], UM[2] + 0.040)
    p = (platz, (platz[0] * 0.95, platz[1], platz[2] + 0.16 + wuerfel.random() * 0.08), (schlitz[0] * 4, URNE[1] + wuerfel.uniform(-0.05, 0.10), UM[2] + 0.17 + wuerfel.random() * 0.10), schlitz)
    drall = wuerfel.choice((-1, 1)) * 2 * math.pi
    lage = k // 2
    quer = lage % 2
    ruhe = (URNE[0] + (k % 2 - 0.5) * (0.056 if quer else 0.052) + wuerfel.gauss(0, 0.002), URNE[1] + wuerfel.gauss(0, 0.006), 0.007 + lage * DICKE * 1.02)
    ruhedreh = (math.pi / 2 if quer else 0) + wuerfel.gauss(0, 0.07)
    for f in spanne(ab, ab + FLUG1 + 0.17):
        x = anteil(f / FPS, ab, FLUG1)
        if x < 1:
            e = x ** 2.1
            setze(o, f, bezier(p, e), (math.pi / 2 * weich((x - 0.1) / 0.8), 0, dreh0 + (drall - dreh0) * weich(x)), misch(c, weiss, weich((x - 0.05) / 0.55)), weich(x / 0.5), 1.0)
        else:
            y = anteil(f / FPS, ab + FLUG1, 0.15)
            setze(o, f, misch(schlitz, ruhe, y ** 1.3), (math.pi / 2 * (1 - weich((y - 0.35) / 0.65)), 0, drall + ruhedreh * weich((y - 0.35) / 0.65)), weiss, 1.0, 1.0)

    # 2. Flug: auszählen
    n, h, folge = stapelplatz[k]
    ab = AB_SORT + SORT_STREU * folge / 82
    x0, y0 = STAPEL[n]
    ende = (x0 + wuerfel.gauss(0, 0.0007), y0 + wuerfel.gauss(0, 0.0007), h * ZD)
    enddreh = drall + math.pi + wuerfel.gauss(0, 0.012)  # Falz nach vorn: jede Stimme zeigt genau eine Kante
    oben = max(ruhe[2], ende[2]) + 0.06 + wuerfel.random() * 0.03
    p = (ruhe, (ruhe[0], ruhe[1], oben), (ende[0], ende[1], oben + 0.02), ende)
    for f in spanne(ab, ab + FLUG2):
        x = weich(anteil(f / FPS, ab, FLUG2))
        setze(o, f, bezier(p, x), (0.35 * math.sin(math.pi * x), 0, drall + ruhedreh + (enddreh - drall - ruhedreh) * x), g=1 + (G - 1) * x)
    # 3. Die fünf über der Marke heben sich ab
    if n == "44" and h >= 39:
        for f in spanne(HEBEN, HEBEN + HEBEN_DAUER):
            y = anteil(f / FPS, HEBEN, HEBEN_DAUER)
            e = 1 + 2.2 * (y - 1) ** 3 + 1.2 * (y - 1) ** 2  # leichtes Überschwingen
            setze(o, f, (ende[0], ende[1], ende[2] + HUB * e))

# 39 Sitzplättchen kommen neben die Stimmen
for h, (q, ort, d) in enumerate(sitze):
    ab = AB_SITZE + SITZE_STREU * h / 38
    ende = (SITZE[0] + wuerfel.gauss(0, 0.0005), SITZE[1] + wuerfel.gauss(0, 0.0005), h * ZD + ZD / 2)
    enddreh = wuerfel.gauss(0, 0.010)
    p = (ort, (ort[0], ort[1], ort[2] + 0.14), (ende[0], ende[1] + 0.05, ende[2] + 0.13), ende)
    setze(q, 0, ort, (0, 0, d), g=1.0)
    for f in spanne(ab, ab + FLUG3):
        x = weich(anteil(f / FPS, ab, FLUG3))
        setze(q, f, bezier(p, x), (0, 0, d + (enddreh - d) * x), g=1 + (G - 1) * x)

# Urne wird abgehoben, der Boden geht mit
for f in spanne(URNE_WEG, URNE_WEG + URNE_DAUER):
    x = anteil(f / FPS, URNE_WEG, URNE_DAUER)
    kasten.location = (URNE[0], URNE[1], 0.75 * x ** 2.2)
    kasten.keyframe_insert("location", frame=f)
bpy.data.objects["Boden"].hide_render = True

# Marke auf Höhe des 39. Sitzes
Z39 = 39 * ZD
linie = quader("Marke", (1, 0.0016, 0.0016), LINIENSTOFF, (0, 0, 0), rund=0.0005)
rechts, links = SITZE[0] + 0.036, STAPEL["44"][0] - 0.044
for f in [0, *spanne(LINIE, LINIE + LINIE_DAUER)]:
    x = max(0.0001, weich(anteil(f / FPS, LINIE, LINIE_DAUER)))
    linie.scale.x = (rechts - links) * x
    linie.location = (rechts - (rechts - links) * x / 2, SITZE[1] - 0.0425, Z39 + (0.0006 if x > 0.001 else -0.05))
    linie.keyframe_insert("scale", frame=f)
    linie.keyframe_insert("location", frame=f)

# ───────── Licht ─────────
lampe("SUN", (-0.80, 0.52, 0.72), (0, 0, 0), 3.6, (1.0, 0.85, 0.66), 0.025)
lampe("AREA", (0.35, 1.0, 1.1), (0, 0.1, 0.1), 14, (0.79, 0.89, 1.0), 1.3)
lampe("AREA", (0.45, -1.2, 0.75), (0, -0.1, 0.1), 9, (1.0, 0.93, 0.84), 1.0)

# ───────── Kamera: Zeit, Ort, Blickpunkt, Brennweite, Schärfepunkt ─────────
WEG = [
    (0.00, (-0.215, -0.30, 0.245), (0.03, 0.26, 0.170), 31, (0.02, 0.24, 0.16)),
    (0.90, (-0.13, -0.78, 0.430), (0.00, 0.10, 0.155), 33, (0.0, 0.15, 0.12)),
    (1.90, (0.08, -0.88, 0.400), (0.01, -0.02, 0.150), 36, (0.0, -0.10, 0.12)),
    (2.80, (0.12, -0.82, 0.300), (0.00, -0.17, 0.100), 38, (0.0, -0.20, 0.08)),
    (3.90, (-0.05, -0.95, 0.265), (-0.012, -0.28, 0.078), 40, (0.0, -0.33, 0.07)),
    (4.60, (-0.05, -0.95, 0.235), (0.005, -0.29, 0.080), 41, (0.02, -0.335, 0.08)),
    (5.75, (0.03, -0.88, 0.180), (0.113, -0.30, 0.084), 49, (0.11, -0.335, 0.10)),
    (6.70, (0.09, -0.86, 0.158), (0.114, -0.30, 0.085), 51, (0.115, -0.335, 0.10)),
    (8.00, (0.128, -0.845, 0.152), (0.115, -0.30, 0.086), 52, (0.115, -0.335, 0.10)),
]


def kurve(t, spalte):
    """Weiche Kurve durch alle Stützpunkte (Catmull-Rom mit Zeitabständen)."""
    z = [w[0] for w in WEG]
    k = max(0, min(len(z) - 2, next((i for i in range(len(z) - 1) if t <= z[i + 1]), len(z) - 2)))
    p = [w[spalte] if isinstance(w[spalte], tuple) else (w[spalte],) for w in WEG]

    def steig(i):
        if i in (0, len(z) - 1):
            j = 0 if i == 0 else i - 1
            return tuple((b - a) / (z[j + 1] - z[j]) * (0.6 if i == 0 else 0.4) for a, b in zip(p[j], p[j + 1]))
        return tuple((b - a) / (z[i + 1] - z[i - 1]) for a, b in zip(p[i - 1], p[i + 1]))
    d = z[k + 1] - z[k]
    x = (t - z[k]) / d
    h = (2 * x ** 3 - 3 * x * x + 1, x ** 3 - 2 * x * x + x, -2 * x ** 3 + 3 * x * x, x ** 3 - x * x)
    return tuple(h[0] * a + h[1] * d * m + h[2] * b + h[3] * d * n for a, b, m, n in zip(p[k], p[k + 1], steig(k), steig(k + 1)))


c = bpy.data.cameras.new("Kamera")
c.sensor_fit, c.sensor_height, c.clip_start = "VERTICAL", 36, 0.005
c.shift_x, c.shift_y = 0.030, -0.010  # Motiv etwas nach links: rechts liegen in den Apps die Knöpfe
c.dof.use_dof, c.dof.aperture_fstop, c.dof.aperture_blades = True, 4.5, 9
kam = bpy.data.objects.new("Kamera", c)
bpy.context.collection.objects.link(kam)
s.camera = kam
vorher = None
for f in range(BILDER + 1):
    t = f / FPS
    ort, ziel, scharf = (Vector(kurve(t, i)) for i in (1, 2, 4))
    mm = kurve(t, 3)
    blick = (ziel - ort).normalized()
    kam.location = ort
    e = blick.to_track_quat("-Z", "Y").to_euler("XYZ", vorher) if vorher else blick.to_track_quat("-Z", "Y").to_euler()
    kam.rotation_euler = vorher = e
    c.lens = mm[0]
    c.dof.focus_distance = (scharf - ort).dot(blick)
    for d, was in ((kam, "location"), (kam, "rotation_euler"), (c, "lens"), (c.dof, "focus_distance")):
        d.keyframe_insert(was, frame=f)

# ───────── Rendern ─────────
profil, ordner, wahl = sys.argv[sys.argv.index("--") + 1:][:3]
art, proben, grenze, prozent, wege = PROFILE[profil]
s.render.engine = art
s.render.resolution_percentage = prozent
s.render.fps = FPS
s.render.use_persistent_data = True
s.render.use_motion_blur, s.render.motion_blur_shutter = True, 0.5
s.render.image_settings.file_format = "PNG"
s.render.image_settings.compression = 15
if art == "CYCLES":
    y = s.cycles
    y.samples, y.adaptive_threshold, y.max_bounces = proben, grenze, wege
    y.diffuse_bounces, y.glossy_bounces, y.transmission_bounces = min(wege, 4), min(wege, 4), wege
    y.caustics_reflective = y.caustics_refractive = False
    y.denoising_input_passes, y.denoising_prefilter = "RGB_ALBEDO_NORMAL", "ACCURATE" if proben > 100 else "FAST"
    y.denoising_use_gpu = True
else:
    y = s.eevee
    y.taa_render_samples = proben
    y.use_raytracing = True
    y.use_shadows = True

if "--nur-objekte" in sys.argv:  # Messung Hybrid: Hintergrund weg, Pult fängt nur noch Schatten
    s.render.film_transparent = True
    for o in s.objects:
        if o.name.startswith("Pult"):
            o.is_shadow_catcher = True
        elif o.name.startswith(("Saal", "Rang")):
            o.hide_render = True

ziel = Path(ordner)
hier = Path(__file__).parent
texturen = [bpy.path.abspath(i.filepath) for i in bpy.data.images if i.source == "FILE" and i.filepath]
ordner_oeffnen(ziel, kennung(
    [bpy.app.version_string, profil, PROFILE.get(profil), "--saat" in sys.argv, "--nur-objekte" in sys.argv],
    [__file__, hier / "gemeinsam.py", hier / "szene2_wahl.py", *texturen]), profil)
schritt = 1
if "/" in wahl:
    wahl, schritt = wahl.split("/")
bilder = [int(x) for x in wahl.split(",")] if "-" not in wahl else list(range(int(wahl.split("-")[0]), int(wahl.split("-")[1]) + 1, int(schritt)))

ANKER = {
    "44": (STAPEL["44"][0], STAPEL["44"][1], 44 * ZD), "39": (SITZE[0], SITZE[1], Z39), "34": (*STAPEL["34"], 34 * ZD), "5": (*STAPEL["5"], 5 * ZD),
    "marke": (links, SITZE[1] - 0.0425, Z39), "fuenf": (STAPEL["44"][0], STAPEL["44"][1] - 0.04, 41.5 * ZD + HUB), "fuenfrand": (STAPEL["44"][0] + 0.036, STAPEL["44"][1] - 0.04, 41.5 * ZD + HUB),
    "fuss44": (STAPEL["44"][0], STAPEL["44"][1] - 0.04, 0), "fuss39": (SITZE[0], SITZE[1] - 0.0334, 0), "fuss34": (STAPEL["34"][0], STAPEL["34"][1] - 0.04, 0), "fuss5": (STAPEL["5"][0], STAPEL["5"][1] - 0.04, 0),
    "marke44": (STAPEL["44"][0], STAPEL["44"][1] - 0.0406, Z39), "marke39": (SITZE[0], SITZE[1] - 0.0334, Z39),
}
if profil != "anker":
    aus = []
    for f in range(BILDER):
        s.frame_set(f)
        aus.append({k: [round(v.x * 1080, 1), round((1 - v.y) * 1920, 1)] for k, v in ((k, world_to_camera_view(s, kam, Vector(p))) for k, p in ANKER.items())})
    schreiben(ziel / "anker.json", json.dumps(aus))
print(f"AUFBAU {time.time() - T0:.1f} s", flush=True)
zeiten = {}
for f in bilder:
    pfad = ziel / f"{f:04d}.png"
    if profil != "entwurf" and "--neu" not in sys.argv and png_ganz(pfad):
        continue  # abgebrochene Läufe setzen fort, der Ordner gehört nachweislich zu diesem Aufbau
    t = time.time()
    s.frame_set(f)
    if art == "CYCLES":
        s.cycles.seed = f + (1000 if "--saat" in sys.argv else 0)  # Rauschen wandert, --saat prüft das Flimmern
    def rendern(datei):
        s.render.filepath = str(datei)
        bpy.ops.render.render(write_still=True)
    bild_sichern(pfad, rendern)
    zeiten[f] = round(time.time() - t, 2)
    print(f"BILD {f} {zeiten[f]} s", flush=True)
if zeiten:
    schreiben(ziel / f"zeiten-{min(zeiten)}.json", json.dumps(zeiten))
