from hilfe import TOOLS, Fall  # zuerst: setzt den Suchpfad auf tools/

import tonpruefung as T


def g(text, fehlt=()):
    return [(T.norm(w), float(i), w) for i, w in enumerate(text.split()) if i not in fehlt]


class Tonpruefung(Fall):
    def test_gleiches_wort_an_zwei_stellen(self):
        """„Geld“ kommt zweimal vor. Nur das zweite ist im Mix überdeckt, nur das erste in der Stimme schlecht."""
        skript = "geld fliegt weg und dann kommt geld zurück".split()
        mix, _ = T.vergleiche(skript, g(" ".join(skript), fehlt=(6,)))
        stimme, _ = T.vergleiche(skript, g(" ".join(skript), fehlt=(0,)))
        out = T.ueberdeckung(mix, stimme, skript)
        self.assertEqual([(a, s, list(st)) for a, s, _, _, st in out], [("ÜBERDECKT", "geld", [6])])
        # dieselbe Stelle auch in der Stimme schlecht → nicht überdeckt, sondern schlecht gesprochen
        self.assertEqual([a for a, *_ in T.ueberdeckung(mix, mix, skript)], ["FEHLT"])

    def test_zahlen_werden_verglichen(self):
        for wort, soll in (("zweihundertdreiundvierzig", 243), ("neunzig", 90), ("tausend", 1000), ("dreizehn", 13), ("zwölftausendfünfhundert", 12500), ("haus", None), ("hund", None)):
            self.assertEqual(T.zahl_aus_wort(wort), soll, wort)
        arten = lambda gehoert: [f[0] for f in T.vergleiche(["fast", "neunzig", "prozent", "betroffen"], g(gehoert))[0]]
        self.assertEqual(arten("fast 90% betroffen"), [])
        self.assertEqual(arten("fast 19% betroffen"), ["FALSCH"])

    def test_ohne_modell_kein_download(self):
        self.fake(ffmpeg=[], whisper=[])
        self.env["HOME"] = str(self.tmp)
        code = f"import sys; sys.path.insert(0, {str(TOOLS)!r}); sys.argv = ['t', sys.argv[1], sys.argv[2]]\nimport tonpruefung as t; from pathlib import Path; t.MODELLE = (Path('/gibt/es/nicht'),); t.ausfuehren('t', t.main)"
        r = self.lauf(self.datei("start.py", code), self.datei("a.wav", "x"), self.datei("s.txt", "Hallo Welt"))
        self.erwarte(r, 2, "Whisper-Modell")
        self.assertEqual(self.aufrufe("ffmpeg") + self.aufrufe("whisper"), [])

    def test_leeres_skript(self):
        self.erwarte(self.lauf(TOOLS / "tonpruefung.py", self.datei("a.wav", "x"), self.datei("s.txt", "# nur Kopf\n---\n")), 2, "keinen Text")

    def test_fast_nichts_verstanden_ist_fehler(self):
        code = f"import sys; sys.path.insert(0, {str(TOOLS)!r})\nimport tonpruefung as t\nt.abschrift = lambda q, n: [(w, i, w) for i, w in enumerate(open(q).read().split())]\nt.ausfuehren('t', t.main)"
        start, s = self.datei("start.py", code), self.datei("s.txt", "eins hier steht der ganze text")
        self.erwarte(self.lauf(start, self.datei("a.wav", "völlig anderes Zeug"), s), 1, "falsche Datei")
        self.erwarte(self.lauf(start, self.datei("b.wav", "eins hier steht der ganze text"), s), 0, "Alles verstanden", "ERGEBNIS t: OK")
        self.erwarte(self.lauf(start, self.datei("c.wav", "eins hier steht der text"), s), 0, "FEHLT", "ERGEBNIS t: HINWEIS")
