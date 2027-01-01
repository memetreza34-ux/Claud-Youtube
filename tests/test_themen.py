"""themen.py und zuschauer.py: Lücken, doppelte Ursprünge, Einschränkungen und Alter werden gemeldet, sonst nichts behauptet."""
import datetime as dt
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

    def tore(self, zeile):
        return self.p(KARTE.replace("Frage ja; Antwort ja; Beleg ja; Verantwortbar ja", zeile))

    def test_tore_nur_ganze_antworten(self):
        for falsch in ("jaaaa", "ja!", "Ja", "ja vielleicht", "vielleicht", "ja, Antwort ja", ""):
            self.erwarte(self.tore(f"Frage {falsch}; Antwort ja; Beleg ja; Verantwortbar ja"), 1, "„Frage“", "erlaubt ist nur ja, nein oder offen")
        self.erwarte(self.tore("Frage ja; Antwort ja; Beleg ja; Verantwortbar vielleicht"), 1, "„Verantwortbar“ hat keine gültige Antwort")

    def test_tore_widerspruch(self):
        for falsch in ("Frage nein; Frage ja; Antwort ja; Beleg ja", "Frage ja; Frage nein; Antwort ja; Beleg ja"):
            self.erwarte(self.tore(falsch + "; Verantwortbar ja"), 1, "„Frage“ widersprüchlich beantwortet")
        self.erwarte(self.tore("Frage ja; Antwort ja; Beleg offen; Beleg ja; Verantwortbar ja"), 1, "„Beleg“ widersprüchlich beantwortet (offen, ja)")

    def test_tore_doppelt(self):
        self.erwarte(self.tore("Frage ja; Frage ja; Antwort ja; Beleg ja; Verantwortbar ja"), 1, "„Frage“ doppelt beantwortet")

    def test_tore_unbekannt_und_zusatz(self):
        self.erwarte(self.tore("Frage ja; Antwort ja; Beleg ja; Verantwortbar ja; Spannung ja"), 1, "Unbekannter Teil in „Tore“: „Spannung ja“")
        self.erwarte(self.tore("eigentlich Frage ja; Antwort ja; Beleg ja; Verantwortbar ja"), 1, "Unbekannter Teil in „Tore“", "„Frage“ nicht beantwortet")
        self.erwarte(self.tore("Frage ja; Antwort ja; Beleg ja"), 1, "„Verantwortbar“ nicht beantwortet")

    def test_tore_nein_und_offen_sind_keine_zusage(self):
        for x in ("nein", "offen"):
            r = self.tore(f"Frage ja; Antwort {x}; Beleg ja; Verantwortbar ja")
            self.erwarte(r, 0, f"„Antwort“ steht auf {x}, so nicht produzieren", "ERGEBNIS themen: HINWEIS")
            r = self.lauf(TOOLS / "themen.py", "liste", self.datei("t.md", KARTE.replace("Antwort ja", f"Antwort {x}")))
            self.erwarte(r, 0, f"Antwort {x}")

    def test_feld_doppelt(self):
        self.erwarte(self.p(KARTE.replace("- Tore:", "- Tore: Frage nein; Antwort ja; Beleg ja; Verantwortbar ja\n- Tore:")), 1, "„Tore“ steht mehrfach")

    def test_fenster_und_datum_vollstaendig(self):
        self.erwarte(self.p(KARTE.replace("Fenster: A", "Fenster: Aktuell")), 1, "Fenster muss A bis E sein")
        self.erwarte(self.p(KARTE.replace("Geprüft: 2026-12-22", "Geprüft: 2026-12-2199")), 1, "„Geprüft“ ist kein Datum")
        self.erwarte(self.p(KARTE.replace("primär | 2026-12-21", "primär | 2026-12-21 oder früher")), 1, "gültiges Datum")

    def test_behauptung_aus_der_zukunft(self):
        self.erwarte(self.p(KOPF + "| X gilt | bestätigt | Gericht (primär) | – | 2027-12-22 | X gilt | X gilt immer |\n"), 1, "in der Zukunft")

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

    NEU = KARTE.replace("2026-12-2", "2027-01-0").replace("22.12.2026", "01.01.2027") + "- Anlass: 2027-01-01 Gesetz in Kraft\n- Signale: mittel [Messwert] 197.201 Aufrufe am 01.01.2027\n"

    def test_neue_linie_braucht_anlass_und_signale(self):
        self.erwarte(self.p(self.NEU, "2027-01-03"), 0, "ERGEBNIS themen: OK")
        ohne = "\n".join(z for z in self.NEU.splitlines() if not z.startswith(("- Anlass", "- Signale")))
        self.erwarte(self.p(ohne, "2027-01-03"), 1, "„Anlass“ fehlt", "„Signale“ fehlt")
        self.erwarte(self.p(self.NEU.replace("2027-01-01 Gesetz", "neulich: Gesetz"), "2027-01-03"), 1, "beginnt mit dem Datum")
        self.erwarte(self.p(self.NEU.replace("2027-01-01 Gesetz", "2026-11-01 Gesetz"), "2027-01-03"), 0, "Was ist daran jetzt neu")
        self.erwarte(self.p(self.NEU.replace("197.201 Aufrufe am 01.01.2027", "viele Aufrufe"), "2027-01-03"), 1, "keine Zahl mit Datum")

    def test_neue_linie_ohne_zeitlose_fenster(self):
        for fenster in "CD":
            self.erwarte(self.p(self.NEU.replace("Fenster: A", f"Fenster: {fenster}"), "2027-01-03"), 1, "aktueller Anlass ist Pflicht")


class Messen(Fall):
    """Auswertung ohne Netz."""
    JETZT = dt.datetime(2027, 1, 1, 12, tzinfo=dt.timezone.utc)

    def v(self, aufrufe, art="Short", tage=3):
        return {"aufrufe": aufrufe, "art": art, "zeit": self.JETZT - dt.timedelta(days=tage), "titel": "T", "id": "x"}

    def test_ausreisser_nur_gegen_gleiche_art(self):
        shorts = [self.v(100), self.v(100), self.v(100), self.v(500)]
        funde = list(themen.ausreisser_finden(shorts + [self.v(9000, "Video"), self.v(9000, "Video")], self.JETZT))
        self.assertEqual([(f["aufrufe"], f["faktor"], f["vergleich"]) for f in funde], [(500, 5.0, 3)])

    def test_ausreisser_zu_wenig_vergleich(self):
        self.assertEqual(list(themen.ausreisser_finden([self.v(1), self.v(1), self.v(900)], self.JETZT)), [])
        self.assertEqual(list(themen.ausreisser_finden([self.v(1, tage=0), self.v(1, tage=0), self.v(1), self.v(900)], self.JETZT)), [])

    def test_kanalfeed(self):
        x = ('<feed><entry><yt:videoId>abc</yt:videoId><title>A &amp; B</title><link href="https://www.youtube.com/shorts/abc"/><published>2027-01-01T10:00:00+00:00</published>'
             '<media:statistics views="1234"/></entry></feed>')
        self.assertEqual([(v["aufrufe"], v["art"], v["titel"], v["id"]) for v in themen.videos(x)], [(1234, "Short", "A & B", "abc")])

    def test_trends_und_wikipedia(self):
        x = "<item><title>sprit</title><ht:approx_traffic>1000+</ht:approx_traffic><ht:news_item><ht:news_item_title>M</ht:news_item_title></ht:news_item></item>"
        self.assertEqual(list(themen.trendliste(x)), [("sprit", "1000+", "M")])
        tage = [{"Kuba": 900, "Immer": 500, "Neu": 300, "Spezial:Suche": 9999}] + [{"Kuba": 100, "Immer": 490}] * 3
        self.assertEqual(list(themen.anstieg(tage)), [(900, 9.0, "Kuba"), (300, None, "Neu")])

    def test_zahlen_und_suchseite(self):
        self.assertEqual([themen.zahl(x) for x in ("1.600.727 Aufrufe", "1,6 Mio. Aufrufe", "Keine Aufrufe")], [1600727, 1600000, 0])
        v = '{"videoRenderer":{"videoId":"a","title":{"runs":[{"text":"T"}]},"viewCountText":{"simpleText":"12 Aufrufe"}}}'
        self.assertEqual(themen.suchtreffer(f"<script>var ytInitialData = {v};</script>"), [(12, "?", "?", "?", "T")])
        with self.assertRaises(ValueError):
            themen.suchtreffer("<html>gesperrt</html>")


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

    def test_ohne_verlust(self):
        for k in ("0,80\n5,80\n10,80\n20,80\n40,80\n", "0,100\n5,104\n10,110\n20,125\n40,130\n"):
            self.erwarte(self.z("# SYNTHETISCH\n" + k), 0, "keine Verluste")

    def test_kurze_strecke_kleiner_verlust_nicht_zuerst(self):
        r = self.z("# SYNTHETISCH\n0,100\n0.1,99\n10,98\n30,60\n40,59\n")
        self.erwarte(r, 0, "38.0 Punkte", "(-1.9/s)", "1.0 Punkte", "(-10.0/s)")
        self.assertLess(r.aus.index("10.0–30.0 s"), r.aus.index("0.0–0.1 s"))

    def test_steilste_stelle_faellt_nicht_weg(self):
        r = self.z("# SYNTHETISCH\n0,100\n20,85\n40,70\n60,55\n61,45\n80,44\n")
        self.erwarte(r, 0, "Am steilsten", "60.0–61.0 s: 55 → 45 % (-10.0/s)")

    def test_ueber_hundert_prozent(self):
        self.erwarte(self.z("# SYNTHETISCH\n0,100\n3,120\n10,110\n20,90\n40,80\n"), 0, "nach  3 s: 120 %", "20.0 Punkte · 10.0–20.0 s: 110 → 90 %")

    def test_ohne_untertitel_kein_gesprochenes(self):
        self.assertNotIn("gesprochen", self.z(self.KURVE).aus)

    def test_unvollstaendig_wird_benannt(self):
        r = self.z("# SYNTHETISCH\n5,80\n10,70\n25,60\n40,50\n60,40\n")
        self.erwarte(r, 0, "nach  3 s: nicht gemessen", "Anfang fehlt", "nach 15 s: 67 % (geschätzt zwischen 10 und 25 s)", "letzter Messpunkt (60 s)")
        self.erwarte(self.z("0,100\n5,\n10,70\n20,60\n30,50\n40,40\n"), 2, "nicht lesbar")

    def test_unbrauchbar(self):
        for k in ("", "0,100\n1,90\n", "0,100\n1,90\n1,80\n2,70\n3,60\n", "0,100\n1,neunzig\n2,80\n3,70\n4,60\n"):
            self.erwarte(self.z(k), 2, "NICHT_GEPRUEFT")


if __name__ == "__main__":
    unittest.main()
