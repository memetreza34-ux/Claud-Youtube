"""Hörliste und Blindvergleich mit künstlichen Tönen: Findet das Werkzeug eingebaute Auffälligkeiten, bleibt die Lösung verborgen?"""
import csv
import json
import shutil
import sys
import unittest
from pathlib import Path

from hilfe import TOOLS, Fall
from pyumgebung import finde_python

NUMPY = finde_python("numpy")
BLIND = TOOLS / "tts-qwen-mac/blindvergleich.py"
# 10 Sätze zu je 2 s: 1,6 s „Stimme“ (Ton mit Obertönen), 0,4 s Ruhe; r = Rauschen wie Musik
BAU = """import numpy as np
t = np.arange(20 * 16000) / 16000
def stimme(hz): return sum(np.sin(2 * np.pi * hz * k * t) / k for k in range(1, 12)) * 0.08 * (t % 2 < 1.6)
def bandpass(x):
    f = np.fft.rfft(x); h = np.fft.rfftfreq(len(x), 1 / 16000); f[(h < 300) | (h > 4000)] = 0; return np.fft.irfft(f, len(x))
s = stimme(np.where(t < 10, 110, SPRUNG)); r = np.random.default_rng(1).normal(size=len(t)) * 0.003
r[(t >= 4) & (t < 5.6)] *= LAUT
for n, x in (('stimme', s), ('mix', np.concatenate([np.zeros(1600), 0.7 * s + r]))): x.astype('<f4').tofile(f'{ORT}/{n}.f32'); bandpass(x).astype('<f4').tofile(f'{ORT}/{n}-band.f32')
"""


@unittest.skipUnless(NUMPY, "kein Python mit NumPy")
class Hoerliste(Fall):
    def pruefen(self, *extra, sprung=110, laut=1, worte=None, naehte=(10.0,)):
        self.erwarte(self.lauf(self.datei("bau.py", f"SPRUNG, LAUT, ORT = {sprung}, {laut}, {str(self.tmp)!r}\n{BAU}"), py=NUMPY), 0)
        self.fake(ffmpeg=[{"wenn": w, "roh": str(self.tmp / f)} for w, f in (
            ("video.mp4 -vn -af highpass", "mix-band.f32"), ("video.mp4", "mix.f32"), ("audio.wav -vn -af highpass", "stimme-band.f32"), ("audio.wav", "stimme.f32"))])
        self.datei("video.mp4", "x"), self.datei("audio.wav", "x")
        if naehte is not None:
            self.datei("naehte.json", list(naehte))
        w = worte or [{"text": f" {b}eispielwortundsatzende.", "startMs": i * 2000, "endMs": i * 2000 + 1600, "confidence": 0.9} for i, b in enumerate("abcdefghij")]
        return self.lauf(TOOLS / "hoerliste.py", self.tmp / "audio.wav", self.datei("u.json", w), *extra, py=NUMPY)

    def test_findet_die_ueberdeckte_stelle(self):
        r = self.pruefen("--mix", self.tmp / "video.mp4", laut=30)
        self.erwarte(r, 0, "0:04.0", "Überdeckt: „ceispielwortundsatzende.“", "entscheidet nur das Ohr")
        self.assertEqual(r.aus.count("Überdeckt: „"), 1, r.aus)
        self.assertNotIn("Überdeckt: „", self.pruefen("--mix", self.tmp / "video.mp4").aus)

    def test_tonhoehensprung_an_der_naht(self):
        self.erwarte(self.pruefen(sprung=147), 0, "0:10.0", "Tonhöhe springt um 4.9 Halbtöne")
        self.erwarte(self.pruefen(), 0, "Keine Stelle fällt messbar auf")

    def test_unsicheres_wort_und_fehlende_angaben(self):
        w = [{"text": t, "startMs": i * 500, "endMs": i * 500 + 400, "confidence": c} for i, (t, c) in enumerate(((" Die", 0.2), (" Kwisching", 0.31), (" Welle.", 0.99)))]
        r = self.pruefen(worte=w, naehte=None)
        self.erwarte(r, 0, "Whisper unsicher bei „Kwisching“ (31%)", "naehte.json fehlt", "--mix fehlt")
        self.assertNotIn("bei „Die“", r.aus)
        for x in w:
            x["confidence"] = None
        self.erwarte(self.pruefen(worte=w, naehte=None), 0, "ohne Whisper-Werte", "Das ganze Anhören ersetzt das nicht")

    def test_falsches_video(self):
        self.pruefen()
        self.erwarte(self.lauf(self.datei("b2.py", f"import numpy as np\nfor n in ('mix', 'mix-band'): (np.random.default_rng(5).normal(size=320000) * 0.1).astype('<f4').tofile({str(self.tmp)!r} + f'/{{n}}.f32')"), py=NUMPY), 0)
        self.erwarte(self.lauf(TOOLS / "hoerliste.py", self.tmp / "audio.wav", self.tmp / "u.json", "--mix", self.tmp / "video.mp4", py=NUMPY), 2, "nicht wiederzufinden")


class Blindvergleich(Fall):
    def blind(self, was, *extra):
        return self.lauf(BLIND, was, "--ordner", self.tmp / "bv", *extra)

    def mischen(self):
        sys.path.insert(0, str(TOOLS / "tts-qwen-mac"))
        import blindvergleich as b
        for _, _, ziel, _ in b.aufnahmen(self.tmp / "bv", None):
            self.wav(ziel.relative_to(self.tmp), 1)
        return self.blind("mischen")

    def test_ohne_freigabe_wird_nichts_erzeugt(self):
        self.erwarte(self.blind("erzeugen"), 1, "brauchen Armans OK")
        self.erwarte(self.blind("plan"), 0, "strafe-1.05", "Es wurde nichts erzeugt")
        self.erwarte(self.blind("mischen"), 1, "Aufnahmen fehlen: text1-neu.wav")
        self.assertFalse((self.tmp / "bv").exists())

    @unittest.skipUnless(shutil.which("ffmpeg"), "ffmpeg fehlt")
    def test_mischen_verraet_nichts_und_schuetzt_noten(self):
        # Stille hat keine Lautheit, darum eine Attrappe mit festen Messwerten
        self.fake(ffmpeg=[{"wenn": "silencedetect", "err": "Duration: 00:00:01.00, start"}, {"wenn": "ebur128", "err": "    I:         -16.0 LUFS\n"}, {"wenn": "volume=-4.00dB", "datei": ".wav", "ton": 0}, {"wenn": "anull", "datei": "_gekuerzt.wav"}])
        r = self.mischen()
        self.erwarte(r, 0, "15 Proben")
        loesung = json.loads((self.tmp / "bv/NICHT-OEFFNEN-loesung.json").read_text())
        self.assertEqual(sorted(loesung), sorted(p.stem for p in (self.tmp / "bv/proben").iterdir()))
        self.assertEqual([list(loesung.values()).count(v) for v in ("neu", "kurze-pausen", "lebhafter", "strafe-1.05")], [6, 3, 3, 3])
        bogen = (self.tmp / "bv/bewertung.csv").read_text()
        for name in ("lebhafter", "kurze-pausen", "strafe"):
            self.assertNotIn(name, bogen + r.aus)
        self.erwarte(self.blind("mischen"), 1, "sonst gehen Noten verloren")

    def noten(self, geben, trenner=";"):
        """geben(Variante, wievieltes Vorkommen) -> Note"""
        namen = ("neu", "kurze-pausen", "lebhafter", "strafe-1.05", "neu")
        loesung = {f"text{n}-{b}": v for n in (1, 2, 3) for b, v in zip("ABCDE", namen)}
        self.datei("bv/NICHT-OEFFNEN-loesung.json", loesung)
        with open(self.tmp / "bv/bewertung.csv", "w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f, delimiter=trenner)
            w.writerow(["probe", "note", "was"])
            w.writerows([p, geben(v, p[-1] == "E"), "3 s abgehackt" if v == "lebhafter" else ""] for p, v in loesung.items())
        return self.blind("auswerten")

    def test_auswerten(self):
        self.erwarte(self.noten(lambda v, _: "4,5" if v == "lebhafter" else "3"), 0, "Vorn: lebhafter", "kein Beweis", "lebhafter, text1-C: 3 s abgehackt")
        self.erwarte(self.noten(lambda v, zweites: 4 if v == "lebhafter" else 3 + zweites, ","), 0, "bis zu 1 auseinander", "Kein belastbarer Sieger")
        self.erwarte(self.noten(lambda v, _: "" if v == "neu" else 3), 1, "text1-A")
        self.erwarte(self.noten(lambda v, _: 7), 1, "1 bis 5")


if __name__ == "__main__":
    unittest.main()
