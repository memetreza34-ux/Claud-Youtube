"""Phase 10c – Übergang „eine Stimme fehlt“ in den Saal: Aufbau aus szene2_film.py, aber alle 83 Karten sind gleich.

  blender -b -P blender/szene2_geheim.py -- <profil> <ordner> <bilder>
Keine Parteifarben, damit der einzelne Zettel über der Urne zu niemandem gehört. Nur für Bilder 0-137 gedacht.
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
bpy.data.lights[-1].spot_size = math.radians(22)

ERSATZ = []


def abstimmen(s, _=None):
    """83 Karten bleiben 83: Die Karte genau hinter dem Einzelzettel ist weg, bis sie selbst in der Urne läge."""
    if not ERSATZ:
        hier = s.frame_current
        s.frame_set(START)
        blick = [world_to_camera_view(s, s.camera, o.matrix_world.translation) for o in s.objects if o.name.startswith("Karte")]
        karten = [o for o in s.objects if o.name.startswith("Karte")]
        z = world_to_camera_view(s, s.camera, zettel.matrix_world.translation)
        ERSATZ.append(min(zip(blick, karten), key=lambda p: ((p[0].x - z.x) * 1080) ** 2 + ((p[0].y - 0.01 - z.y) * 1920) ** 2)[1])
        s.frame_set(hier)
    drin = ERSATZ[0].matrix_world.translation.z < 0.128 and abs(ERSATZ[0].matrix_world.translation.y - Y) < 0.04
    ERSATZ[0].hide_render = not drin
    for o in zettel.children:
        o.hide_render = drin
    s.render.use_motion_blur = s.frame_current != START  # START steht im Video kurz still


bpy.app.handlers.render_pre.append(abstimmen)
runpy.run_path(str(Path(__file__).with_name("szene2_film.py")), run_name="__main__")
