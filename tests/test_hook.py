"""hook.py: technische Sperren, Hinweise und die kreative Entscheidung bleiben getrennt.

Geprüft wird Verhalten (Exit-Code, wer gesperrt wird, was gewählt ist), nicht die Güte eines Hooks."""
import json

from hilfe import TOOLS, Fall

H = TOOLS / "hook.py"
ANGABEN = "\nForm: {}\nBild: Zwei Handys, ein Kabel wächst dazwischen\nAntwort: Der Code verknüpft ein zweites Gerät\nBeleg: Polizei Niedersachsen, Warnung"
FRAGE = "Mit acht Zeichen hängt ein fremdes Handy an deinem WhatsApp. Wie kommen Betrüger an den Code?"
FOLGE = "Dein Konto kann gerade deine Freunde um Geld bitten, ohne dass du etwas merkst."
WIDERSPRUCH = "Einen Link kannst du lesen, bevor du klickst. Einen Kuh-Er-Code nicht."
ERKLAERUNG = "Wer dieses Muster scannt, öffnet eine Adresse, die er vorher nie gesehen hat."
WARNUNG = "Gib niemals eine Überweisung frei, um etwas zu stornieren."
VERSCHIEDEN = [FRAGE, FOLGE, WIDERSPRUCH]


class Varianten(Fall):
    def lauf_h(self, varianten, *extra):
        return self.lauf(H, "--varianten", self.datei("hooks.txt", "\n\n".join(varianten)), *extra)

    def gesperrt(self, r, *texte):
        self.erwarte(r, 1, "Keine gültige Entscheidung", *texte)
        self.assertNotIn("Gewählt:", r.aus)

    def test_ohne_wahl_keine_rangliste_und_kein_gewinner(self):
        r = self.lauf_h(VERSCHIEDEN)
        self.erwarte(r, 0, "Entscheidung offen", "ERGEBNIS hook: HINWEIS")
        self.assertNotRegex(r.aus, r"Punkte\b.*\d|\d+ Punkte|Gewinner \(")
        self.assertLess(r.aus.index(FRAGE), r.aus.index(FOLGE))  # Reihenfolge der Datei, nicht nach Länge
        self.assertLess(r.aus.index(FOLGE), r.aus.index(WIDERSPRUCH))

    def test_jede_form_ist_waehlbar(self):
        """Mit und ohne Frage, Warnung, Erklärung, Widerspruch: nichts davon sperrt."""
        alle = [FRAGE, FOLGE, WIDERSPRUCH, ERKLAERUNG, WARNUNG]
        for i, v in enumerate(alle, 1):
            with self.subTest(v):
                r = self.lauf_h([x + ANGABEN.format("frei") for x in alle], "--wahl", str(i), "--grund", "Zeigt den Vorgang am klarsten.")
                self.erwarte(r, 0, f"Gewählt: Variante {i} „{v}“")

    def test_wahl_steht_in_json(self):
        ziel = self.tmp / "e.json"
        v = [x + ANGABEN.format("frei") for x in VERSCHIEDEN]
        self.erwarte(self.lauf_h(v, "--wahl", "2", "--grund", "Zeigt sofort die Folge.", "--json", str(ziel)), 0)
        self.assertEqual(json.loads(ziel.read_text())["entscheidung"], 2)
        self.erwarte(self.lauf_h(v, "--json", str(ziel)), 0)
        self.assertIsNone(json.loads(ziel.read_text())["entscheidung"])

    def test_laengere_oder_auffaellige_variante_darf_gewaehlt_werden(self):
        lang = "Hacker brechen bei einem Anbieter ein, den kaum jemand kennt, und finden dort Daten von zwei Firmen, die jeder kennt. Wie geht das?"
        r = self.lauf_h([lang + ANGABEN.format("frei"), FOLGE, WIDERSPRUCH], "--wahl", "1", "--grund", "Der unbekannte Dienst ist der Kern.")
        self.erwarte(r, 0, "Gewählt: Variante 1", "Richtwert 7 s", "Formelfrage")

    def test_unvollstaendige_wahl(self):
        v = [FRAGE + "\nBild: Zwei Handys\nBeleg:", FOLGE, WIDERSPRUCH]
        self.gesperrt(self.lauf_h(v, "--wahl", "1", "--grund", "Zeigt den Vorgang am klarsten."), "ohne Antwort:, Beleg:")
        v = [x + ANGABEN.format("frei") for x in VERSCHIEDEN]
        self.gesperrt(self.lauf_h(v, "--wahl", "1"), "--grund fehlt")
        self.gesperrt(self.lauf_h(v, "--wahl", "4", "--grund", "Zeigt den Vorgang am klarsten."), "Variante 4 gibt es nicht")
        self.erwarte(self.lauf_h([FRAGE + "\nBild: a\nBild: b", FOLGE, WIDERSPRUCH]), 2, "steht doppelt")

    def test_zu_wenige(self):
        self.gesperrt(self.lauf_h(VERSCHIEDEN[:2]), "nur 2 verschiedene")
        self.gesperrt(self.lauf_h([]), "nur 0 verschiedene")

    def test_identische_und_umgestellte_zaehlen_nicht(self):
        self.gesperrt(self.lauf_h(VERSCHIEDEN[:2] + [FRAGE.upper()]), "gleich wie Variante 1", "nur 2")
        self.gesperrt(self.lauf_h(VERSCHIEDEN + [FRAGE.replace("Wie kommen", "Und wie kommen")]), "gleich wie Variante 1")
        a, b = FRAGE.split(". ")
        self.gesperrt(self.lauf_h(VERSCHIEDEN + [f"{b} {a}."]), "gleich wie Variante 1")

    def test_oberflaechlich_umformuliert_ist_nur_ein_hinweis(self):
        """Echter Fall Reel 16: zwei Varianten mit derselben Idee. Ähnliche Wörter beweisen nicht dieselbe Idee."""
        a = "Verbraucherschützer warnen: Gefälschte Hotel-Nachrichten kennen deine echte Buchung. Wie kommen die an deinen Reisetermin?"
        b = "Verbraucherschützer warnen: Gefälschte Hotel-Nachrichten auf WhatsApp kennen deine echte Buchung. Woher haben Betrüger deinen Reisetermin?"
        self.erwarte(self.lauf_h([a, b, WIDERSPRUCH, FOLGE]), 0, "viele gleiche Wörter wie Variante 1")
        self.assertNotIn("viele gleiche Wörter", self.lauf_h(VERSCHIEDEN).aus)

    def test_nur_fragen_faellt_auf(self):
        fragen = [FRAGE, "Dein Konto bittet Freunde um Geld: Merkst du das?", "Ein Muster aus Quadraten: Wohin führt es dich?"]
        self.erwarte(self.lauf_h(fragen), 0, "alle Varianten enden mit einer Frage")
        self.assertNotIn("alle Varianten enden", self.lauf_h(VERSCHIEDEN).aus)

    def test_leere(self):
        self.gesperrt(self.lauf_h(VERSCHIEDEN + ["…?!"]), "Variante 4 ist leer")
        self.gesperrt(self.lauf_h(VERSCHIEDEN + ["Bild: nur ein Bild, kein Satz"]), "Variante 4 ist leer")

    def test_diagnose_trifft_keine_wahl(self):
        r = self.lauf_h([FRAGE], "--diagnose")
        self.erwarte(r, 0, "Diagnose", "ERGEBNIS hook: HINWEIS")
        self.assertNotIn("Gewählt:", r.aus)
        self.erwarte(self.lauf_h(VERSCHIEDEN, "--diagnose", "--wahl", "1"), 2)

    def test_nummerierung_gehoert_nicht_zum_hook(self):
        r = self.lauf_h([f"{i}. {v}" for i, v in enumerate(VERSCHIEDEN, 1)])
        self.erwarte(r, 0)
        self.assertNotIn("„1. ", r.aus)

    def test_formate_haben_eigene_richtwerte(self):
        lang = FOLGE + " " + "Danach geht der Einstieg noch eine Weile mit neuen Worten weiter. " * 2
        self.assertIn("Richtwert 7 s", self.lauf_h([lang], "--diagnose").aus)
        self.assertNotIn("Richtwert", self.lauf_h([lang], "--diagnose", "--lang").aus)
        self.erwarte(self.lauf_h(VERSCHIEDEN, "--lang", "--short"), 2)

    def test_short_mitten_im_gedanken(self):
        und, das = "Und dann verlor dein Nachbar 300 Euro an einen Anrufer.", "Das Finanzamt schreibt so eine Mail nie."
        # Phase 06: Der Satz steht für sich, das Bindewort allein sperrt nicht mehr. Schnitte im Satz prüft short_aus_video.py.
        self.erwarte(self.lauf_h(VERSCHIEDEN + [und], "--short"), 0, "ohne den davor")
        self.assertNotIn("ohne den davor", self.lauf_h(VERSCHIEDEN + [und]).aus)
        self.erwarte(self.lauf_h(VERSCHIEDEN + [das], "--short"), 0, "ohne das lange Video klar")  # früher gesperrt


class AltesPunktesystem(Fall):
    """Fälle, die das alte System (Stand cbc1075: 10 Punkte, FEHLER −3, HINWEIS −1, bei Gleichstand kürzer) falsch sortierte."""

    def test_unbelegter_vorwurf_gewann_reel_14(self):
        # alt: Vorwurf 10 Punkte (Platz 1), belegter Widerspruch 9. Das Werkzeug kann Wahrheit nicht prüfen, also ordnet es nicht mehr.
        vorwurf = "Neununddreißig Sitze, vierundvierzig Stimmen. Irgendwer im Landtag lügt. Aber wer?"
        belegt = "Die AfD hat neununddreißig Sitze. Ulrich Siegmund bekam vierundvierzig Stimmen. Woher kamen die fünf?"
        r = self.lauf(H, "--varianten", self.datei("h.txt", "\n\n".join([belegt, vorwurf, FOLGE])))
        self.erwarte(r, 0, "Entscheidung offen")
        self.assertLess(r.aus.index(belegt), r.aus.index(vorwurf))

    def test_leerer_satz_mit_zahlen_gewann(self):
        # alt: „Drei Zahlen …“ 10 Punkte und Gewinner, der verständliche Widerspruch 6 Punkte (keine Frage, keine Zahl)
        leer = "Drei Zahlen, zwei Banken, ein Konto: Wer kennt deine?"
        r = self.lauf(H, "--varianten", self.datei("h.txt", "\n\n".join([leer, WIDERSPRUCH + ANGABEN.format("Widerspruch"), FOLGE])),
                      "--wahl", "2", "--grund", "Erklärt die Gefahr in einem Satz.")
        self.erwarte(r, 0, "Gewählt: Variante 2")

    def test_direkte_folge_wurde_gesperrt(self):
        # alt: „Du …“ galt als gespielte Szene und ohne Frage: 4 Punkte, einzeln Exit 1
        r = self.lauf(H, self.datei("t.txt", "Du zahlst weiter für einen Vertrag, den es nicht mehr gibt.\n---\nText."))
        self.erwarte(r, 0, "ERGEBNIS hook: OK")


class Einzeln(Fall):
    def einzeln(self, hook, *extra, rest="Die Antwort beginnt sofort."):
        return self.lauf(H, self.datei("t.txt", f"{hook}\n---\n{rest}"), *extra)

    def test_aufruffehler_und_leerer_text(self):
        self.erwarte(self.lauf(H), 2)
        self.erwarte(self.lauf(H, self.tmp / "fehlt.txt"), 2)
        self.erwarte(self.lauf(H, self.datei("leer.txt", "\n")), 2)
        self.erwarte(self.einzeln(FRAGE, "--wahl", "1"), 2)
        self.erwarte(self.einzeln(FRAGE, "--antwort", "x"), 2)

    def test_gute_einstiege_ohne_befund(self):
        for v in (FRAGE, FOLGE, WIDERSPRUCH, ERKLAERUNG, WARNUNG):
            with self.subTest(v):
                self.erwarte(self.einzeln(v), 0, "ERGEBNIS hook: OK")

    def test_hinweise_sperren_nicht(self):
        for v, text in (("Hallo Leute, schön, dass ihr da seid.", "kündigt an"), ("Okay, jetzt das Wichtigste.", "kündigt an"),
                        ("Hacker lesen deine Chats mit. Wie geht das?", "Formelfrage"),
                        ("Am 3. Mai fehlen 12 Firmen 40 Millionen Euro aus 7 Ländern.", "Zahlen im Einstieg")):
            with self.subTest(v):
                self.erwarte(self.einzeln(v), 0, text)

    def test_heute_und_artikel_sind_kein_mangel(self):
        self.assertNotIn("kündigt an", self.einzeln("Heute verfällt die Frist für alle alten Konten.").aus)
        self.assertNotIn("beginnt mit", self.einzeln("Der Koffer lebt, denn darin schwimmen Aale.").aus)

    def test_begruessung_ist_freiwillig(self):
        mit = self.einzeln(FRAGE, rest="Willkommen beim Strichermittler.\n---\nText.")
        self.assertEqual(mit.aus.count("HINWEIS"), self.einzeln(FRAGE).aus.count("HINWEIS"))

    def wz(self, text, schritt=0.4, start=0.0):
        return self.worte(*[(w, start + i * schritt) for i, w in enumerate(text.split())])

    def test_ungueltige_zeitdaten(self):
        self.erwarte(self.einzeln(FRAGE, "--untertitel", self.datei("u.json", "[]")), 2, "keine Wortliste")
        kaputt = self.datei("k.json", [{"text": "Mit", "startMs": 900, "endMs": 1000}, {"text": "acht", "startMs": 100, "endMs": 200}])
        self.erwarte(self.einzeln(FRAGE, "--untertitel", kaputt), 2, "NICHT_GEPRUEFT")

    def test_teilantwort_wird_gemessen(self):
        fueller = " ".join(["Nebensache."] * 40)
        u = self.wz(f"{WIDERSPRUCH} {fueller} Das Muster ist nur eine Adresse.")
        self.erwarte(self.einzeln(WIDERSPRUCH, "--untertitel", u, "--antwort", "das Muster"), 0, "erste Teilantwort erst bei")
        self.assertNotIn("erst bei", self.einzeln(WIDERSPRUCH, "--lang", "--untertitel", u, "--antwort", "das Muster").aus)
        self.erwarte(self.einzeln(WIDERSPRUCH, "--untertitel", u, "--antwort", "gibt es nicht"), 2, "kommt in den Wortzeiten nicht vor")

    # Gegenprobe aus Review 05: „Der Code“ steht im Hook (0 s) und in der Erklärung (21,2 s)
    CODE = [("Der", 0, 250), ("Code", 300, 550), ("ist", 600, 800), ("weg.", 850, 1150),
            ("Der", 21200, 21400), ("Code", 21450, 21700), ("verbindet", 21750, 22200), ("die", 22250, 22400), ("Geräte.", 22450, 23000)]

    def code(self, antwort, *extra, worte=None):
        return self.einzeln("Der Code ist weg.", "--untertitel", self.datei("u.json", [
            {"text": t, "startMs": von, "endMs": bis} for t, von, bis in worte or self.CODE]), "--antwort", antwort, *extra)

    def test_mehrdeutige_antwort_wird_nicht_geraten(self):
        r = self.code("Der Code")
        self.erwarte(r, 2, "NICHT_GEPRUEFT", "mehrdeutig", "0.00 s", "21.20 s", "längere Wortfolge")
        self.assertNotIn("Erste Teilantwort (", r.aus)

    def test_eindeutige_laengere_wortfolge(self):
        self.erwarte(self.code("Der Code verbindet"), 0, "21.20 s, 20.1 s nach dem Hook", "erste Teilantwort erst bei 21.2 s")
        self.erwarte(self.code("der CODE, verbindet!"), 0, "21.20 s, 20.1 s nach dem Hook")

    def test_ausdrueckliche_auswahl(self):
        self.erwarte(self.code("Der Code", "--antwort-nr", "2"), 0, "21.20 s, 20.1 s nach dem Hook")
        self.erwarte(self.code("Der Code", "--antwort-nr", "3"), 2, "kommt 2-mal vor")
        self.erwarte(self.code("Der Code", "--antwort-nr", "0"), 2, "gibt es nicht")
        self.erwarte(self.einzeln(FRAGE, "--antwort-nr", "1"), 2)

    def test_antwort_im_hook_ist_erlaubt(self):
        r = self.code("ist weg")
        self.erwarte(r, 0, "0.60 s, noch im Hook, 0.5 s vor dessen Ende", "ERGEBNIS hook: OK")
        self.assertNotRegex(r.aus, r"-\d+\.\d s")
        self.erwarte(self.code("Der Code", "--antwort-nr", "1"), 0, "0.00 s, noch im Hook")

    def test_antwort_fehlt_oder_ist_leer(self):
        self.erwarte(self.code("Der Schlüssel"), 2, "kommt in den Wortzeiten nicht vor")
        self.erwarte(self.code("…"), 2, "--antwort ist leer")

    def test_einzelnes_satzzeichen_in_der_wortliste_stoert_nicht(self):
        worte = self.CODE[:6] + [("–", 21710, 21720)] + self.CODE[6:]
        self.erwarte(self.code("Der Code verbindet", worte=worte), 0, "21.20 s")

    def test_wiederholung_im_langvideo(self):
        worte = self.CODE + [("Der", 90000, 90200), ("Code", 90250, 90500), ("verbindet", 90550, 90900), ("auch", 90950, 91200), ("Konten.", 91250, 91700)]
        self.erwarte(self.code("Der Code verbindet", "--lang", worte=worte), 2, "21.20 s", "90.00 s")
        self.erwarte(self.code("verbindet auch Konten", "--lang", worte=worte), 0, "Richtwert 60 s")

    def test_hook_ende_ohne_frage_am_satzende(self):
        r = self.einzeln(WIDERSPRUCH, "--untertitel", self.wz(WIDERSPRUCH + " Und dann? Es geht weiter."))
        self.erwarte(r, 0, "Hook endet bei 4.7 s".replace("4.7 ", f"{(len(WIDERSPRUCH.split()) - 1) * 0.4 + 0.3:.2f} "))

    def test_spaeter_ton_ist_kein_fehler(self):
        self.erwarte(self.einzeln(WIDERSPRUCH, "--untertitel", self.wz(WIDERSPRUCH, start=1.0)), 0, "trägt das Bild den Anfang allein")
