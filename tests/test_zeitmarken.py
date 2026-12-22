from hilfe import TOOLS, Fall

Z = TOOLS / "zeitmarken.py"
ALT = "// alt\nexport const Z = {\n  a: 1,\n};\n"


class Zeitmarken(Fall):
    def lauf_z(self, marken, worte=(("Hallo,", 0), ("Haus", 0.5), ("Hausboot", 1), ("Ende.", 2)), alt=ALT, *extra):
        self.ziel = self.tmp / "zeiten.ts"
        if alt is not None:
            self.ziel.write_text(alt)
        m = self.datei("marken.txt", marken)
        w = self.worte(*worte) if isinstance(worte, tuple) else self.datei("untertitel.json", worte)
        return self.lauf(Z, w, m, self.ziel, *extra)

    def abgelehnt(self, r, code, *texte):
        self.erwarte(r, code, *texte)
        self.assertEqual(self.ziel.read_text(), ALT, "alte Datei wurde verändert")
        self.assertEqual([p.name for p in self.tmp.glob(".zeiten.ts*")], [], "halbe Datei liegen geblieben")

    def test_gueltig_schreibt(self):
        r = self.lauf_z("# Kommentar\n\na: hallo\nb: fehlt|haus\n")
        self.erwarte(r, 0, "ERGEBNIS zeitmarken: OK")
        self.assertIn("  a: 0.0,\n  b: 0.5,\n  ende: 2.3,\n", self.ziel.read_text())

    def test_fehlende_marke(self):
        self.abgelehnt(self.lauf_z("a: hallo\nb: gibtsnicht\n"), 1, "„b“ NICHT GEFUNDEN")

    def test_fehlende_marke_ohne_alte_datei_legt_nichts_an(self):
        self.erwarte(self.lauf_z("b: gibtsnicht\n", alt=None), 1)
        self.assertFalse(self.ziel.exists())

    def test_falsche_reihenfolge_wird_benannt(self):
        self.abgelehnt(self.lauf_z("a: haus\nb: hallo\n"), 1, "nur vor der vorigen Marke")

    def test_doppelte_marke(self):
        self.abgelehnt(self.lauf_z("a: hallo\na: haus\n"), 1, "gibt es doppelt")

    def test_ungueltige_zeilen(self):
        for zeile, text in (("ohne doppelpunkt", "erwartet"), ("a:", "erwartet"), ("a-b: hallo", "kein gültiger Markenname"), ("a: ,|!", "kein Suchwort")):
            with self.subTest(zeile):
                self.abgelehnt(self.lauf_z(zeile + "\n"), 1, text)

    def test_ab_verweise(self):
        self.abgelehnt(self.lauf_z("a: haus @ab nix\n"), 1, "gibt es nicht")
        self.abgelehnt(self.lauf_z("a: haus @ab b\nb: ende\n"), 1, "erst später")

    def test_ab_trifft_dasselbe_wort_trotz_rundung(self):
        # 1004,9 ms → 1.0 s: über die gerundete Zeit oder mit Aufrunden ginge das Wort verloren
        for start in (1.0049, 1.0051):
            with self.subTest(start):
                self.erwarte(self.lauf_z("a: wort\nb: wort @ab a\n", (("vor", 0), ("Wort", start), ("Wort", 3))), 0)
                t = self.ziel.read_text()
                self.assertEqual(t.split("a: ")[1].split(",")[0], t.split("b: ")[1].split(",")[0])

    def test_praefix_hinweis_und_exakt(self):
        w = (("Hausboot", 0), ("Haus", 1))
        r = self.lauf_z("a: haus\n", w)
        self.erwarte(r, 0, "HINWEIS", "erzwingen")
        self.assertIn("a: 0.0,", self.ziel.read_text())
        self.erwarte(self.lauf_z("a: =haus\n", w), 0, "ERGEBNIS zeitmarken: OK")
        self.assertIn("a: 1.0,", self.ziel.read_text())

    def test_feste_zeit(self):
        self.erwarte(self.lauf_z("a: @zeit 0,75\nb: hausboot\n"), 0)
        self.assertIn("a: 0.75,\n  b: 1.0,", self.ziel.read_text())
        for wert in ("99", "-1", "nan", "x"):
            with self.subTest(wert):
                self.abgelehnt(self.lauf_z(f"a: @zeit {wert}\n"), 1, "@zeit braucht")

    def test_ende_wird_nicht_doppelt_geschrieben(self):
        self.erwarte(self.lauf_z("a: hallo\nende: ende\n"), 0, "übersprungen")
        self.assertEqual(self.ziel.read_text().count("ende:"), 1)

    def test_kaputte_eingaben(self):
        gut = {"text": "a", "startMs": 0, "endMs": 1}
        faelle = {"leer": "", "kein json": "[{", "leere liste": [], "objekt": {"a": 1}, "ohne text": [{"startMs": 0, "endMs": 1}],
                  "ohne zeit": [{"text": "a", "startMs": 0}], "nan": '[{"text":"a","startMs":NaN,"endMs":1}]', "text als zeit": [{**gut, "startMs": "0"}],
                  "negativ": [{**gut, "startMs": -5}], "ende vor anfang": [{**gut, "startMs": 9}], "rückwärts": [{**gut, "startMs": 5, "endMs": 6}, gut]}
        for name, inhalt in faelle.items():
            with self.subTest(name):
                self.abgelehnt(self.lauf_z("a: a\n", inhalt), 2, "NICHT_GEPRUEFT")

    def test_widersprueche_schreiben_nichts(self):
        w = lambda *p: [{"text": t, "startMs": a, "endMs": b} for t, a, b in p]
        # der gemeldete Fall: „Haus“ reicht bis 1,8 s, geschrieben wurde ende = 0.4
        self.abgelehnt(self.lauf_z("haus: Haus\n", w(("Haus", 0, 1800), ("Tür", 200, 400))), 2, "endet vor dem vorigen Wort (400 < 1800 ms)")
        self.abgelehnt(self.lauf_z("haus: Haus\n", w(("Haus", 0, 1800), ("Tür", 200, 1900))), 2, "überlappt das vorige Wort um 1600 ms")
        self.ziel.unlink()
        self.erwarte(self.lauf_z("haus: Haus\n", w(("Haus", 0, 1800), ("Tür", 200, 400)), None), 2)
        self.assertFalse(self.ziel.exists())

    def test_kurze_ueberlappung_bleibt_erlaubt(self):
        self.erwarte(self.lauf_z("haus: Haus\ntuer: Tür\n", [{"text": "Haus", "startMs": 0, "endMs": 480}, {"text": "Tür", "startMs": 400, "endMs": 900}]), 0, "OK")
        self.assertIn("  haus: 0.0,\n  tuer: 0.4,\n  ende: 0.9,", self.ziel.read_text())

    def test_leere_oder_fehlende_marken(self):
        self.abgelehnt(self.lauf_z("# nur Kommentar\n"), 2, "keine Marken")
        self.erwarte(self.lauf(Z, self.worte(("a", 0)), self.tmp / "fehlt.txt", self.ziel), 2)

    def test_pruefen_schreibt_nie(self):
        self.abgelehnt(self.lauf_z("a: haus\n", (("Haus", 0.5),), ALT, "--pruefen"), 1, "a: Datei 1, Ton 0.5")
        self.lauf_z("a: haus\n")
        gut = self.ziel.read_text()
        self.erwarte(self.lauf_z("a: haus\n", (("Hallo,", 0), ("Haus", 0.5), ("Hausboot", 1), ("Ende.", 2)), gut, "--pruefen"), 0)
