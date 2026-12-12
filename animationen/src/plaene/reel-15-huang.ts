import type { PlanInfo, Szene } from "../regie/typen";
import { ENDE, T } from "../szenen/reel15-huang";

// Reel 15 – Nvidia-Chef Huang: Rücktritt nach Affäre (Spionageverdacht), elf Tage später zurück (9:16).
// Bildwelt: echte Fotos + zwei Euronews-Belege. Held: der Chip in vier Momenten (China-Verbot, Weg über Singapur,
// „nicht wissentlich“, USA gegen China). Figur: Begrüßung, eine Reaktion, Schluss.
export const INFO: PlanInfo = { titel: "Reel 15 – Huang: elf Tage weg, dann zurück", format: "9:16", ende: ENDE };

export const PLAN: Szene[] = [
  {
    typ: "eigen", komponente: "hook", ab: 0, bis: T.willkommen, stumm: true, atmo: { name: "spannung", laut: 0.1 },
    notiz: "Hook: Huang-Foto → RÜCKTRITT (grau, kippt) → 11 TAGE SPÄTER WIEDER CHEF → WARUM?",
    klaenge: [
      { name: "einschlag", ab: T.stuerzt, laut: 0.26 },
      { name: "whoosh-weich", ab: T.elf1 - 0.15, laut: 0.24 },
      { name: "ding", ab: T.warum1 - 0.05, laut: 0.22 },
    ],
  },
  { typ: "eigen", komponente: "begruessung", ab: T.willkommen, bis: T.jensen - 0.15, stumm: true, notiz: "Noir-Begrüßung (Untertitel aus)" },
  {
    typ: "eigen", komponente: "gruender", ab: T.jensen - 0.15, bis: T.fall - 0.15,
    notiz: "Nvidia-Zentrale (Bauchbinde) → Held Karte → Schranke + China rot",
    klaenge: [
      { name: "whoosh", ab: T.chips1 - 0.2, laut: 0.22 },
      { name: "einschlag", ab: T.china1 + 0.08, laut: 0.24 },
    ],
  },
  {
    typ: "eigen", komponente: "megaspeed", ab: T.fall - 0.15, bis: T.times - 0.3,
    notiz: "Singapur bei Nacht, Chip fliegt gestrichelt Richtung CHINA?, Megaspeed bestreitet",
    klaenge: [
      { name: "pop", ab: T.kaufte, laut: 0.22 },
      { name: "whoosh-weich", ab: T.heimlich - 0.1, laut: 0.24 },
      { name: "klick", ab: T.bestreitet1, laut: 0.22 },
    ],
  },
  {
    typ: "eigen", komponente: "verdacht", ab: T.times - 0.3, bis: T.seltsam - 0.15,
    notiz: "Unbekannte (nicht gezeigt) → Verdacht laut NYT → NICHT BEWIESEN → China weist zurück → Huang-Foto, Affäre, Untreue, Rücktritt",
    klaenge: [
      { name: "brummen", ab: T.times - 0.2, laut: 0.14 },
      { name: "stempel-dumpf", ab: T.bewiesen, laut: 0.28 },
      { name: "whoosh-weich", ab: T.affaere2 - 0.6, laut: 0.22 },
      { name: "einschlag", ab: T.tritt, laut: 0.24 },
    ],
  },
  {
    typ: "eigen", komponente: "rat", ab: T.seltsam - 0.15, bis: T.ueberzeugt - 0.15,
    notiz: "Reaktion Figur, Verwaltungsrat: keine Rückkehr → Trump-Foto schaltet sich ein",
    klaenge: [
      { name: "pop", ab: T.seltsam, laut: 0.22 },
      { name: "minus", ab: T.verwaltungsrat1, laut: 0.2 },
      { name: "einschlag", ab: T.aus + 0.12, laut: 0.2 },
      { name: "whoosh", ab: T.trump - 0.15, laut: 0.24 },
    ],
  },
  {
    typ: "eigen", komponente: "belegRueckkehr", ab: T.ueberzeugt - 0.15, bis: T.wieder - 0.15,
    notiz: "Beleg Euronews: nach Druck von Donald Trump",
    klaenge: [{ name: "kamera", ab: T.ueberzeugt - 0.1, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "chef", ab: T.wieder - 0.15, bis: T.vorbei - 0.1,
    notiz: "Huang wieder Chef → Aktie +31 %",
    klaenge: [
      { name: "ding", ab: T.wieder, laut: 0.22 },
      { name: "kasse", ab: T.aktie, laut: 0.22 },
      { name: "riser", ab: T.aktie - 0.4, laut: 0.14 },
    ],
  },
  {
    typ: "eigen", komponente: "senat", ab: T.vorbei - 0.1, bis: T.glaube - 0.2,
    notiz: "Kapitol: Huang muss aussagen",
    klaenge: [{ name: "whoosh-weich", ab: T.vorbei - 0.1, laut: 0.22 }],
  },
  {
    typ: "eigen", komponente: "belegSchmuggel", ab: T.glaube - 0.2, bis: T.wissentlich - 0.45,
    notiz: "Beleg Euronews: KI-Chips ins Ausland geschmuggelt",
    klaenge: [{ name: "kamera", ab: T.glaube - 0.15, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "aussage", ab: T.wissentlich - 0.45, bis: T.warum2 - 0.15,
    notiz: "Held Chip + Huangs Gegenrede: nicht wissentlich",
    klaenge: [{ name: "pop", ab: T.wissentlich - 0.4, laut: 0.22 }],
  },
  {
    typ: "eigen", komponente: "schluss", ab: T.warum2 - 0.15, bis: ENDE,
    notiz: "Huang-Foto → Karte zwischen USA und China → Taschenlampe (Text nur Untertitel)",
    klaenge: [
      { name: "whoosh-weich", ab: T.regierung - 0.2, laut: 0.2 },
      { name: "minus", ab: T.belegt, laut: 0.18 },
            { name: "whoosh-weich", ab: T.privatleben - 0.2, laut: 0.22 },
      { name: "pop", ab: T.du, laut: 0.24 },
    ],
  },
];
