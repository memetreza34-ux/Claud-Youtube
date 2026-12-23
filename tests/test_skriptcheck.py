"""skriptcheck.py: sperrt nur Objektives, zählt den Rest und bestraft keine gute Erzählform."""
from hilfe import TOOLS, Fall

KOPF = """# Regel: Wer vor dem Bundestag aussagt, muss die Wahrheit sagen.
# Faden: Wofür wird er verurteilt? Für seine Aussage.
# Fallhöhe: Ein Schlüssel öffnet dein Konto.
# Person: keine
# Bildwelt: Büro
# Held-Momente: Schlüssel kommt an
## Bildidee
1. Der Schlüssel wandert.
"""
# Keine Frage, kein Merksatz, verschiedene Satzlängen, Antwort sofort
ERKLAERUNG = """Dein Konto hat einen Zweitschlüssel, und du gibst ihn gerade selbst heraus.
---
Er heißt Kopplungscode. WhatsApp erzeugt ihn, sobald jemand ein weiteres Gerät mit deiner Nummer verbinden will.
Zeigt ihn dir eine fremde Seite und du gibst ihn in WhatsApp ein, liest dort jemand mit. Mehr braucht es nicht.
---
Nachsehen kannst du das in den Einstellungen unter „Verknüpfte Geräte“, denn dort steht jedes Gerät, das mitliest.
"""


class Skriptcheck(Fall):
    def check(self, text, *args, kopf=KOPF):
        return self.lauf(TOOLS / "skriptcheck.py", self.datei("neu.txt", text), "--kopf", self.datei("neu.md", kopf), *args)

    def test_erklaerung_ohne_frage_ist_ok(self):
        self.erwarte(self.check(ERKLAERUNG), 0, "ERGEBNIS skriptcheck: OK", "nicht verstanden")

    def test_alternative_einstiege_sind_ok(self):
        for einstieg in ("Kopplungscode, bitte.", "Um neun klingelt es. Vor der Tür steht ein Kurier, den niemand bestellt hat.",
                         "Warum liest jemand mit?", "Die Bank hat recht, und trotzdem ist das Geld weg."):
            with self.subTest(einstieg):
                self.erwarte(self.check(einstieg + " Dein Konto hat einen zweiten Schlüssel.\n---\n" + ERKLAERUNG), 0, "ERGEBNIS skriptcheck: OK")

    def test_leer_und_pflichtangaben(self):
        self.erwarte(self.check("---\n \n---"), 2, "enthält keinen Text")
        self.erwarte(self.lauf(TOOLS / "skriptcheck.py", self.datei("neu.txt", ERKLAERUNG), "--kopf", self.tmp / "fehlt.md"), 1, "Skript-Kopf fehlt")
        for feld in ("Regel", "Faden", "Fallhöhe", "Person"):
            zeilen = [z for z in KOPF.splitlines() if not z.startswith(f"# {feld}")]
            with self.subTest(feld):
                self.erwarte(self.check(ERKLAERUNG, kopf="\n".join(zeilen)), 1, f"# {feld}")
                self.erwarte(self.check(ERKLAERUNG, kopf="\n".join([f"# {feld}: …", *zeilen])), 1, f"# {feld}")
                self.erwarte(self.check(ERKLAERUNG, kopf="\n".join([f"# {feld}:", *zeilen])), 1, f"# {feld}")  # nächste Zeile zählt nicht
        self.erwarte(self.check(ERKLAERUNG, kopf=KOPF.split("# Bildwelt")[0]), 0, "HINWEIS", "Bildidee")

    def test_abgebrochener_text(self):
        self.erwarte(self.check(ERKLAERUNG.rstrip().rstrip(".")), 1, "Text bricht ab")
        self.erwarte(self.check(ERKLAERUNG.rstrip() + " Er sagt: „Ruf an.“"), 0)

    def test_wortabgleich_sperrt_nicht(self):
        kopf = KOPF.replace("Ein Schlüssel öffnet dein Konto.", "Erspartes verschwindet").replace("Person: keine", "Person: Jensen Huang, Gründer von Nvidia")
        self.erwarte(self.check(ERKLAERUNG, kopf=kopf), 0, "Fallhöhe: keines von", "Hauptperson „Jensen Huang“")
        r = self.check("Jensen Huang ist zurück. " + ERKLAERUNG, kopf=kopf)
        self.assertNotIn("Hauptperson", r.aus)  # früher wurde das letzte Wort des Feldes („Nvidia“) gesucht

    def test_satzlaengen(self):
        """Kurz neben lang ist gut. Nur kurze Sätze und fast gleich lange Sätze werden erwähnt, gesperrt wird nichts."""
        mischung = ("Es klingelt, der Schlüssel fehlt. " + "Der Anrufer kennt deinen Namen, deine Bank und den Betrag, der gestern abgebucht wurde. ") * 6
        self.erwarte(self.check(mischung), 0, "ERGEBNIS skriptcheck: OK")
        self.erwarte(self.check("Freigegeben. Von ihm selbst. " * 6), 0, "abgehackt")
        self.erwarte(self.check("Der Anrufer kennt deinen Namen und deine Bank. " * 12), 0, "gleich lang")
        lang = "Weil " + "die Kassen fast zwei Jahre lang kein Update bekamen und niemand das bemerkte " * 2 + "konnten sie hinein."
        self.erwarte(self.check(lang), 0, "sehr langer Satz")

    def test_zahlen_und_stimmen_sind_hinweise(self):
        self.erwarte(self.check("AfD neununddreißig Sitze. CDU fünfzehn. Linke, SPD und Grüne je acht. Das BSW hat fünf."), 0, "4 verschiedene Zahlen", "dicht hintereinander")
        self.assertNotIn("Stimmen von außen", self.check("Das nennt man Phishing. Das nennt sich Quishing. Laut BSI hilft das. Laut Polizei auch. " * 2).aus)
        self.erwarte(self.check("Merz sagt nein. Söder sagt ja. Das BSW weist das zurück. Die Linke wirft es der CDU vor."), 0, "4 Sätze mit Stimmen")

    def test_kuerze_ist_kein_verdienst(self):
        kurz, lang = self.check("Dein Konto hat einen Zweitschlüssel."), self.check(ERKLAERUNG)
        self.assertEqual(kurz.stdout.splitlines()[-1], lang.stdout.splitlines()[-1])
        self.assertNotRegex(kurz.aus + lang.aus, r"(?i)punkte|note |/10|freigegeben")

    def test_short_und_lang(self):
        text = ("Der Anrufer kennt deinen Namen. " + "Er weiß, bei welcher Bank du bist und wann zuletzt Geld abgebucht wurde. ") * 14
        self.erwarte(self.check(text), 0, "Nebenspur")
        self.assertNotIn("Nebenspur", self.check(text, "--lang").aus)

    def test_formeln_aus_anderen_sprechtexten(self):
        self.erwarte(self.check("Wie geht das? " + ERKLAERUNG + " Ich bleibe dran."), 0, "Wie geht das", "Ich bleibe dran")
        self.assertNotIn("anderen Sprechtexten", self.check("Willkommen beim Strichermittler. " + ERKLAERUNG).aus)
