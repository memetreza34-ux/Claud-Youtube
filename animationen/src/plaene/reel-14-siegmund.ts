import type { PlanInfo, Szene } from "../regie/typen";
import { ENDE, T } from "../szenen/reel14-siegmund";

// Reel 14 – Siegmund-Wahl: 39 Sitze, 44 Stimmen (9:16).
// Bildmetapher: Sitzplan des Landtags (83 Punkte); fünf gelbe „?“-Punkte ohne festen Platz.
// Wichtigste Szenen: Hook (39 → 44), Varianten A/B/Mischung (Höhepunkt), Aussagen-Karten, Urne „geheim“.
export const INFO: PlanInfo = { titel: "Reel 14 – Siegmund: woher die fünf Stimmen", format: "9:16", ende: ENDE };

export const PLAN: Szene[] = [
  {
    typ: "eigen", komponente: "hook", ab: 0, bis: T.willkommen, stumm: true, atmo: { name: "spannung", laut: 0.1 },
    notiz: "Hook: AfD-Sitze zählen bis 39, fünf gelbe ?-Punkte, 44 Stimmen, Figur mit Fragezeichen",
    klaenge: [
      { name: "tick", ab: 0.05, laut: 0.22 },
      { name: "pop", ab: T.vierundvierzig1 - 0.1, laut: 0.26 },
      { name: "ding", ab: T.vierundvierzig1 + 0.4, laut: 0.22 },
      { name: "whoosh-weich", ab: T.woher1 - 0.1, laut: 0.26 },
    ],
  },
  { typ: "eigen", komponente: "begruessung", ab: T.willkommen, bis: T.magdeburg - 0.15, stumm: true, notiz: "Noir-Begrüßung (Untertitel aus)" },
  {
    typ: "eigen", komponente: "ort", ab: T.magdeburg - 0.15, bis: T.erster - 0.1,
    notiz: "Magdeburg, 8. Dezember, Landtag → Sitzplan 83 → Urne geheim → 42 nötig",
    klaenge: [
      { name: "pop", ab: T.magdeburg, laut: 0.24 },
      { name: "stempel-dumpf", ab: T.dezember, laut: 0.22 },
      { name: "tick", ab: T.dreiundachtzig - 0.4, laut: 0.2 },
      { name: "klick", ab: T.geheim1, laut: 0.28 },
      { name: "ding", ab: T.zweiundvierzig, laut: 0.2 },
    ],
  },
  {
    typ: "eigen", komponente: "belegW1", ab: T.erster - 0.1, bis: T.fehlt - 0.1,
    notiz: "Beleg Landtag: 41 Stimmen entfielen auf Siegmund",
    klaenge: [{ name: "kamera", ab: T.erster, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "wahlgang1", ab: T.fehlt - 0.1, bis: T.zweiter - 0.1,
    notiz: "41 von 42, leerer Platz pulsiert, Uhr 90 Minuten",
    klaenge: [
      { name: "minus", ab: T.fehlt, laut: 0.24 },
      { name: "tick", ab: T.neunzig, laut: 0.22 },
    ],
  },
  {
    typ: "eigen", komponente: "belegW2", ab: T.zweiter - 0.1, bis: T.vierundvierzig2 + 1.0,
    notiz: "Beleg Landtag: im zweiten Wahlgang (44 Stimmen)",
    klaenge: [{ name: "kamera", ab: T.zweiter, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "wahlgang2", ab: T.vierundvierzig2 + 1.0, bis: T.feueralarm - 0.15,
    notiz: "44, Balken über 42, Stempel GEWÄHLT, erster MP aus der AfD",
    klaenge: [
      { name: "stempel", ab: T.vierundvierzig2 + 1.95, laut: 0.3 },
      { name: "riser", ab: T.erste - 0.6, laut: 0.16 },
    ],
  },
  {
    typ: "eigen", komponente: "alarm", ab: T.feueralarm - 0.15, bis: T.rechnung - 0.15,
    notiz: "Feueralarm, Gebäude geräumt, Punkte fliegen raus, nur AfD und BSW bleiben, Eid",
    klaenge: [
      { name: "alarm", ab: T.feueralarm - 0.05, laut: 0.22 },
      { name: "whoosh", ab: T.gebaeude, laut: 0.22 },
      { name: "papier", ab: T.vereidigt, laut: 0.24 },
    ],
  },
  {
    typ: "eigen", komponente: "rechnung", ab: T.rechnung - 0.15, bis: T.bsw2 - 0.2,
    notiz: "Die Rechnung: Parteien färben sich nacheinander, Zahlen am Rand",
    klaenge: [
      { name: "einschlag", ab: T.rechnung, laut: 0.26 },
      { name: "pop", ab: T.afd3, laut: 0.2 },
      { name: "pop", ab: T.cdu1, laut: 0.2 },
      { name: "pop", ab: T.linke1, laut: 0.2 },
    ],
  },
  {
    typ: "eigen", komponente: "belegSitze", ab: T.bsw2 - 0.2, bis: T.kandidatinnen - 0.15,
    notiz: "Beleg Landeswahlleiterin: Sitzverteilung, BSW 5",
    klaenge: [{ name: "kamera", ab: T.bsw2 - 0.15, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "stapel", ab: T.kandidatinnen - 0.15, bis: T.heikel - 0.15,
    notiz: "Punkte fliegen in vier Stapel 44/25/9/5, Klammer ZUSAMMEN 34, Enthaltungen",
    klaenge: [
      { name: "whoosh", ab: T.kandidatinnen, laut: 0.22 },
      { name: "ding", ab: T.vierunddreissig, laut: 0.22 },
      { name: "pop", ab: T.enthaltungen1, laut: 0.22 },
    ],
  },
  {
    typ: "eigen", komponente: "varianten", ab: T.heikel - 0.15, bis: T.bsw4 - 0.2,
    notiz: "Höhepunkt: HEIKEL, Bedingung alle 39, Variante A (BSW wählt Siegmund)",
    klaenge: [
      { name: "spannung", ab: T.heikel - 0.1, laut: 0.16 },
      { name: "whoosh", ab: T.bsw3, laut: 0.22 },
    ],
  },
  {
    typ: "eigen", komponente: "varianten", ab: T.bsw4 - 0.2, bis: T.merz1 - 0.15,
    notiz: "Variante B (BSW enthält sich), Mischung, Stempel NICHT BEWEISBAR",
    klaenge: [
      { name: "whoosh", ab: T.bsw4, laut: 0.22 },
      { name: "glitch", ab: T.mischung, laut: 0.2 },
      { name: "stempel", ab: T.mischung + 0.4, laut: 0.3 },
    ],
  },
  {
    typ: "eigen", komponente: "belegMerz", ab: T.merz1 - 0.15, bis: T.kandidatin - 0.15,
    notiz: "Beleg ZDF: Merz – alle 15 CDU-Abgeordneten haben gesagt …",
    klaenge: [{ name: "kamera", ab: T.merz1 - 0.1, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "aussagen", ab: T.kandidatin - 0.15, bis: T.wahl2 - 0.15,
    notiz: "Wer sagt was: jede Person groß (Foto + Satz), dann als Karte; fünf ?-Punkte mit BSW-/CDU-Ring; Söder; BEWEISE: KEINE",
    klaenge: [
      { name: "whoosh", ab: T.kandidatin - 0.05, laut: 0.22 },
      { name: "papier", ab: T.kandidatin + 1.3, laut: 0.2 },
      { name: "whoosh", ab: T.bsw6 - 0.1, laut: 0.22 },
      { name: "papier", ab: T.bsw6 + 1.25, laut: 0.2 },
      { name: "whoosh", ab: T.schwerdtner - 0.1, laut: 0.22 },
      { name: "papier", ab: T.schwerdtner + 1.25, laut: 0.2 },
      { name: "stempel", ab: T.infame - 0.05, laut: 0.28 },
      { name: "whoosh", ab: T.soeder - 0.1, laut: 0.22 },
      { name: "ding", ab: T.soeder + 2.4, laut: 0.2 },
    ],
  },
  {
    typ: "eigen", komponente: "geheim", ab: T.wahl2 - 0.15, bis: T.bleibe - 0.15,
    notiz: "Urne mit Schloss, fünf ?-Punkte kreisen, BEWEISEN KANN ES NIEMAND",
    klaenge: [{ name: "klick", ab: T.geheim2, laut: 0.28 }, { name: "wucht", ab: T.niemand, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "schluss", ab: T.bleibe - 0.15, bis: ENDE,
    notiz: "Figur Taschenlampe, Frage an die Community",
    klaenge: [{ name: "whoosh-weich", ab: T.du - 0.1, laut: 0.22 }],
  },
];
