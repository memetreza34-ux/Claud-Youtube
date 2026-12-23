"""Alle Werkzeuge, die Wortzeiten lesen oder erzeugen, lehnen Widersprüche ab, bevor sie etwas ersetzen."""
import contextlib
import io
import json
import runpy
import subprocess
import sys
from pathlib import Path
from unittest import mock

from hilfe import TOOLS, Fall

GUT = [("Woher", 0, 300), ("kommt", 300, 600), ("das?", 600, 900), ("Von", 1000, 1200), ("dort.", 1200, 1500)]
WIDERSPRUCH = [("Haus", 0, 1800), ("Tür", 200, 400)]


def liste(paare):
    return [{"text": t, "startMs": a, "endMs": b} for t, a, b in paare]


class Srt(Fall):
    def test_schreibt_nur_gueltiges(self):
        ziel = self.datei("u.srt", "ALT")
        self.erwarte(self.lauf(TOOLS / "srt.py", self.datei("w.json", liste(WIDERSPRUCH)), ziel), 2, "NICHT_GEPRUEFT")
        self.assertEqual(ziel.read_text(), "ALT")
        self.erwarte(self.lauf(TOOLS / "srt.py", self.datei("w.json", liste(GUT)), ziel), 0, "2 Untertitel")
        self.assertEqual(ziel.read_text(), "1\n00:00:00,000 --> 00:00:00,900\nWoher kommt das?\n\n2\n00:00:01,000 --> 00:00:01,500\nVon dort.\n\n")


class Short(Fall):
    def short(self, worte, *stuecke):
        self.fake(ffmpeg=[{"ton": 0}])
        self.datei("lang/untertitel.json", liste(worte))
        self.wav("lang/audio.wav", 4)
        self.ziel = self.tmp / "short"
        for n in ("audio.wav", "untertitel.json", "stuecke.json"):
            self.datei(f"short/{n}", "ALT")
        return self.lauf(TOOLS / "short_aus_video.py", self.tmp / "lang", self.ziel, *stuecke)

    def test_abgelehnt_bevor_ton_ersetzt_wird(self):
        for worte, stuecke in ((WIDERSPRUCH, ["0-1"]), (GUT, ["1-1"]), (GUT, ["5-6"]), (GUT, ["quatsch"])):
            with self.subTest(stuecke):
                self.erwarte(self.short(worte, *stuecke), 2, "NICHT_GEPRUEFT")
                self.assertEqual({p.read_text() for p in self.ziel.iterdir()}, {"ALT"})
                self.assertEqual(self.aufrufe("ffmpeg"), [])

    def test_wort_kurz_hinter_dem_schnitt_kippt_die_zeiten_nicht(self):
        from short_aus_video import worte_umrechnen
        worte = liste([("a", 0, 900), ("kurz", 1010, 1050), ("b", 2000, 2500)])  # „kurz“ ergab früher 1010–1000 ms
        neu, karte, laenge = worte_umrechnen(worte, [(0, 1), (2, 3)])
        self.assertEqual([(w["text"], w["startMs"], w["endMs"]) for w in neu], [("a", 0, 900), ("b", 1000, 1500)])
        self.assertEqual((karte, laenge), ([[0, 1, 0.0], [2, 3, 1.0]], 2.0))

    def test_alle_zeitfelder_wandern_mit(self):
        """Reproduktion ChatGPT: Schnitt 2–2,5 s, startMs wurde 0, timestampMs blieb 2000."""
        from short_aus_video import worte_umrechnen
        wort = lambda a, b, **k: {"text": "w", "startMs": a, "endMs": b, **k}
        zeiten = lambda w, *st: [(x["startMs"], x.get("timestampMs", "fehlt"), x["endMs"]) for x in worte_umrechnen(w, st)[0]]
        self.assertEqual(zeiten([wort(2000, 2400, timestampMs=2000)], (2, 2.5)), [(0, 0, 400)])
        self.assertEqual(zeiten([wort(2000, 2400, timestampMs=2200)], (2, 2.5)), [(0, 200, 400)])  # Wortmitte, so in Reel Hotel
        self.assertEqual(zeiten([wort(1985, 2550, timestampMs=1985)], (2, 2.5)), [(0, 0, 500)])  # am Stückanfang begrenzt
        self.assertEqual(zeiten([wort(1985, 2550, timestampMs=2550)], (2, 2.5)), [(0, 500, 500)])  # am Stückende
        alle = [wort(0, 900, timestampMs=0, confidence=0.4), wort(2000, 2400, timestampMs=2000, confidence=None), wort(5000, 5300), wort(5300, 5400, timestampMs=None)]
        self.assertEqual(zeiten(alle, (0, 1), (5, 5.5), (2, 2.5)), [(0, 0, 900), (1000, "fehlt", 1300), (1300, None, 1400), (1500, 1500, 1900)])
        self.assertEqual([w.get("confidence", "fehlt") for w in worte_umrechnen(alle, [(0, 1), (2, 2.5), (5, 5.5)])[0]], [0.4, None, "fehlt", "fehlt"])
        self.assertEqual(alle[1]["timestampMs"], 2000)  # die Liste des langen Videos bleibt, wie sie war


    def test_einstieg_und_nahtstellen(self):
        """Short 03a begann mit „Und …“ und ging nach der Begrüßung mit „erzählt, es gebe …“ ohne Subjekt weiter."""
        satz = [("Er", 0, 200), ("lügt.", 200, 500), ("Der", 1000, 1200), ("Anrufer", 1200, 1500), ("erzählt", 1600, 1900), ("viel.", 1900, 2200)]
        self.erwarte(self.short(satz, "1-2.3"), 0, "ERGEBNIS short_aus_video: OK")  # keine Frage nötig
        self.erwarte(self.short(satz, "0-0.6", "1-2.3"), 0, "ohne das lange Video klar")
        self.erwarte(self.short(satz, "1-2.3", "1.6-2.3"), 1, "beginnt mitten im Satz")

    def test_satzgrenze_zaehlt_nicht_das_wort(self):
        """Phase 06: „Und“, „Dann“ oder „dm“ am Satzanfang sind kein Fehler. Ein Schnitt im Satz ist einer, auch vor einem Großbuchstaben."""
        w = [("Er", 0, 200), ("wartet.", 200, 500), ("Und", 1000, 1200), ("dann", 1200, 1400), ("klingelt", 1400, 1700), ("der", 1700, 1800),
             ("Anrufer.", 1800, 2300), ("dm", 3000, 3200), ("schweigt.", 3200, 3700)]
        r = self.short(w, "1-2.4")
        self.erwarte(r, 0, "ERGEBNIS short_aus_video: HINWEIS", "ohne den davor")
        self.erwarte(self.short(w, "3-3.8"), 0, "ERGEBNIS short_aus_video: OK")  # Eigenname klein geschrieben
        self.erwarte(self.short(w, "0-0.6", "3-3.8"), 0)
        self.erwarte(self.short(w, "1.8-2.4"), 1, "beginnt mitten im Satz („Anrufer.")  # früher unbemerkt
        self.erwarte(self.short(w, "1.2-2.4"), 1, "beginnt mitten im Satz")  # auch das erste Stück

    def test_abgebrochene_aussage(self):
        w = [("Die", 0, 200), ("Bank", 200, 400), ("zahlt", 400, 700), ("nicht.", 700, 1000), ("Sagt", 2000, 2200), ("er.“", 2200, 2500)]
        self.erwarte(self.short(w, "0-0.75"), 1, "bricht mitten im Satz ab („… zahlt")  # Sinn verkehrt sich
        self.erwarte(self.short(w, "0-0.75", "2-2.6"), 1, "bricht mitten im Satz ab")
        self.erwarte(self.short(w, "0-1.1", "2-2.6"), 0, "ERGEBNIS short_aus_video: OK")


class PausenUndUntertitel(Fall):
    """Ohne ffmpeg und Whisper: subprocess.run ist ersetzt und legt nur die erwarteten Dateien an."""

    def starte(self, worte):
        arbeits, wav, ziel = self.tmp / "arbeit", self.datei("audio.wav", "ALT"), self.datei("untertitel.json", "ALT")

        def run(cmd, **k):
            cmd = [str(c) for c in cmd]
            if "silencedetect" in " ".join(cmd):
                return subprocess.CompletedProcess(cmd, 0, "", "Duration: 00:00:02.00, start")
            if "--word_timestamps" in cmd:
                seg = [{"words": [{"word": t, "start": a / 1000, "end": b / 1000} for t, a, b in worte]}]
                (arbeits / "_neu-audio.json").write_text(json.dumps({"segments": seg}))
            elif cmd[0] == "ffmpeg":
                Path(cmd[-1]).write_text("NEU")
            return subprocess.CompletedProcess(cmd, 0, "2.0", "")

        argv = ["x", str(self.tmp / "quelle.wav"), str(wav), str(ziel), str(arbeits)]
        code = 0
        with mock.patch("subprocess.run", run), mock.patch.object(sys, "argv", argv), contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            try:
                runpy.run_path(str(TOOLS / "tts-qwen-mac/pausen_und_untertitel.py"), run_name="__main__")
            except SystemExit as ex:
                code = ex.code
        return code, wav.read_text(), ziel.read_text(), arbeits

    def test_widerspruch_laesst_ton_und_liste_alt(self):
        code, wav, ziel, arbeits = self.starte(WIDERSPRUCH)
        self.assertEqual((code, wav, ziel), (2, "ALT", "ALT"))
        self.assertEqual(len(json.loads((arbeits / "untertitel-verworfen.json").read_text())), 2)
        self.assertFalse((self.tmp / "_neu-audio.wav").exists())

    def test_gueltig_ersetzt_beides(self):
        code, wav, ziel, _ = self.starte(GUT)
        self.assertEqual((code, wav, json.loads(ziel)[-1]["endMs"]), (0, "NEU", 1500))
