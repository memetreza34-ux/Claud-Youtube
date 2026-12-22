import argparse
import contextlib
import io
import json
import wave
from unittest import mock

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

    def pruefe(self, *args):
        r = self.lauf(TOOLS / "pruefen.py", *args, "--json", self.tmp / "e.json")
        return r, json.loads((self.tmp / "e.json").read_text())

    def test_teilpruefung_ist_nie_freigabe(self):
        self.wav("m/v", 1.0)
        for args in (["--nur", "json,werkzeuge"], ["--produktion", "--medien", self.tmp / "m", "--nur", "json"]):
            r, d = self.pruefe(*args)
            self.erwarte(r, 0, "Teilprüfung in Ordnung: json", "KEINE Produktionsfreigabe", "TEILPRUEFUNG_BESTANDEN · Produktionsfreigabe: NEIN")
            self.assertNotIn("Produktionsprüfung bestanden", r.aus)
            self.assertEqual((d["status"], d["ergebnisart"], d["umfang"], d["freigabe"], d["freigabe_fuer"]), ("OK", "TEILPRUEFUNG_BESTANDEN", "teil", False, None))
            self.assertEqual(list(d["ausgefuehrt"]), ["json"])
            self.assertEqual(set(d["ausgelassen"]), set(P.SCHRITTE) - {"json"})

    def test_ohne_gelaufenen_schritt_nicht_bestanden(self):
        r, d = self.pruefe("--nur", "werkzeuge")
        self.erwarte(r, 2, "kein Schritt gelaufen")
        self.assertEqual((d["ergebnisart"], d["freigabe"]), ("UNVOLLSTAENDIG", False))

    def test_abbruch_meldet_freigabe_nein(self):
        for args in (["--nur", "gibtsnicht"], ["--produktion", "--medien", self.tmp / "weg"]):
            r, d = self.pruefe(*args)
            self.erwarte(r, 2)
            self.assertIs(d["freigabe"], False)

    def ganz(self, *args, **anders):
        """Voller Lauf mit ersetzten Schritten: nur die Einordnung wird geprüft."""
        def werkzeuge(e, a):
            if not a.produktion: raise P.NurProduktion("x")
        def unvollstaendig(e, a): raise NichtGeprueft("fehlt")
        art = {"ok": lambda e, a: None, "hinweis": lambda e, a: e.hinweis("h"), "fehler": lambda e, a: e.fehler("f"), "fehlt": unvollstaendig}
        schritte = {n: art[anders.get(n.replace("-", "_"), "ok")] for n in P.SCHRITTE} | ({} if "werkzeuge" in anders else {"werkzeuge": werkzeuge})
        bericht = dict(P.BERICHT)
        with mock.patch.object(P, "SCHRITTE", schritte), mock.patch.object(P, "BERICHT", bericht), mock.patch("sys.argv", ["p", "--medien", str(self.tmp), *args]), contextlib.redirect_stdout(io.StringIO()):
            status = P.main().status
        return status, bericht["ergebnisart"], bericht["freigabe_fuer"] if bericht["freigabe"] else False

    def test_fuenf_ausgaenge(self):
        self.assertEqual(self.ganz(), ("OK", "OEFFENTLICH_BESTANDEN", False))
        self.assertEqual(self.ganz("--produktion"), ("OK", "PRODUKTION_BESTANDEN", "alle Kompositionen"))
        self.assertEqual(self.ganz("--produktion", syntax="hinweis"), ("HINWEIS", "PRODUKTION_BESTANDEN", "alle Kompositionen"))
        self.assertEqual(self.ganz("--produktion", "--komposition", "ReelX"), ("OK", "PRODUKTION_BESTANDEN", "ReelX"))
        self.assertEqual(self.ganz("--komposition", "ReelX"), ("OK", "TEILPRUEFUNG_BESTANDEN", False))
        self.assertEqual(self.ganz("--produktion", "--nur", ",".join(P.SCHRITTE)), ("OK", "PRODUKTION_BESTANDEN", "alle Kompositionen"))
        for schritt in P.SCHRITTE:  # jeder einzelne Pflichtschritt kann die Freigabe verhindern
            n = schritt.replace("-", "_")
            self.assertEqual(self.ganz("--produktion", **{n: "fehlt"}), ("NICHT_GEPRUEFT", "UNVOLLSTAENDIG", False), schritt)
            self.assertEqual(self.ganz("--produktion", **{n: "fehler"}), ("FEHLER", "FEHLGESCHLAGEN", False), schritt)
            self.assertEqual(self.ganz("--produktion", "--nur", ",".join(set(P.SCHRITTE) - {schritt}))[1:], ("TEILPRUEFUNG_BESTANDEN", False), schritt)

    def test_uebersprungene_tests_sind_unvollstaendig(self):
        a = argparse.Namespace(produktion=True)
        for name, aus in (("tests-python", "Ran 5 tests in 1s\nOK (skipped=2)"), ("tests-python", "Ran 0 tests in 0s\nOK"),
                          ("tests-node", "# tests 5\n# skipped 1\n# todo 0"), ("tests-node", "# tests 5\n# skipped 0\n# todo 1"), ("tests-node", "# tests 0")):
            with self.subTest(aus), mock.patch.object(P, "befehl", return_value=aus), mock.patch.object(P, "ANIM", self.datei("anim/node_modules/x", "").parent.parent):
                self.assertEqual(P.schritt(name, a)[1], "NICHT_GEPRUEFT")

    def wav(self, ordner, sekunden, ende=900):
        self.datei(f"{ordner}/untertitel.json", [{"text": "a", "startMs": 0, "endMs": ende}])
        with wave.open(str(self.tmp / ordner / "audio.wav"), "wb") as w:
            w.setparams((1, 2, 8000, 0, "NONE", ""))
            w.writeframes(b"\0\0" * int(8000 * sekunden))

    def test_wortliste_gegen_tonlaenge(self):
        for sekunden, code, text in ((1.0, 0, "ERGEBNIS pruefen: OK"), (0.5, 1, "der Ton schon bei 0.50 s"), (5, 0, "fehlen Wörter?")):
            with self.subTest(sekunden):
                self.wav("m/v", sekunden)
                self.erwarte(self.pruefe("--produktion", "--medien", self.tmp / "m", "--nur", "json")[0], code, text)
        (self.tmp / "m/v/audio.wav").write_text("kein ton")
        self.erwarte(self.pruefe("--produktion", "--medien", self.tmp / "m", "--nur", "json")[0], 1, "keine lesbare WAV-Datei")
        (self.tmp / "leer").mkdir()
        self.erwarte(self.pruefe("--produktion", "--medien", self.tmp / "leer", "--nur", "json")[0], 2, "keine Wortliste")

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
