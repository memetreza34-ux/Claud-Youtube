import type { PlanInfo, Szene } from "../regie/typen";
import { ENDE, T } from "../szenen/reel13-ghost";

// Reel 13 – WhatsApp „Ghost Pairing“ (9:16).
// Bildmetapher: Ein achtstelliger Code steckt ein Leuchtkabel zwischen deinem Handy und dem Geister-Handy der Täter.
// Wichtigste Szenen: Hook (Code tippt sich, Kabel steckt), Code (Höhepunkt: Kabel hängt), Prüfen (Kabel reißt).
export const INFO: PlanInfo = { titel: "Reel 13 – WhatsApp Ghost Pairing", format: "9:16", ende: ENDE };

export const PLAN: Szene[] = [
  {
    typ: "eigen", komponente: "hook", ab: 0, bis: T.willkommen, stumm: true,
    atmo: { name: "spannung", laut: 0.1 },
    notiz: "Hook: Code tippt sich ab Bild 0, Geister-Handy, Leuchtkabel steckt, Figur + Frage",
    klaenge: [
      { name: "tippen", ab: 0.02, laut: 0.24 },
      { name: "glitch", ab: T.fremdes - 0.1, laut: 0.24 },
      { name: "zischen", ab: T.handy1, laut: 0.26 },
      { name: "klick", ab: T.whatsapp1, laut: 0.3 },
      { name: "whoosh-weich", ab: T.wie1 - 0.1, laut: 0.26 },
      { name: "ding", ab: T.code1, laut: 0.2 },
    ],
  },
  { typ: "eigen", komponente: "begruessung", ab: T.willkommen, bis: T.fall - 0.15, stumm: true, notiz: "Noir-Begrüßung (Untertitel aus)" },
  {
    typ: "eigen", komponente: "fall", ab: T.fall - 0.15, bis: T.schreiben1 - 0.1,
    notiz: "Osterholz: Stecknadel, Kapuzen übernehmen das Konto der Mitarbeiterin",
    klaenge: [
      { name: "pop", ab: T.fall, laut: 0.26 },
      { name: "glitch", ab: T.konto1, laut: 0.24 },
    ],
  },
  {
    typ: "eigen", komponente: "fall", ab: T.schreiben1 - 0.1, bis: T.wie2 - 0.1,
    notiz: "Nachricht an die Chefin, ERFUNDEN, Geld fliegt, hoher dreistelliger Betrag",
    klaenge: [
      { name: "whoosh", ab: T.schreiben1, laut: 0.22 },
      { name: "stempel", ab: T.erfundenen + 0.25, laut: 0.3 },
      { name: "kasse", ab: T.ueberweist + 0.1, laut: 0.24 },
    ],
  },
  {
    typ: "eigen", komponente: "belegWk", ab: T.wie2 - 0.1, bis: T.warnt - 0.2,
    notiz: "Beleg Weser-Kurier (Polizei Verden), Badge: Weg unbekannt",
    klaenge: [{ name: "kamera", ab: T.wie2 - 0.05, laut: 0.28 }],
  },
  {
    typ: "eigen", komponente: "belegName", ab: T.warnt - 0.2, bis: T.beginnt - 0.1,
    notiz: "Beleg Polizei Heidekreis: „Ghost Pairing“ markiert",
    klaenge: [{ name: "kamera", ab: T.warnt - 0.15, laut: 0.26 }],
  },
  {
    typ: "eigen", komponente: "chat", ab: T.beginnt - 0.1, bis: T.bitte - 0.15,
    notiz: "Nachricht von Lena, Schild ABSENDER: BEKANNT",
    klaenge: [{ name: "pop", ab: T.nachricht, laut: 0.28 }],
  },
  {
    typ: "eigen", komponente: "belegVz", ab: T.bitte - 0.15, bis: T.link - 0.15,
    notiz: "Beleg VZ Niedersachsen: Online-Voting",
    klaenge: [{ name: "kamera", ab: T.bitte - 0.1, laut: 0.26 }],
  },
  {
    typ: "eigen", komponente: "fakeSeite", ab: T.link - 0.15, bis: T.undJetzt - 0.05,
    notiz: "Link tippen → Fake-Abstimmseite → Nummer eintippen",
    klaenge: [
      { name: "klick", ab: T.link, laut: 0.3 },
      { name: "stempel", ab: T.gefaelschte + 0.2, laut: 0.3 },
      { name: "tippen", ab: T.telefonnummer - 0.1, laut: 0.22 },
    ],
  },
  {
    typ: "eigen", komponente: "trick", ab: T.undJetzt - 0.05, bis: T.dafuer - 0.1,
    notiz: "DER TRICK, Hintergrund: Geister-Handy startet echte Verknüpfung, WhatsApp-Logo",
    klaenge: [
      { name: "einschlag", ab: T.trick - 0.05, laut: 0.3 },
      { name: "whoosh-weich", ab: T.hintergrund, laut: 0.26 },
      { name: "stempel", ab: T.echte + 0.15, laut: 0.28 },
    ],
  },
  {
    typ: "eigen", komponente: "belegCode", ab: T.dafuer - 0.1, bis: T.gibst - 0.1,
    notiz: "Beleg Polizei: achtstelliger Kopplungscode",
    klaenge: [{ name: "kamera", ab: T.dafuer - 0.05, laut: 0.26 }],
  },
  {
    typ: "eigen", komponente: "code", ab: T.gibst - 0.1, bis: T.gemeine - 0.1,
    notiz: "HÖHEPUNKT: Code fliegt ins Feld, Bestätigen, Kabel hängt, FREMDES HANDY",
    klaenge: [
      { name: "whoosh", ab: T.gibst, laut: 0.24 },
      { name: "klick", ab: T.bestaetigst + 0.05, laut: 0.3 },
      { name: "zischen", ab: T.haengt, laut: 0.3 },
      { name: "einschlag", ab: T.konto3 - 0.05, laut: 0.34 },
      { name: "wucht", ab: T.haengt + 0.4, laut: 0.26 },
    ],
  },
  {
    typ: "eigen", komponente: "gemein", ab: T.gemeine - 0.1, bis: T.rotenburg - 0.1,
    notiz: "Läuft normal, Geister-Handy liest mit, schreibt in deinem Namen",
    klaenge: [
      { name: "whoosh", ab: T.gemeine, laut: 0.22 },
      { name: "ding", ab: T.normal, laut: 0.2 },
      { name: "glitch", ab: T.lesen - 0.1, laut: 0.22 },
      { name: "pop", ab: T.schreiben2, laut: 0.24 },
    ],
  },
  {
    typ: "eigen", komponente: "rotenburg", ab: T.rotenburg - 0.1, bis: T.ueberwiesen - 0.1, // eine durchgehende Grafik: Netz baut sich auf, Beleg-Streifen kommt dazu
    notiz: "Rotenburg: Konto in der Mitte, Kontakte bekommen Zahlungsaufforderung, Beleg-Streifen, Stempel AUSREDE",
    klaenge: [
      { name: "pop", ab: T.rotenburg, laut: 0.24 },
      { name: "alarm", ab: T.zahlungsaufforderung, laut: 0.16 },
      { name: "kamera", ab: T.vierstelligen - 0.35, laut: 0.24 },
      { name: "stempel", ab: T.angeblich, laut: 0.28 },
    ],
  },
  {
    typ: "eigen", komponente: "niemand", ab: T.ueberwiesen - 0.1, bis: T.pruef - 0.1,
    notiz: "Zähler auf 0 €, Stempel NIEMAND ÜBERWIESEN",
    klaenge: [{ name: "stempel", ab: T.niemand, laut: 0.3 }],
  },
  {
    typ: "eigen", komponente: "pruef", ab: T.pruef - 0.1, bis: T.steht - 0.1,
    notiz: "Verknüpfte Geräte prüfen: Pfade iPhone/Android",
    klaenge: [
      { name: "whoosh-weich", ab: T.pruef - 0.05, laut: 0.24 },
      { name: "klick", ab: T.verknuepften, laut: 0.26 },
      { name: "klick", ab: T.punkte, laut: 0.24 },
    ],
  },
  {
    typ: "eigen", komponente: "pruef", ab: T.steht - 0.1, bis: T.tipp - 0.1,
    notiz: "Unbekanntes Gerät abmelden, Kabel reißt",
    klaenge: [
      { name: "alarm", ab: T.kennst, laut: 0.14 },
      { name: "schnipp", ab: T.sofort, laut: 0.32 },
    ],
  },
  {
    typ: "eigen", komponente: "regel", ab: T.tipp - 0.1, bis: T.bittet - 0.1,
    notiz: "NIE: Code durchgestrichen, fremde Seite, Bestätigen durchgestrichen, nur selbst gestartet",
    klaenge: [
      { name: "einschlag", ab: T.nie - 0.03, laut: 0.32 },
      { name: "whoosh", ab: T.fremden - 0.1, laut: 0.22 },
      { name: "minus", ab: T.bestaetige + 0.5, laut: 0.24 },
      { name: "ding", ab: T.gestartet, laut: 0.2 },
    ],
  },
  {
    typ: "eigen", komponente: "geld", ab: T.bittet - 0.1, bis: T.bleibe - 0.2,
    notiz: "Geld-Bitte → grüner Anruf-Knopf, Figur zeigt auf dich",
    klaenge: [
      { name: "pop", ab: T.bittet, laut: 0.26 },
      { name: "piepen", ab: T.ruf, laut: 0.18 },
    ],
  },
  {
    typ: "eigen", komponente: "schluss", ab: T.bleibe - 0.2, bis: ENDE,
    notiz: "Ich bleibe dran: Taschenlampe, Code durchgestrichen",
    klaenge: [{ name: "wucht", ab: T.bleibe - 0.1, laut: 0.3 }],
  },
];
