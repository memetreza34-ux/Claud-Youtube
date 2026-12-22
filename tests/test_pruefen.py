import argparse
import json

from hilfe import TOOLS, Fall  # zuerst: setzt den Suchpfad auf tools/

import pruefen as P
from pruefergebnis import Ergebnis, NichtGeprueft


class Schutz(Fall):
    def test_private_dateien(self):
        schluessel = b"key = AIza" + b"x" * 35
        inhalte = {"skripte/a.wav": b"", "animationen/public/posen/x.jpg": b"", "animationen/public/figur/tief/x.jpg": b"", "figur/x.mp4": b"", "reels/cover.png": b"",
                   ".env": b"", "a/.env.local": b"", "a/dienst.pem": b"", "modell.safetensors": b"", "tools/x.py": schluessel, "gross.txt": b"x" * 5_000_001}
        funde = P.schutz_befunde(inhalte, inhalte.get)
        self.assertEqual([f.split(":")[0] for f in funde], list(inhalte))
        self.assertNotIn("AIza", " ".join(funde))

    def test_erlaubtes(self):
        self.assertEqual(P.schutz_befunde(["animationen/public/klang/pop.wav", "figur/master.jpg", "animationen/public/karten/land-110m.json", "README.md", "tools/x.py"], lambda d: b"harmlos"), [])


class Remotion(Fall):
    def projekt(self, versionen, lock=None, installiert=None, react="19.0.0"):
        dep = {"remotion": versionen[0], "@remotion/media": versionen[1], "react": react, "react-dom": "19.0.0"}
        gesperrt = {"remotion": "4.0.1", "@remotion/media": "4.0.1", "react": react, "react-dom": "19.0.0", **(lock or {})}
        self.datei("package.json", {"dependencies": dep})
        self.datei("package-lock.json", {"packages": {"": {"dependencies": dep}, **{f"node_modules/{n}": {"version": v} for n, v in gesperrt.items()}}})
        for n, v in {**gesperrt, **(installiert or {})}.items():
            self.datei(f"node_modules/{n}/package.json", {"version": v})
        e = Ergebnis()
        P.remotion(e, None, self.tmp)
        return " ".join(b["text"] for b in e.befunde)

    def test_versionen(self):
        self.assertEqual(self.projekt(("4.0.1", "4.0.1")), "")
        self.assertIn("nicht fest", self.projekt(("4.0.1", "^4.0.1")))
        self.assertIn("mischt", self.projekt(("4.0.1", "4.0.1"), lock={"@remotion/media": "4.0.2"}))
        self.assertIn("installiert 4.0.0", self.projekt(("4.0.1", "4.0.1"), installiert={"remotion": "4.0.0"}))
        self.assertIn("react-dom", self.projekt(("4.0.1", "4.0.1"), react="18.0.0"))


class Ablauf(Fall):
    def test_schritt_absturz_ist_nicht_bestanden(self):
        a = argparse.Namespace(produktion=False)
        def absturz(e, a): raise ValueError("x")
        def fehlt(e, a): raise NichtGeprueft("fehlt")
        def erst_fehler(e, a): e.fehler("f"); raise NichtGeprueft("fehlt")
        for f, soll in ((absturz, "NICHT_GEPRUEFT"), (fehlt, "NICHT_GEPRUEFT"), (erst_fehler, "FEHLER"), (lambda e, a: None, "OK")):
            P.SCHRITTE["probe"] = f
            self.addCleanup(P.SCHRITTE.pop, "probe", None)
            self.assertEqual(P.schritt("probe", a)[1], soll)

    def test_oeffentlich_ist_keine_freigabe(self):
        self.erwarte(self.lauf(TOOLS / "pruefen.py", "--nur", "json,werkzeuge", "--json", self.tmp / "e.json"), 0, "keine Produktionsfreigabe", "nicht Teil dieser Prüfung")
        self.assertEqual(json.loads((self.tmp / "e.json").read_text())["status"], "OK")

    def test_produktion_ohne_medien_faellt_durch(self):
        leer = self.tmp / "p/animationen/public"
        leer.mkdir(parents=True)
        r = self.lauf(TOOLS / "pruefen.py", "--produktion", "--medien", leer, "--nur", "zeitmarken")
        self.erwarte(r, 1, "fehlt", "ERGEBNIS pruefen: FEHLER")
        self.assertNotIn("bestanden", r.stdout)
        self.erwarte(self.lauf(TOOLS / "pruefen.py", "--produktion", "--medien", self.tmp / "weg"), 2)
        self.erwarte(self.lauf(TOOLS / "pruefen.py", "--nur", "gibtsnicht"), 2)

    def test_beschaedigte_wortliste_faellt_auf(self):
        self.datei("m/v/untertitel.json", "[{")
        self.erwarte(self.lauf(TOOLS / "pruefen.py", "--produktion", "--medien", self.tmp / "m", "--nur", "json"), 1, "kein gültiges JSON")
