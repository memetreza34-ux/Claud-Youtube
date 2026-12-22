"""themen.py und zuschauer.py: Lücken, doppelte Ursprünge, Einschränkungen und Alter werden gemeldet, sonst nichts behauptet."""
import sys
import unittest

from hilfe import Fall, REPO, TOOLS

sys.path.insert(0, str(TOOLS))
import themen  # noqa: E402

KARTE = """## Themenkarte: Test
- Frage: Warum ist das so?
- Bereich: Politik und Internationales
- Fenster: A
- Ereignis: 2026-12-21
- Geprüft: 2026-12-22
- Tore: Frage ja; Antwort ja; Beleg ja; Verantwortbar ja
- Publikum: mittel [Einschätzung] Grund
- Überraschung: stark [Einschätzung] Grund
- Vorgang: stark [Einschätzung] Grund
- Lücke: mittel [Messwert] 3 deutsche Treffer am 22.12.2026
- Aufwand: klein
- Erzählform: So funktioniert es
- Format: Short
- Unsicher: nichts Wesentliches
- Quelle: Behörde A | primär | 2026-12-21 | https://example.org/a
"""
KOPF = "## Behauptungen\n| Behauptung | Status | Ursprung | Unabhängig bestätigt | Geprüft | So darf es ins Bild | Das wäre zu viel |\n|---|---|---|---|---|---|---|\n"


class Pruefen(Fall):
    def p(self, inhalt, heute="2026-12-22"):
        return self.lauf(TOOLS / "themen.py", "pruefen", self.datei("t.md", inhalt), "--heute", heute)

    def test_vollstaendig(self):
        self.erwarte(self.p(KARTE), 0, "ERGEBNIS themen: OK", "nicht die Auswahl")

    def test_fehlendes_feld_und_tor(self):
        self.erwarte(self.p(KARTE.replace("- Unsicher: nichts Wesentliches\n", "")), 1, "„Unsicher“ fehlt")
        self.erwarte(self.p(KARTE.replace("; Verantwortbar ja", "")), 1, "„Verantwortbar“ nicht beantwortet")

    def test_zehn_artikel_ein_ursprung(self):
        zehn = "".join(f"- Quelle: dpa | übernimmt | 2026-12-21 | https://example.org/{i}\n" for i in range(10))
        ohne = KARTE[:KARTE.index("- Quelle:")]
        self.erwarte(self.p(ohne + zehn), 1, "10 Links, aber nur ein Ursprung", "ohne zweiten Ursprung")
        self.erwarte(self.p(ohne + zehn + "- Quelle: Zeitung B | eigen | 2026-12-21 | https://example.org/b\n"), 0, "nur ein Ursprung")

    def test_ein_link_zwei_ursprünge(self):
        ohne = KARTE[:KARTE.index("- Quelle:")]
        zwei = "".join(f"- Quelle: {n} | eigen | 2026-12-21 | https://example.org/x\n" for n in ("Zeitung", "Studie"))
        self.erwarte(self.p(ohne + zwei), 1, "derselbe Link", "ohne zweiten Ursprung")

    def test_abrufdatum_wenn_seite_keins_nennt(self):
        self.erwarte(self.p(KARTE.replace("primär | 2026-12-21", "primär | abgerufen 2026-12-22")), 0, "ERGEBNIS themen: OK")
        self.erwarte(self.p(KARTE.replace("primär | 2026-12-21", "primär | neulich")), 1, "gültiges Datum")

    def test_messwert_braucht_zahl_und_datum(self):
        for falsch in ("mittel [Messwert] viele Treffer", "mittel [Messwert] Suche am 22.12.2026", "mittel viele Treffer", "super [Messwert] 3 am 22.12.2026"):
            self.erwarte(self.p(KARTE.replace("mittel [Messwert] 3 deutsche Treffer am 22.12.2026", falsch)), 1, "Lücke")

    def test_luecke_ist_keine_nachfrage(self):
        k = KARTE.replace("Lücke: mittel", "Lücke: stark").replace("Publikum: mittel", "Publikum: unbekannt")
        self.erwarte(self.p(k), 0, "kein Nachweis für Interesse")

    def test_beliebt_ohne_geschichte(self):
        k = KARTE.replace("Publikum: mittel", "Publikum: stark").replace("Überraschung: stark", "Überraschung: schwach").replace("Vorgang: stark", "Vorgang: schwach")
        self.erwarte(self.p(k), 0, "keine Geschichte erkennbar")

    def test_alter_je_fenster(self):
        self.erwarte(self.p(KARTE, "2026-12-25"), 0, "ERGEBNIS themen: OK")
        self.erwarte(self.p(KARTE, "2026-12-26"), 0, "neu prüfen")
        self.erwarte(self.p(KARTE.replace("Fenster: A", "Fenster: C"), "2027-02-01"), 0, "ERGEBNIS themen: OK")
        self.erwarte(self.p(KARTE, "2026-12-20"), 1, "in der Zukunft")

    def test_behauptungen(self):
        gut = "| X gilt | bestätigt | Gericht (primär) | – | 2026-12-22 | X gilt | X gilt immer |\n"
        self.erwarte(self.p(KOPF + gut), 0, "1 Behauptungen")
        self.erwarte(self.p(KOPF + gut.replace(" (primär)", "")), 1, "ohne Primärquelle und ohne zweite")
        self.erwarte(self.p(KOPF + gut.replace("Gericht (primär) | –", "dpa | dpa")), 1, "denselben Ursprung")
        self.erwarte(self.p(KOPF + gut.replace("bestätigt", "Vorwurf")), 1, "ohne Einschränkung im Bild")
        self.erwarte(self.p(KOPF + gut.replace("bestätigt", "Vorwurf").replace("| X gilt | X gilt immer", "| X hat nicht gezahlt | zu viel")), 1, "ohne Einschränkung")
        self.erwarte(self.p(KOPF + gut.replace("bestätigt", "Vorwurf").replace("| X gilt | X gilt immer", "| Laut Klage gilt X | zu viel")), 0)
        self.erwarte(self.p(KOPF + gut.replace("| X gilt immer |", "|")), 1, "statt 7 Spalten")
        self.erwarte(self.p(KOPF + gut, "2027-01-20"), 0, "zuletzt vor 29 Tagen geprüft")

    def test_alte_datei_ist_nicht_bestanden(self):
        self.erwarte(self.p("# Altes Skript\n"), 2, "NICHT_GEPRUEFT")
        self.erwarte(self.lauf(TOOLS / "themen.py", "pruefen", self.tmp / "fehlt.md"), 2, "Datei fehlt")

    def test_keine_punkte_keine_wahl(self):
        r = self.lauf(TOOLS / "themen.py", "liste", self.datei("t.md", KARTE + KARTE.replace(": Test", ": Zweites")))
        self.erwarte(r, 0, "Test |", "Zweites |")
        self.assertNotRegex(r.aus, r"(?i)summe|punkte:|gewinner|\d+/10")

    def test_aktuelle_themen_im_bericht(self):
        r = self.lauf(TOOLS / "themen.py", "pruefen", REPO / "docs/qualitaetsueberarbeitung/phase-04-themen.md", "--heute", "2026-12-22")
        self.assertEqual(r.returncode, 0, r.aus)
        karten = list(themen.karten((REPO / "docs/qualitaetsueberarbeitung/phase-04-themen.md").read_text(encoding="utf-8")))
        bereiche = [f["Bereich"] for _, f, _ in karten]
        self.assertGreaterEqual(len(karten), 12)
        self.assertGreaterEqual(len(set(bereiche)), 5)
        self.assertLessEqual(sum("Hacks" in b for b in bereiche), 2)


class Suchen(Fall):
    def test_schon_behandelt(self):
        self.erwarte(self.lauf(TOOLS / "themen.py", "schon", "Scheuer", "Maut"), 0, "reel-18-scheuer-urteil")
        self.erwarte(self.lauf(TOOLS / "themen.py", "schon", "Fregatte"), 0, "Kein Treffer", "ERGEBNIS themen: OK")

    def test_feed_lesen_ohne_netz(self):
        rss = "<rss><channel><title>Kanal</title><item><title><![CDATA[A &amp; B]]></title><link>https://x.org/1</link></item></channel></rss>"
        self.assertEqual(list(themen.eintraege(rss)), [("A & B", "https://x.org/1")])

    def test_quellen_gemischt(self):
        self.assertGreaterEqual(len(themen.FEEDS), 5)
        self.assertGreaterEqual(len(themen.FEEDS["Welt"]), 3)


class Zuschauer(Fall):
    KURVE = "# SYNTHETISCH\nsekunde,anteil\n0,100\n2,92\n4,60\n10,55\n20,58\n40,35\n"

    def z(self, inhalt, *mehr):
        return self.lauf(TOOLS / "zuschauer.py", self.datei("k.csv", inhalt), *mehr)

    def test_absprung_mit_wort(self):
        w = self.worte(("Hallo", 0), ("Willkommen", 3), ("Schluss", 30))
        r = self.z(self.KURVE, "--untertitel", w)
        self.erwarte(r, 0, "SYNTHETISCHE TESTDATEN", "nach  3 s: 76 %", "2.0–4.0 s: 92 → 60 % (-16.0/s) · gesprochen: Willkommen", "10.0–20.0 s: 55 → 58 %", "keine Regel")

    def test_nicht_gemessen_statt_geraten(self):
        self.erwarte(self.z("0,100\n1,90\n2,80\n3,70\n4,60\n"), 0, "nach 15 s: nicht gemessen")

    def test_unbrauchbar(self):
        for k in ("", "0,100\n1,90\n", "0,100\n1,90\n1,80\n2,70\n3,60\n", "0,100\n1,neunzig\n2,80\n3,70\n4,60\n"):
            self.erwarte(self.z(k), 2, "NICHT_GEPRUEFT")


if __name__ == "__main__":
    unittest.main()
