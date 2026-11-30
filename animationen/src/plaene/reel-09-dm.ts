import type { PlanInfo, Szene } from "../regie/typen";
import { ENDE, T } from "../szenen/reel09-dm";

// Reel 09 – dm-Datenleck über den Bewertungs-Dienstleister Bazaarvoice (9:16).
// Held 1: der Bestellzettel (Daten → Schutz → Fake-Mail). Held 2: die Lieferkette dm → Dienstleister → Angreifer.
export const INFO: PlanInfo = { titel: "Reel 09 – dm-Datenleck", format: "9:16", ende: ENDE };

export const PLAN: Szene[] = [
  {
    typ: "eigen", komponente: "hook", ab: 0, bis: T.wie,
    notiz: "Hook: echte dm-Filiale, Daten wandern zum Server nebenan, dm bleibt grün, Server bricht",
    stumm: true,
    atmo: { name: "spannung", laut: 0.1 },
    klaenge: [{ name: "whoosh-weich", ab: T.daten, laut: 0.35 }, { name: "ding", ab: T.ohne + 0.05, laut: 0.3 }, { name: "einschlag", ab: T.anzugreifen, laut: 0.45 }, { name: "glitch", ab: T.anzugreifen + 0.05, laut: 0.22 }],
  },
  { typ: "memeZoom", ab: T.wie, bis: T.willkommen, pose: "a-2-nachdenklich-kinn-halten.jpg", notiz: "Figur reagiert auf die Hook-Frage" },
  { typ: "eigen", komponente: "begruessung", ab: T.willkommen, bis: T.fakten, stumm: true, notiz: "Noir-Intro" },
  { typ: "eigen", komponente: "belegDatum", ab: T.fakten, bis: T.vom, notiz: "Beleg: dm-Pressemitteilung, Datum markiert", klaenge: [{ name: "whoosh", ab: T.fakten, laut: 0.3 }, { name: "klick", ab: T.november, laut: 0.35 }] },
  {
    typ: "eigen", komponente: "zettelDaten", ab: T.vom, bis: T.kundenOnline,
    notiz: "Kalender 15.–22. Oktober, dann Bestellzettel: vier Zeilen werden rot auf ihr Wort",
    atmo: { name: "brummen", laut: 0.1 },
    klaenge: [{ name: "tick", ab: T.t15, laut: 0.3 }, { name: "tick", ab: T.t22, laut: 0.3 }, { name: "glitch", ab: T.zugriff, laut: 0.25 }, { name: "klick", ab: T.vornamen, laut: 0.35 }, { name: "klick", ab: T.mail, laut: 0.35 }, { name: "klick", ab: T.nummer, laut: 0.35 }, { name: "klick", ab: T.wert, laut: 0.35 }],
  },
  { typ: "eigen", komponente: "belegDaten", ab: T.kundenOnline, bis: T.passwoerter, notiz: "Beleg: die vier Datenarten, gelb markiert", klaenge: [{ name: "whoosh", ab: T.kundenOnline, laut: 0.3 }] },
  { typ: "eigen", komponente: "zettelSchutz", ab: T.passwoerter, bis: T.interessant, notiz: "Rückgriff Zettel: Passwort und Zahlung grün", klaenge: [{ name: "ding", ab: T.passwoerter, laut: 0.3 }, { name: "ding", ab: T.zahlung, laut: 0.3 }] },
  {
    typ: "eigen", komponente: "kette", ab: T.interessant, bis: T.dienstleister,
    notiz: "Bühne: dm → Handy (Bewertung) → Dienstleister erscheint",
    atmo: { name: "raum", laut: 0.1 },
    klaenge: [{ name: "whoosh-weich", ab: T.bestellung, laut: 0.3 }, { name: "pop", ab: T.dmProdukte, laut: 0.3 }, { name: "whoosh", ab: T.bewertungen, laut: 0.3 }, { name: "pop", ab: T.amerikanisch, laut: 0.25 }],
  },
  { typ: "eigen", komponente: "belegBazaarvoice", ab: T.dienstleister, bis: T.laut, notiz: "Beleg: Dienstleister für Produktbewertungen, Bazaarvoice", klaenge: [{ name: "whoosh", ab: T.dienstleister, laut: 0.28 }, { name: "klick", ab: T.bazaarvoice, laut: 0.35 }] },
  {
    typ: "eigen", komponente: "kette", ab: T.laut, bis: T.wieviele,
    notiz: "Bestelldaten fließen, Einbruch, Kette, dann Zoom auf Tausende Händler",
    reaktion: { pose: "b-gluehbirne-idee.jpg", ab: T.lieferkette - 0.2, bis: T.man + 0.3 },
    atmo: { name: "brummen", laut: 0.1 },
    klaenge: [{ name: "papier", ab: T.bestelldaten, laut: 0.3 }, { name: "einschlag", ab: T.brachen, laut: 0.45 }, { name: "alarm", ab: T.brachen + 0.1, laut: 0.18 }, { name: "stempel-dumpf", ab: T.lieferkette, laut: 0.35 }, { name: "ding", ab: T.grossen, laut: 0.28 }, { name: "riser", ab: T.arbeitet, laut: 0.25 }, { name: "glitch", ab: T.zahlreiche, laut: 0.22 }],
  },
  { typ: "meme", ab: T.wieviele, bis: T.bv2, pose: "a-23-fragezeichen-schild.jpg", oben: "WIE VIELE BETROFFEN?", unten: "WER STECKT DAHINTER?", untenAb: T.wer, notiz: "offene Fragen als Meme" },
  {
    typ: "eigen", komponente: "kette", ab: T.bv2, bis: T.hinweise,
    notiz: "Rückgriff Bühne: Zugang gesperrt, Mails an Betroffene",
    klaenge: [{ name: "whoosh", ab: T.bv2, laut: 0.28 }, { name: "stempel", ab: T.gesperrt, laut: 0.4 }, { name: "whoosh-weich", ab: T.betroffene + 0.3, laut: 0.3 }, { name: "piepen", ab: T.einemail, laut: 0.2 }],
  },
  { typ: "eigen", komponente: "zettelRuhe", ab: T.hinweise, bis: T.mit, notiz: "Rückgriff Zettel: kein Missbrauch bekannt", klaenge: [{ name: "ding", ab: T.missbrauch, laut: 0.28 }] },
  { typ: "eigen", komponente: "fakeMail", ab: T.mit, bis: T.dmFragt, notiz: "Nachgestellte Fake-Mail mit echten Daten", klaenge: [{ name: "whoosh", ab: T.mit, laut: 0.3 }, { name: "klick", ab: T.bestellnummer, laut: 0.3 }, { name: "klick", ab: T.betrag, laut: 0.3 }, { name: "stempel", ab: T.gefaelscht, laut: 0.4 }] },
  { typ: "eigen", komponente: "belegWarnung", ab: T.dmFragt, bis: T.oeffne, notiz: "Beleg: dm fragt niemals nach Passwörtern", klaenge: [{ name: "whoosh", ab: T.dmFragt, laut: 0.3 }] },
  { typ: "eigen", komponente: "tipp", ab: T.oeffne, bis: T.ich, notiz: "Tipp: Link nicht klicken, App oder Webseite selbst öffnen", klaenge: [{ name: "glitch", ab: T.oeffne + 0.3, laut: 0.2 }, { name: "klick", ab: T.app, laut: 0.4 }, { name: "tippen", ab: T.webseite, laut: 0.3 }] },
  { typ: "figur", ab: T.ich, bis: ENDE, bild: "reel-dm/figur-laptop.jpg", zoomVon: 1.0, zoomBis: 1.1, ursprung: "55% 40%", notiz: "Schluss: Detektiv prüft Mail – Ich bleibe dran" },
];
