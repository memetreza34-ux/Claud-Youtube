import type { PlanInfo, Szene } from "../regie/typen";
import { ENDE, T } from "../szenen/reel12-elster";

// Reel 12 – Gefälschte ELSTER-Mail: 689 Euro „Nachzahlung“, Frist heute (9:16).
// Bildmetapher: Die Mail ist ein Köder, das Kalenderblatt (Frist) ist der Druck. Held: Kalenderblatt „8 DEZ“.
// Wichtigste Szenen: Hook, Monat (Frist-Vergleich), Haken (Link → Betrüger).
export const INFO: PlanInfo = { titel: "Reel 12 – Fake-ELSTER-Mail 689 €", format: "9:16", ende: ENDE };

export const PLAN: Szene[] = [
  {
    typ: "eigen", komponente: "hook", ab: 0, bis: T.willkommen, stumm: true,
    atmo: { name: "spannung", laut: 0.1 },
    notiz: "Hook (schnell): Mail fliegt rein, 689 € knallt, Kalender HEUTE, Look glitcht, Lupe + Figur auf die Frage",
    klaenge: [
      { name: "piepen", ab: 0.08, laut: 0.22 },
      { name: "einschlag", ab: T.betrag689 - 0.05, laut: 0.36 },
      { name: "tick", ab: T.heute, laut: 0.3 },
      { name: "glitch", ab: T.look - 0.15, laut: 0.26 },
      { name: "whoosh-weich", ab: T.welches - 0.1, laut: 0.28 },
    ],
  },
  { typ: "eigen", komponente: "begruessung", ab: T.willkommen, bis: T.betreff - 0.15, stumm: true, notiz: "Noir-Begrüßung (Untertitel aus)" },
  {
    typ: "eigen", komponente: "betreff", ab: T.betreff - 0.15, bis: T.verbraucherzentrale - 0.1,
    notiz: "mittel: Betreff tippt sich, dann Abweichung rot unterstrichen",
    klaenge: [
      { name: "tippen", ab: T.betreff + 0.35, laut: 0.24 },
      { name: "klick", ab: T.abweichung - 0.05, laut: 0.3 },
    ],
  },
  {
    typ: "eigen", komponente: "belegVz", ab: T.verbraucherzentrale - 0.1, bis: T.betrag1 - 0.1,
    notiz: "Beleg VZ NRW: Eintrag vom 04.12. mit markiertem Betreff",
    klaenge: [
      { name: "kamera", ab: T.verbraucherzentrale - 0.05, laut: 0.3 },
      { name: "stempel", ab: T.vierten - 0.03, laut: 0.32 },
    ],
  },
  {
    typ: "eigen", komponente: "linkVersprechen", ab: T.betrag1 - 0.1, bis: T.druck1 - 0.1,
    notiz: "mittel: Link glüht, Cursor; drei goldene Versprechen-Siegel auf ihre Wörter",
    klaenge: [
      { name: "klick", ab: T.link1, laut: 0.3 },
      { name: "papier", ab: T.sichere - 0.05, laut: 0.26 },
      { name: "papier", ab: T.verschluesselt - 0.05, laut: 0.26 },
      { name: "papier", ab: T.weitergabe - 0.05, laut: 0.26 },
    ],
  },
  {
    typ: "eigen", komponente: "druck", ab: T.druck1 - 0.1, bis: T.frist - 0.1,
    notiz: "schnell: Held Kalenderblatt groß, tickt, Uhr läuft, Figur zeigt auf Uhr, Kosten-Drohung",
    klaenge: [
      { name: "wucht", ab: T.druck1, laut: 0.34 },
      { name: "tick", ab: T.achten, laut: 0.3 },
      { name: "tick", ab: T.zahlt, laut: 0.3 },
      { name: "alarm", ab: T.kosten - 0.05, laut: 0.18 },
    ],
  },
  {
    typ: "eigen", komponente: "belegFrist", ab: T.frist - 0.1, bis: T.gesetz - 0.1,
    notiz: "Beleg VZ: Frist 8.12. markiert, Badge Warnsignal",
    klaenge: [{ name: "whoosh", ab: T.frist - 0.05, laut: 0.26 }],
  },
  {
    typ: "eigen", komponente: "belegEstg", ab: T.gesetz - 0.1, bis: T.monat - 0.1,
    notiz: "Beleg § 36 Abs. 4 EStG: innerhalb eines Monats nach Bekanntgabe",
    klaenge: [
      { name: "papier", ab: T.gesetz - 0.05, laut: 0.28 },
    ],
  },
  {
    typ: "eigen", komponente: "monat", ab: T.monat - 0.1, bis: T.undHier - 0.1,
    notiz: "Wichtig, schnell: grüner Monat gegen roten Mail-Stummel, Kalender blättert vorwärts",
    klaenge: [
      { name: "whoosh-weich", ab: T.monat - 0.05, laut: 0.2 },
      { name: "ding", ab: T.faellig + 0.5, laut: 0.22 },
      { name: "klick", ab: T.tage - 0.2, laut: 0.3 },
      { name: "stempel", ab: T.pruefergebnis, laut: 0.34 },
    ],
  },
  {
    typ: "eigen", komponente: "detail", ab: T.undHier - 0.1, bis: T.sicherheitshinweise - 0.3,
    notiz: "Wendepunkt (ruhig): Figur mit Rotstift, DAS DETAIL",
    klaenge: [{ name: "wucht", ab: T.undHier, laut: 0.4 }],
  },
  {
    typ: "eigen", komponente: "belegElster", ab: T.sicherheitshinweise - 0.3, bis: T.steht - 0.1,
    notiz: "Primärquelle elster.de: niemals direkt im E-Mail-Text",
    klaenge: [
      { name: "kamera", ab: T.sicherheitshinweise - 0.25, laut: 0.3 },
      { name: "stempel", ab: T.niemals - 0.02, laut: 0.36 },
      { name: "whoosh-weich", ab: T.text1 - 0.15, laut: 0.26 },
    ],
  },
  {
    typ: "eigen", komponente: "falsch", ab: T.steht - 0.1, bis: T.link2 - 0.1,
    notiz: "Mail wieder: Betrag umrandet, Stempel FÄLSCHUNG",
    klaenge: [{ name: "einschlag", ab: T.falsch - 0.05, laut: 0.3 }],
  },
  {
    typ: "eigen", komponente: "haken", ab: T.link2 - 0.1, bis: T.september - 0.1,
    notiz: "Wichtig: Link-Kabel – Finanzamt durchgestrichen, Kabel schwenkt zum Angelhaken",
    klaenge: [
      { name: "zischen", ab: T.finanzamt2 + 0.2, laut: 0.26 },
      { name: "whoosh", ab: T.betruegern - 0.35, laut: 0.3 },
      { name: "einschlag", ab: T.betruegern - 0.05, laut: 0.32 },
    ],
  },
  {
    typ: "eigen", komponente: "belegTeltarif", ab: T.september - 0.1, bis: T.betrag729 - 0.5,
    notiz: "Beleg teltarif: September-Welle mit 729 €",
    klaenge: [
      { name: "papier", ab: T.september - 0.05, laut: 0.28 },
    ],
  },
  {
    typ: "eigen", komponente: "trick", ab: T.betrag729 - 0.5, bis: T.bekommst - 0.1,
    notiz: "schnell: 729 € im September, dann Betrag/Datum rattern, DRUCK + LINK bleiben",
    klaenge: [
      { name: "klick", ab: T.betrag729 - 0.45, laut: 0.3 },
      { name: "kasse", ab: T.wechseln - 0.05, laut: 0.26 },
      { name: "einschlag", ab: T.druck2 - 0.05, laut: 0.3 },
      { name: "einschlag", ab: T.link3 - 0.05, laut: 0.3 },
    ],
  },
  {
    typ: "eigen", komponente: "spam", ab: T.bekommst - 0.1, bis: T.oeffne - 0.1,
    notiz: "Rat 1: nicht klicken (rotes X), Mail fliegt in den Spam",
    klaenge: [
      { name: "klick", ab: T.klicken - 0.1, laut: 0.3 },
      { name: "whoosh-weich", ab: T.spam - 0.35, laut: 0.3 },
    ],
  },
  {
    typ: "eigen", komponente: "selbst", ab: T.oeffne - 0.1, bis: T.finanzamt3 + 0.7,
    notiz: "Rat 2: Adresse selbst tippen, echte ELSTER-Startseite, Finanzamt anrufen",
    klaenge: [
      { name: "tippen", ab: T.oeffne + 0.05, laut: 0.26 },
      { name: "ding", ab: T.browser + 0.25, laut: 0.28 },
      { name: "piepen", ab: T.ruf, laut: 0.2 },
    ],
  },
  {
    typ: "eigen", komponente: "notfall", ab: T.finanzamt3 + 0.7, bis: T.bleibe - 0.2,
    notiz: "Rat 3: Zugangsdaten ändern, Bank",
    klaenge: [
      { name: "klick", ab: T.zugangsdaten - 0.1, laut: 0.3 },
      { name: "klick", ab: T.bank - 0.1, laut: 0.3 },
    ],
  },
  {
    typ: "eigen", komponente: "schluss", ab: T.bleibe - 0.2, bis: ENDE,
    notiz: "Ich bleibe dran: Taschenlampe, grüne Notiz",
    klaenge: [{ name: "wucht", ab: T.bleibe - 0.1, laut: 0.3 }],
  },
];
