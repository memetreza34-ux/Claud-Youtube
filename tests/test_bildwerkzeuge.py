"""Pixelprüfer mit gefälschtem ffmpeg/ffprobe/npx: Fehlerwege und Annahme, ohne Video und ohne Rendern."""
import json
import unittest

from hilfe import TOOLS, Fall
from pyumgebung import finde_python

PY = finde_python("PIL", "numpy")
PROBE = json.dumps({"streams": [{"width": 1080, "height": 1920, "r_frame_rate": "30/1"}]})


@unittest.skipUnless(PY, "kein Python mit Pillow und NumPy")
class Bildwerkzeuge(Fall):
    def lauf(self, *cmd):
        return super().lauf(*cmd, py=PY)

    def bilder(self, code):
        """Rohbilder mit NumPy bauen (np, Ausgabe in Variable a)."""
        p = self.tmp / "roh.bin"
        self.erwarte(self.lauf(self.datei("bau.py", f"import numpy as np\n{code}\nopen({str(p)!r}, 'wb').write(a.astype(np.uint8).tobytes())")), 0)
        return str(p)

    def test_kein_bild_heisst_nie_ok(self):
        v = self.datei("v.mp4", "x")
        for name in ("bewegung", "neuigkeit", "rahmung"):
            with self.subTest(name + " ohne Bilder"):
                self.fake(ffprobe=[{"out": PROBE}], ffmpeg=[{"out": ""}])
                self.erwarte(self.lauf(TOOLS / f"{name}.py", v), 2, "NICHT_GEPRUEFT")
            with self.subTest(name + " ohne Bildspur"):
                self.fake(ffprobe=[{"out": '{"streams": []}'}], ffmpeg=[])
                self.erwarte(self.lauf(TOOLS / f"{name}.py", v), 2, "keine Bildspur")
            with self.subTest(name + " ffmpeg bricht ab"):
                self.fake(ffprobe=[{"out": PROBE}], ffmpeg=[{"err": "kaputt", "exit": 1}])
                self.erwarte(self.lauf(TOOLS / f"{name}.py", v), 2, "ffmpeg brach mit Exit 1 ab")
        self.fake(ffprobe=[{"out": PROBE}], ffmpeg=[{"out": ""}])
        r = self.lauf(TOOLS / "randpruefung.py", "--video", v)
        self.erwarte(r, 2, "keine Bilder")
        self.assertNotIn("ok:", r.aus)

    def test_rand_sauber_und_angeschnitten(self):
        v = self.datei("v.mp4", "x")
        roh = self.bilder("a = np.full((10, 480, 270, 3), 5)")
        self.fake(ffprobe=[{"out": PROBE}], ffmpeg=[{"roh": roh}])
        self.erwarte(self.lauf(TOOLS / "randpruefung.py", "--video", v), 0, "ERGEBNIS randpruefung: OK")
        roh = self.bilder("a = np.full((10, 480, 270, 3), 5); a[:, 100:150, :60] = 250")
        self.erwarte(self.lauf(TOOLS / "randpruefung.py", "--video", v), 0, "links: Inhalt berührt den Rand", "ERGEBNIS randpruefung: HINWEIS")

    def test_rand_nimmt_nie_ein_altes_video(self):
        alt = self.tmp / "zwischen/rand/K-0-1-ohne-ut.mp4"
        alt.parent.mkdir(parents=True)
        alt.write_text("alt")
        self.fake(npx=[{"err": "Render kaputt", "exit": 1}], ffprobe=[{"out": PROBE}], ffmpeg=[])
        self.erwarte(self.lauf(TOOLS / "randpruefung.py", "K", "0", "1"), 2, "npx brach mit Exit 1 ab")
        self.assertFalse(alt.exists())
        self.fake(npx=[{"out": "fertig"}])  # Exit 0, aber kein Video
        self.erwarte(self.lauf(TOOLS / "randpruefung.py", "K", "0", "1"), 2, "kein Video erzeugt")
        self.erwarte(self.lauf(TOOLS / "randpruefung.py", "K", "0"), 2)

    def cover(self, w, h):
        p = self.tmp / f"{w}x{h}.png"
        self.erwarte(self.lauf(self.datei("c.py", f"from PIL import Image; Image.new('RGB', ({w}, {h}), 'red').save({str(p)!r})")), 0)
        return self.lauf(TOOLS / "cover_test.py", p, self.tmp / "ziel.png")

    def test_cover(self):
        self.erwarte(self.cover(1080, 1920), 0, "ERGEBNIS cover_test: HINWEIS")
        self.erwarte(self.cover(1920, 1080), 0)
        self.erwarte(self.cover(1000, 1000), 1, "erwartet 16:9")
        self.erwarte(self.cover(360, 640), 1, "unter 720")
        self.erwarte(self.lauf(TOOLS / "cover_test.py", self.tmp / "fehlt.png"), 2)
        self.erwarte(self.lauf(TOOLS / "cover_test.py", self.datei("kaputt.png", "kein Bild")), 2)

    def test_ueberlastete_suche_ist_nicht_keine_treffer(self):
        def suche(antwort):
            return self.lauf(self.datei("s.py", f"import sys; sys.path.insert(0, {str(TOOLS)!r})\nimport bilder\n"
                                        f"bilder.hole_json = lambda *a, **k: {antwort!r}\nprint('TREFFER', bilder.wikimedia('x', 3, False))"))
        self.erwarte(suche({"batchcomplete": ""}), 0, "TREFFER []")
        r = suche({"error": {"code": "cirrussearch-too-busy-error", "info": "Search is currently too busy"}})
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("too busy", r.aus)
