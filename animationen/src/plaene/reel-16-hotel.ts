import type { PlanInfo, Szene } from "../regie/typen";
import { ENDE, T } from "../szenen/reel16-hotel";

// Reel 16 – Gefälschte Hotel-Nachrichten auf WhatsApp kennen deine echte Buchung (VZ NRW, 9./10.12.2026), 9:16.
// Held: das Handy mit der Nachricht (Name · Hotel · Datum · Link). Rahmung wechselt jede Szene (Arman 12.12.):
// freigestellt · Beleg-Karte schräg · Polaroid/Split · Karte dreht sich · Kreis · Handy schräg · Lupe · Figur.
export const INFO: PlanInfo = { titel: "Reel 16 – Hotel-WhatsApp mit echten Buchungsdaten", format: "9:16", ende: ENDE };

export const PLAN: Szene[] = [
  {
    typ: "eigen", komponente: "hook", ab: 0, bis: T.willkommen, stumm: true, atmo: { name: "raum", laut: 0.1 },
    notiz: "schnell: Handy freigestellt vor Neon, Nachricht poppt, Felder leuchten, Hotel-Polaroid + Linie, Lichtkegel bei WOHER",
    klaenge: [
      { name: "piepen", ab: T.gefaelscht - 0.25, laut: 0.22 },
      { name: "pop", ab: T.echte, laut: 0.22 },
      { name: "whoosh-weich", ab: T.buchung1, laut: 0.2 },
      { name: "einschlag", ab: T.woher - 0.05, laut: 0.24 },
    ],
  },
  { typ: "eigen", komponente: "begruessung", ab: T.willkommen, bis: T.warnung - 0.15, stumm: true, notiz: "Noir-Begrüßung (Untertitel aus)" },
  {
    typ: "eigen", komponente: "warnung", ab: T.warnung - 0.15, bis: T.wirkt - 0.15,
    notiz: "mittel: VZ-Kopf als schräge Karte → Handy nah, Name/Hotel/Datum leuchten, Link, Uhr 24 Std., Hotel-Polaroid fällt grau",
    klaenge: [
      { name: "kamera", ab: T.warnung - 0.1, laut: 0.22 },
      { name: "whoosh-weich", ab: T.name - 0.3, laut: 0.2 },
      { name: "klick", ab: T.hotel1, laut: 0.18 },
      { name: "klick", ab: T.uebernachtest, laut: 0.18 },
      { name: "tick", ab: T.stunden - 0.3, laut: 0.24 },
      { name: "minus", ab: T.weg1 - 0.1, laut: 0.22 },
    ],
  },
  {
    typ: "eigen", komponente: "echt", ab: T.wirkt - 0.15, bis: T.technik - 0.15,
    notiz: "mittel → Wendepunkt: VZ-Zeile echte Buchungsdaten, Split Hotel ↔ Handy, Linie bricht (rotes X), Polaroid dreht sich → Server",
    klaenge: [
      { name: "kamera", ab: T.wirkt - 0.1, laut: 0.2 },
      { name: "einschlag", ab: T.hotel2 - 0.1, laut: 0.24 },
      { name: "wucht", ab: T.stammen1 - 0.2, laut: 0.24 },
    ],
  },
  {
    typ: "eigen", komponente: "technik", ab: T.technik - 0.15, bis: T.schreiben - 0.55,
    notiz: "Kern: Rezeption → Daten fließen in Server-Kreis, Server wird Schatten, VZ nennt Cendyn, Riss, drei Datenkarten springen heraus, ? nach unten",
    klaenge: [
      { name: "papier", ab: T.verwalten - 0.2, laut: 0.18 },
      { name: "kamera", ab: T.sendin - 0.65, laut: 0.14 },
      { name: "glitch", ab: T.luecke - 0.1, laut: 0.2 },
      { name: "pop", ab: T.namen, laut: 0.2 },
      { name: "pop", ab: T.telefon, laut: 0.2 },
      { name: "pop", ab: T.reisedaten, laut: 0.2 },
      { name: "minus", ab: T.vermutet, laut: 0.18 },
    ],
  },
  {
    typ: "eigen", komponente: "masche", ab: T.schreiben - 0.55, bis: T.falle - 0.15,
    notiz: "schnell: Handy schräg, Tipp auf Link, Seite will bezahlen, Kartennummer tippt sich, Karte rutscht raus und wird rot kopiert",
    klaenge: [
      { name: "klick", ab: T.seite - 0.2, laut: 0.24 },
      { name: "tippen", ab: T.zahlungsdaten - 0.1, laut: 0.18 },
      { name: "kasse", ab: T.kreditkarte - 0.1, laut: 0.2 },
    ],
  },
  {
    typ: "eigen", komponente: "absender", ab: T.falle - 0.15, bis: T.klick - 0.3,
    notiz: "mittel: Lupe auf den Kopf der Nachricht, VZ-Beleg MyMoneyMantra/+91, blauer Haken + Preisschild",
    klaenge: [
      { name: "whoosh", ab: T.falle - 0.1, laut: 0.22 },
      { name: "kamera", ab: T.deutsches - 0.35, laut: 0.22 },
      { name: "ding", ab: T.haken - 0.1, laut: 0.2 },
      { name: "kasse", ab: T.kaufen - 0.15, laut: 0.2 },
    ],
  },
  {
    typ: "eigen", komponente: "schluss", ab: T.klick - 0.3, bis: ENDE,
    notiz: "ruhig: Link durchgestrichen, Hotel-Polaroid + Bestätigung grün verbunden, Karte GESPERRT, Figur Taschenlampe → zeigt auf dich",
    klaenge: [
      { name: "zischen", ab: T.link4 - 0.05, laut: 0.2 },
      { name: "ding", ab: T.bestaetigung, laut: 0.2 },
      { name: "stempel", ab: T.sperren - 0.05, laut: 0.28 },
      { name: "whoosh-weich", ab: T.bleibe - 0.15, laut: 0.2 },
      { name: "pop", ab: T.du, laut: 0.22 },
    ],
  },
];
