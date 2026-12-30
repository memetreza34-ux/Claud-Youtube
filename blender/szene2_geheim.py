"""Phase 10c – Übergang „eine Stimme fehlt“ in den Saal: Aufbau aus szene2_film.py, aber alle 83 Karten sind gleich.

  blender -b -P blender/szene2_geheim.py -- <profil> <ordner> <bilder>
Keine Parteifarben, damit der einzelne Zettel über der Urne zu niemandem gehört. Erst wenn die 39 AfD-Sitze
zum Vergleich nach vorn fliegen, werden sie blau. So läuft Bild 20-239 ohne Naht durch.
Der Zettel ist ein echtes Objekt im Saal: Er schwebt über dem Schlitz und fällt dann hinein.
"""
import math
import runpy
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import bpy  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
import szene2_wahl as saal  # noqa: E402
from gemeinsam import lampe, quader, stoff  # noqa: E402

NEUTRAL = (0.17, 0.158, 0.142)
saal.FRAKTIONEN = [(name, sitze, NEUTRAL) for name, sitze, _ in saal.FRAKTIONEN]

START, FALL, FALL_DAUER = 20, 27, 8  # Bilder
X, Y, OBEN, UNTEN = 0.0, -0.17, 0.198, 0.020
papier = stoff("Einzelzettel", (0.90, 0.885, 0.845), 0.75)
zettel = bpy.data.objects.new("Einzelzettel", None)
bpy.context.collection.objects.link(zettel)
for k in (-1, 1):  # zwei Lagen, oben der Falz
    lage = quader("Lage", (0.054, 0.0007, 0.072), papier, (0, k * 0.0008, 0), (k * -0.016, 0, 0), rund=0.0003, segmente=2)
    lage.parent = zettel
for f in range(0, 138):
    x = min(1, max(0, (f - FALL) / FALL_DAUER))
    zettel.location = (X, Y, OBEN + 0.003 * math.sin(f * 0.10) * (1 - x) + (UNTEN - OBEN) * x ** 2)
    zettel.rotation_euler = (0, 0, math.radians(-4) * (1 - x))
    zettel.keyframe_insert("location", frame=f)
    zettel.keyframe_insert("rotation_euler", frame=f)
lampe("SPOT", (-0.25, -0.75, 0.75), (X, Y, 0.17), 9, (1.0, 0.92, 0.78), 0.05)
spot = next(li for li in bpy.data.lights if li.type == "SPOT")
spot.spot_size = math.radians(22)
for f, w in ((0, 9), (FALL + FALL_DAUER, 9), (FALL + FALL_DAUER + 25, 0)):  # danach gilt das Licht aus Phase 09
    spot.energy = w
    spot.keyframe_insert("energy", frame=f)

BLAU = (0.0, 0.27, 0.66)
lage0, ersatz, laeuft = {}, [], []


def abstimmen(s, _=None):
    """83 Karten bleiben 83: Die Karte hinter dem Einzelzettel ist weg, bis sie selbst in der Urne läge."""
    karten = [o for o in s.objects if o.name.startswith("Karte")]
    if laeuft or len(karten) < 83 or not s.camera:
        return
    if not ersatz:
        laeuft.append(1)
        hier = s.frame_current
        s.frame_set(START)
        z = world_to_camera_view(s, s.camera, zettel.matrix_world.translation)
        blick = {o: world_to_camera_view(s, s.camera, o.matrix_world.translation) for o in karten}
        ersatz.append(min(karten, key=lambda o: ((blick[o].x - z.x) * 1080) ** 2 + ((blick[o].y - 0.01 - z.y) * 1920) ** 2))
        lage0.update({o: o.location.copy() for o in s.objects if o.name.startswith("Sitz")})
        s.frame_set(hier)
        laeuft.clear()
    ort = ersatz[0].matrix_world.translation
    drin = s.frame_current > FALL + FALL_DAUER and (ort.z < 0.128 and abs(ort.y - Y) < 0.04 or s.frame_current > 80)
    ersatz[0].hide_render = not drin
    for o in zettel.children:
        o.hide_render = drin
    for o, start in lage0.items():
        k = min(1, (o.location - start).length / 0.05)
        o.color = (*(a + (b - a) * k for a, b in zip(NEUTRAL, BLAU)), 1)
    s.render.use_motion_blur = s.frame_current != START  # START steht im Video kurz still
    sichtbar = sum(not o.hide_render for o in karten) + (not zettel.children[0].hide_render)
    if sichtbar != 83 or len(lage0) != 83:
        raise SystemExit(f"Bild {s.frame_current}: {sichtbar} Karten, {len(lage0)} Sitze statt 83")
    print(f"ZAEHLUNG Bild {s.frame_current}: {sichtbar} Karten, davon Einzelzettel {int(not zettel.children[0].hide_render)}", flush=True)


bpy.app.handlers.frame_change_post.append(abstimmen)
runpy.run_path(str(Path(__file__).with_name("szene2_film.py")), run_name="__main__")
