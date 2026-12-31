"""skriptcheck.py: sperrt nur Objektives, zählt den Rest und bestraft keine gute Erzählform."""
from hilfe import TOOLS, Fall

KOPF = """# Regel: Wer vor dem Bundestag aussagt, muss die Wahrheit sagen.
# Faden: Wofür wird er verurteilt? Für seine Aussage.
# Fallhöhe: Ein Schlüssel öffnet dein Konto.
# Person: keine
# Höhepunkt: Der Code verbindet nicht mein Gerät, sondern ein fremdes.
## Erzählkette
1. Jemand will einen Code (Wozu?)
2. deshalb bekommt sein Gerät Zugang
# Bildwelt: Büro
# Held-Momente: Schlüssel kommt an
## Bildidee
1. Der Schlüssel wandert.
"""
# Keine Frage, kein Merksatz, verschiedene Satzlängen, Antwort sofort
ERKLAERUNG = """Dein Konto hat einen Zweitschlüssel, und du gibst ihn gerade selbst heraus.
---
Willkommen beim Strichermittler.
---
Er heißt Kopplungscode. WhatsApp erzeugt ihn, sobald jemand ein weiteres Gerät mit deiner Nummer verbinden will.
Zeigt ihn dir eine fremde Seite und du gibst ihn in WhatsApp ein, liest dort jemand mit. Mehr braucht es nicht.
---
Nachsehen kannst du das in den Einstellungen unter „Verknüpfte Geräte“, denn dort steht jedes Gerät, das mitliest.
"""


class Skriptcheck(Fall):
    def check(self, text, *args, kopf=KOPF):
        """Kurze Testtexte ohne Begrüßung tragen die erlaubte Ausnahme im Kopf. Die Regel selbst prüft Begruessung."""
        if "Willkommen" not in text:
            kopf = "# Begrüßung: ohne – Testtext\n" + kopf
        return self.roh(text, *args, kopf=kopf)

    def roh(self, text, *args, kopf=KOPF):
        return self.lauf(TOOLS / "skriptcheck.py", self.datei("neu.txt", text), "--kopf", self.datei("neu.md", kopf), *args)

    def test_erklaerung_ohne_frage_ist_ok(self):
        self.erwarte(self.check(ERKLAERUNG), 0, "ERGEBNIS skriptcheck: OK", "nicht verstanden")

    def test_alternative_einstiege_sind_ok(self):
        for einstieg in ("Kopplungscode, bitte.", "Um neun klingelt es. Vor der Tür steht ein Kurier, den niemand bestellt hat.",
                         "Warum liest jemand mit?", "Die Bank hat recht, und trotzdem ist das Geld weg."):
            with self.subTest(einstieg):
                self.erwarte(self.check(einstieg + "\n---\nWillkommen beim Strichermittler.\n---\nDein Konto hat einen zweiten Schlüssel.\n---\n" + ERKLAERUNG.split("---\n", 2)[2]), 0, "ERGEBNIS skriptcheck: OK")

    def test_leer_und_pflichtangaben(self):
        self.erwarte(self.check("---\n \n---"), 2, "enthält keinen Text")
        self.erwarte(self.lauf(TOOLS / "skriptcheck.py", self.datei("neu.txt", ERKLAERUNG), "--kopf", self.tmp / "fehlt.md"), 1, "Skript-Kopf fehlt")
        for feld in ("Regel", "Faden", "Fallhöhe", "Person", "Höhepunkt"):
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
        self.assertNotIn("anderen Sprechtexten", self.check(ERKLAERUNG).aus)

    def test_erzaehlkette_ist_pflicht(self):
        vorn, rest = KOPF.split("## Erzählkette")
        ohne = vorn + "# Bildwelt" + rest.split("# Bildwelt")[1]
        self.erwarte(self.check(ERKLAERUNG, kopf=ohne), 1, "Erzählkette")
        self.erwarte(self.check(ERKLAERUNG, kopf=ohne + "## Erzählkette\n\n## Weiter\nDieser Text gehört nicht mehr zur Kette.\n"), 1, "Erzählkette")

    def test_begruessung_wortlaut_und_platz(self):
        hook, gruss, rest = "Warum liest jemand mit?", "Willkommen beim Strichermittler.", "Dein Konto hat einen zweiten Schlüssel, und den gibst du selbst heraus."
        self.erwarte(self.roh(f"{hook}\n---\n{gruss}\n---\n{rest}"), 0, "ERGEBNIS skriptcheck: OK")
        self.erwarte(self.roh(f"{hook}\n---\n[Pause 0,3] {gruss} {rest}"), 0, "ERGEBNIS skriptcheck: OK")
        for text, meldung in ((f"{hook}\n---\n{rest}", "Begrüßung fehlt"), (f"{gruss} {hook} {rest}", "vor dem Hook"),
                              (f"{hook} {rest} {gruss}", "keine Geschichte"), (f"{hook} Willkommen zurück beim Strichermittler. {rest}", "weicht ab"),
                              (f"{hook} {gruss} {rest} {gruss}", "mehrfach")):
            with self.subTest(meldung):
                self.erwarte(self.roh(text), 1, meldung)

    def test_begruessung_ausnahmen(self):
        text = "Warum liest jemand mit? Dein Konto hat einen zweiten Schlüssel."
        self.erwarte(self.roh(text, "--lang"), 0)
        self.erwarte(self.roh(text, kopf="# Begrüßung: ohne – Short aus Video 03\n" + KOPF), 0)
        self.erwarte(self.roh(text, kopf="# Begrüßung: ohne\n" + KOPF), 1, "Begrüßung fehlt")  # ohne Grund zählt nicht

    def test_geschichte_beginnt_nicht_mit_datum(self):
        vorn = "Warum liest jemand mit? Willkommen beim Strichermittler. "
        for satz in ("Am 3. Dezember verschaffen sich Unbefugte Zugriff.", "Am 22. und 23. November greift jemand an.", "Anfang Dezember bemerkte Rolex etwas.",
                     "Am dritten Dezember passiert es.", "Zwischen dem 29. und 31. Oktober griffen Unbekannte zu.", "Magdeburg, 8. Dezember.", "Schauen wir uns an, wie es so weit kam."):
            with self.subTest(satz):
                self.erwarte(self.roh(vorn + satz), 0, "Datum oder Ankündigung")
        for satz in ("Dein Konto hat einen zweiten Schlüssel.", "Eigentlich verbindest du so deinen Laptop, seit Dezember nutzen das Fremde."):
            self.assertNotIn("Datum oder Ankündigung", self.roh(vorn + satz).aus)

    def test_kette_kurzer_saetze_faellt_auch_neben_langen_auf(self):
        lang = "Der Anrufer kennt deinen Namen, deine Bank und den Betrag, der gestern abgebucht wurde. "
        self.erwarte(self.check(lang * 4 + "Du lüftest. Sie fällt. Du kochst. Sie steigt. " + lang * 3), 0, "abgehackt")
