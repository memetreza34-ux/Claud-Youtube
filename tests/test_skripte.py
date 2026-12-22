"""szene.sh und endkontrolle.sh mit gefälschten Programmen (kein Rendern)."""
import json
import shutil

from hilfe import TOOLS, Fall

STUB = """import json, os, sys
n = os.path.basename(sys.argv[0])[:-3]; z = sys.argv[sys.argv.index("--json") + 1]
open(os.environ["FAKE_LOG"], "a").write(json.dumps([n, sys.argv[1:]]) + "\\n")
code, status = json.loads(os.environ.get("STUBS", "{}")).get(n, [0, "OK"])
if status: json.dump({"status": status, "exit": {"OK": 0, "HINWEIS": 0, "FEHLER": 1}.get(status, 2)}, open(z, "w"))
sys.exit(code)
"""
PRUEFER = ("bewegung", "neuigkeit", "rahmung", "randpruefung")


class Szene(Fall):
    def setUp(self):
        super().setUp()
        t = self.tmp / "repo/tools"
        t.mkdir(parents=True)
        (self.tmp / "repo/animationen").mkdir()
        shutil.copy(TOOLS / "szene.sh", t)
        for n in PRUEFER:
            (t / f"{n}.py").write_text(STUB)
        (t / "kontaktbogen.sh").write_text('#!/bin/bash\n[ -z "${KEIN_BOGEN:-}" ] && echo x > "${1%.*}-bogen.jpg"\n')
        (t / "kontaktbogen.sh").chmod(0o755)
        self.fake(npx=[{"datei": ".mp4"}])

    def szene(self, *args, **stubs):
        self.env["STUBS"] = json.dumps(stubs)
        return self.lauf("bash", self.tmp / "repo/tools/szene.sh", *(args or ("K", "0", "2")))

    def test_alles_gut_und_hinweis(self):
        self.erwarte(self.szene(), 0, "ERGEBNIS szene: GEPRUEFT")
        self.erwarte(self.szene(neuigkeit=[0, "HINWEIS"]), 0, "HINWEIS")

    def test_fehler_stoppt_die_anderen_nicht(self):
        self.erwarte(self.szene(bewegung=[1, "FEHLER"]), 1, "ERGEBNIS szene: FEHLER")
        for n in PRUEFER:
            self.assertEqual(len(self.aufrufe(n)), 1, n)

    def test_abgestuerzte_pruefung_ist_nicht_geprueft(self):
        for fall in ([1, None], [2, "NICHT_GEPRUEFT"], [0, None], [1, "OK"], [137, None]):
            with self.subTest(fall):
                self.erwarte(self.szene(randpruefung=fall), 2, "ERGEBNIS szene: NICHT_GEPRUEFT")

    def test_render_scheitert(self):
        self.fake(npx=[{"err": "kaputt", "exit": 1}])
        self.erwarte(self.szene(), 2, "Rendern fehlgeschlagen")
        self.assertEqual(self.aufrufe("bewegung"), [])

    def test_ende_hinter_dem_video_wird_gekuerzt(self):
        self.fake(npx=[{"wenn": "--frames=0-59", "err": "durationInFrames was evaluated to be 45", "exit": 1}, {"wenn": "--frames=0-44", "datei": ".mp4"}])
        self.erwarte(self.szene(), 0, "auf Bild 44 gekürzt")

    def test_kontaktbogen_fehlt(self):
        self.env["KEIN_BOGEN"] = "1"
        self.erwarte(self.szene(), 2, "kontaktbogen")

    def test_ungueltiger_aufruf_rendert_nicht(self):
        for args in (("K",), ("K", "2", "1"), ("K", "x", "1"), ("K", "-1", "1"), ("K", "0", "nan")):
            with self.subTest(args):
                self.erwarte(self.szene(*args), 2)
        self.assertEqual(self.aufrufe("npx"), [])


def ton(lufs, extra=""):
    return {"wenn": "ebur128", "err": f"{extra}\n  Integrated loudness:\n    I:         {lufs} LUFS\n    Threshold: -24.1 LUFS\n"}


class Endkontrolle(Fall):
    def kontrolle(self, *ffmpeg, masse="1080,1920,30/1\n"):
        self.fake(ffprobe=[{"wenn": "r_frame_rate", "out": masse}, {"wenn": "duration", "out": "3.0\n"}, {"wenn": "width,height", "out": "1080,1920\n"}],
                  ffmpeg=[*ffmpeg, {"wenn": "tile=", "datei": ".jpg"}])
        return self.lauf("bash", TOOLS / "endkontrolle.sh", self.datei("v.mp4", "x"))

    def test_annahme_und_hinweise(self):
        self.erwarte(self.kontrolle(ton(-14.2), {"wenn": "blackdetect"}), 0, "ERGEBNIS endkontrolle: OK", "keine")
        self.erwarte(self.kontrolle(ton(-14.2), {"wenn": "blackdetect", "err": "black_start:1.0 black_end:2.0"}), 0, "endkontrolle: HINWEIS", "black_start:1.0")
        self.erwarte(self.kontrolle(ton(-14.2, "silence_start: 1.2"), {"wenn": "blackdetect"}), 0, "endkontrolle: HINWEIS")

    def test_lautheit_und_format(self):
        self.erwarte(self.kontrolle(ton(-20.0), {"wenn": "blackdetect"}), 1, "Lautheit -20.0")
        self.erwarte(self.kontrolle(ton(-9.0), {"wenn": "blackdetect"}), 1)
        self.erwarte(self.kontrolle(ton(-14.0), {"wenn": "blackdetect"}, masse="720,1280,30/1\n"), 1, "Auflösung")

    def test_ffmpeg_abbruch_heisst_nie_keine(self):
        r = self.kontrolle(ton(-14.0), {"wenn": "blackdetect", "err": "kaputt", "exit": 1})
        self.erwarte(r, 2, "Bild nicht prüfbar")
        self.assertNotIn("keine", r.stdout.replace("keine Tonspur", ""))
        self.erwarte(self.kontrolle({"wenn": "ebur128", "exit": 1}), 2, "Ton nicht messbar")
        self.erwarte(self.kontrolle(ton("nan"), {"wenn": "blackdetect"}), 2, "nicht messbar")
        self.erwarte(self.lauf("bash", TOOLS / "endkontrolle.sh", self.tmp / "fehlt.mp4"), 2)
        self.erwarte(self.lauf("bash", TOOLS / "endkontrolle.sh"), 2)
