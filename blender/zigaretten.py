"""Szenen für „Warum bekommen manche Leute steuerfreie Zigaretten?“ (Reel 21, EEVEE, lokal und kostenlos).

  blender -b -P blender/zigaretten.py -- <szene> <ordner> <bilder> [prozent] [strahlen]
Szenen: einstieg, lohn, steuer, halle, bank, tisch. Bild 0 = Szenenbeginn, alle Zeiten kommen aus
animationen/src/szenen/reel-21-zigaretten-zeiten.ts. Vorhandene Bilder werden übersprungen, nach einer
Änderung einen neuen Ordner nehmen. Eine Einheit sind 10 cm. Markenlose Modelle, symbolische Darstellung.
"""
import math
import random
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import bmesh  # noqa: E402
import bpy  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402
from gemeinsam import WURZEL, bildstoff, flaeche, kamera, lampe, neu, quader, stoff, welt, zylinder  # noqa: E402

A = sys.argv[sys.argv.index("--") + 1:]
SZENE, ORDNER = A[0], Path(A[1])
PROZENT = int(A[3]) if len(A) > 3 else 100
STRAHLEN = int(A[4]) if len(A) > 4 else 24
s = neu(False, "Medium High Contrast")
s.render.engine = "BLENDER_EEVEE"
s.eevee.taa_render_samples = STRAHLEN
s.eevee.use_raytracing = s.eevee.use_shadows = True
s.eevee.shadow_pool_size = "1024"  # die Halle hat viele Lampen, sonst fehlen Schatten
s.render.resolution_percentage, s.render.fps = PROZENT, 30
random.seed(4)
R = math.radians
TEX = WURZEL / "animationen/public/reel-21/tex"
Z = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", (WURZEL / "animationen/src/szenen/reel-21-zigaretten-zeiten.ts").read_text())}
BEGINN = {"einstieg": 0.0, "lohn": Z["diese"] - 0.5, "steuer": Z["dass"] - 0.35, "halle": Z["weltkrieg"] - 0.9, "bank": Z["wenig"] - 0.6, "tisch": Z["ausnahme"] - 1.0, "cover": 0.0}[SZENE]


def b(name, plus=0.0):
    """Wortzeit → Bild in dieser Szene."""
    return round((Z[name] + plus - BEGINN) * 30)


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


def druck(name, rau=0.6):
    return bildstoff(name, TEX / f"{name}.png", rau)


KARTON = koernig(stoff("Karton", (0.50, 0.495, 0.48), 0.52), 60, 0.05, 0.004)
KARTON2 = stoff("Karton hell", (0.80, 0.77, 0.70), 0.55)
FUGE = stoff("Fuge", (0.05, 0.05, 0.052), 0.8)
BAND = stoff("Band", (1.0, 0.19, 0.01), 0.3, Emission_Color=(1.0, 0.19, 0.01, 1), Emission_Strength=0.12)
SCHNITT = stoff("Schnitt", (0.70, 0.66, 0.58), 0.8)
NUSS = bildstoff("Nuss", "tex/w002c.png", 0.42, "tex/w002r.png", "tex/w002n.png", 2.4, ton=(0.40, 0.22, 0.12))
KISTE = bildstoff("Kiste", "tex/w002c.png", 0.7, "tex/w002r.png", "tex/w002n.png", 1.0, ton=(0.80, 0.56, 0.34))
DUNKEL = stoff("Dunkel", (0.018, 0.020, 0.024), 0.5)
EISEN = koernig(stoff("Eisen", (0.075, 0.085, 0.09), 0.48, 0.85), 30, 0.12)
STAHL = stoff("Stahl", (0.55, 0.56, 0.58), 0.3, 1.0)
PAPIER = stoff("Papier", (0.80, 0.77, 0.69), 0.85)
KRAFT = koernig(stoff("Kraftpapier", (0.42, 0.27, 0.14), 0.85), 50, 0.25)
LEDER = koernig(stoff("Leder", (0.022, 0.020, 0.021), 0.60), 26, 0.20, 0.02)
JACKE = koernig(stoff("Jacke", (0.030, 0.038, 0.055), 0.92), 90, 0.7, 0.02)


def keil(o, eigenschaft, werte, art=None, index=-1):
    for f, w in werte:
        if index < 0:
            setattr(o, eigenschaft, w)
        else:
            getattr(o, eigenschaft)[index] = w
        o.keyframe_insert(eigenschaft, index=index, frame=f)
    if art and o.animation_data:
        for kurve in kurven(o):
            if kurve.data_path == eigenschaft:
                for p in kurve.keyframe_points:
                    p.interpolation = art
    return o


def kurven(o):
    a = o.animation_data.action
    return [k for la in a.layers for st in la.strips for cb in st.channelbags for k in cb.fcurves]


def hell(o, werte, art=None):
    keil(o.data, "energy", werte, art)
    return o


def stoffwert(m, feld, werte):
    e = m.node_tree.nodes["Principled BSDF"].inputs[feld]
    for f, w in werte:
        e.default_value = w
        e.keyframe_insert("default_value", frame=f)


def leer(name, ort=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    o.location = ort
    bpy.context.collection.objects.link(o)
    return o


def drehkoerper(name, profil, mat, ort, ecken=64):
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


def fahrt(stationen, mm=50, blende=None):
    """Kamera über mehrere Stationen: (bild, ort, ziel). Weich, mit Schärfe auf dem Ziel."""
    k = kamera(stationen[0][1], stationen[0][2], mm)
    k.data.clip_start = 0.2  # zu nah gesetzt, blitzen dicht liegende Flächen auf
    z = leer("Ziel")
    c = k.constraints.new("TRACK_TO")
    c.target, c.track_axis, c.up_axis = z, "TRACK_NEGATIVE_Z", "UP_Y"
    for f, o, t in stationen:
        k.location, z.location = o, t
        k.keyframe_insert("location", frame=f)
        z.keyframe_insert("location", frame=f)
    if blende:
        k.data.dof.use_dof, k.data.dof.aperture_fstop, k.data.dof.focus_object = True, blende / 10, z
    return k


def schweissen(teile, name):
    bpy.ops.object.select_all(action="DESELECT")
    for t in teile:
        t.select_set(True)
    bpy.context.view_layer.objects.active = teile[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    return o


BR, TI, HO = 0.56, 0.23, 0.88
_muster = {}


def packung(ort=(0, 0, 0), dreh=(0, 0, 0), teil=None, zettel=False, zunge=False):
    """Matte Schachtel ohne Marke. Ursprung unten in der Mitte. teil = -1/1: nur die linke/rechte Hälfte."""
    schluessel = (teil, zettel, zunge)
    if schluessel not in _muster:
        t = [quader("Schachtel", (BR, TI, HO), KARTON, (0, 0, HO / 2), rund=0.014, segmente=4)]
        t.append(quader("Fuge", (BR + 0.002, TI + 0.002, 0.005), FUGE, (0, 0, 0.60), rund=0.001))
        t.append(quader("Feld", (BR - 0.12, 0.002, 0.36), KARTON2, (0, -TI / 2 - 0.0006, 0.31)))
        t.append(quader("Feld2", (BR - 0.15, 0.002, 0.33), KARTON, (0, -TI / 2 - 0.0012, 0.31)))
        t.append(quader("Aufreißfaden", (BR + 0.006, TI + 0.006, 0.026), BAND, (0, 0, 0.70), rund=0.004))
        if zunge:
            z = flaeche("Zunge", 0.16, 0.026, BAND, (BR / 2 + 0.055, -TI / 2 - 0.02, 0.70), (R(90), 0, R(-18)), teile=12, form=lambda u, v: 0.05 * u * u)
            t.append(z)
        if zettel:
            t.append(flaeche("Kennzeichnung", BR - 0.03, HO - 0.03, druck("kennzeichnung", 0.5), (0, TI / 2 + 0.004, HO / 2), (R(90), 0, R(180))))
        o = schweissen(t, "Packung")
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        if teil:
            o.data.materials.append(SCHNITT)
            m = bmesh.new()
            m.from_mesh(o.data)
            g = bmesh.ops.bisect_plane(m, geom=m.verts[:] + m.edges[:] + m.faces[:], plane_co=(0, 0, 0), plane_no=(-teil, 0, 0), clear_outer=True)
            kanten = [e for e in g["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
            for f in bmesh.ops.contextual_create(m, geom=[e for e in kanten if e.is_boundary and e.calc_length() > 0])["faces"]:
                f.material_index = len(o.data.materials) - 1
            m.to_mesh(o.data)
            m.free()
            if "custom_normal" in o.data.attributes:
                o.data.attributes.remove(o.data.attributes["custom_normal"])
            for f in o.data.polygons:
                f.use_smooth = f.area < 0.004
        o.location = (0, 0, -500)
        _muster[schluessel] = o
    q = _muster[schluessel]
    o = bpy.data.objects.new("Packung", q.data)
    o.location, o.rotation_euler = ort, dreh
    bpy.context.collection.objects.link(o)
    return o


def handschuh(name="Hand", spiegel=1, leder=LEDER, aermel=JACKE):
    """Lederhandschuh mit Knochen. Handgelenk im Ursprung, Finger nach +Y, Handfläche nach -Z, Daumen bei spiegel=1 nach -X."""
    def kapsel(p, q, r1, r2):
        p, q = Vector(p), Vector(q)
        teile = []
        for i in range(7):
            k = i / 6
            bpy.ops.mesh.primitive_uv_sphere_add(radius=r1 + (r2 - r1) * k, segments=20, ring_count=12, location=p.lerp(q, k))
            teile.append(bpy.context.object)
        return teile
    sp = spiegel
    finger = []  # Ansatz, drei Glieder
    for i, (x, la, r) in enumerate(((-0.30, 0.80, 0.105), (-0.10, 0.90, 0.108), (0.10, 0.84, 0.104), (0.28, 0.68, 0.094))):
        y = 1.0 - 0.05 * abs(i - 1)
        ri = x * 0.16
        pk = [Vector((sp * (x + ri * t), y + la * t, 0.02 - 0.05 * t)) for t in (0, 0.46, 0.75, 1.0)]
        finger.append((pk, r))
    daumen = ([Vector((sp * a, c, d)) for a, c, d in ((-0.26, 0.30, -0.03), (-0.52, 0.62, -0.13), (-0.64, 0.90, -0.17), (-0.70, 1.10, -0.18))], 0.118)
    teile = []
    for x in (-0.27, -0.09, 0.09, 0.26):
        teile += kapsel((sp * x * 0.75, 0.10, 0), (sp * x, 1.02, 0.02), 0.155, 0.125)
    teile += kapsel((0, -0.35, 0), (0, 0.15, 0), 0.25, 0.27)
    for pk, r in finger + [daumen]:
        for j in range(3):
            teile += kapsel(pk[j], pk[j + 1], r * (1 - 0.05 * j), r * (0.95 - 0.05 * j))
    o = schweissen(teile, name)
    o.data.materials.clear()
    m = o.modifiers.new("Haut", "REMESH")
    m.mode, m.voxel_size = "VOXEL", 0.028
    g = o.modifiers.new("Glatt", "SMOOTH")
    g.factor, g.iterations = 0.6, 9
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target="MESH")
    o = bpy.context.object
    o.data.materials.append(leder)
    bpy.ops.object.shade_smooth()
    # Knochen
    ad = bpy.data.armatures.new(name + "gerüst")
    ar = bpy.data.objects.new(name + "gerüst", ad)
    bpy.context.collection.objects.link(ar)
    bpy.context.view_layer.objects.active = ar
    bpy.ops.object.mode_set(mode="EDIT")
    w = ad.edit_bones.new("hand")
    w.head, w.tail = (0, -0.35, 0), (0, 0.95, 0)
    for i, (pk, _) in enumerate(finger + [daumen]):
        vor = w
        for j in range(3):
            k = ad.edit_bones.new(f"f{i}{j}")
            k.head, k.tail = pk[j], pk[j + 1]
            k.parent = vor
            vor = k
            k.align_roll(Vector((0, 0, 1)))
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    ar.select_set(True)
    bpy.context.view_layer.objects.active = ar
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    # Stulpe und Ärmel
    st = drehkoerper("Stulpe", [(0.27, -0.10), (0.31, -0.14), (0.34, -0.42), (0.33, -0.46)], leder, (0, 0, 0))
    ae = drehkoerper("Ärmel", [(0.30, -0.36), (0.40, -0.37), (0.44, -0.44), (0.47, -1.2), (0.55, -2.2), (0.62, -6.0)], aermel, (0, 0, 0))
    for t in (st, ae):
        t.rotation_euler = (R(-90), 0, 0)
        t.parent = ar
        d = t.modifiers.new("Dicke", "SOLIDIFY")
        d.thickness = 0.03
    ar.name = name
    return ar


def griff(hand, werte):
    """werte = [(bild, beugung 0..1)]; 0 = offen, 1 = um eine liegende Schachtel geschlossen."""
    for f, k in werte:
        for i in range(5):
            for j in range(3):
                p = hand.pose.bones[f"f{i}{j}"]
                p.rotation_mode = "XYZ"
                if i < 4:
                    p.rotation_euler = (-R((6, 8, 6)[j] + k * (24, 46, 30)[j] + 3 * math.sin(i * 2.1)), 0, 0)
                else:
                    p.rotation_euler = (-R(4 + k * (10, 26, 24)[j]), 0, 0)
                p.keyframe_insert("rotation_euler", frame=f)


def muenze(ort, r=0.115, dreh=(0, 0, 0)):
    """Kleine Münze mit erhabenem Rand und Prägung, angelaufenes Metall."""
    st = koernig(stoff("Münze", (0.30, 0.235, 0.14), 0.42, 1.0), 40, 0.25, 0.004)
    o = drehkoerper("Münze", [(0, -0.010), (r, -0.010), (r, 0.010), (r * 0.90, 0.010), (r * 0.89, 0.010), (r * 0.85, 0.005), (r * 0.84, 0.005), (r * 0.02, 0.005), (0, 0.005)], st, ort, 64)
    bpy.ops.object.text_add(location=(0, 0, 0.004))
    z = bpy.context.object
    z.data.body, z.data.size, z.data.extrude, z.data.align_x, z.data.align_y = "5", r * 1.05, 0.004, "CENTER", "CENTER"
    z.data.materials.append(st)
    z.parent = o
    o.rotation_euler = dreh
    return o


def bericht(jahr, ort, dreh, reiter=0.0):
    """Drucksache als Heft: echte Titelseite, Papierblock, Registerreiter mit der Jahreszahl."""
    o = leer("Bericht" + jahr, ort)
    block = quader("Block", (2.08, 2.95, 0.13), PAPIER, (0, 0, 0.065), rund=0.006)
    titel = flaeche("Titel", 2.10, 2.97, druck("titel-" + jahr, 0.7), (0, 0, 0.1315))
    rt = flaeche("Reiter", 0.52, 0.242, druck("reiter-" + jahr, 0.55), (reiter, 1.485 + 0.128, 0.134))
    for t in (block, titel, rt):
        t.parent = o
    o.rotation_euler = dreh
    return o


def tischplatte(b_=16, t_=16):
    return flaeche("Tisch", b_, t_, NUSS, (0, 0, 0))


# ───────── 1 Einstieg: eine Schachtel, dann dreißig ─────────
def offen(ort, winkel):
    """Geöffnete Schachtel: Deckel zurückgeklappt, Zigaretten sichtbar."""
    weiss, filt = stoff("Zigarettenpapier", (0.86, 0.84, 0.79), 0.7), koernig(stoff("Filter", (0.80, 0.40, 0.13), 0.65), 90, 0.1, 0.003)
    held = leer("Offen", ort)
    held.rotation_euler = (0, 0, winkel)
    hoehe = 0.60
    teile = [quader("Unterteil", (BR, TI, hoehe), KARTON, (0, 0, hoehe / 2), rund=0.012), quader("Innen", (BR - 0.03, TI - 0.03, 0.10), KARTON2, (0, 0.004, hoehe + 0.03), rund=0.008),
             quader("Dunkel", (BR - 0.05, TI - 0.05, 0.004), DUNKEL, (0, 0.004, hoehe + 0.082)),
             quader("Feld", (BR - 0.12, 0.002, 0.36), KARTON2, (0, -TI / 2 - 0.0006, 0.29)), quader("Feld2", (BR - 0.15, 0.002, 0.33), KARTON, (0, -TI / 2 - 0.0012, 0.29)),
             quader("Faden", (BR + 0.006, TI + 0.006, 0.028), BAND, (0, 0, 0.535), rund=0.004)]
    deckel = leer("Deckel", (0, TI / 2, hoehe))
    dk = quader("Deckelkarton", (BR, TI, 0.27), KARTON, (0, -TI / 2, 0.135), rund=0.012)
    dk.parent = deckel
    deckel.rotation_euler = (R(-118), 0, 0)
    hoch = {(0, 2): 0.20, (0, 4): 0.10, (1, 5): 0.05}
    for j in range(3):
        for i in range(7):
            x, y, z = (i - 3) * 0.072, -0.062 + j * 0.066, hoehe + 0.075 + hoch.get((j, i), 0) + random.uniform(-0.006, 0.006)
            for name, l, m, u in (("Filter", 0.10, filt, z), ("Papier", 0.36, weiss, z - 0.10)):
                bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.0335, depth=l, location=(x, y, u - l / 2 + 0.05))
                c = bpy.context.object
                c.data.materials.append(m)
                bpy.ops.object.shade_auto_smooth(angle=R(40))
                teile.append(c)
    for o in (*teile, deckel):
        o.parent = held
    return held


def einstieg():
    welt((0.05, 0.08, 0.14), 0.02)
    tischplatte(24, 24)
    held = offen((0, -1.25, 0), R(-9))
    keil(held, "rotation_euler", [(0, R(-15)), (b("warum", -0.3), R(-5)), (b("warum", 1.2), R(2))], None, 2)
    for r in range(6):
        for c in range(5):
            if r == 0 and c == 2:
                continue  # von hier ist die erste Schachtel nach vorn gerückt
            packung(((c - 2) * 0.80 + random.uniform(-0.012, 0.012), r * 0.82, 0), (0, 0, R(random.uniform(-2.2, 2.2))))
    an, aus = b("sechshundert", 0.05), b("warum", -0.02)
    # „Und der Staat verlangt dafür keine Tabaksteuer“: Marken liegen auf, bei „keine“ fliegen sie davon
    marke, auf, weg = druck("marke", 0.7), b("staat1", -0.15), b("keine", 0.0)
    for r in range(6):
        for c in range(5):
            x, y = ((c - 2) * 0.80, r * 0.82) if (r, c) != (0, 2) else (0.06, -1.25)
            m = flaeche("Marke", 0.50, 0.25, marke, (0, 0, 0))
            f, g, dr = auf + r * 2 + abs(c - 2), weg + (5 - r) * 2 + random.randint(0, 3), random.uniform(-1, 1)
            y -= TI / 2 + (0.03 if (r, c) != (0, 2) else 0.10)
            keil(m, "scale", [(0, (0, 0, 0)), (f - 1, (0, 0, 0)), (f, (1, 1, 1)), (g + 20, (1, 1, 1)), (g + 21, (0, 0, 0))], "CONSTANT")
            keil(m, "location", [(f, (x, y - 0.7, 1.7)), (f + 7, (x, y, 0.40)), (g, (x, y, 0.40)), (g + 6, (x + 0.05 * dr, y - 0.35, 0.75)), (g + 20, (x + 1.6 * dr, y - 1.6, 5.2))])
            keil(m, "rotation_euler", [(f, (R(50), 0, R(10 * dr))), (f + 7, (R(90), 0, R(2 * dr))), (g, (R(90), 0, R(2 * dr))), (g + 6, (R(60), R(12 * dr), R(12 * dr))), (g + 20, (R(-40), R(50 * dr), R(90 * dr)))])
    for r in range(6):  # Reihe für Reihe geht das Licht an
        f = an + r * 4
        l = lampe("AREA", (0, r * 0.82 - 0.75, 3.3), (0, r * 0.82 + 0.05, 0.3), 0, (1.0, 0.80, 0.56), 4.4, 0.35)
        hell(l, [(0, 0), (f - 1, 0), (f, 150), (f + 2, 60), (f + 4, 92), (aus - 1, 92), (aus + 2 + (5 - r), 0)], "LINEAR")
    vorn = lampe("AREA", (0, -6.5, 3.6), (0, 1.5, 0.4), 0, (1.0, 0.82, 0.62), 3.0)
    hell(vorn, [(0, 0), (an - 1, 0), (an + 20, 210), (aus - 1, 210), (aus + 4, 0)])
    spot = lampe("SPOT", (-1.5, -4.4, 2.7), (0, -1.22, 0.42), 430, (1.0, 0.88, 0.70), 0.06)
    spot.data.spot_size, spot.data.spot_blend = R(18), 0.45
    kante = lampe("AREA", (1.5, 0.1, 1.5), (0, -1.25, 0.45), 26, (1.0, 0.36, 0.06), 0.5)
    hell(kante, [(0, 26), (an, 26), (an + 12, 8), (aus, 8), (aus + 8, 26)])
    # Punktlicht und Kante treffen nur die erste Schachtel, die Menge bleibt bis „600“ unsichtbar
    vorne = bpy.data.collections.new("Vorne")
    for q in bpy.context.scene.objects:
        if q.type == "MESH" and not q.name.startswith("Packung"):
            vorne.objects.link(q)
    for q in (spot, kante):
        q.light_linking.receiver_collection = vorne
    # nah an der ersten Schachtel, dann hoch und zurück, bei „Warum?“ wieder hin
    fahrt([(0, (0.55, -3.7, 0.72), (0.02, -1.25, 0.36)), (an - 5, (0.36, -3.55, 0.78), (0.0, -1.25, 0.36)), (an + 24, (0.0, -7.7, 6.3), (0.0, 0.30, -0.45)),
           (aus - 3, (0.0, -7.3, 6.0), (0.0, 0.34, -0.42)), (aus + 24, (0.10, -3.2, 0.95), (0.08, -1.25, 0.44)), (aus + 60, (0.12, -3.05, 0.92), (0.10, -1.25, 0.44))], 44, 5)


# ───────── 3 Lohn ─────────
def lohn():
    welt((0.06, 0.09, 0.15), 0.12)
    tischplatte()
    zettel = quader("Lohnzettel", (2.1, 2.97, 0.012), PAPIER, (0, 0, 0.008))
    auf = flaeche("Aufdruck", 2.1, 2.97, druck("lohn", 0.75), (0, 0, 0.0075))
    auf.parent = zettel
    keil(zettel, "location", [(0, (2.6, 0.5, 0.008)), (20, (0, 0, 0.008))])
    keil(zettel, "rotation_euler", [(0, R(-22)), (20, R(-4))], None, 2)
    # Textmarker über der Zeile „Deputat“
    ym = 2.97 / 2 - 977 * 2.97 / 2121
    mark = flaeche("Marker", 1.86, 0.21, stoff("Marker", (1.0, 0.36, 0.03), 0.8, Alpha=0.5), (0, ym, 0.012))
    mark.data.materials[0].surface_render_method = "BLENDED"
    mark.parent = zettel
    mb = b("beschaeftigte", 0.15)
    keil(mark, "scale", [(0, (0, 1, 1)), (mb, (0, 1, 1)), (mb + 15, (1, 1, 1))])
    keil(mark, "location", [(0, (-0.93, ym, 0.012)), (mb, (-0.93, ym, 0.012)), (mb + 15, (0, ym, 0.012))])
    # Schachtel liegt mit der Vorderseite nach oben, wird aufgelegt und umgedreht
    dreh = leer("Dreh")
    p = packung((0, 0, 0), zettel=True)
    p.parent = dreh
    p.location = (0, 0, -HO / 2)
    auf_, um = b("lohn", -0.45), b("verkaufen", 0.0)
    ort = (0.14, -0.52)
    keil(dreh, "location", [(0, (-3.6, -1.2, 3.4)), (auf_ - 24, (-3.4, -1.2, 3.2)), (auf_ - 9, (-0.3, -0.75, 1.7)), (auf_, (*ort, 0.13)), (um, (*ort, 0.13)), (um + 9, (ort[0] - 0.06, ort[1], 0.72)), (um + 19, (ort[0], ort[1] - 0.06, 0.13))])
    keil(dreh, "rotation_euler", [(auf_ - 24, (R(-60), R(20), R(18))), (auf_ - 9, (R(-70), R(8), R(12))), (auf_, (R(-90), 0, R(7))), (um, (R(-90), 0, R(7))), (um + 19, (R(-90), R(180), R(4)))])
    f = lampe("SPOT", (-2.2, -1.6, 5.4), (0.05, -0.1, 0), 620, (1.0, 0.86, 0.66), 0.12)
    f.data.spot_size, f.data.spot_blend = R(42), 0.7
    lampe("AREA", (2.6, 2.0, 1.6), (0, 0, 0), 34, (0.45, 0.62, 1.0), 1.2)
    lampe("AREA", (2.2, -1.6, 0.8), (0, -0.5, 0.1), 10, (1.0, 0.36, 0.06), 0.5)
    fahrt([(0, (0.35, -2.0, 5.2), (0.05, 0.35, 0)), (30, (0.25, -1.9, 4.7), (0.02, 0.45, 0)), (mb - 4, (0.10, -2.3, 4.7), (0.0, 0.10, 0)), (auf_, (0.12, -3.2, 5.2), (0.04, -0.45, 0)), (um, (0.12, -3.1, 5.0), (0.08, -0.55, 0)), (um + 22, (0.06, -3.0, 4.4), (0.04, -0.62, 0.1)), (um + 90, (0.06, -2.9, 4.2), (0.05, -0.62, 0.1))], 46, 4)


# ───────── 4 Geschenk und Steuerhälfte ─────────
def schleife():
    """Der Aufreißfaden wird zur Geschenkschleife."""
    def band(name, punkte):
        c = bpy.data.curves.new(name, "CURVE")
        c.dimensions, c.extrude, c.bevel_depth, c.resolution_u = "3D", 0.034, 0.003, 24
        sp = c.splines.new("BEZIER")
        sp.bezier_points.add(len(punkte) - 1)
        for bp, p in zip(sp.bezier_points, punkte):
            bp.co = p
            bp.handle_left_type = bp.handle_right_type = "AUTO"
        o = bpy.data.objects.new(name, c)
        c.materials.append(BAND)
        bpy.context.collection.objects.link(o)
        return o
    a = leer("Schleife", (0, 0, HO + 0.012))
    for v in (-1, 1):
        band("Schlaufe", [(0, 0, 0.02), (v * 0.13, -0.02, 0.15), (v * 0.27, -0.03, 0.13), (v * 0.23, -0.02, 0.03), (0, 0, 0.02)]).parent = a
        band("Ende", [(0, -0.01, 0.02), (v * 0.10, -0.08, 0.035), (v * 0.19, -0.15, 0.0), (v * 0.24, -0.17, -0.10)]).parent = a
    k = quader("Knoten", (0.07, 0.075, 0.05), BAND, (0, 0, 0.03), rund=0.018)
    k.parent = a
    return a


def steuer():
    welt((0.05, 0.08, 0.14), 0.05)
    tischplatte(24, 24)
    unser, kauf, yk = -0.50, 0.62, 1.25
    # links: die geschenkte
    ab = b("verschenkt", -0.25)
    pl = [packung((unser, 0, 0), teil=t) for t in (-1, 1)]
    sch = schleife()
    sch.location.x = unser
    quer = quader("Längsband", (0.068, TI + 0.010, HO + 0.010), BAND, (unser, 0, HO / 2), rund=0.004)
    keil(quer, "scale", [(0, (0, 0, 0)), (ab - 9, (0, 0, 0)), (ab - 8, (1, 1, 0.02)), (ab + 2, (1, 1, 1))])
    keil(quer, "location", [(ab - 8, (unser, 0, 0)), (ab + 2, (unser, 0, HO / 2))])
    keil(sch, "scale", [(0, (0,) * 3), (ab, (0,) * 3), (ab + 7, (1.18,) * 3), (ab + 12, (1.0,) * 3)])
    # rechts: die gekaufte, mit Preisschild
    pr = [packung((kauf, yk, 0), teil=t) for t in (-1, 1)]
    schild = leer("Schild", (kauf - 0.16, yk - TI / 2 - 0.05, 0.60))
    q = quader("Schildkarton", (0.36, 0.012, 0.225), PAPIER, (0, 0, -0.16), rund=0.004)
    d = flaeche("Schilddruck", 0.35, 0.218, druck("preis", 0.6), (0, -0.0075, -0.16), (R(90), 0, 0))
    for t in (q, d):
        t.parent = schild
    kf = b("kaufst", 0)
    keil(schild, "rotation_euler", [(0, R(10)), (kf - 8, R(26)), (kf + 2, R(-14)), (kf + 11, R(7)), (kf + 20, R(-2)), (kf + 30, R(0))], None, 1)
    keil(schild, "scale", [(0, (0, 0, 0)), (kf - 45, (0, 0, 0)), (kf - 44, (1, 1, 1))], "CONSTANT")
    # Schnitt genau durch die Mitte: rund die Hälfte
    ha, vz = b("haelfte", -0.05), b("verzichtet", -0.1)
    vor = [(vz - 40, 0.0), (vz - 18, 1.0)]  # die gekaufte rückt neben die geschenkte
    for q, dx in ((pr[1], 0.17), (pr[0], -0.10)):
        keil(q, "location", [(0, (kauf, yk, 0)), (ha, (kauf, yk, 0)), (ha + 10, (kauf + dx, yk, 0)), *((f, (kauf + dx, yk * (1 - k), 0)) for f, k in vor)])
    keil(schild, "location", [(0, (kauf - 0.16, yk - TI / 2 - 0.05, 0.60)), (ha, (kauf - 0.16, yk - TI / 2 - 0.05, 0.60)), (ha + 10, (kauf - 0.26, yk - TI / 2 - 0.05, 0.60)), *((f, (kauf - 0.26, yk * (1 - k) - TI / 2 - 0.05, 0.60)) for f, k in vor)])
    glut = KARTON.copy()
    glut.name = "Steuerhälfte"
    for t in (pr[1], pl[1]):
        t.data = t.data.copy()
        t.data.materials[0] = glut
    g = glut.node_tree.nodes["Principled BSDF"].inputs
    g["Emission Color"].default_value = (1.0, 0.13, 0.0, 1)
    stoffwert(glut, "Emission Strength", [(0, 0), (ha + 2, 0), (ha + 12, 0.22)])
    stoffwert(glut, "Base Color", [(0, (0.50, 0.495, 0.48, 1)), (ha + 2, (0.50, 0.495, 0.48, 1)), (ha + 12, (0.95, 0.15, 0.01, 1))])
    # Bei uns fällt genau diese Hälfte weg
    keil(pl[1], "location", [(0, (unser, 0, 0)), (vz - 14, (unser, 0, 0)), (vz - 4, (unser + 0.17, 0, 0)), (vz + 6, (unser + 0.17, 0, 0.02)), (vz + 24, (unser + 0.17, 0, -0.96))])
    # Die Schleife bleibt an unserer Hälfte, daran erkennt man sie wieder
    keil(sch, "location", [(vz - 14, tuple(sch.location)), (vz - 4, (unser - 0.045, 0, sch.location.z))])
    keil(quer, "location", [(vz - 14, (unser, 0, HO / 2)), (vz - 4, (unser - 0.045, 0, HO / 2))])
    for x, yy, zeiten in ((unser, 0, [(0, 330), (kf - 12, 330), (kf + 6, 50), (vz - 40, 50), (vz - 22, 330)]), (kauf, yk, [(0, 15), (kf - 14, 15), (kf + 2, 340)])):
        l = lampe("SPOT", (x - 1.1, yy - 3.6, 2.6), (x + 0.03, yy, 0.42), 0, (1.0, 0.86, 0.68), 0.08)
        l.data.spot_size, l.data.spot_blend = R(24), 0.6
        hell(l, zeiten)
        l2 = lampe("AREA", (x + 1.0, yy + 0.95, 1.3), (x, yy, 0.5), 13, (0.50, 0.66, 1.0), 0.5)
        for q in (l, l2) if yy else ():
            o = tuple(q.location)
            keil(q, "location", [(f, (o[0], o[1] - yk * k, o[2])) for f, k in vor])
    fahrt([(0, (unser + 0.45, -3.1, 1.10), (unser, 0, 0.42)), (kf - 40, (unser + 0.33, -3.05, 1.12), (unser, 0, 0.43)), (kf + 4, (kauf + 0.30, yk - 3.0, 0.95), (kauf + 0.02, yk, 0.40)), (ha + 14, (kauf + 0.20, yk - 3.15, 1.0), (kauf + 0.04, yk, 0.40)),
           (vz - 38, (kauf + 0.14, yk - 3.1, 1.0), (kauf + 0.04, yk, 0.40)), (vz - 14, (0.20, -4.85, 1.65), (0.145, 0, 0.47)), (vz + 90, (0.15, -4.6, 1.52), (0.145, 0, 0.47))], 46, 3.2)


# ───────── 6 Fabrik ─────────
def glanz(name, farbe, staerke, laenge):
    """Lichtbahn vom Fenster: durchscheinende Fläche, die ausläuft."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.surface_render_method = "BLENDED"
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    aus, mix, tr, em, uv, tz, r1, r2, mu, fr = (n.new("ShaderNode" + x) for x in ("OutputMaterial", "MixShader", "BsdfTransparent", "Emission", "TexCoord", "SeparateXYZ", "MapRange", "MapRange", "Math", "Math"))
    em.inputs[0].default_value = (*farbe, 1)
    l.new(uv.outputs["UV"], tz.inputs[0])
    l.new(tz.outputs[1], r1.inputs[0])
    for k, w in zip(range(1, 5), (0, 1, 0.0, staerke)):
        r1.inputs[k].default_value = w
    l.new(tz.outputs[0], r2.inputs[0])  # an den Seiten weich
    fr.operation = "PINGPONG"
    l.new(tz.outputs[0], fr.inputs[0])
    fr.inputs[1].default_value = 0.5
    l.new(fr.outputs[0], r2.inputs[0])
    for k, w in zip(range(1, 5), (0, 0.22, 0.0, 1.0)):
        r2.inputs[k].default_value = w
    mu.operation = "MULTIPLY"
    l.new(r1.outputs[0], mu.inputs[0])
    l.new(r2.outputs[0], mu.inputs[1])
    l.new(mu.outputs[0], mix.inputs[0])
    l.new(tr.outputs[0], mix.inputs[1])
    l.new(em.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], aus.inputs[0])
    return m


def fabrikraum():
    """Hallengeschoss um 1920: Sprossenfenster links, Gusssäulen, Hängelampen, Transmission rechts. Bandhöhe = 0."""
    boden = -9.0
    wand = koernig(stoff("Putz", (0.20, 0.20, 0.17), 0.95), 3, 0.5, 0.05)
    sockel = koernig(stoff("Sockel", (0.05, 0.085, 0.075), 0.7), 3, 0.4, 0.04)
    flaeche("Boden", 70, 200, koernig(stoff("Estrich", (0.10, 0.09, 0.075), 0.55), 1.2, 0.4, 0.05), (0, 80, boden))
    flaeche("Decke", 70, 200, wand, (0, 80, 25), (R(180), 0, 0))
    quader("Stirn", (70, 0.6, 40), wand, (0, 150, 8))
    quader("Wand rechts", (0.6, 200, 40), wand, (28, 80, 8))
    glas = leucht("Glas", (0.50, 0.68, 0.95), 1.5)
    strahl = glanz("Bahn", (0.55, 0.72, 1.0), 0.13, 1)
    for i in range(9):
        y = 6 + i * 15
        quader("Pfeiler", (1.2, 5.5, 40), wand, (-22, y - 7.5, 8))
        quader("Brüstung", (1.2, 15, 10), sockel, (-22, y, -4))
        quader("Sturz", (1.2, 15, 5), wand, (-22, y, 23))
        quader("Scheibe", (0.1, 9.6, 20), glas, (-22.2, y, 11))
        for k in range(1, 4):
            quader("Sprosse", (0.3, 0.22, 20), DUNKEL, (-21.9, y - 4.8 + k * 2.4, 11))
        for k in range(1, 6):
            quader("Sprosse", (0.3, 9.6, 0.22), DUNKEL, (-21.9, y, 1 + k * 3.4))
        o = flaeche("Lichtbahn", 9.0, 30, strahl, (-8.6, y + 0.6, 2.4), (0, 0, 0))
        o.rotation_euler = Matrix(((0, -0.86, 0.51), (1, 0, 0), (0, 0.51, 0.86))).to_euler()
        o.visible_shadow = False
        if i < 7:
            lampe("AREA", (-21, y, 11), (2, y - 2, -3), 5200, (0.56, 0.74, 1.0), 9, 18)
    for i in range(7):
        y = 14 + i * 19
        for x in (-10.5, 13):
            drehkoerper("Säule", [(1.0, boden), (1.0, boden + 1), (0.55, boden + 1.6), (0.42, 21), (1.1, 23.5), (1.1, 25)], EISEN, (x, y, 0), 32)
        quader("Träger", (60, 1.0, 1.4), EISEN, (0, y, 24.3))
    # Hängelampen über dem Band
    birne = leucht("Birne", (1.0, 0.62, 0.26), 7)
    schirm = stoff("Emaille", (0.03, 0.09, 0.075), 0.25)
    for i in range(8):
        y = 5 + i * 11
        drehkoerper("Schirm", [(0.22, 1.0), (0.35, 0.8), (1.5, 0.1), (1.62, 0.0)], schirm, (0, y, 7.6), 48)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.34, location=(0, y, 8.05))
        bpy.context.object.data.materials.append(birne)
        zylinder("Pendel", 0.05, 17, DUNKEL, (0, y, 17), ecken=12)
        if i < 6:
            l = lampe("SPOT", (0, y, 7.5), (0, y, 0), 9000 if i else 5200, (1.0, 0.66, 0.32), 0.3)
            l.data.spot_size, l.data.spot_blend = R(118), 0.6
    # Kisten am Rand, damit der Boden nicht leer ist
    for x, y, g, w in ((-6.2, 9, 3.2, 8), (-6.0, 9.2, 2.2, -14), (-7.4, 24, 3.4, -6), (-5.6, 40, 3.0, 12), (6.4, 16, 3.4, 5), (6.2, 16.4, 2.4, 24), (7.0, 34, 3.2, -9)):
        hoch = 3.2 if g < 2.6 else 0
        quader("Kiste", (g, g * 0.8, g * 0.8), KISTE, (x, y, boden + hoch + g * 0.4 - (0.6 if hoch else 0)), (0, 0, R(w)), rund=0.05)
        for v in (-1, 1):
            o = quader("Latte", (0.35, g * 0.82, g * 0.82), NUSS, (x + v * g * 0.38 * math.cos(R(w)), y + v * g * 0.38 * math.sin(R(w)), boden + hoch + g * 0.41 - (0.6 if hoch else 0)), (0, 0, R(w)), rund=0.03)
    # Transmission: Welle, Scheiben, Riemen, Maschinenkörper
    zylinder("Welle", 0.22, 150, STAHL, (15.5, 78, 17), (R(90), 0, 0), ecken=24)
    for i in range(8):
        y = 9 + i * 15
        rad = zylinder("Scheibe", 2.1, 0.9, EISEN, (15.5, y, 17), (R(90), 0, 0), 0.08)
        rad2 = zylinder("Schwungrad", 2.8, 0.7, EISEN, (15.5, y, -2.2), (R(90), 0, 0), 0.08)
        for r in (rad, rad2):
            for w in range(5):
                sp = quader("Speiche", (0.36, 1.0, 2.6), STAHL, (15.5 + 1.2 * math.sin(w * 1.2566), y - 0.05, r.location.z + 1.2 * math.cos(w * 1.2566)), (0, w * 1.2566, 0))
                sp.parent = r
                sp.matrix_parent_inverse = r.matrix_world.inverted()
            keil(r, "rotation_euler", [(0, 0.0), (900, 60.0)], "LINEAR", 1)
        for v in (-1, 1):
            quader("Riemen", (0.05, 0.7, 19.4), KRAFT, (15.5 + v * 2.35, y, 7.4), (0, R(v * -1.9), 0))
        quader("Maschine", (5, 6, 6.5), EISEN, (17.5, y + 4, -5.6), rund=0.4)
        quader("Haube", (3.2, 3.6, 2.6), sockel, (17.0, y + 4, -1.2), rund=0.5)


TEMPO = 1.35 / 30  # Band je Bild


def band_mit_packungen(ab_bild, raus=None):
    """Transportband auf den Betrachter zu; raus = (nummer, bild): diese Schachtel wird ab dann von der Hand geführt."""
    gurt = koernig(stoff("Gurt", (0.075, 0.062, 0.05), 0.8), 24, 0.5)
    quader("Gurt", (1.5, 90, 0.08), gurt, (0, 42, -0.045), rund=0.02)
    naht = stoff("Naht", (0.17, 0.14, 0.10), 0.8)
    for i in range(24):
        n = quader("Naht", (1.44, 0.05, 0.012), naht, (0, 0, 0))
        y = -4 + i * 3.4
        keil(n, "location", [(0, (0, y, 0.0)), (600, (0, y - 600 * TEMPO, 0.0))], "LINEAR")
    for v in (-1, 1):
        quader("Schiene", (0.12, 90, 0.34), EISEN, (v * 0.86, 42, 0.0), rund=0.03)
        quader("Leiste", (0.05, 90, 0.05), STAHL, (v * 0.86, 42, 0.19), rund=0.012)
        for i in range(40):
            zylinder("Niete", 0.045, 0.05, STAHL, (v * 0.93, -2 + i * 1.6, 0.0), (0, R(90), 0), 0.012, 16)
    for i in range(9):
        for v in (-1, 1):
            quader("Bein", (0.3, 0.3, 9), EISEN, (v * 0.8, 3 + i * 9, -4.6), rund=0.04)
    for i in range(30):
        zylinder("Rolle", 0.16, 1.6, STAHL, (0, -2 + i * 2.6, -0.26), (0, R(90), 0), 0.01, 24)
    alle = []
    for i in range(26):
        y = -1.0 + i * 1.62
        p = packung((0, 0, 0), (R(-90), 0, R(random.uniform(-3, 3))))
        keil(p, "location", [(0, (0, y - HO / 2, TI / 2)), (600, (0, y - HO / 2 - 600 * TEMPO, TI / 2))], "LINEAR")
        alle.append((p, y))
    return alle


def halle():
    """Weiter Blick in die Halle, dann greift eine Hand vom Rand aufs Band."""
    s.eevee.shadow_resolution_scale = 0.6
    welt((0.35, 0.45, 0.62), 0.10)
    fabrikraum()
    alle = band_mit_packungen(0)
    griff_ab = b("mitgehen", 0.0)
    ziel_y = 3.2
    # die Schachtel, die im Griffmoment bei ziel_y ankommt
    p, y0 = min(alle, key=lambda q: abs(q[1] - griff_ab * TEMPO - ziel_y))
    yg = y0 - griff_ab * TEMPO
    h = handschuh()
    griff(h, [(0, 0.12), (griff_ab - 9, 0.05), (griff_ab + 4, 1.0), (griff_ab + 90, 1.0)])
    # Hand zeigt nach links, Handfläche nach unten
    lage = (R(4), R(6), R(82))
    z = 0.42
    weg = [(0, (7.5, yg + 1.2, 0.9)), (griff_ab - 26, (5.6, yg + 0.9, 1.0)), (griff_ab - 6, (1.02, yg + 6 * TEMPO, z + 0.22)), (griff_ab + 3, (0.92, yg - 3 * TEMPO, z)), (griff_ab + 8, (1.0, yg - 8 * TEMPO, z + 0.10)), (griff_ab + 30, (6.6, yg - 0.7, 0.7))]
    keil(h, "location", weg)
    keil(h, "rotation_euler", [(0, lage), (griff_ab + 6, lage), (griff_ab + 30, (R(18), R(16), R(96)))])
    # Schachtel folgt der Hand
    for k in kurven(p):
        if k.data_path == "location":
            while len(k.keyframe_points):
                k.keyframe_points.remove(k.keyframe_points[0])
    keil(p, "location", [(0, (0, y0 - HO / 2, TI / 2)), (griff_ab + 4, (0, y0 - HO / 2 - (griff_ab + 4) * TEMPO, TI / 2))], "LINEAR")
    s.frame_set(griff_ab + 4)
    c = p.constraints.new("CHILD_OF")
    c.target = h
    c.inverse_matrix = h.matrix_world.inverted()
    c.influence = 0
    p.keyframe_insert(f'constraints["{c.name}"].influence', frame=griff_ab + 3)
    c.influence = 1
    p.keyframe_insert(f'constraints["{c.name}"].influence', frame=griff_ab + 4)
    lampe("AREA", (4.6, 1.0, 3.4), (1.2, yg, 0.4), 130, (1.0, 0.40, 0.10), 1.2)
    lampe("AREA", (-3.5, 4.5, 3.0), (0, yg, 0.2), 110, (0.60, 0.76, 1.0), 1.8)
    nah = b("verhindern", -0.35)
    fahrt([(0, (3.2, -9.0, 5.6), (-1.6, 20, 2.4)), (45, (2.9, -7.0, 5.0), (-1.5, 19, 2.0)), (nah - 1, (2.8, -6.6, 4.9), (-1.5, 19, 2.0)), (nah, (-1.5, -1.9, 3.1), (0.25, yg + 0.5, 0.1)), (griff_ab + 60, (-1.25, -1.5, 2.8), (0.3, yg + 0.4, 0.15))], 32, None)
    k = s.camera
    for o in (k, k.constraints[0].target):  # harter Wechsel vom weiten Blick ans Band
        for ku in kurven(o):
            for q in ku.keyframe_points:
                if abs(q.co.x - (nah - 1)) < 0.5:
                    q.interpolation = "CONSTANT"


def bank():
    """Werkbank in derselben Halle: dünne Lohntüte, später legt eine Hand eine Schachtel dazu."""
    s.eevee.shadow_resolution_scale = 0.6
    welt((0.35, 0.45, 0.62), 0.10)
    fabrikraum()
    quader("Bank", (14, 9, 0.4), NUSS, (0, 0.1, -0.202), rund=0.05)
    flaeche("Platte", 13.9, 8.9, NUSS, (0, 0.1, 0.0))
    # Lohntüte mit offener Lasche, aus der drei Münzen gerollt sind
    quader("Lohntüte", (1.25, 0.85, 0.035), KRAFT, (-0.62, 0.42, 0.02), (0, 0, R(14)), rund=0.008)
    flaeche("Vordruck", 1.23, 0.83, druck("lohntuete", 0.85), (-0.62, 0.42, 0.0385), (0, 0, R(14)))
    flaeche("Lasche", 1.20, 0.34, KRAFT, (-0.745, 0.975, 0.075), (R(24), 0, R(14)))
    w = b("wenig", 0.0)
    for i, (x, y, f0) in enumerate(((-0.30, -0.42, w - 6), (0.02, -0.30, w + 3), (-0.10, -0.62, w + 11))):
        m = muenze((x, y, 0.010))
        keil(m, "location", [(0, (x - 0.35, y + 0.55, 1.9)), (f0 - 9, (x - 0.25, y + 0.35, 1.5)), (f0, (x, y, 0.06)), (f0 + 3, (x, y, 0.10)), (f0 + 7, (x, y, 0.010))])
        keil(m, "rotation_euler", [(0, (R(80), R(20), 0)), (f0, (R(24), R(10), 0)), (f0 + 4, (R(-10), R(4), 0)), (f0 + 8, (0, 0, 0))])
    # gebende Hand von links
    g = b("geschenkt2", 0.1)
    p = packung((0, 0, 0), (R(-90), 0, R(-8)), zettel=False)
    hell_leder = koernig(stoff("Arbeitsleder", (0.27, 0.15, 0.065), 0.65), 26, 0.25, 0.02)
    h = handschuh("Gebend", -1, hell_leder, koernig(stoff("Hemd", (0.52, 0.50, 0.44), 0.95), 90, 0.6, 0.02))
    griff(h, [(0, 1.0), (g + 2, 1.0), (g + 12, 0.1), (g + 60, 0.15)])
    ziel = Vector((0.62, 0.26, TI / 2))
    fort = Vector((-7.0, 0.8, 0.9))
    lage = (R(4), R(-6), R(-82))
    dazu = Vector((-0.92, 0.04, 0.30))
    keil(h, "location", [(0, ziel + dazu + fort), (g - 26, ziel + dazu + fort), (g - 4, ziel + dazu + Vector((-0.1, 0.05, 0.28))), (g, ziel + dazu), (g + 8, ziel + dazu), (g + 18, ziel + dazu + Vector((-0.5, 0.1, 0.30))), (g + 40, ziel + dazu + fort)])
    keil(h, "rotation_euler", [(0, lage)])
    v = Vector((0.06, -HO / 2, 0))
    keil(p, "location", [(0, ziel + v + fort), (g - 26, ziel + v + fort), (g - 4, ziel + v + Vector((-0.1, 0.05, 0.28))), (g, ziel + v)])
    # stehlende Hand rechts: schleicht heran, hält inne, geht
    kl = b("klauen", 0.0)
    d = handschuh("Dieb", 1)
    # greift ins Leere: hält vor der Schachtel an, die Finger schließen sich, dann zieht sie sich zurück
    griff(d, [(0, 0.15), (kl - 8, 0.0), (kl + 1, 0.05), (kl + 10, 0.85), (kl + 40, 0.85)])
    keil(d, "location", [(0, (8.5, 1.5, 0.6)), (g + 14, (8.5, 1.5, 0.6)), (kl - 8, (2.98, 0.42, 0.42)), (kl + 2, (2.90, 0.40, 0.40)), (kl + 12, (3.05, 0.42, 0.44)), (kl + 34, (8.5, 1.4, 0.6))])
    keil(d, "rotation_euler", [(0, (R(4), R(6), R(84)))])
    # „deshalb hat der Staat auf die Steuer verzichtet“: ein Stempel auf die Schachtel
    sb = b("deshalb", 0.80)
    st = leer("Stempel")
    for q in (quader("Stempelplatte", (0.50, 0.32, 0.07), KISTE, (0, 0, 0.055), rund=0.012), quader("Gummi", (0.47, 0.29, 0.02), DUNKEL, (0, 0, 0.010)),
              drehkoerper("Griff", [(0.0, 0.55), (0.10, 0.52), (0.125, 0.44), (0.10, 0.36), (0.055, 0.28), (0.05, 0.16), (0.085, 0.09)], KISTE, (0, 0, 0))):
        q.parent = st
    mitte = (0.727, 0.26 - 0.08)
    keil(st, "location", [(0, (1.6, -1.2, 4.6)), (sb - 14, (1.0, -0.5, 2.6)), (sb - 5, (*mitte, 0.75)), (sb, (*mitte, TI + 0.004)), (sb + 7, (*mitte, TI + 0.004)), (sb + 16, (mitte[0] + 0.25, mitte[1] - 0.2, 1.3)), (sb + 30, (1.9, -1.0, 4.6))])
    keil(st, "rotation_euler", [(0, (R(16), R(12), R(-8))), (sb - 5, (R(5), R(3), R(-8))), (sb, (0, 0, R(-8))), (sb + 7, (0, 0, R(-8))), (sb + 30, (R(12), R(10), R(-8)))])
    ab_ = druck("stempel", 0.7)
    n_, l_ = ab_.node_tree.nodes, ab_.node_tree.links
    l_.new(next(q for q in n_ if q.type == "TEX_IMAGE").outputs["Alpha"], n_["Principled BSDF"].inputs["Alpha"])
    ab_.surface_render_method = "BLENDED"
    im = flaeche("Abdruck", 0.50, 0.304, ab_, (*mitte, TI + 0.003), (0, 0, R(-8)))
    keil(im, "scale", [(0, (0, 0, 0)), (sb - 1, (0, 0, 0)), (sb, (1, 1, 1))], "CONSTANT")
    l = lampe("SPOT", (-0.4, -0.2, 7.0), (0.0, 0.15, 0), 1500, (1.0, 0.76, 0.46), 0.25)
    l.data.spot_size, l.data.spot_blend = R(50), 0.7
    lampe("AREA", (-5.5, 3.5, 3.4), (0, 0.2, 0), 150, (0.55, 0.72, 1.0), 2.0)
    lampe("AREA", (3.8, 1.8, 1.4), (0.8, 0.3, 0.2), 40, (1.0, 0.36, 0.08), 0.8)
    fahrt([(0, (-0.85, -3.5, 2.5), (-0.30, 0.05, 0.02)), (g - 34, (-0.55, -3.4, 2.35), (-0.22, 0.05, 0.02)), (g, (0.05, -4.2, 2.1), (0.12, 0.25, 0.12)), (kl - 6, (0.80, -4.4, 2.1), (0.84, 0.25, 0.14)), (kl + 14, (0.78, -4.2, 2.0), (0.80, 0.25, 0.14)), (sb - 2, (0.62, -2.5, 1.95), (0.62, 0.12, 0.16)), (kl + 120, (0.62, -2.3, 1.80), (0.62, 0.12, 0.16))], 40, 3.0)


# ───────── 7–12 Schreibtisch ─────────
def tabakwaren(f, fort):
    """„Anderer verschenkter Tabak“: ein Beutel Feinschnitt und eine Zigarre, beide ohne Marke."""
    be = leer("Beutel")
    q = quader("Beutelkörper", (0.86, 0.58, 0.16), KRAFT, (0, 0, 0.085), rund=0.07, segmente=6)
    la = quader("Beutellasche", (0.86, 0.30, 0.022), KRAFT, (0, 0.10, 0.172), (R(-3), 0, 0), rund=0.01)
    st = quader("Beutelsiegel", (0.13, 0.32, 0.012), BAND, (0, 0.03, 0.188), (R(-3), 0, 0), rund=0.004)
    faser = koernig(stoff("Feinschnitt", (0.22, 0.10, 0.03), 0.9), 60, 0.4)
    teile = [q, la, st]
    for _ in range(90):
        a = random.uniform(-1, 1)
        teile.append(zylinder("Faser", 0.007, random.uniform(0.08, 0.20), faser, (a * 0.34, -0.33 - abs(random.gauss(0, 0.07)), 0.02 + random.uniform(0, 0.07) * (1 - abs(a))), (R(random.uniform(70, 110)), 0, R(random.uniform(0, 360))), 0, 6))
    for o in teile:
        o.parent = be
    zi = leer("Zigarre")
    blatt = koernig(stoff("Deckblatt", (0.15, 0.065, 0.028), 0.6), 34, 0.35, 0.012)
    k = drehkoerper("Zigarrenkörper", [(0, 0), (0.075, 0.002), (0.088, 0.02), (0.098, 0.5), (0.094, 0.95), (0.075, 1.08), (0.04, 1.14), (0, 1.155)], blatt, (0, 0, 0))
    bi = drehkoerper("Bauchbinde", [(0.0985, 0.74), (0.1025, 0.745), (0.1025, 0.88), (0.0975, 0.885)], BAND, (0, 0, 0))
    for o in (k, bi):
        o.parent = zi
    for o, ort, w, d in ((be, (-0.80, -0.98, 0.0), (0, 0, R(12)), 0), (zi, (0.52, -1.30, 0.100), (R(-90), 0, R(-24)), 9)):
        x, y, z = ort
        keil(o, "location", [(0, (x * 9, y - 0.5, 9)), (f + d - 11, (x * 5, y - 1.2, 5.0)), (f + d, (x, y, z)), (f + d + 3, (x, y, z + 0.03)), (f + d + 6, (x, y, z)), (fort, (x, y, z)), (fort + 1, (x, y, -50))], None)
        o.rotation_euler = w


def tisch():
    """Die Schachtel bleibt stehen, um sie herum vergeht die Zeit und die Berichte sammeln sich."""
    welt((0.06, 0.09, 0.15), 0.05)
    tischplatte(24, 24)
    packung((0, -0.95, 0), (0, 0, R(-10)))
    lagen = {"1989": (b("neunundachtzig", 0.15), (-0.62, 1.50, 0.0), 8, -0.78), "2005": (b("wieder", -0.35), (-0.08, 1.26, 0.14), -6, -0.26), "2017": (b("wieder", 0.35), (0.20, 0.98, 0.28), 2.5, 0.26),
             "2026": (b("rechnungshof2", 0.15), (0.36, 0.70, 0.42), -3.0, 0.78)}
    zs = b("schaetzungen", 1.12)  # „zusammengezählt“: die vier Hefte rücken bündig zu einem Stapel
    for i, (j, (f, ort, w, rt)) in enumerate(lagen.items()):
        o = bericht(j, ort, (0, 0, R(w)), rt)
        x, y, z = ort
        keil(o, "location", [(0, (x, y + 3.2, 7.5)), (f - 11, (x + 0.1, y + 1.0, 3.4)), (f, (x, y, z)), (f + 3, (x, y, z + 0.035)), (f + 6, (x, y, z)), (zs - 6 + i * 2, (x, y, z)), (zs + 5 + i * 2, (0.0, 1.30 - 0.20 * i, z)), (zs + 8 + i * 2, (0.0, 1.33 - 0.20 * i, z))])
        keil(o, "rotation_euler", [(0, (R(30), R(-8), R(w + 14))), (f - 11, (R(20), R(-5), R(w + 7))), (f, (0, 0, R(w))), (f + 3, (R(0.8), 0, R(w))), (f + 6, (0, 0, R(w))), (zs - 6 + i * 2, (0, 0, R(w))), (zs + 5 + i * 2, (0, 0, 0))])
    tabakwaren(b("tabak", -0.85), b("millionen", 0))
    # Ruhe: nur ein Licht auf der Schachtel
    d0, kost, ang, aus = b("doch", -0.2), b("gekostet", -0.6), b("angefangen", -0.4), b("ende", 0.75)
    ta = lampe("SPOT", (-1.6, -4.3, 2.8), (0.0, -0.92, 0.42), 0, (1.0, 0.90, 0.74), 0.05)
    ta.data.spot_size, ta.data.spot_blend = R(19), 0.35
    hell(ta, [(0, 420), (aus - 1, 420), (aus, 0)], "LINEAR")
    # Tageslicht durchs Sprossenfenster wandert über den Tisch: Jahre vergehen
    sonne = lampe("SPOT", (-7, 4, 8), (0, 0.6, 0), 0, (1.0, 0.86, 0.66), 0.03)
    sonne.data.spot_size, sonne.data.spot_blend = R(46), 0.2
    n1, n2 = b("neunundachtzig", -0.5), b("siebzehn", 0.2)
    # Das Fensterlicht wandert einmal langsam in eine Richtung, die fallenden Berichte tragen den Satz
    zi = leer("Sonnenziel", (0, 0.7, 0))
    sonne.rotation_euler = (0, 0, 0)
    c = sonne.constraints.new("TRACK_TO")
    c.target, c.track_axis, c.up_axis = zi, "TRACK_NEGATIVE_Z", "UP_Y"
    keil(sonne, "location", [(n1, (-7.6, 4.6, 5.6)), (n2 + 14, (-4.4, 5.3, 6.6))])
    hell(sonne, [(0, 0), (n1, 0), (n1 + 16, 3600), (n2 + 14, 3600), (b("gekostet", -1.5), 0)])
    rahmen = leer("Rahmen")
    rahmen.parent = sonne
    for i in range(-2, 3):
        for q in (quader("Sprosse", (0.05, 1.6, 0.02), DUNKEL, (i * 0.36, 0, -1.6)), quader("Sprosse", (1.9, 0.05, 0.02), DUNKEL, (0, i * 0.36, -1.6))):
            q.parent = rahmen
    raumlicht = lampe("AREA", (2.8, 2.6, 4.2), (0, 0.6, 0), 0, (0.50, 0.66, 1.0), 2.6)
    hell(raumlicht, [(0, 0), (d0, 0), (n1, 90), (kost - 10, 90), (kost + 14, 34), (b("rechnungshof2", 0), 80), (ang - 4, 80), (ang + 16, 24), (aus - 1, 24), (aus + 1, 0)])
    warm = lampe("AREA", (-3.0, 0.4, 3.0), (0, 0.6, 0.2), 0, (1.0, 0.70, 0.40), 1.4)
    hell(warm, [(0, 0), (d0, 0), (n1, 70), (kost - 10, 70), (kost + 14, 14), (b("rechnungshof2", 0), 70), (ang - 4, 70), (ang + 16, 10), (aus - 1, 10), (aus + 1, 0)])
    hell(lampe("AREA", (1.5, 0.35, 1.3), (0, -0.95, 0.45), 9, (1.0, 0.36, 0.06), 0.4), [(0, 9), (aus - 1, 9), (aus, 0)], "LINEAR")
    nur_hand = bpy.data.collections.new("Nur Hand")
    for ort, w, farbe in (((-1.2, -4.6, 3.4), 150, (1.0, 0.80, 0.58)), ((2.6, 0.9, 3.6), 260, (1.0, 0.40, 0.08)), ((-1.6, 0.6, 2.6), 120, (1.0, 0.40, 0.08))):
        hl = lampe("AREA", ort, (0.9, -0.95, 1.6), 0, farbe, 0.6)
        hell(hl, [(0, 0), (b("angst", -0.5), 0), (b("angst", 0.2), w), (aus - 1, w), (aus, 0)], "LINEAR")
        hl.light_linking.receiver_collection = nur_hand
    # Zum Schluss tastet sich noch einmal eine Hand heran
    h = handschuh()
    for q in (h, *h.children_recursive):
        nur_hand.objects.link(q)
    kl = b("klaut2", 0.0)
    griff(h, [(0, 0.12), (kl - 16, 0.18), (kl + 4, 0.62), (kl + 40, 0.70)])
    ziel = Vector((0.93, -0.94, 2.46))
    schraeg = Vector((0.80, 0.0, 0.60))
    keil(h, "location", [(0, ziel + schraeg * 9), (b("angst", -0.35), ziel + schraeg * 2.3), (b("angst", 0.75), ziel + schraeg * 0.42), (kl + 4, ziel + schraeg * 0.06), (kl + 60, ziel)])
    # Finger zeigen schräg nach unten links, Handfläche nach unten, Daumen zur Kamera
    h.rotation_euler = (Matrix.Rotation(R(-14), 3, "Z") @ Matrix(((0, -0.80, -0.60), (1, 0, 0), (0, -0.60, 0.80)))).to_euler()
    oben_o, oben_z = (0.0, -5.3, 6.0), (0.0, -0.18, 0.0)
    fahrt([(0, (0.42, -3.75, 1.05), (0.0, -0.95, 0.40)), (d0, (0.20, -3.55, 0.98), (0.0, -0.95, 0.42)), (n1 - 2, (0.15, -3.5, 1.0), (0.0, -0.95, 0.42)), (n1 + 16, oben_o, oben_z), (kost - 14, (0.0, -5.1, 5.8), oben_z),
           (kost + 16, (0.10, -3.9, 1.9), (0.0, -0.80, 0.36)), (b("rechnungshof2", -0.35), (0.08, -3.8, 1.85), (0.0, -0.80, 0.36)), (b("rechnungshof2", 0.25), (0.0, -5.1, 5.7), (0.05, -0.16, 0.1)), (b("allein", 0), (0.0, -4.0, 5.2), (0.08, 0.10, 0.3)),
           (ang - 8, (0.30, -4.6, 1.30), (0.0, -0.90, 0.46)), (b("angst", 0.5), (0.24, -6.0, 1.45), (0.22, -0.92, 0.86)), (aus, (0.20, -5.7, 1.35), (0.20, -0.92, 0.84)), (aus + 60, (0.20, -5.65, 1.33), (0.20, -0.92, 0.84))], 42, 3.4)


# ───────── Cover ─────────
def cover():
    """Offene Schachtel mit sichtbaren Zigaretten vor der ganzen Monatsmenge, eine Hand greift danach."""
    welt((0.05, 0.08, 0.14), 0.05)
    tischplatte(24, 24)
    offen((-0.10, -1.35, 0), R(-16))
    for r in range(6):
        for c in range(7):
            packung(((c - 3) * 0.74 + random.uniform(-0.012, 0.012), 0.35 + r * 0.80, 0), (0, 0, R(random.uniform(-2.2, 2.2))))
    for r in range(6):
        lampe("AREA", (0, r * 0.80 - 0.4, 3.3), (0, r * 0.80 + 0.4, 0.3), 70, (1.0, 0.78, 0.52), 5.0, 0.35)
    a = lampe("SPOT", (-1.9, -4.6, 3.2), (-0.05, -1.35, 0.45), 640, (1.0, 0.90, 0.74), 0.06)
    a.data.spot_size, a.data.spot_blend = R(24), 0.5
    lampe("AREA", (1.5, -0.3, 1.5), (-0.1, -1.35, 0.6), 34, (1.0, 0.36, 0.06), 0.5)
    fahrt([(0, (0.16, -4.10, 1.95), (-0.09, -1.10, 0.62))], 50, 6)


{"cover": cover, "einstieg": einstieg, "lohn": lohn, "steuer": steuer, "halle": halle, "bank": bank, "tisch": tisch}[SZENE]()
# Entrauschen nur bei wenigen Strahlen (Probe). Im Film sind 28 Strahlen ohne Entrauschen gleich sauber und dreimal so schnell
ng = bpy.data.node_groups.new("Entrauschen", "CompositorNodeTree")
ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
s.compositing_node_group, s.render.use_compositing = ng, STRAHLEN <= 20
s.view_layers[0].use_pass_normal = s.view_layers[0].use_pass_diffuse_color = True
rl, dn, ra = ng.nodes.new("CompositorNodeRLayers"), ng.nodes.new("CompositorNodeDenoise"), ng.nodes.new("NodeGroupOutput")
ng.links.new(rl.outputs["Image"], dn.inputs["Image"])
ng.links.new(rl.outputs["Normal"], dn.inputs["Normal"])
ng.links.new(rl.outputs["Diffuse Color"], dn.inputs["Albedo"])
ng.links.new(dn.outputs[0], ra.inputs[0])
ORDNER.mkdir(parents=True, exist_ok=True)
bilder = []
for t in A[2].split(","):
    a, _, e = t.partition("-")
    bilder += range(int(a), int(e or a) + 1)
for f in bilder:
    z = ORDNER / f"{f:04d}.png"
    if z.exists() and z.stat().st_size > 1000:
        continue
    s.frame_set(f)
    s.render.filepath = str(z)
    bpy.ops.render.render(write_still=True)
