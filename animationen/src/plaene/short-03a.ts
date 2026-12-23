import type { PlanInfo, Szene } from "../regie/typen";
import { Z } from "../video03-zeiten";

// Short 03a, Fassung 2 (23.12.2026). Zeiten = Zeiten der privaten Quelle „short-03a-quelle“:
// bis 356 s das lange Video 03, ab 400 s der neue Einstieg, ab 410 s der neue Schluss (skripte/sprechtexte/short-03a-rahmen.txt).
// Zwischen den Stücken wird nichts gezeigt; die Szenen reichen nur deshalb bis zur nächsten, damit der Plan lückenlos ist.
export const NEU = { hook: 400, achtung: 403.2, schluss: 410, frei: 410.8, anrufer: 412.0, auch: 413.6, storno: 414.05, auflegen: 414.75, karte: 415.95, nummer: 417.3, ende: 420 };
export const INFO: PlanInfo = { titel: "Short 03a – Die Freigabe-Falle", format: "9:16", ende: NEU.ende };

export const PLAN: Szene[] = [
  { typ: "eigen", komponente: "belegEus", ab: 0, bis: Z.anruf, notiz: "Beleg Polizei Euskirchen: Absender und Datum, dann die Stelle „erhielt einen Anruf“", klaenge: [{ name: "papier", ab: 89.04, laut: 0.25 }, { name: "papier", ab: 90.1, laut: 0.22 }] },
  {
    typ: "eigen", komponente: "gespraech", ab: Z.anruf, bis: Z.anmelden - 1.4, notiz: "Echte Nummer leuchtet; die Beträge liegen als „angebliche“ Zettel des Anrufers vor dem Handy, nicht in der App",
    klaenge: [{ name: "ding", ab: Z.echte, laut: 0.3 }, { name: "klick", ab: Z.akzentfrei - 0.5, laut: 0.3 }, { name: "papier", ab: Z.zwei - 0.05, laut: 0.28 }, { name: "papier", ab: Z.zwei + 0.3, laut: 0.24 }, { name: "tick", ab: Z.zehntausend - 0.1, laut: 0.26 }, { name: "tick", ab: Z.zweitausend - 0.1, laut: 0.26 }, { name: "klick", ab: Z.zurueckgehalten - 0.1, laut: 0.28 }],
  },
  {
    typ: "eigen", komponente: "app", ab: Z.anmelden - 1.4, bis: Z.nichtgehackt, notiz: "HÖHEPUNKT: Finger tippt, der Knopf heißt plötzlich Überwiesen, das Geld geht an den Unbekannten",
    klaenge: [{ name: "tippen", ab: Z.anmelden - 1.0, laut: 0.2 }, { name: "whoosh", ab: Z.erscheint - 0.15, laut: 0.26 }, { name: "klick", ab: Z.tatsaechlich - 0.05, laut: 0.42 }, { name: "wucht", ab: Z.gegenteil - 0.1, laut: 0.26 }, { name: "kasse", ab: Z.freigabe + 0.6, laut: 0.26 }],
  },
  { typ: "eigen", komponente: "belegSelbst", ab: Z.nichtgehackt, bis: NEU.hook, notiz: "Beleg Polizei Euskirchen: er autorisierte selbst eine Überweisung an die Betrüger", klaenge: [{ name: "papier", ab: Z.nichtgehackt + 0.02, laut: 0.24 }] },
  { typ: "eigen", komponente: "hook", ab: NEU.hook, bis: NEU.achtung, notiz: "Einstieg: Die Bank ruft an und will stornieren", klaenge: [{ name: "klick", ab: NEU.hook + 0.8, laut: 0.3 }] },
  { typ: "eigen", komponente: "warnung", ab: NEU.achtung, bis: NEU.schluss, notiz: "Figur warnt", klaenge: [{ name: "einschlag", ab: NEU.achtung + 0.05, laut: 0.25 }] },
  { typ: "eigen", komponente: "merksatz", ab: NEU.schluss, bis: NEU.auflegen, notiz: "Derselbe Knopf: Finger zieht zurück, auch bei „nur zum Stornieren“", klaenge: [{ name: "stempel-dumpf", ab: NEU.anrufer + 0.1, laut: 0.28 }, { name: "stempel-dumpf", ab: NEU.storno + 0.35, laut: 0.28 }] },
  { typ: "eigen", komponente: "auflegen", ab: NEU.auflegen, bis: NEU.karte, notiz: "Auflegen", klaenge: [{ name: "klick", ab: NEU.auflegen + 0.35, laut: 0.35 }] },
  { typ: "eigen", komponente: "karte", ab: NEU.karte, bis: NEU.ende, notiz: "Nummer auf der eigenen Bankkarte", klaenge: [{ name: "ding", ab: NEU.nummer, laut: 0.25 }] },
];
