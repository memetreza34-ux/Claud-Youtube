"""tools/short_aus_video.py: erst prüfen, dann schneiden, dann alle drei Dateien ersetzen oder keine (Phase 06a)."""
import json
import signal
import subprocess
import sys
import time
import wave
from pathlib import Path
from unittest import mock

from hilfe import TOOLS, Fall

DATEIEN = ("audio.wav", "untertitel.json", "stuecke.json")
BANK = [("Die", 0, 200), ("Bank", 200, 400), ("zahlt", 400, 700), ("nicht.", 700, 1000), ("Sie", 1500, 1700), ("warnt.", 1700, 2100)]


def liste(paare):
    return [{"text": t, "startMs": a, "endMs": b} for t, a, b in paare]


class ShortFall(Fall):
    def bauen(self, worte=BANK, regeln=(), alt=True, ton=4.0):
        self.fake(ffmpeg=[*regeln, {"ton": 0}])
        self.datei("lang/untertitel.json", liste(worte) if isinstance(worte, list) else worte)
        if ton:
            self.wav("lang/audio.wav", ton)
        self.ziel = self.tmp / "aus/short"
        if alt:
            for n in DATEIEN:
                self.datei(f"aus/short/{n}", f"ALT {n}")
            self.datei("aus/short/musik.wav", "ALT musik.wav")

    def short(self, *stuecke, ziel=None):
        return self.lauf(TOOLS / "short_aus_video.py", self.tmp / "lang", ziel or self.ziel, *stuecke)

    def dauer(self):
        with wave.open(str(self.ziel / "audio.wav")) as w:
            return w.getnframes() / w.getframerate()

    def alles_alt(self):
        """Bytegleich, nichts Neues daneben, kein Arbeitsordner."""
        self.assertEqual({p.name: p.read_bytes() for p in self.ziel.iterdir()}, {n: f"ALT {n}".encode() for n in (*DATEIEN, "musik.wav")})
        self.assertEqual([p.name for p in self.ziel.parent.iterdir()], ["short"])


class VorDemSchneiden(ShortFall):
    def test_abgelehnter_schnitt_laesst_alles_wie_es_war(self):
        """Reproduktion ChatGPT: Exit 1, aber zwei ffmpeg-Aufrufe und alle drei Dateien überschrieben."""
        self.bauen()
        self.erwarte(self.short("0-0.75"), 1, "bricht mitten im Satz ab", "Nichts geschnitten")
        self.alles_alt()
        self.erwarte(self.short("0-1.02", "1.45-2.15", "0-0.75"), 1, "bricht mitten im Satz ab")  # erst das letzte Stück ist falsch
        self.alles_alt()
        self.assertEqual(self.aufrufe("ffmpeg"), [])

    def test_ungueltige_eingaben(self):
        faelle = {
            "Wortliste fehlerhaft": dict(worte="{kaputt"), "Wortliste leer": dict(worte="[]"), "Ton fehlt": dict(ton=None),
            "Wortzeiten rückwärts": dict(worte=[("a.", 500, 900), ("b.", 0, 1000)]), "Ton zu kurz": dict(ton=0.5),
            "keine Satzzeichen": dict(worte=[("die", 0, 400), ("bank", 400, 1000)]),
        }
        for name, was in faelle.items():
            with self.subTest(name):
                self.bauen(**{"ton": 4.0, **was})
                if name == "Ton fehlt":
                    (self.tmp / "lang/audio.wav").unlink(missing_ok=True)
                self.erwarte(self.short("0-1.02"), 2, "NICHT_GEPRUEFT")
                self.alles_alt()
        self.bauen()
        self.datei("lang/audio.wav", "kein Ton")
        self.erwarte(self.short("0-1.02"), 2, "nicht lesbar")
        self.bauen()
        for stuecke in (["1-1"], ["-1-2"], ["nan-1"], ["0-inf"], ["quatsch"], ["3-4.2"], ["2.5-3.5"], ["0-1.02", "3.9-9"]):
            with self.subTest(stuecke):
                self.erwarte(self.short(*stuecke), 2, "NICHT_GEPRUEFT")
                self.alles_alt()
        self.assertEqual(self.aufrufe("ffmpeg"), [])

    def test_kein_neuer_ordner_bei_fehler(self):
        self.bauen(alt=False)
        self.erwarte(self.short("0-0.75"), 1)
        self.assertFalse((self.tmp / "aus").exists())

    def test_ziel_ist_quelle(self):
        self.bauen()
        vorher = {p.name: p.read_bytes() for p in (self.tmp / "lang").iterdir()}
        self.erwarte(self.short("0-1.02", ziel=self.tmp / "aus/../lang"), 2, "derselbe Ordner")
        self.assertEqual({p.name: p.read_bytes() for p in (self.tmp / "lang").iterdir()}, vorher)

    def test_ffmpeg_fehlt(self):
        self.bauen()
        self.env["PATH"] = str(self.tmp)
        self.erwarte(self.short("0-1.02"), 2, "ffmpeg fehlt")
        self.alles_alt()


class BeimSchneiden(ShortFall):
    def test_gueltiger_kontrollfall(self):
        for alt in (True, False):
            with self.subTest(alt=alt):
                self.bauen(alt=alt)
                self.erwarte(self.short("0-1.02", "1.45-2.15"), 0, "2 Stücke, 1.7 s, 6 Wörter")
                self.assertAlmostEqual(self.dauer(), 1.72, places=3)
                self.assertEqual(json.loads((self.ziel / "stuecke.json").read_text()), [[0, 1.02, 0], [1.45, 2.15, 1.02]])
                self.assertEqual(json.loads((self.ziel / "untertitel.json").read_text())[-1], {"text": "warnt.", "startMs": 1270, "endMs": 1670})
                self.assertEqual({p.name for p in self.ziel.iterdir()}, {*DATEIEN, *(["musik.wav"] if alt else [])})
                self.assertEqual([p.name for p in self.ziel.parent.iterdir()], ["short"])
                subprocess.run(["rm", "-r", str(self.ziel.parent)], check=True)

    def test_ffmpeg_scheitert_beim_ersten_zweiten_oder_letzten_aufruf(self):
        for wenn, aufrufe in (("_teil0.wav", 1), ("_teil1.wav", 2), ("concat", 3)):
            with self.subTest(wenn):
                self.bauen(regeln=[{"wenn": wenn, "exit": 1, "err": "Platte voll"}])
                Path(self.env["FAKE_LOG"]).unlink(missing_ok=True)
                self.erwarte(self.short("0-1.02", "1.45-2.15"), 2, "ffmpeg brach mit Exit 1 ab", "Platte voll")
                self.assertEqual(len(self.aufrufe("ffmpeg")), aufrufe)
                self.alles_alt()

    def test_ffmpeg_ohne_ergebnis(self):
        self.bauen(regeln=[{"wenn": "concat"}])  # Exit 0, aber keine Datei
        self.erwarte(self.short("0-1.02"), 2, "keinen Ton")
        self.alles_alt()

    def test_abbruch_raeumt_auf(self):
        self.bauen()
        (self.tmp / "bin/ffmpeg").write_text(f"#!/bin/sh\necho x > '{self.tmp}/laeuft'\nexec sleep 20\n")
        p = subprocess.Popen([sys.executable, str(TOOLS / "short_aus_video.py"), str(self.tmp / "lang"), str(self.ziel), "0-1.02"],
                             env=self.env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        for _ in range(200):
            if (self.tmp / "laeuft").exists():
                break
            time.sleep(0.05)
        time.sleep(0.2)
        self.assertEqual(len(list(self.ziel.parent.iterdir())), 2, "Arbeitsordner nie entstanden")
        p.send_signal(signal.SIGTERM)
        self.assertIn("abgebrochen", p.communicate(timeout=10)[0])
        self.assertEqual(p.returncode, 2)
        self.alles_alt()


class TonUndZeit(ShortFall):
    """Phase 07: Zehn Stücke 0–1,04 s aus 1 s Ton ergaben 10,0 s Ton, aber 10,4 s Zeitdaten."""
    SATZ = [("Die", 0, 200), ("Bank", 200, 500), ("zahlt.", 500, 950)]

    def zeitdaten(self):
        a, b, start = json.loads((self.ziel / "stuecke.json").read_text())[-1]
        return start + b - a, json.loads((self.ziel / "untertitel.json").read_text())[-1]["endMs"] / 1000

    def test_stueck_reicht_hinter_das_tonende(self):
        self.bauen(self.SATZ, ton=1.0)
        self.erwarte(self.short(*["0-1.04"] * 10), 0, "10.0 s")
        self.assertAlmostEqual(self.dauer(), 10.0, places=3)
        self.assertEqual(self.zeitdaten(), (10.0, 9.95))
        self.assertIn("1.000", self.aufrufe("ffmpeg")[0])  # bestellt nur, was es gibt

    def test_wort_endet_laut_abschrift_nach_dem_ton(self):
        self.bauen([("Die", 0, 200), ("Bank", 200, 500), ("zahlt.", 500, 1040)], ton=1.0)
        self.erwarte(self.short("0-1.04", "0-1.04"), 0)
        self.assertEqual(self.zeitdaten(), (2.0, 2.0))

    def test_mehr_als_die_toleranz(self):
        self.bauen(self.SATZ, ton=1.0)
        self.erwarte(self.short("0-1", "0-1.06"), 2, "hinter dem Ende des Tons")
        self.alles_alt()
        self.erwarte(self.short("0-1", "1.02-1.04"), 2, "ohne Länge")
        self.alles_alt()
        self.assertEqual(self.aufrufe("ffmpeg"), [])

    def test_bruchteile_von_millisekunden_summieren_sich_nicht(self):
        """Vorher schnitt ffmpeg auf 0,980 s, die Zeitdaten rechneten mit 0,98037 s."""
        self.bauen(self.SATZ, ton=1.0)
        self.erwarte(self.short(*["0-0.98037"] * 40), 0)
        self.assertAlmostEqual(self.dauer(), self.zeitdaten()[0], places=3)

    def test_ton_kuerzer_als_berechnet(self):
        """Etwa eine WAV, deren Kopf mehr verspricht, als Daten da sind."""
        for wenn, was in (("_teil0", "Stück 0-1.02 dauert"), ("_teil1", "Stück 1.45-2.15 dauert"), ("concat", "Der fertige Ton dauert")):
            with self.subTest(wenn):
                self.bauen(regeln=[{"wenn": wenn, "ton": 0.03}])
                self.erwarte(self.short("0-1.02", "1.45-2.15"), 2, was, "Nichts ersetzt")
                self.alles_alt()


class Ersetzen(ShortFall):
    def tausch(self, scheitert, alt=True):
        """ersetzen() mit einem os-Fehler beim n-ten Umbenennen."""
        from short_aus_video import ersetzen
        self.bauen(alt=alt)
        self.ziel.parent.mkdir(exist_ok=True)
        arbeit = self.tmp / "arbeit"
        for n in DATEIEN:
            self.datei(f"arbeit/neu/{n}", f"NEU {n}")
        echt, nr = Path.replace, iter(range(1, 99))

        def replace(selbst, ziel):
            if next(nr) in scheitert:
                raise OSError("voll")
            return echt(selbst, ziel)
        with mock.patch.object(Path, "replace", replace), self.assertRaises(Exception) as c:
            ersetzen(arbeit, self.ziel)
        return arbeit, c.exception

    def test_fehler_bei_jeder_der_drei_dateien(self):
        for n in (1, 2, 3):
            with self.subTest(n):
                arbeit, ex = self.tausch({n})
                self.assertIsInstance(ex, OSError)
                self.alles_alt_ohne_arbeit(arbeit)

    def alles_alt_ohne_arbeit(self, arbeit):
        subprocess.run(["rm", "-r", str(arbeit)], check=True)
        self.alles_alt()

    def test_neues_ziel_verschwindet_wieder(self):
        self.tausch({3}, alt=False)
        self.assertFalse(self.ziel.exists())

    def test_zuruecklegen_scheitert_auch(self):
        """Dann bleibt die alte Fassung vollständig im Arbeitsordner, und die Meldung sagt wo."""
        arbeit, ex = self.tausch({2, 3})
        self.assertIn(str(arbeit / "alt"), str(ex))
        self.assertEqual({p.name: p.read_text() for p in (arbeit / "alt").iterdir()}, {n: f"ALT {n}" for n in DATEIEN})


class Grenzen(Fall):
    """Sicher falsch = FEHLER, mehrdeutig = HINWEIS (anhören), sicher richtig = nichts."""

    def pruefe(self, worte, *stuecke):
        from short_aus_video import schnitte_pruefen
        return schnitte_pruefen(liste(worte), list(stuecke))

    def nach(self, text, danach):
        """Stufe, wenn genau nach „text“ geschnitten wird und „danach“ das nächste Wort im langen Video ist."""
        b = self.pruefe([("Er", 0, 200), (text, 200, 600), (danach, 1000, 1300), ("Ende.", 1300, 1600)], (0, 0.7))
        self.assertLessEqual(len(b), 1, b)
        return b[0][0] if b else "OK"

    def test_satzzeichen(self):
        for text, danach, soll in (
            ("zahlt.", "Die", "OK"), ("zahlt?", "Ja", "OK"), ("zahlt,", "Die", "FEHLER"), ("zahlt", "Die", "FEHLER"), ("zahlt:", "Die", "FEHLER"),
            ("Dr.", "Weber", "FEHLER"), ("Prof.", "Weber", "FEHLER"), ("z.", "B.", "FEHLER"), ("z.B.", "Banken", "FEHLER"), ("B.", "Banken", "HINWEIS"),
            ("Mio.", "Euro", "HINWEIS"), ("usw.", "Die", "HINWEIS"),
            ("29.", "November", "FEHLER"), ("8.", "Dezember.", "FEHLER"), ("15.", "bis", "HINWEIS"), ("3.", "Platz", "HINWEIS"), ("41.", "Eine", "HINWEIS"),
            ("1.", "000", "FEHLER"), ("3,5", "Prozent", "FEHLER"), ("3,", "5", "FEHLER"),
            ("nicht.“", "Das", "OK"), ("nicht!“", "sagt", "HINWEIS"), ("nicht.“", "sagt", "HINWEIS"), ("nicht“,", "sagt", "FEHLER"),
            ("vielleicht…", "Die", "HINWEIS"), ("vielleicht...", "Die", "HINWEIS"),
            ("bestellt.", "dm", "OK"),  # echter Fall Reel 09: Firmenname klein geschrieben
        ):
            with self.subTest(f"{text} | {danach}"):
                self.assertEqual(self.nach(text, danach), soll)

    def test_letztes_wort_des_videos(self):
        for text, soll in (("41.", []), ("dran.", []), ("dran", ["FEHLER"])):
            self.assertEqual([s for s, _ in self.pruefe([("Es.", 0, 200), (text, 300, 600)], (0.25, 0.7))], soll)

    def test_schnitt_im_naechsten_wort(self):
        """Vorher unbemerkt: Der Satz war vollständig, im Ton hing aber noch der Anfang des nächsten Wortes."""
        w = [("Er", 0, 200), ("zahlt.", 200, 600), ("Nie", 700, 1200), ("wieder.", 1200, 1600)]
        self.assertEqual(self.pruefe(w, (0, 0.72)), [])  # 20 ms, liegt in der Ausblendung
        self.assertEqual([s for s, _ in self.pruefe(w, (0, 0.76))], ["HINWEIS"])
        b = self.pruefe(w, (0, 1.0))
        self.assertEqual([s for s, _ in b], ["FEHLER"])
        self.assertIn("endet im Wort „Nie“", b[0][1])

    def test_schnitt_im_ersten_wort(self):
        """Echter Fall Short 03a: Stück ab 109,7 s, „Er“ beginnt bei 109,66 s. Zu hören, aber im Untertitel verschwunden."""
        b = self.pruefe([("Dann.", 0, 500), ("Er", 660, 1100), ("erzählt", 1100, 1500), ("viel.", 1500, 1900)], (0.7, 2.0))
        self.assertEqual([s for s, _ in b], ["FEHLER"])
        self.assertIn("beginnt im Wort „Er“ (0.66–1.1 s)", b[0][1])

    def test_stueck_ohne_ganzes_wort(self):
        w = [("Er", 0, 200), ("zahlt.", 200, 600), ("Nie", 2000, 2500), ("wieder.", 2500, 2900)]
        self.assertIn("kein ganzes Wort", self.pruefe(w, (0, 0.7), (1, 1.5))[0][1])
        self.assertEqual([s for s, _ in self.pruefe(w, (0, 0.7), (1, 1.5))], ["HINWEIS"])  # Pause kann gewollt sein
        self.assertEqual([s for s, _ in self.pruefe(w, (0, 0.7), (2.1, 2.4))], ["FEHLER"])

    def test_wortteile_und_leere_eintraege(self):
        """Whisper schreibt „E-Mail“ als „ E“ + „-Mail“ und lässt manchmal leere Einträge stehen."""
        w = [(" Er", 0, 200), (" kam.", 200, 500), ("", 500, 500), (" Die", 900, 1000), (" Seite", 1000, 1200), (" bank", 1200, 1400), (".de.", 1400, 1600), (" Weg.", 1700, 2000)]
        self.assertEqual(self.pruefe(w, (0.88, 1.62)), [])
        self.assertIn("mitten im Wort ab („bank.de.“)", self.pruefe(w, (0.88, 1.4))[0][1])
        self.assertIn("beginnt mitten im Wort („bank.de.“)", self.pruefe(w, (1.4, 1.62))[0][1])

    def test_mehrere_schnitte_und_bezug(self):
        w = [("Er", 0, 200), ("log.", 200, 600), ("Sie", 1000, 1200), ("half.", 1200, 1600), ("Das", 2000, 2200), ("reicht.", 2200, 2600)]
        b = self.pruefe(w, (0, 0.7), (1.9, 2.7))
        self.assertEqual([s for s, _ in b], ["HINWEIS"])  # ganzer Satz, aber „Das“ meinte im langen Video etwas anderes
        self.assertIn("nach einem Sprung mit „Das“", b[0][1])
        self.assertEqual(self.pruefe(w, (0, 0.7), (0.7, 2.7)), [])  # kein Sprung
