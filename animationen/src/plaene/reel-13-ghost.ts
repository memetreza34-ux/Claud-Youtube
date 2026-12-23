import type { PlanInfo, Szene } from "../regie/typen";
import { ENDE, T } from "../szenen/reel13-ghost";

// Reel 13 – WhatsApp „Ghost Pairing“ (9:16), Fassung 2 vom 23.12.2026.
// Bildmetapher: ein Kabel zwischen deinem Handy und einem fremden Laptop. Es steckt erst, wenn DU den Code in WhatsApp eingibst.
// Wichtigste Szenen: Anmelden (Freigabe fehlt), Code (Höhepunkt: Kabel steckt), Prüfen (Kabel reißt).
export const INFO: PlanInfo = { titel: "Reel 13 – WhatsApp Ghost Pairing", format: "9:16", ende: ENDE };

export const PLAN: Szene[] = [
  {
    typ: "eigen", komponente: "hook", ab: 0, bis: T.bekannter - 0.25, stumm: true,
    atmo: { name: "spannung", laut: 0.1 },
    notiz: "Derselbe Chat geht auf einem fremden Laptop an, dann: von dir erlaubt",
    klaenge: [{ name: "zischen", ab: 0.35, laut: 0.22 }, { name: "klick", ab: T.mitlesen - 0.28, laut: 0.3 }, { name: "pop", ab: T.mitlesen, laut: 0.2 }, { name: "whoosh-weich", ab: T.und - 0.1, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "chat", ab: T.bekannter - 0.25, bis: T.oft - 0.12,
    notiz: "Bitte eines Bekannten, erfundenes Beispiel",
    klaenge: [{ name: "pop", ab: T.bekannter - 0.2, laut: 0.24 }, { name: "pop", ab: T.stimm, laut: 0.26 }],
  },
  {
    typ: "eigen", komponente: "belegUmfeld", ab: T.oft - 0.12, bis: T.link - 0.3,
    notiz: "Beleg Polizeiberatung: gehackte Konten aus dem persönlichen Umfeld",
    klaenge: [{ name: "kamera", ab: T.oft - 0.08, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "fakeSeite", ab: T.link - 0.3, bis: T.dieser - 0.12,
    notiz: "Link → falsche Seite → Nummer",
    klaenge: [{ name: "klick", ab: T.link + 0.1, laut: 0.28 }, { name: "tippen", ab: T.telefonnummer - 0.2, laut: 0.2 }],
  },
  {
    typ: "eigen", komponente: "anmelden", ab: T.dieser - 0.12, bis: T.deshalb - 0.12,
    notiz: "Nummer wandert zum fremden Laptop, das Kabel stößt an und prallt ab: Freigabe fehlt",
    klaenge: [{ name: "whoosh", ab: T.nummer1, laut: 0.22 }, { name: "whoosh-weich", ab: T.so + 0.3, laut: 0.2 }, { name: "minus", ab: T.reicht, laut: 0.26 }],
  },
  {
    typ: "eigen", komponente: "code", ab: T.deshalb - 0.12, bis: T.gemeine + 0.65,
    notiz: "HÖHEPUNKT: Seite zeigt Code, nah ans Handy, du tippst ihn in WhatsApp ein, Kabel steckt",
    klaenge: [{ name: "whoosh", ab: T.code1 - 0.45, laut: 0.22 }, { name: "tippen", ab: T.whatsapp1 + 0.2, laut: 0.24 }, { name: "klick", ab: T.wahrheit - 0.25, laut: 0.32 }, { name: "wucht", ab: T.fremdes, laut: 0.32 }, { name: "stempel-dumpf", ab: T.frei - 0.35, laut: 0.28 }],
  },
  {
    typ: "eigen", komponente: "gemein", ab: T.gemeine + 0.65, bis: T.rotenburg - 0.35,
    notiz: "Chat läuft weiter, der Laptop spiegelt jede Zeile; die fremde Nachricht erscheint auch auf dem Handy",
    klaenge: [{ name: "pop", ab: T.normal2 - 0.55, laut: 0.18 }, { name: "pop", ab: T.normal2 + 0.5, laut: 0.18 }, { name: "alarm", ab: T.schreiben, laut: 0.12 }],
  },
  {
    typ: "eigen", komponente: "rotenburg", ab: T.rotenburg - 0.35, bis: T.oeffne - 0.2,
    notiz: "Echtes Foto Rathaus Rotenburg, daraus das Netz der Kontakte, dann der Beleg bis „kam es nicht“",
    klaenge: [{ name: "whoosh-weich", ab: T.kontakte - 0.2, laut: 0.2 }, { name: "alarm", ab: T.ploetzlich, laut: 0.12 }, { name: "papier", ab: T.vierstelligen - 0.28, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "pruef", ab: T.oeffne - 0.2, bis: T.dort + 0.85,
    notiz: "Menüwege iPhone und Android",
    klaenge: [{ name: "whoosh-weich", ab: T.oeffne + 0.7, laut: 0.22 }, { name: "klick", ab: T.iphone + 1.0, laut: 0.22 }, { name: "klick", ab: T.punkte + 0.2, laut: 0.22 }, { name: "klick", ab: T.dort + 0.6, laut: 0.22 }],
  },
  {
    typ: "eigen", komponente: "pruef", ab: T.dort + 0.85, bis: T.verknuepfe + 0.7,
    notiz: "Unbekanntes Gerät abmelden: Kabel reißt, Laptop wird schwarz, Bild bleibt stehen",
    klaenge: [{ name: "klick", ab: T.sofort - 0.2, laut: 0.28 }, { name: "schnipp", ab: T.sofort, laut: 0.34 }],
  },
  {
    typ: "eigen", komponente: "eigen", ab: T.verknuepfe + 0.7, bis: T.fremdeSeite - 0.1,
    notiz: "Eigener Laptop: erst tippst du, dann steckt das Kabel",
    klaenge: [{ name: "klick", ab: T.eigenen + 0.45, laut: 0.26 }],
  },
  {
    typ: "eigen", komponente: "regel", ab: T.fremdeSeite - 0.1, bis: T.brich + 0.6,
    notiz: "Die falsche Seite will Code, Scan, Bestätigung → wegwischen",
    klaenge: [{ name: "tick", ab: T.eingibst - 0.1, laut: 0.2 }, { name: "tick", ab: T.scannst - 0.25, laut: 0.08 }, { name: "tick", ab: T.bestaetigst - 0.1, laut: 0.2 }, { name: "whoosh", ab: T.brich - 0.05, laut: 0.32 }],
  },
  {
    typ: "eigen", komponente: "belegNiemals", ab: T.brich + 0.6, bis: T.zugriff + 0.05,
    notiz: "Beleg Polizeiberatung: technisch niemals erforderlich",
    klaenge: [{ name: "papier", ab: T.brich + 0.62, laut: 0.24 }],
  },
  {
    typ: "eigen", komponente: "schluss", ab: T.zugriff + 0.05, bis: ENDE,
    notiz: "Figur, Stopp-Geste",
    klaenge: [],
  },
];
