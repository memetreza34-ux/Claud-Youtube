import type { PlanInfo, Szene } from "../regie/typen";
import { ENDE, T } from "../szenen/reel18-scheuer";

// Reel 18 – Scheuer verurteilt: nicht für die Maut, sondern für seine Aussage (LG Berlin, 17.12.2026, 9:16).
// HELD: der Maut-Vertrag (unterschrieben → grau → 243 Mio. → Angebots-Zettel verschwimmt/kommt zurück → tritt hinter die Aussage zurück).
export const INFO: PlanInfo = { titel: "Reel 18 – Scheuer-Urteil (Maut-Falschaussage)", format: "9:16", ende: ENDE };

export const PLAN: Szene[] = [
  {
    typ: "eigen", komponente: "hook", ab: 0, bis: T.willkommen, stumm: true,
    notiz: "schnell: Vertrag vor Mautbrücke, 243 Mio. knallt drauf, Riss; Scheuer-Polaroid; Strich durch den Vertrag; Figur mit Fragezeichen",
    klaenge: [
      { name: "papier", ab: 0.05, laut: 0.3 },
      { name: "einschlag", ab: T.mio1 - 0.05, laut: 0.36 },
      { name: "glitch", ab: T.pleite1 - 0.05, laut: 0.22 },
      { name: "kamera", ab: T.verurteilt1, laut: 0.3 },
      { name: "zischen", ab: T.anderes - 0.05, laut: 0.24 },
      { name: "wucht", ab: T.wofuer - 0.1, laut: 0.28 },
    ],
  },
  { typ: "eigen", komponente: "begruessung", ab: T.willkommen, bis: T.andreas - 0.25, stumm: true, notiz: "Noir-Begrüßung (Untertitel aus)" },
  {
    typ: "eigen", komponente: "person", ab: T.andreas - 0.25, bis: T.ministerium - 0.15,
    notiz: "mittel: Scheuer am Autobahn-Stand (Karte) → schiebt zur Seite, Kreis Mautbrücke mit Linie",
    klaenge: [{ name: "whoosh-weich", ab: T.andreas - 0.2, laut: 0.26 }, { name: "klick", ab: T.pkw, laut: 0.26 }],
  },
  {
    typ: "eigen", komponente: "vertrag", ab: T.ministerium - 0.15, bis: T.halbes - 0.15,
    notiz: "Held-Moment 1: Vertrag wird unterschrieben (Feder), Chips Ministerium/Betreiber; EuGH-Polaroid + Fragezeichen",
    klaenge: [
      { name: "papier", ab: T.ministerium - 0.1, laut: 0.3 },
      { name: "tippen", ab: T.unterschrieb, laut: 0.18 },
      { name: "whoosh-weich", ab: T.europaeische - 0.1, laut: 0.26 },
      { name: "pop", ab: T.erlaubt - 0.1, laut: 0.3 },
    ],
  },
  {
    typ: "eigen", komponente: "eugh", ab: T.halbes - 0.15, bis: T.genau1 - 0.15,
    notiz: "Held-Moment 2: EuGH-Saal, Vertrag wird grau mit Riss; ZDF-Beleg 243 Millionen",
    klaenge: [
      { name: "kamera", ab: T.halbes - 0.1, laut: 0.26 },
      { name: "einschlag", ab: T.rechtswidrig - 0.05, laut: 0.34 },
      { name: "papier", ab: T.deshalb - 0.1, laut: 0.28 },
      { name: "kasse", ab: T.mio2 - 0.05, laut: 0.24 },
    ],
  },
  {
    typ: "eigen", komponente: "wende", ab: T.genau1 - 0.15, bis: T.ausschuss - 0.15,
    notiz: "ruhig: Wendepunkt angesagt – Reichstag, Figur denkt nach",
    klaenge: [{ name: "riser", ab: T.genau1 - 0.1, laut: 0.22 }, { name: "kamera", ab: T.bundestag1 - 0.1, laut: 0.24 }, { name: "pop", ab: T.verhindern - 0.15, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "frage", ab: T.ausschuss - 0.15, bis: T.scheuer2 - 0.15,
    notiz: "Held-Moment 3: Angebots-Zettel wird an den Vertrag geheftet, Sanduhr dreht sich",
    klaenge: [{ name: "papier", ab: T.angeboten1 - 0.1, laut: 0.3 }, { name: "tick", ab: T.warten - 0.1, laut: 0.26 }],
  },
  {
    typ: "eigen", komponente: "aussage", ab: T.scheuer2 - 0.15, bis: T.manager - 0.15,
    notiz: "ruhig: Scheuer im Kreis, der Zettel verschwimmt (keine Erinnerung)",
    klaenge: [{ name: "whoosh-weich", ab: T.scheuer2 - 0.1, laut: 0.24 }, { name: "zischen", ab: T.erinnern - 0.6, laut: 0.2 }],
  },
  {
    typ: "eigen", komponente: "manager", ab: T.manager - 0.15, bis: T.landgericht - 0.15,
    notiz: "mittel: SRF-Beleg (Angebot), Zeitleiste Treffen → Unterschrift, Zettel fällt bei abgelehnt",
    klaenge: [
      { name: "papier", ab: T.manager - 0.1, laut: 0.28 },
      { name: "pop", ab: T.gegenteil - 0.1, laut: 0.26 },
      { name: "klick", ab: T.treffen - 0.05, laut: 0.24 },
      { name: "klick", ab: T.unterschrift - 0.1, laut: 0.24 },
      { name: "papier", ab: T.angeboten2 - 0.2, laut: 0.24 },
      { name: "minus", ab: T.abgelehnt, laut: 0.26 },
    ],
  },
  {
    typ: "eigen", komponente: "urteil", ab: T.landgericht - 0.15, bis: T.bestreitet + 0.6,
    notiz: "Höhepunkt: Moabit-Polaroid → SRF 'keine Erinnerung' → ZDF-Beleg + der EINE Stempel (Musik dumpf vor 'sechs')",
    klaenge: [
      { name: "kamera", ab: T.landgericht - 0.1, laut: 0.28 },
      { name: "whoosh-weich", ab: T.bewusst - 0.15, laut: 0.24 },
      { name: "papier", ab: T.urteil2 - 0.15, laut: 0.26 },
      { name: "einschlag", ab: T.sechs - 0.06, laut: 0.38 },
      { name: "whoosh-weich", ab: T.bestreitet - 0.1, laut: 0.22 },
    ],
  },
  {
    typ: "eigen", komponente: "stand", ab: T.bestreitet + 0.6, bis: T.verurteilt2 - 0.15,
    notiz: "mittel: Scheuer bestreitet; ZDF-Beleg 'unrichtig'; nicht rechtskräftig",
    klaenge: [{ name: "papier", ab: T.bestreitet + 0.6, laut: 0.26 }, { name: "pop", ab: T.endgueltig - 0.1, laut: 0.22 }],
  },
  {
    typ: "eigen", komponente: "schluss", ab: T.verurteilt2 - 0.15, bis: ENDE,
    notiz: "ruhig: Vertrag tritt zurück, die Aussage tritt vor, Reichstag; Figur mit Akte – Ich bleibe dran",
    klaenge: [
      { name: "glitch", ab: T.pleite2 - 0.1, laut: 0.18 },
      { name: "wucht", ab: T.aussage - 0.1, laut: 0.28 },
      { name: "pop", ab: T.wahrheit - 0.1, laut: 0.24 },
      { name: "whoosh-weich", ab: T.ich - 0.2, laut: 0.24 },
    ],
  },
];
