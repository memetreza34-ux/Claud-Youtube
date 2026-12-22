import json

from hilfe import TOOLS, Fall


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
