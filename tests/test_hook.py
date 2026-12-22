from hilfe import TOOLS, Fall

H = TOOLS / "hook.py"
GUT = ["Neun Millionen Kundendaten standen offen im Netz: Bist du dabei?",
       "Ein Rechenfehler kostet dich 300 Euro im Jahr: Wer kassiert mit?",
       "Drei Banken sperren dein Konto ohne Warnung: Warum gerade jetzt?",
       "Zwölf Behörden kaufen heimlich deine Standortdaten: Wer erlaubt das?",
       "Tausend Kameras lesen dein Kennzeichen: Wohin gehen die Bilder?"]


class Wettbewerb(Fall):
    def lauf_h(self, varianten, *extra):
        return self.lauf(H, "--varianten", self.datei("hooks.txt", "\n\n".join(varianten)), *extra)

    def test_fuenf_gute_haben_einen_gewinner(self):
        r = self.lauf_h(GUT)
        self.erwarte(r, 0, "Gewinner (bei")

    def ungueltig(self, r, *texte):
        self.erwarte(r, 1, "Kein Gewinner", *texte)
        self.assertNotIn("Gewinner (bei", r.aus)

    def test_zu_wenige(self):
        self.ungueltig(self.lauf_h(GUT[:4]), "nur 4 verschiedene")
        self.ungueltig(self.lauf_h([]), "nur 0 verschiedene")

    def test_doppelte_und_fast_gleiche_zaehlen_nicht(self):
        self.ungueltig(self.lauf_h(GUT[:4] + [GUT[0].upper()]), "gleich wie Variante 1", "nur 4")
        self.ungueltig(self.lauf_h(GUT + [GUT[0].replace("Bist du", "Bist auch du")]), "gleich wie Variante 1")

    def test_leere(self):
        self.ungueltig(self.lauf_h(GUT[:4] + ["…?!"]), "ist leer")

    def test_mindestpunkte(self):
        self.ungueltig(self.lauf_h([f"Hallo Leute, das hier ist die Geschichte Nummer {w}." for w in ("Apfel Baum Haus", "Birne Boot See", "Kirsche Berg Tal", "Pflaume Bach Ort", "Traube Wald Weg")]), "keine Variante erreicht 8")

    def test_diagnose_bewertet_ohne_gewinner(self):
        r = self.lauf_h(GUT[:1], "--diagnose")
        self.erwarte(r, 0, "Punkte", "ERGEBNIS hook: HINWEIS")
        self.assertNotIn("Gewinner (bei", r.aus)

    def test_nummerierung_ist_keine_zahl(self):
        ohne = [v.replace("300 Euro", "viel Geld") for v in GUT]
        r = self.lauf_h([f"{i}. {v}" for i, v in enumerate(ohne, 1)])
        self.assertIn("keine Zahl im Hook", r.aus)
        self.assertNotIn("„1. ", r.aus)

    def test_lang_und_short_wirken(self):
        lang = "Neun Millionen Kundendaten standen offen im Netz: Bist du dabei? " + "Danach geht der Einstieg noch lange weiter mit vielen Worten. " * 3
        self.assertIn("zu lang", self.lauf_h([lang], "--diagnose").aus)
        self.assertNotIn("zu lang", self.lauf_h([lang], "--diagnose", "--lang").aus)
        und = "Und dann verlor dein Nachbar 300 Euro: Wer steckt dahinter?"
        self.assertIn("mitten im Gedanken", self.lauf_h([und], "--diagnose", "--short").aus)
        self.assertNotIn("mitten im Gedanken", self.lauf_h([und], "--diagnose").aus)
        self.erwarte(self.lauf_h(GUT, "--lang", "--short"), 2)

    def test_aufruffehler_und_leerer_text(self):
        self.erwarte(self.lauf(H), 2)
        self.erwarte(self.lauf(H, self.tmp / "fehlt.txt"), 2)
        self.erwarte(self.lauf(H, self.datei("leer.txt", "\n")), 2)
        self.erwarte(self.lauf(H, self.datei("t.txt", GUT[0]), "--untertitel", self.datei("u.json", "[]")), 2, "keine Wortliste")

    def test_einzelner_hook(self):
        self.erwarte(self.lauf(H, self.datei("t.txt", GUT[0] + "\n---\nWillkommen beim Strichermittler.\n---\nText.")), 0)
        self.erwarte(self.lauf(H, self.datei("t.txt", "Hallo Leute, schön.\n---\nText.")), 1, "endet ohne Frage")

    def test_begruessung_ist_freiwillig(self):
        mit = self.lauf(H, self.datei("a.txt", GUT[0] + "\n---\nWillkommen beim Strichermittler.\n---\nText."))
        ohne = self.lauf(H, self.datei("b.txt", GUT[0] + "\n---\nDie Antwort beginnt sofort."))
        self.erwarte(ohne, 0, "direkt weiter")
        self.assertEqual(mit.aus.count("HINWEIS"), ohne.aus.count("HINWEIS"))
        self.assertIn("keine Prognose", self.lauf_h(GUT).aus)
