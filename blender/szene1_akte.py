"""Szene 1 – Der Maut-Bericht: Zustand a = geschlossener Stapel (725 Blatt), Zustand b = Seite 517 aufgeschlagen."""
import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from gemeinsam import *  # noqa: F403

zustand, ziel, entwurf = argumente()
random.seed(517)
s = neu(entwurf, belichtung=0.1)
welt((0.55, 0.68, 0.9), 0.16)

A4B, A4H, BLATT = 0.210, 0.297, 0.000102
tisch = bildstoff("Tisch", "tex/w002c.png", rau_datei="tex/w002r.png", normal="tex/w002n.png", normstaerke=0.6, ton=(0.62, 0.30, 0.15), gamma=2.6)
papier = stoff("Papier", (0.86, 0.845, 0.80), 0.75)
papier2 = stoff("Papier warm", (0.80, 0.78, 0.72), 0.75)
wand = stoff("Wand", (0.60, 0.57, 0.52), 0.95)
orange = stoff("Orange", (1.0, 0.27, 0.02), 0.35, Transmission_Weight=0.0)
schwarz = stoff("Schwarz", (0.012, 0.012, 0.014), 0.32)
stahl = stoff("Stahl", (0.75, 0.74, 0.72), 0.22, 1.0)

flaeche("Tischplatte", 1.8, 1.8, tisch, (0, 0.2, 0), kachel=1.5)


def stapel(anzahl, x, y, dreh, start=0.0, streuung=0.0005):
    """Jedes Blatt ist ein eigener Körper: So entstehen echte, leicht unruhige Papierkanten."""
    v, f = [], []
    zug = 0
    for i in range(anzahl):
        zug = zug * 0.93 + random.gauss(0, streuung * 0.35)
        dx, dy = zug + random.gauss(0, streuung), random.gauss(0, streuung)
        w = random.gauss(0, 0.0012)
        z0 = start + i * BLATT
        n = len(v)
        for z in (z0, z0 + BLATT * 0.82):
            for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                px, py = a * A4B / 2, b * A4H / 2
                v.append((px * math.cos(w) - py * math.sin(w) + dx, px * math.sin(w) + py * math.cos(w) + dy, z))
        f += [tuple(n + k for k in q) for q in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]
    me = bpy.data.meshes.new("Stapel")
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new("Stapel", me)
    me.materials.append(papier)
    me.materials.append(papier2)
    for i in range(anzahl):
        if random.random() < 0.3:
            for k in range(6):
                me.polygons[i * 6 + k].material_index = 1
    o.location, o.rotation_euler = (x, y, 0), (0, 0, dreh)
    bpy.context.collection.objects.link(o)
    return start + anzahl * BLATT


def auf(x, y, dreh, u, w, z):
    """Punkt auf einem gedrehten Blatt (u, w von links unten)."""
    px, py = (u - 0.5) * A4B, (w - 0.5) * A4H
    return (x + px * math.cos(dreh) - py * math.sin(dreh), y + px * math.sin(dreh) + py * math.cos(dreh), z)


def fahne(x, y, dreh, w, z):
    p = auf(x, y, dreh, 1.0, w, z)
    flaeche("Fahne", 0.052, 0.014, orange, (p[0] + 0.006 * math.cos(dreh), p[1] + 0.006 * math.sin(dreh), z), (0, 0, dreh), 12, lambda u, _: -0.004 * max(0, u - 0.55) ** 1.5 * 3)


def foto(b, h, ort, neig, dreh):
    """Echtes Pressefoto als Abzug mit weißem Rand, an die Wand gelehnt."""
    e = bpy.data.objects.new("Fotohalter", None)
    e.location, e.rotation_euler = ort, (math.radians(90 - neig), 0, dreh)
    bpy.context.collection.objects.link(e)
    r = quader("Abzug", (b + 0.016, h + 0.016, 0.0016), stoff("Fotorand", (0.9, 0.9, 0.88), 0.25), rund=0.0003)
    m = bildstoff("Foto", "bild/scheuer-hoch.jpg", rau=0.22, Coat_Weight=0.4, Coat_Roughness=0.12)
    f = flaeche("Foto", b, h, m, (0, 0, 0.0011))
    for o in (r, f):
        o.parent = e
        o.location.y += h / 2 + 0.008


def fenster(ziel, rot, staerke):
    """Sonne durch ein Sprossenfenster mit Lamellen: gibt natürliche Lichtkanten statt gleichmäßiger Helligkeit."""
    lampe("SUN", rot, ziel, staerke, (1.0, 0.80, 0.58), 0.012)
    r = Vector(rot).normalized() * 1.5 + Vector(ziel)
    q = (Vector(ziel) - r).to_track_quat("-Z", "Y").to_euler()
    halter = bpy.data.objects.new("Fenster", None)
    halter.location, halter.rotation_euler = r, q
    bpy.context.collection.objects.link(halter)
    return halter


def blende(halter, b, h, x, y):
    o = quader("Blende", (b, h, 0.01), schwarz)
    o.parent, o.location = halter, (x, y, 0)
    o.visible_camera = False
    return o


if zustand == "a":
    dreh = math.radians(-21)
    x, y = -0.018, -0.01
    oben = stapel(725, x, y, dreh)
    deck = bildstoff("Deckblatt", "dok/deckblatt.png", rau=0.7)
    flaeche("Deckblatt", A4B, A4H, deck, (x, y, oben + 0.0004), (0, 0, dreh), 40, lambda u, w: 0.05 * max(0, u - 0.74) ** 2 * max(0, 0.5 - w))
    fahne(x, y, dreh, 0.22, BLATT * (725 - 517))
    foto(0.33, 0.411, (0.030, 0.345, 0.001), 8, math.radians(4))
    flaeche("Wand", 3, 2, wand, (0, 0.47, 0.9), (math.radians(90), 0, 0))
    ziel_l = (0.0, 0.1, 0.13)
    h = fenster(ziel_l, (-0.95, -0.80, 0.86), 6.0)
    # Fensterkreuz und Rollokante: Gesicht und Bericht liegen im Licht, der Rest fällt ab
    blende(h, 0.022, 1.6, -0.165, 0)
    blende(h, 1.0, 1.6, 0.72, 0)
    blende(h, 1.0, 1.6, -0.80, 0)
    for i in range(6):
        blende(h, 1.6, 0.013, 0, 0.205 + i * 0.034)
    lampe("AREA", (-0.9, -0.5, 0.9), (0, 0.05, 0.1), 8, (0.70, 0.83, 1.0), 0.9)
    lampe("AREA", (0.8, 0.0, 0.4), (0, 0.1, 0.12), 2.2, (1.0, 0.66, 0.38), 0.4)
    kamera((0.045, -0.66, 0.365), (0.010, 0.10, 0.158), 44, 8.0, (0, 0.10, 0.10))
    punkte = {"fahne": auf(x, y, dreh, 1.08, 0.22, BLATT * 208), "deck": auf(x, y, dreh, 0.5, 0.75, oben)}
else:
    dreh = math.radians(7)
    x, y = -0.03, 0.02
    oben = stapel(208, x, y, dreh)
    seite = bildstoff("Seite 517", "dok/seite-517-markiert.png", rau=0.75)

    def welle(u, w):
        return 0.0006 + 0.011 * max(0, 0.30 - u) ** 1.6 + 0.0012 * math.sin(w * 3.1) * u

    flaeche("Seite 517", A4B, A4H, seite, (x, y, oben), (0, 0, dreh), 60, welle)
    fahne(x, y, dreh, 0.93, oben + 0.0008)
    stapel(516, -0.142, 0.345, math.radians(-5))  # die ersten 516 Blatt liegen dahinter
    foto(0.064, 0.0797, (0.021, 0.169, 0.001), 40, math.radians(4))
    mitte = auf(x, y, dreh, 0.70, 1 - 0.225, oben)
    h = fenster(mitte, (-0.80, 0.62, 0.60), 8.5)
    blende(h, 1.6, 1.0, 0, 0.5 + 0.026)
    blende(h, 1.6, 1.0, 0, -0.5 - 0.027)
    lampe("AREA", (-0.6, 0.0, 0.7), (0, 0.15, 0), 1.1, (0.70, 0.83, 1.0), 0.7)
    lampe("AREA", (0.25, -0.05, 0.40), (0.04, 0.22, 0.05), 0.7, (1.0, 0.78, 0.55), 0.3)
    lampe("AREA", (-0.30, 0.02, 0.22), (-0.10, 0.20, 0.03), 0.55, (1.0, 0.80, 0.58), 0.15)
    q = lambda u, w: auf(x, y, dreh, u, 1 - w, oben)  # noqa: E731
    blick = (mitte[0] + 0.002, mitte[1] + 0.020, mitte[2])
    kamera((mitte[0] + 0.010, mitte[1] - 0.135, 0.225), blick, 54, 10.0, q(0.7, 0.225))
    punkte = {"q1l": q(0.637, 0.137), "q1r": q(0.8185, 0.137), "q2l": q(0.532, 0.337), "q2r": q(0.64, 0.337)}

rendern(ziel, punkte)
