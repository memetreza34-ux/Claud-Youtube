import json

from hilfe import TOOLS, Fall  # zuerst: setzt den Suchpfad auf tools/

from pruefergebnis import MAX_UEBERLAPPUNG_MS, NichtGeprueft, wortliste_lesen


class Exitcodes(Fall):
    def werkzeug(self, rumpf, *args):
        p = self.datei("w.py", f"import sys; sys.path.insert(0, {str(TOOLS)!r})\nfrom pruefergebnis import *\nimport subprocess\ndef main():\n e = Ergebnis()\n {rumpf}\n return e\nausfuehren('w', main)\n")
        self.json = self.tmp / "e.json"
        self.json.write_text('{"status": "OK", "alt": true}')
        r = self.lauf(p, *args, "--json", self.json)
        return r, json.loads(self.json.read_text())

    def test_vier_zustaende_und_abstuerze(self):
        for rumpf, code, status in (
            ("pass", 0, "OK"),
            ("e.hinweis('h', 1.5)", 0, "HINWEIS"),
            ("e.hinweis('h'); e.fehler('f')", 1, "FEHLER"),
            ("raise NichtGeprueft('g')", 2, "NICHT_GEPRUEFT"),
            ("1/0", 2, "NICHT_GEPRUEFT"),
            ("sys.exit('Text')", 2, "NICHT_GEPRUEFT"),
            ("sys.exit(1)", 2, "NICHT_GEPRUEFT"),
            ("open('/gibt/es/nicht')", 2, "NICHT_GEPRUEFT"),
            ("subprocess.run(['false'], check=True)", 2, "NICHT_GEPRUEFT"),
            ("subprocess.run(['programm-fehlt'], check=True)", 2, "NICHT_GEPRUEFT"),
            ("return None", 2, "NICHT_GEPRUEFT"),
        ):
            with self.subTest(rumpf):
                r, d = self.werkzeug(rumpf)
                self.erwarte(r, code, f"ERGEBNIS w: {status}")
                self.assertEqual((d["status"], d["exit"]), (status, code))
                self.assertNotIn("alt", d)

    def test_json_ohne_ziel(self):
        self.werkzeug("pass")
        self.erwarte(self.lauf(self.tmp / "w.py", "--json"), 2, "Dateinamen")

    def test_fehlendes_modul_ist_kein_fehlerbefund(self):
        p = self.datei("m.py", f"import sys; sys.path.insert(0, {str(TOOLS)!r})\nfrom pyumgebung import brauche\nbrauche('modul_das_es_nie_gibt')\n")
        self.erwarte(self.lauf(p), 2, "NICHT_GEPRUEFT", "modul_das_es_nie_gibt")

    def test_zusatz_steht_auch_nach_abbruch_in_der_json(self):
        for rumpf, erwartet in (("pass", True), ("raise NichtGeprueft('g')", False), ("1/0", False)):
            p = self.datei("z.py", f"import sys; sys.path.insert(0, {str(TOOLS)!r})\nfrom pruefergebnis import *\nZ = {{'frei': False, 'kurz': 'nein'}}\ndef main():\n {rumpf}\n Z['frei'] = True\n return Ergebnis()\nausfuehren('z', main, Z)\n")
            r = self.lauf(p, "--json", self.tmp / "z.json")
            self.assertIs(json.loads((self.tmp / "z.json").read_text())["frei"], erwartet, r.aus)
            self.assertIn("· nein", r.stdout)


class Wortliste(Fall):
    def lies(self, *zeiten):
        return wortliste_lesen(self.datei("w.json", [{"text": f"w{i}", "startMs": a, "endMs": b} for i, (a, b) in enumerate(zeiten)]))

    def test_zulaessig(self):
        for name, zeiten in {"lückenlos": [(0, 300), (300, 600)], "kurze Überlappung": [(0, 300), (260, 600)],
                             "Grenzwert": [(0, 1000), (1000 - MAX_UEBERLAPPUNG_MS, 1200)], "extrem kurz": [(0, 1), (1, 2), (2, 300)],
                             "Nulldauer": [(0, 300), (300, 300), (300, 500)], "gleicher Anfang": [(100, 100), (100, 400)],
                             "identisch": [(100, 300), (100, 300)], "Kommazahlen": [(0.5, 300.25), (300.25, 400)]}.items():
            with self.subTest(name):
                self.assertEqual(max(w["endMs"] for w in self.lies(*zeiten)), zeiten[-1][1])  # letztes Wort = Ende des Tons

    def test_widerspruechlich(self):
        for name, zeiten, text in (("gemeldeter Fall", [(0, 1800), (200, 400)], "endet vor"), ("1 ms zurück", [(0, 301), (300, 300)], "endet vor"),
                                   ("mitten in der Liste", [(0, 100), (100, 900), (500, 600), (900, 1000)], "Wort 3"),
                                   ("Anfang zurück", [(200, 300), (100, 400)], "beginnt vor"), ("lange Überlappung", [(0, 1000), (499, 1200)], "501 ms"),
                                   ("alles bei null", [(0, 0), (0, 0)], "0 ms"), ("negative Dauer", [(300, 200)], "ungültige Zeit")):
            with self.subTest(name), self.assertRaises(NichtGeprueft) as f:
                self.lies(*zeiten)
            self.assertIn(text, str(f.exception))
