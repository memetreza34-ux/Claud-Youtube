"""musik.py, klang.py und die Fortsetzung von Blender-Bildfolgen: Altbestand bleibt, nichts Halbes wird übernommen."""
import json
import math
import os
import shutil
import struct
import subprocess
import sys
import unittest
import wave
import zlib
from pathlib import Path

from hilfe import REPO, TOOLS, Fall

sys.path.insert(0, str(REPO / "blender"))
import fortsetzen  # noqa: E402

FFMPEG = shutil.which("ffmpeg") and shutil.which("ffprobe")


def ton(pfad, sekunden, hz=220, laut=0.4):
    with wave.open(str(pfad), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(8000)
        w.writeframes(b"".join(struct.pack("<h", int(32767 * laut * math.sin(2 * math.pi * hz * i / 8000))) for i in range(int(8000 * sekunden))))
    return pfad


def pegel(pfad, von, bis):
    aus = subprocess.run(["ffmpeg", "-hide_banner", "-ss", str(von), "-t", str(bis - von), "-i", str(pfad), "-af", "volumedetect", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return float(aus.split("mean_volume:")[1].split("dB")[0])


@unittest.skipUnless(FFMPEG, "ffmpeg fehlt")
class Musik(Fall):
    def setUp(self):
        super().setUp()
        self.musik, self.stimme = ton(self.tmp / "m.wav", 9), ton(self.tmp / "s.wav", 6, laut=0.0001)
        self.ziel = self.tmp / "fertig.wav"

    def lauf(self, *mehr, ziel=None):
        return subprocess.run([sys.executable, str(TOOLS / "musik.py"), str(self.musik), str(self.stimme), str(ziel or self.ziel), *mehr],
                              capture_output=True, text=True)

    def reste(self):
        return [p.name for p in self.tmp.iterdir() if p.name.startswith(".")]

    def test_vorhandenes_ziel_bleibt_ohne_erlaubnis(self):
        self.ziel.write_bytes(b"alt")
        r = self.lauf()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("--ueberschreiben", r.stderr)
        self.assertEqual(self.ziel.read_bytes(), b"alt")

    def test_falsche_angaben_ersetzen_nichts(self):
        # früher: --start 99 schrieb eine leere Datei über den Altbestand und meldete Erfolg
        self.ziel.write_bytes(b"alt")
        for falsch in (["--start", "99"], ["--start", "-1"], ["--pausen", "40"], ["--pausen", "x"], ["--ausblenden", "-1"]):
            r = self.lauf("--ueberschreiben", *falsch)
            self.assertNotEqual(r.returncode, 0, falsch)
            self.assertNotIn("Traceback", r.stderr)
            self.assertEqual(self.ziel.read_bytes(), b"alt", falsch)
        self.assertEqual(self.reste(), [])

    def test_fehler_von_ffmpeg_ersetzt_nichts(self):
        self.ziel.write_bytes(b"alt")
        r = self.lauf("--ueberschreiben", "--laut", "999")
        self.assertIn("Nichts ersetzt", r.stderr)
        self.assertEqual(self.ziel.read_bytes(), b"alt")
        self.assertEqual(self.reste(), [])

    def test_kurze_stimme_verdeckt_keinen_fehler(self):
        # früher: 0,05 s Stimme lag in der Toleranz von 0,1 s, eine leere Ausgabe ersetzte die gute Datei
        ton(self.stimme, 0.05)
        echt = shutil.which("ffmpeg")
        attrappe = self.tmp / "bin"
        attrappe.mkdir()
        for name, inhalt in (("Exit 1, leer", "exit 1"), ("Exit 0, leer", 'for z; do :; done; : > "$z"; exit 0'),
                             ("Exit 1, aber fertiger Ton", f'"{echt}" "$@"; exit 1')):
            self.ziel.write_bytes(b"GOOD")
            (attrappe / "ffmpeg").write_text("#!/bin/sh\n" + inhalt + "\n")
            (attrappe / "ffmpeg").chmod(0o755)
            r = subprocess.run([sys.executable, str(TOOLS / "musik.py"), str(self.musik), str(self.stimme), str(self.ziel), "--ueberschreiben"],
                               capture_output=True, text=True, env={**os.environ, "PATH": f"{attrappe}{os.pathsep}{os.environ['PATH']}"})
            self.assertNotEqual(r.returncode, 0, name)
            self.assertIn("Nichts ersetzt", r.stderr, name)
            self.assertEqual(self.ziel.read_bytes(), b"GOOD", name)
            self.assertEqual(self.reste(), [], name)
        self.assertEqual(self.lauf("--ueberschreiben").returncode, 0)  # Kontrolle: mit echtem ffmpeg klappt es
        self.assertGreater(self.ziel.stat().st_size, 1000)

    def test_ziel_ist_nie_die_quelle(self):
        vorher = self.stimme.read_bytes()
        self.assertIn("dieselbe Datei", self.lauf("--ueberschreiben", ziel=self.stimme).stderr)
        self.assertEqual(self.stimme.read_bytes(), vorher)

    def test_ersetzen_und_nachweis_nur_einmal(self):
        (self.tmp / "LIZENZ.txt").write_text("m.wav: Titel, CC BY\n", encoding="utf-8")
        (self.tmp / "bildnachweise.txt").write_text("Foto: Beispiel", encoding="utf-8")
        for _ in range(2):
            r = self.lauf("--ueberschreiben")
            self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual((self.tmp / "bildnachweise.txt").read_text(encoding="utf-8"), "Foto: Beispiel\nMusik: Titel, CC BY\n")
        self.assertEqual(self.reste(), [])

    def test_pause_vor_der_pointe_wirkt_auch_in_den_letzten_sekunden(self):
        # früher blieb die Pause in den letzten rund 3 s ohne Wirkung
        self.assertEqual(self.lauf("--ausblenden", "0").returncode, 0)
        mit = self.tmp / "mit.wav"
        self.assertEqual(self.lauf("--ausblenden", "0", "--pausen", "5", ziel=mit).returncode, 0)
        self.assertLess(pegel(mit, 4.1, 5.1), pegel(self.ziel, 4.1, 5.1) - 7)
        self.assertAlmostEqual(pegel(mit, 5.5, 5.9), pegel(self.ziel, 5.5, 5.9), delta=1)


PY_NUMPY = next((p for p in (sys.executable, str(TOOLS / "screenshots/.venv/bin/python"), "/usr/bin/python3")
                 if Path(p).exists() and subprocess.run([p, "-c", "import numpy"], capture_output=True).returncode == 0), None)


@unittest.skipUnless(PY_NUMPY, "NumPy fehlt")
class KlangDatei(Fall):
    def test_name_bleibt_im_ordner(self):
        for name in ("../fremd", "a/b", ".versteckt"):
            r = subprocess.run([PY_NUMPY, str(TOOLS / "klang.py"), "klick", "--ziel", str(self.tmp / "z"), "--name", name], capture_output=True, text=True)
            self.assertIn("nur ein Dateiname", r.stderr)
        self.assertFalse((self.tmp / "z").exists())

    def test_vorhandener_klang_bleibt_ohne_erlaubnis(self):
        (self.tmp / "klick.wav").write_bytes(b"alt")
        r = subprocess.run([PY_NUMPY, str(TOOLS / "klang.py"), "klick", "--ziel", str(self.tmp)], capture_output=True, text=True)
        self.assertIn("--ueberschreiben", r.stderr)
        self.assertEqual((self.tmp / "klick.wav").read_bytes(), b"alt")

    def test_abbruch_beim_schreiben_laesst_den_alten_klang(self):
        code = ("import sys, wave; from pathlib import Path; sys.path.insert(0, sys.argv[2]); sys.argv[0] = 'x'; import klang, numpy as np\n"
                "def kaputt(*a): raise OSError('voll')\n"
                "wave.Wave_write.writeframes = kaputt\n"
                "try: klang.speichern(np.ones((2, 4800)) * .1, Path(sys.argv[1]))\n"
                "except OSError: sys.exit(5)\n")
        alt = self.tmp / "alt.wav"
        alt.write_bytes(b"alt")
        r = subprocess.run([PY_NUMPY, "-c", code, str(alt), str(TOOLS)], capture_output=True, text=True)
        self.assertEqual(r.returncode, 5, r.stderr)
        self.assertEqual(alt.read_bytes(), b"alt")
        self.assertEqual([p.name for p in self.tmp.iterdir() if p.name.startswith(".")], [])


def png(farbe=0):
    block = lambda art, d: struct.pack(">I", len(d)) + art + d + struct.pack(">I", zlib.crc32(art + d))
    return (b"\x89PNG\r\n\x1a\n" + block(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 0, 0, 0, 0))
            + block(b"IDAT", zlib.compress(bytes([0, farbe]))) + block(b"IEND", b""))


class Fortsetzen(Fall):
    def test_nur_vollstaendige_bilder_zaehlen(self):
        p = self.tmp / "0001.png"
        self.assertFalse(fortsetzen.png_ganz(p))
        ganz = png()
        gekippt = bytearray(ganz)
        gekippt[45] ^= 1
        for inhalt, erwartet in ((ganz, True), (b"", False), (ganz[:-12], False), (ganz[:40], False), (bytes(gekippt), False), (ganz + b"x", False)):
            p.write_bytes(inhalt)
            self.assertEqual(fortsetzen.png_ganz(p), erwartet, inhalt)

    def test_kennung_folgt_code_textur_und_einstellung(self):
        a, b = self.datei("szene.py", "x = 1"), self.datei("holz.png", "h")
        k = fortsetzen.kennung(["film", 40], [a, b])
        self.assertEqual(k, fortsetzen.kennung(["film", 40], [b, a, a]))
        self.assertNotEqual(k, fortsetzen.kennung(["film", 64], [a, b]))
        b.write_text("anders", encoding="utf-8")
        self.assertNotEqual(k, fortsetzen.kennung(["film", 40], [a, b]))

    def test_fremder_oder_alter_ordner_bleibt_unberuehrt(self):
        frei = self.tmp / "freigegeben"
        frei.mkdir()
        (frei / "0000.png").write_bytes(png())
        (frei / "anker.json").write_text("[]")
        with self.assertRaises(SystemExit):
            fortsetzen.ordner_oeffnen(frei, "k1", "film")
        self.assertEqual(sorted(p.name for p in frei.iterdir()), ["0000.png", "anker.json"])
        neu = self.tmp / "neu"
        fortsetzen.ordner_oeffnen(neu, "k1", "film")
        fortsetzen.ordner_oeffnen(neu, "k1", "film")  # derselbe Aufbau darf fortsetzen
        with self.assertRaises(SystemExit):
            fortsetzen.ordner_oeffnen(neu, "k2", "film")
        self.assertEqual(json.loads((neu / "lauf.json").read_text())["kennung"], "k1")

    def test_entwurf_darf_sich_aendern_wird_aber_nie_zum_film(self):
        o = self.tmp / "entwurf"
        fortsetzen.ordner_oeffnen(o, "k1", "entwurf")
        fortsetzen.ordner_oeffnen(o, "k2", "entwurf")
        with self.assertRaises(SystemExit):
            fortsetzen.ordner_oeffnen(o, "k3", "film")

    def test_abgebrochenes_bild_ersetzt_kein_gutes(self):
        z = self.tmp / "0007.png"
        z.write_bytes(png(1))
        with self.assertRaises(SystemExit):
            fortsetzen.bild_sichern(z, lambda p: p.write_bytes(png(2)[:30]))
        self.assertEqual(z.read_bytes(), png(1))
        fortsetzen.bild_sichern(z, lambda p: p.write_bytes(png(2)))
        self.assertEqual(z.read_bytes(), png(2))


if __name__ == "__main__":
    unittest.main()
