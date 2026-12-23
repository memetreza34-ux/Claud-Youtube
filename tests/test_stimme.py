"""tools/tts-qwen-mac: Wiederverwenden nur mit Nachweis, Sinnabschnitte, bewusste Pausen (Phase 07). Ohne Modell, ohne echte Stimme."""
import array
import contextlib
import io
import json
import math
import os
import subprocess
import sys
import wave
from pathlib import Path
from unittest import mock

from hilfe import TOOLS, Fall

TTS = TOOLS / "tts-qwen-mac"
sys.path.insert(0, str(TTS))
import pausen_und_untertitel as pu  # noqa: E402
import qwen_teile as qt  # noqa: E402

SR = qt.SAMPLERATE
MODELL = '''
import math, os, types
class Klang(list):
    def tolist(self): return list(self)
def load_model(name):
    def sprich(**k):
        with open(os.environ["TTS_LOG"], "a") as f: f.write(k["text"] + "|" + str(k.get("repetition_penalty")) + "\\n")
        if os.environ.get("TTS_KAPUTT", "###") in k["text"]: yield types.SimpleNamespace(sample_rate=24000, audio=Klang([0.0] * 24000)); return
        n = 2400 * len(k["text"].split())
        yield types.SimpleNamespace(sample_rate=24000, audio=Klang(0.3 * math.sin(i / 9) for i in range(n)))
    return types.SimpleNamespace(generate=sprich, _generate_icl=sprich)
'''


def ton(*teile):
    """ton(0.5, -0.3, 0.5): 0,5 s Klang, 0,3 s Stille, 0,5 s Klang"""
    return array.array("h", (int(9000 * math.sin(i / 9)) if t > 0 else 0 for t in teile for i in range(round(abs(t) * SR))))


class Vertonen(Fall):
    def setUp(self):
        super().setUp()
        # Kopie des Werkzeugs, damit keine echte Stimmvorlage nötig ist und keine angefasst wird
        for n in ("qwen_mlx.py", "qwen_teile.py", "aussprache.txt"):
            self.datei(f"tts/{n}", (TTS / n).read_text(encoding="utf-8"))
        self.datei("tts/vorlage.wav", "Vorlage"), self.datei("tts/vorlage-text.txt", "So klinge ich.")
        for n in ("mlx/__init__.py", "mlx_audio/__init__.py", "mlx_audio/tts/__init__.py"):
            self.datei(f"fake/{n}", "")
        self.datei("fake/mlx/core.py", "class random:\n    seed = staticmethod(lambda n: None)\n")
        self.datei("fake/mlx_audio/tts/utils.py", MODELL)
        self.datei("fake/mlx_audio/utils.py", "load_audio = lambda p, sample_rate: p\n")
        self.version("0.6.4")
        self.stand = self.datei("hf/hub/models--mlx-community--Qwen3-TTS-12Hz-1.7B-Base-8bit/refs/main", "abc")
        self.log = self.tmp / "gesprochen.log"
        self.env |= {"PYTHONPATH": str(self.tmp / "fake"), "HF_HOME": str(self.tmp / "hf"), "TTS_LOG": str(self.log)}
        # ffmpeg-Attrappe: reicht den Ton durch
        self.datei("bin/ffmpeg", "#!/bin/sh\nfor z; do :; done\nwhile [ \"$1\" != -i ]; do shift; done\ncp \"$2\" \"$z\"\n").chmod(0o755)
        self.env["PATH"] = f"{self.tmp / 'bin'}:{self.env['PATH']}"
        self.ziel = self.tmp / "aus/reel.wav"

    def version(self, v):
        for n, x in (("mlx_audio", v), ("mlx", "0.32")):
            self.datei(f"fake/{n}-1.dist-info/METADATA", f"Metadata-Version: 2.1\nName: {n.replace('_', '-')}\nVersion: {x}\n")

    def sprich(self, text, *extra, code=0):
        """-> die Sätze, die dabei wirklich neu gesprochen wurden"""
        self.log.unlink(missing_ok=True)
        r = self.lauf(self.tmp / "tts/qwen_mlx.py", "--text", self.datei("t.txt", text), "--ziel", self.ziel, *extra)
        self.aus = r.aus
        self.assertEqual(r.returncode, code, r.aus)
        return [z.split("|")[0] for z in self.log.read_text().splitlines()] if self.log.exists() else []

    def stuecke(self):
        return sorted(p for p in (self.tmp / "aus/reel-teile").glob("*.wav") if "verworfen" not in p.name)

    def test_geaenderter_text_wird_neu_gesprochen(self):
        """Reproduktion ChatGPT: „zahlt“ → „zahlt nicht“ meldete „0 offen“ und behielt den alten Ton."""
        self.assertEqual(self.sprich("Die Bank zahlt."), ["Die Bank zahlt."])
        alt = self.ziel.read_bytes()
        self.assertEqual(self.sprich("Die Bank zahlt."), [])
        self.assertEqual(self.ziel.read_bytes(), alt)
        self.assertEqual(self.sprich("Die Bank zahlt nicht."), ["Die Bank zahlt nicht."])
        self.assertNotEqual(self.ziel.read_bytes(), alt)
        self.assertEqual(self.sprich("Die Bank zahlt."), [])  # zurück: die erste Aufnahme gilt noch
        self.assertEqual(self.ziel.read_bytes(), alt)

    def test_nur_der_geaenderte_abschnitt(self):
        self.sprich("Eins ist da.\n---\nZwei ist da.\n---\nDrei ist da.")
        self.assertEqual(self.sprich("Eins ist da.\n---\nNeu davor.\n---\nZwei ist da.\n---\nDrei ist weg."), ["Neu davor.", "Drei ist weg."])

    def test_alles_was_den_klang_bestimmt(self):
        satz = "Der QR-Code ist echt."
        self.assertEqual(self.sprich(satz), ["Der Kuh-Er-Code ist echt."])
        self.assertEqual(self.sprich(satz), [])
        for name, tun in {
            "Vorlage": lambda: self.datei("tts/vorlage.wav", "andere Aufnahme"),
            "Vorlagentext": lambda: self.datei("tts/vorlage-text.txt", "So klinge ich jetzt."),
            "Modellstand": lambda: self.stand.write_text("def"),
            "Programmversion": lambda: self.version("0.6.13"),
            "Aussprache": lambda: self.datei("tts/aussprache.txt", "QR-Code = Kju-Ar-Kohd"),
        }.items():
            with self.subTest(name):
                tun()
                self.assertEqual(len(self.sprich(satz)), 1, self.aus)
                self.assertEqual(self.sprich(satz), [])
        for extra in (["--temperatur", "0.9"], ["--startwert", "7"], ["--strafe", "1.05"]):
            with self.subTest(extra):
                self.assertEqual(len(self.sprich(satz, *extra)), 1)
        self.assertEqual(self.sprich(satz, "--pause-abschnitt", "0.35"), [])  # ändert nur die Pausen

    def test_beschaedigte_aufnahme(self):
        self.sprich("Die Bank zahlt.")
        p = self.stuecke()[0]
        heil, nachweis = p.read_bytes(), p.with_suffix(".json").read_text()
        faelle = {"abgeschnitten": heil[:-2000], "leer": b"", "kein WAV": b"quatsch" * 99, "anderer Ton": heil[:-2000] + b"\x01" * 2000}
        for n, (name, inhalt) in enumerate(faelle.items(), 1):
            with self.subTest(name):
                p.write_bytes(inhalt)
                self.assertEqual(self.sprich("Die Bank zahlt."), ["Die Bank zahlt."])
                self.assertEqual(p.read_bytes(), heil)
                self.assertEqual(p.with_name(f"{p.stem}-verworfen{n}.wav").read_bytes(), inhalt)  # nichts geht verloren
        for kaputt in (None, "{", "[]", "{}"):
            with self.subTest(nachweis=kaputt):
                p.with_suffix(".json").unlink() if kaputt is None else p.with_suffix(".json").write_text(kaputt)
                self.assertEqual(len(self.sprich("Die Bank zahlt.")), 1)
                self.assertEqual(p.with_suffix(".json").read_text(), nachweis)

    def test_vertauschtes_paar(self):
        """Reproduktion ChatGPT: Aufnahme und Nachweis passen zueinander, gehören aber zu einem anderen Satz oder anderer Einstellung."""
        satz = "Die Bank zahlt nicht."
        self.sprich(satz)
        p, ton_alt = self.stuecke()[0], self.ziel.read_bytes()
        for name, args in {"anderer Satz": ["Die Bank zahlt."], "andere Einstellung": [satz, "--temperatur", "0.9"]}.items():
            with self.subTest(name):
                vorher = set(self.stuecke())
                self.sprich(*args)
                fremd = (set(self.stuecke()) - vorher).pop()
                for endung in (".wav", ".json"):
                    p.with_suffix(endung).write_bytes(fremd.with_suffix(endung).read_bytes())
                self.assertEqual(self.sprich(satz), [satz])
                self.assertEqual(self.ziel.read_bytes(), ton_alt)
                self.assertEqual(self.sprich(satz), [])

    def test_nachweis_unvollstaendig_oder_abweichend(self):
        self.sprich("Die Bank zahlt.")
        p = self.stuecke()[0].with_suffix(".json")
        heil = json.loads(p.read_text())
        felder = set(heil) - {"sekunden"}  # nur zur Ansicht, die Länge steckt schon in der Prüfsumme
        self.assertEqual(len(felder), 12)
        for feld in sorted(felder):
            for neu in ({k: v for k, v in heil.items() if k != feld}, {**heil, feld: "anders"}):
                with self.subTest(feld=feld, fehlt=feld not in neu):
                    p.write_text(json.dumps(neu))
                    self.assertEqual(len(self.sprich("Die Bank zahlt.")), 1)
                    self.assertEqual(json.loads(p.read_text()), heil)

    def test_alte_nummerierte_stuecke_bleiben_unberuehrt(self):
        alt = self.datei("aus/reel-teile/001.wav", "echte alte Aufnahme")
        self.assertEqual(len(self.sprich("Die Bank zahlt.")), 1)
        self.assertIn("1 ältere Stücke ohne Nachweis", self.aus)
        self.assertEqual(alt.read_text(), "echte alte Aufnahme")

    def test_abbruch_behaelt_alten_ton_und_fertige_stuecke(self):
        self.sprich("Eins ist da.")
        alt = self.ziel.read_bytes()
        self.env["TTS_KAPUTT"] = "Drei"
        self.assertEqual(self.sprich("Zwei ist da.\n---\nDrei ist da.", code=1), ["Zwei ist da.", "Drei ist da."])
        self.assertIn("nur Stille", self.aus)
        self.assertEqual(self.ziel.read_bytes(), alt)
        del self.env["TTS_KAPUTT"]
        self.assertEqual(self.sprich("Zwei ist da.\n---\nDrei ist da."), ["Drei ist da."])
        self.datei("bin/ffmpeg", "#!/bin/sh\nexit 1\n")
        alt = self.ziel.read_bytes()
        self.sprich("Eins ist da.", code=1)
        self.assertEqual(self.ziel.read_bytes(), alt)
        self.assertEqual({p.name for p in self.ziel.parent.iterdir()}, {"reel.wav", "reel-regie.json", "reel-teile"})

    def test_plan_schreibt_nichts_und_nichts_wird_geladen(self):
        self.assertEqual(self.sprich("Eins ist da.\n---\nZwei ist da.", "--plan"), [])
        self.assertIn("Pause 0.60 s (bewusst)", self.aus)
        self.assertFalse(self.ziel.parent.exists())
        self.stand.unlink()
        self.sprich("Eins ist da.", code=1)
        self.assertIn("Es wird nichts heruntergeladen", self.aus)

    def test_strafe_unter_1_5_geht_am_mindestwert_vorbei(self):
        self.sprich("Eins ist da.", "--strafe", "1.05")
        self.assertEqual(self.log.read_text(), "Eins ist da.|1.05\n")


class Aufteilen(Fall):
    def texte(self, text, **k):
        return [s[0] for s in qt.stuecke_bilden(text, **k)]

    def test_satzgrenzen(self):
        for text in ("Am 29. November kam ein Brief.", "Dr. Weber sagt nein.", "Das gilt z. B. für Banken.", "„Zahl nicht!“ sagt er.", "Rund 3 Mio. Euro fehlen."):
            self.assertEqual(qt.saetze(text), [text])
        self.assertEqual(qt.saetze("Er zahlt. „Nie!“ Sie lacht… Das Gemeine: Es geht."), ["Er zahlt.", "„Nie!“", "Sie lacht…", "Das Gemeine: Es geht."])

    def test_kein_kurzer_rest(self):
        """Echter Fall Reel 13: 7,8 s und danach ein Stück mit 1,4 s, weil 160 Zeichen voll waren."""
        t = ("Mit dieser Nummer wollen die Täter bei WhatsApp ein neues Gerät anmelden. So, wie du sonst deinen Laptop verbindest. "
             "Die Nummer allein reicht aber nicht. Es fehlt noch deine Zustimmung.")
        self.assertEqual([len(x) for x in self.texte(t)], [73, 111])
        self.assertEqual(" ".join(self.texte(t)), t)

    def test_langer_satz_bleibt_ganz(self):
        lang = "Und " + "weiter " * 40 + "geht es."
        self.assertEqual(self.texte(f"Kurz. {lang} Kurz."), ["Kurz.", lang, "Kurz."])

    def test_pausen_und_zeilen(self):
        s = qt.stuecke_bilden("Alles normal.\nDu merkst nichts. [Pause 0,9] Und genau das ist das Problem.\n---\n# Notiz\nNeuer Gedanke.\n---\n\n")
        self.assertEqual(s, [("Alles normal.", 0.35, False), ("Du merkst nichts.", 0.9, True), ("Und genau das ist das Problem.", 0.6, True), ("Neuer Gedanke.", 0.0, False)])
        self.assertRaises(SystemExit, qt.stuecke_bilden, "---\n \n---")

    def test_aussprache(self):
        liste = [("QR-Code", "Kuh-Er-Code"), ("AfD", "A-Ef-De")]
        self.assertEqual(qt.aussprechen("QR-Code, QR-Codes, Mini-QR-Code. AfD-Chef", liste), "Kuh-Er-Code, QR-Codes, Mini-QR-Code. A-Ef-De-Chef")
        self.assertRaises(SystemExit, qt.aussprache_lesen, self.datei("a.txt", "QR-Code"))

    def test_regie_stoert_andere_werkzeuge_nicht(self):
        from pruefergebnis import sprechtext_lesen
        from tonpruefung import skript_woerter
        p = self.datei("s.txt", "Du merkst nichts. [Pause 0,9] Genau das.\n---\nEnde.")
        self.assertEqual(sprechtext_lesen(p), "Du merkst nichts. Genau das.\n---\nEnde.")
        self.assertEqual(skript_woerter(p), ["du", "merkst", "nichts", "genau", "das", "ende"])


class Pausen(Fall):
    def ruhe(self, daten):
        """Längen der Stillen über 0,1 s"""
        aus, n = [], 0
        for x in [*daten, 9999]:
            if abs(x) <= qt.LEISE:
                n += 1
            else:
                aus += [round(n / SR, 2)] if n > 0.1 * SR else []
                n = 0
        return aus

    def test_fuge_trifft_die_pause_genau(self):
        for hinten, vorne, soll in ((0, 0, 0.6), (0.25, 0.05, 0.6), (0.25, 0.25, 0.35), (0.5, 0, 0.35), (0, 0.6, 0.2)):
            with self.subTest((hinten, vorne, soll)):
                a, nullen, b, _ = qt.fuge(ton(0.5, -hinten), ton(-vorne, 0.5), soll)
                self.assertEqual(self.ruhe([*a, *[0] * nullen, *b]), [soll])

    def kette(self, stuecke, *aufnahmen):
        """Echte Kette ohne ffmpeg: zusammensetzen → pausen_kuerzen. -> (Pausen vorher, nachher, Nähte)"""
        pfade = []
        for i, t in enumerate(aufnahmen):
            pfade.append(self.tmp / f"{i}.wav")
            qt.wav_schreiben(pfade[-1], t)

        def ffmpeg(cmd, **k):
            quelle, filt = cmd[cmd.index("-i") + 1], cmd[cmd.index("-af") + 1]
            d = qt.wav_lesen(quelle)
            if "silencedetect" in filt:
                ab, zeilen, n = float(filt.split("d=")[1]), [f"Duration: 00:00:{len(d) / SR:.3f}, start"], 0
                for i, x in enumerate([*d, 9999]):
                    if abs(x) <= qt.LEISE:
                        n += 1
                        continue
                    if n / SR >= ab:
                        zeilen += [f"silence_start: {(i - n) / SR:.5f}", f"silence_end: {i / SR:.5f} | silence_duration: {n / SR:.5f}"]
                    n = 0
                return subprocess.CompletedProcess(cmd, 0, "", "\n".join(zeilen))
            if "aselect" in filt:
                import re
                weg = [(float(a), float(b)) for a, b in re.findall(r"between\(t,([\d.]+),([\d.]+)\)", filt)]
                d = array.array("h", (x for i, x in enumerate(d) if not any(a <= i / SR <= b for a, b in weg)))
            qt.wav_schreiben(cmd[-1], d)
            return subprocess.CompletedProcess(cmd, 0, "", "")

        with mock.patch("subprocess.run", ffmpeg), mock.patch("shutil.which", lambda _: "ffmpeg"), mock.patch("builtins.print"):
            qt.zusammensetzen(stuecke, pfade, self.tmp / "roh.wav")
            naehte = pu.pausen_kuerzen(self.tmp / "roh.wav", self.tmp / "fertig.wav")
        return self.ruhe(qt.wav_lesen(self.tmp / "roh.wav")), self.ruhe(qt.wav_lesen(self.tmp / "fertig.wav")), naehte

    def test_bewusste_pausen_ueberleben_die_kuerzung(self):
        """Reel 13 v2: sechs Abschnittspausen von 0,63 bis 0,67 s kamen im fertigen Ton mit 0,31 bis 0,38 s an."""
        stuecke = [("a", 0.6, True), ("b", 0.35, False), ("c", 0.9, True), ("d", 0, False)]
        klang = ton(0.5, -0.55, 0.5)  # im Stück eine zufällige Pause von 0,55 s
        vorher, nachher, naehte = self.kette(stuecke, *[klang] * 4)
        self.assertEqual(vorher, [0.55, 0.6, 0.55, 0.35, 0.55, 0.9, 0.55])
        self.assertEqual(nachher, [0.35, 0.6, 0.35, 0.35, 0.35, 0.9, 0.35])
        self.assertEqual([round(x, 2) for x in naehte], [1.65, 3.48, 5.45])  # Mitte der jeweiligen Pause im fertigen Ton

    def test_ohne_nachweis_wie_frueher(self):
        plan = lambda stille, bewusst: [(round(a, 3), round(b, 3)) for a, b in pu.schnitte_planen(stille, 5, bewusst)]
        self.assertEqual(plan([(1.0, 1.6)], []), [(1.17, 1.42)])
        self.assertEqual(plan([(1.0, 1.6)], [[1.0, 1.6]]), [])
        self.assertEqual(plan([(0.0, 0.5), (4.0, 5.0)], [[4.0, 4.6]]), [(0.0, 0.45), (4.4, 5.0)])  # Anfang und Ende immer
        self.assertEqual(plan([(1.0, 1.6)], [[3.0, 3.6]]), [(1.17, 1.42)])  # andere Stelle

    def test_nachweis_gehoert_zu_anderem_ton(self):
        qt.wav_schreiben(self.tmp / "roh.wav", ton(0.5))
        self.datei("roh-regie.json", {"ton_sha256": "alt", "bewusste_pausen": [], "naehte": []})
        self.assertRaisesRegex(pu.NichtGeprueft, "anderen Ton", pu.regie_lesen, self.tmp / "roh.wav")

    def test_wortanfang_in_der_stille(self):
        """Echter Fall Reel 13 v2 bei 59,2 s: „Verknüpfe“ begann laut Whisper 0,32 s vor dem Ton."""
        c = lambda *p: [{"text": t, "startMs": a, "endMs": b, "timestampMs": a} for t, a, b in p]
        w = c(("da.", 0, 500), ("Verknüpfe", 880, 1700), ("es", 1700, 1900))
        self.assertEqual(pu.an_ton_anlegen(w, [(0.5, 1.2)]), 1)
        self.assertEqual([(x["startMs"], x["timestampMs"]) for x in w], [(0, 0), (1200, 1200), (1700, 1700)])
        for unberuehrt in (c(("da", 0, 500), ("Spät", 1400, 1700)), c(("da", 0, 500), ("Weg", 700, 900)), c(("da", 0, 500), ("Zwei", 700, 1300), ("Drei", 1000, 1100))):
            self.assertEqual(pu.an_ton_anlegen(unberuehrt, [(0.5, 1.2)]), 0)


class Dateisatz(Fall):
    """Phase 07a: Zusammengehörige Dateien werden alle ersetzt oder keine."""

    @contextlib.contextmanager
    def kaputt(self, **wann):
        """kaputt(audio_wav=[1]): das erste Umbenennen nach audio.wav scheitert"""
        echt, zahl = os.replace, {}

        def replace(a, b, **k):
            n = Path(b).name
            zahl[n] = zahl.get(n, 0) + 1
            if zahl[n] in wann.get(n.replace(".", "_").replace("-", "_"), ()):
                raise OSError(f"kaputt {n}")
            return echt(a, b, **k)
        with mock.patch("os.replace", replace):
            yield

    def inhalt(self, ordner):
        return {str(p.relative_to(ordner)): p.read_bytes() for p in ordner.rglob("*") if p.is_file()}

    def pausen(self, abschrift=True, json_ordner="aus"):
        """main() ohne ffmpeg und Whisper -> (Exit-Code, Ausgabe)"""
        def run(cmd, **k):
            cmd = [str(c) for c in cmd]
            if "silencedetect" in " ".join(cmd):
                return subprocess.CompletedProcess(cmd, 0, "", "Duration: 00:00:02.00, start")
            if "--word_timestamps" in cmd:
                if abschrift:
                    seg = [{"words": [{"word": " Neu.", "start": 0, "end": 0.5}]}]
                    self.datei(f"arbeit/{Path(cmd[cmd.index('--model') - 1]).stem}.json", {"segments": seg})
            elif cmd[0] == "ffmpeg":
                Path(cmd[-1]).write_text("NEU")
            return subprocess.CompletedProcess(cmd, 0, "", "")

        roh = self.datei("roh.wav", "roh")
        self.datei("roh-regie.json", {"ton_sha256": qt.pruefsumme(roh), "bewusste_pausen": [], "naehte": [1.0]})
        argv = ["x", str(roh), str(self.tmp / "aus/audio.wav"), str(self.tmp / json_ordner / "untertitel.json"), str(self.tmp / "arbeit")]
        aus, code = io.StringIO(), 0
        with mock.patch("subprocess.run", run), mock.patch.object(sys, "argv", argv), contextlib.redirect_stdout(aus), contextlib.redirect_stderr(aus):
            try:
                pu.main()
            except SystemExit as ex:
                code = ex.code
            except OSError as ex:
                code = f"Absturz: {ex}"
        return code, aus.getvalue()

    def altbestand(self):
        for n in ("audio.wav", "untertitel.json", "naehte.json"):
            self.datei(f"aus/{n}", f"ALT {n}")
        return self.inhalt(self.tmp / "aus")

    def test_pausen_fehler_bei_jeder_datei(self):
        """Reproduktion ChatGPT: alter Ton, neue Untertitel, keine Nähte."""
        alt = self.altbestand()
        for n in ("audio_wav", "untertitel_json", "naehte_json"):
            with self.subTest(n), self.kaputt(**{n: [1]}):
                code, aus = self.pausen()
                self.assertEqual(self.inhalt(self.tmp / "aus"), alt)
                self.assertEqual(code, 2, aus)
                self.assertIn("Nichts ersetzt", aus)

    def test_pausen_fehler_ohne_altbestand(self):
        (self.tmp / "aus").mkdir()
        with self.kaputt(naehte_json=[1]):
            self.assertEqual(self.pausen()[0], 2)
        self.assertEqual(list((self.tmp / "aus").iterdir()), [])

    def test_pausen_gelingt(self):
        self.altbestand()
        (self.tmp / "anders").mkdir()
        self.assertEqual(self.pausen()[0], 0)
        neu = self.inhalt(self.tmp / "aus")
        self.assertEqual((set(neu), neu["audio.wav"], neu["naehte.json"]), ({"audio.wav", "untertitel.json", "naehte.json"}, b"NEU", b"[1.0]"))
        self.assertEqual(self.pausen(json_ordner="anders")[0], 0)  # Wortliste in einem anderen Ordner
        self.assertEqual([p.name for p in (self.tmp / "anders").iterdir()], ["untertitel.json"])

    def test_pausen_zuruecklegen_scheitert_auch(self):
        alt = self.altbestand()
        with self.kaputt(untertitel_json=[1], audio_wav=[2]):
            code, aus = self.pausen()
        self.assertEqual(code, 2, aus)
        reste = [p for p in (self.tmp / "aus").iterdir() if p.is_dir()]
        self.assertEqual(len(reste), 1)
        self.assertIn(str(reste[0]), aus)
        self.assertNotIn("Nichts ersetzt", aus)
        self.assertEqual(self.inhalt(reste[0]), alt)  # der alte Satz ist vollständig erhalten

    def test_whisper_ueberspringt_die_datei(self):
        """Whisper endet bei einem Fehler mit Exit 0 und schreibt nichts. Eine frühere Abschrift darf dann nicht gelten."""
        alt = self.altbestand()
        self.pausen()
        self.altbestand()
        self.assertEqual(self.pausen(abschrift=False)[0], 2)
        self.assertEqual(self.inhalt(self.tmp / "aus"), alt)

    def test_zusammensetzen_ton_und_regie(self):
        qt.wav_schreiben(self.tmp / "a.wav", ton(0.5))
        for n in ("roh.wav", "roh-regie.json"):
            self.datei(f"aus/{n}", f"ALT {n}")
        alt = self.inhalt(self.tmp / "aus")

        def ffmpeg(cmd, **k):
            Path(cmd[-1]).write_bytes(Path(cmd[cmd.index("-i") + 1]).read_bytes())
        for n in ("roh_wav", "roh_regie_json"):
            with self.subTest(n), self.kaputt(**{n: [1]}), mock.patch("subprocess.run", ffmpeg), mock.patch("shutil.which", lambda _: "ffmpeg"):
                self.assertRaisesRegex(OSError, "kaputt", qt.zusammensetzen, [("a", 0, False)], [self.tmp / "a.wav"], self.tmp / "aus/roh.wav")
                self.assertEqual(self.inhalt(self.tmp / "aus"), alt)

    def test_stueck_ablegen_unterbrochen(self):
        p = self.datei("teile/x.wav", "unbrauchbar")
        self.datei("teile/x.json", "alter Nachweis")
        alt, klang = self.inhalt(self.tmp / "teile"), [x / 32768 for x in ton(0.5)]
        faelle = {"Ton": lambda: self.kaputt(x_wav=[1]), "Nachweis": lambda: self.kaputt(x_json=[1]),
                  "Nachweis schreiben": lambda: mock.patch.object(Path, "write_text", side_effect=OSError("kaputt voll"))}
        for name, fehler in faelle.items():
            with self.subTest(name):
                with fehler(), self.assertRaisesRegex(OSError, "kaputt"):
                    qt.ablegen(p, klang, "Satz.", {})
                self.assertEqual(self.inhalt(self.tmp / "teile"), alt)
        qt.ablegen(p, klang, "Satz.", {})
        self.assertEqual({q.name for q in p.parent.iterdir()}, {"x.wav", "x.json", "x-verworfen1.wav"})
        self.assertEqual((p.parent / "x-verworfen1.wav").read_text(), "unbrauchbar")
