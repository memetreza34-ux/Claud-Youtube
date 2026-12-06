import type { PlanInfo, Szene } from "../regie/typen";
import { BRUCH, ENDE, T } from "../szenen/reel10-webgo";

// Reel 10 – webgo: Angreifer hatten Transfercodes (9:16).
// Held: der Transfercode als Schlüssel. Eine durchgehende Bühne (Kundenakte · dein Haus = Domain · fremder Anbieter),
// zwischen den Bühnen-Abschnitten echte Belege (webgo, DENIC) und zwei nachgestellte Szenen (Rechnung, Portal, Kommentar).
export const INFO: PlanInfo = { titel: "Reel 10 – webgo Transfercode", format: "9:16", ende: ENDE };

export const PLAN: Szene[] = [
  {
    typ: "eigen", komponente: "buehne", ab: 0, bis: T.willkommen,
    notiz: "Hook: Haus mit Schild deine-firma.de, Schlüssel fällt ins Licht, Anhänger TRANSFERCODE, Schattenhand greift",
    stumm: true,
    atmo: { name: "spannung", laut: 0.1 },
    klaenge: [{ name: "whoosh-weich", ab: T.webseite, laut: 0.3 }, { name: "wucht", ab: T.wort + 0.4, laut: 0.4 }, { name: "ding", ab: T.transfercode, laut: 0.28 }, { name: "zischen", ab: T.warum - 0.2, laut: 0.25 }, { name: "einschlag", ab: T.gefaehrlich, laut: 0.35 }],
  },
  { typ: "eigen", komponente: "begruessung", ab: T.willkommen, bis: T.dritten - 0.2, stumm: true, notiz: "Noir-Intro" },
  {
    typ: "eigen", komponente: "buehne", ab: T.dritten - 0.2, bis: T.hamburger - 0.1,
    notiz: "Kalender 3 DEZ, Brecheisen an der Kundenakte (mit echtem webgo-Logo)",
    atmo: { name: "brummen", laut: 0.1 },
    klaenge: [{ name: "whoosh", ab: T.dritten - 0.2, laut: 0.28 }, { name: "tick", ab: T.dritten, laut: 0.35 }, { name: "schnipp", ab: T.unbefugte, laut: 0.3 }, { name: "einschlag", ab: T.zugriff + 0.1, laut: 0.4 }, { name: "alarm", ab: T.zugriff + 0.15, laut: 0.14 }],
  },
  { typ: "eigen", komponente: "webgoSeite", ab: T.hamburger - 0.1, bis: T.nicht - 0.05, notiz: "Echte webgo-Startseite (Logo, Warnhinweis), Ortsmarke Hamburg", klaenge: [{ name: "whoosh", ab: T.hamburger - 0.1, laut: 0.28 }, { name: "pop", ab: T.hamburger + 0.15, laut: 0.25 }] },
  {
    typ: "eigen", komponente: "buehne", ab: T.nicht - 0.05, bis: T.bemerkt,
    notiz: "Haus grün (Webseiten nicht betroffen), zurück zur Akte (Kundenverwaltung rot)",
    klaenge: [{ name: "whoosh-weich", ab: T.nicht, laut: 0.28 }, { name: "ding", ab: T.webseiten, laut: 0.3 }, { name: "glitch", ab: T.kundenverwaltung, laut: 0.22 }],
  },
  { typ: "eigen", komponente: "belegAngriff", ab: T.bemerkt, bis: T.dort, notiz: "Beleg webgo: 'Heute am 04.12.2026 mussten wir feststellen'", klaenge: [{ name: "whoosh", ab: T.bemerkt, laut: 0.3 }, { name: "tick", ab: T.naechsten, laut: 0.3 }] },
  {
    typ: "eigen", komponente: "buehne", ab: T.dort, bis: T.jetzt,
    notiz: "Schublade offen: NAME, ADRESSE, IBAN, RECHNUNG fliegen auf ihr Wort, der Schlüssel steigt leuchtend heraus",
    klaenge: [{ name: "papier", ab: T.namen - 0.1, laut: 0.3 }, { name: "papier", ab: T.adressen - 0.1, laut: 0.3 }, { name: "papier", ab: T.bank - 0.1, laut: 0.3 }, { name: "papier", ab: T.rechnungen - 0.1, laut: 0.3 }, { name: "riser", ab: T.einzelne - 0.4, laut: 0.25 }, { name: "ding", ab: T.codes1, laut: 0.32 }],
  },
  { typ: "memeZoom", ab: T.jetzt, bis: T.haken + 0.85, pose: "a-5-fluestern-geheimnisvoll.jpg", text: "DER HAKEN", notiz: "Wendepunkt angesagt" },
  {
    typ: "eigen", komponente: "buehne", ab: T.haken + 0.85, bis: T.punkt,
    notiz: "Schlüssel groß (= Transfercode), fliegt zum Haus, Schwenk zum neuen Anbieter, Schlüssel ins Schloss, Schild fliegt rüber",
    atmo: { name: "spannung", laut: 0.1 },
    klaenge: [{ name: "whoosh", ab: T.haken + 0.85, laut: 0.3 }, { name: "whoosh-weich", ab: T.schluessel, laut: 0.28 }, { name: "whoosh-weich", ab: T.neuen - 0.1, laut: 0.3 }, { name: "klick", ab: T.anbieter1 + 0.4, laut: 0.4 }, { name: "wucht", ab: T.holt + 0.2, laut: 0.4 }],
  },
  { typ: "eigen", komponente: "belegDenic", ab: T.punkt, bis: T.domainHat, notiz: "Beleg DENIC: Providerwechsel per AuthInfo; Stempel AUTHINFO = TRANSFERCODE auf 'Denic'", klaenge: [{ name: "whoosh", ab: T.punkt, laut: 0.3 }, { name: "stempel", ab: T.denic, laut: 0.38 }] },
  {
    typ: "eigen", komponente: "buehne", ab: T.domainHat, bis: T.codes3,
    notiz: "Weite: Webseite und Briefe wandern zum fremden Anbieter",
    klaenge: [{ name: "whoosh-weich", ab: T.webseite2, laut: 0.3 }, { name: "papier", ab: T.mails, laut: 0.3 }],
  },
  { typ: "eigen", komponente: "belegGesperrt", ab: T.codes3, bis: BRUCH, notiz: "Beleg webgo: Transfercodes deaktiviert", klaenge: [{ name: "whoosh", ab: T.codes3, laut: 0.3 }, { name: "klick", ab: T.deaktiviert, laut: 0.35 }] },
  {
    typ: "eigen", komponente: "buehne", ab: BRUCH, bis: T.gefaelschte - 0.3,
    reaktion: { pose: "b-kreuz-falsch.jpg", ab: T.gegen, bis: T.sperre - 0.15 },
    notiz: "Schlüssel bricht, Stempel DEAKTIVIERT, Schild kehrt heim, PIN neu, Haus grün; zurück zur Akte: Sperre schließt, Daten fliegen trotzdem davon",
    klaenge: [{ name: "einschlag", ab: BRUCH + 0.05, laut: 0.4 }, { name: "stempel", ab: BRUCH + 0.1, laut: 0.4 }, { name: "tippen", ab: T.zurueck - 0.4, laut: 0.25 }, { name: "ding", ab: T.zurueck, laut: 0.3 }, { name: "ding", ab: T.postfaecher, laut: 0.28 }, { name: "pop", ab: T.stand, laut: 0.22 }, { name: "whoosh", ab: T.gegen - 0.2, laut: 0.28 }, { name: "stempel-dumpf", ab: T.sperre, laut: 0.35 }, { name: "whoosh-weich", ab: T.sperre + 0.3, laut: 0.25 }],
  },
  { typ: "eigen", komponente: "rechnung", ab: T.gefaelschte - 0.3, bis: T.pruefe, notiz: "Nachgestellt: Rechnung mit echtem Namen und Domain, neue IBAN, Stempel GEFÄLSCHT", klaenge: [{ name: "papier", ab: T.gefaelschte, laut: 0.3 }, { name: "klick", ab: T.namen2, laut: 0.3 }, { name: "klick", ab: T.bestelldaten, laut: 0.3 }, { name: "stempel", ab: T.bestelldaten + 0.55, laut: 0.4 }] },
  { typ: "eigen", komponente: "portal", ab: T.pruefe, bis: T.bekommst, notiz: "Kundenportal selbst eintippen, Rechnungen dort prüfen", klaenge: [{ name: "whoosh", ab: T.pruefe, laut: 0.28 }, { name: "tippen", ab: T.kundenportal - 0.5, laut: 0.3 }, { name: "ding", ab: T.kundenportal + 0.6, laut: 0.3 }] },
  { typ: "eigen", komponente: "belegTransfercode", ab: T.bekommst, bis: T.melde - 0.1, notiz: "Beleg webgo: 'Erhalten Sie einen Transfercode, obwohl …'", klaenge: [{ name: "whoosh", ab: T.bekommst, laut: 0.3 }] },
  { typ: "meme", ab: T.melde - 0.1, bis: T.vertrags, pose: "a-3-warnung-fingerzeig.jpg", oben: "CODE NIE BESTELLT?", unten: "SOFORT MELDEN", untenAb: T.melde + 0.5, notiz: "Regel als Meme" },
  { typ: "eigen", komponente: "kommentar", ab: T.vertrags, bis: T.ich, notiz: "Vertragskommentar mit Passwort, wird geändert; Dienste werden grün", klaenge: [{ name: "whoosh", ab: T.vertrags, laut: 0.28 }, { name: "glitch", ab: T.passwoerter, laut: 0.2 }, { name: "tippen", ab: T.aendere, laut: 0.3 }, { name: "ding", ab: T.dienst - 0.25, laut: 0.25 }, { name: "ding", ab: T.dienst + 0.05, laut: 0.25 }, { name: "ding", ab: T.dienst + 0.35, laut: 0.25 }] },
  { typ: "figur", ab: T.ich, bis: ENDE, bild: "posen/a-22-taschenlampe-im-dunkeln.jpg", zoomVon: 1.0, zoomBis: 1.1, ursprung: "50% 40%", notiz: "Schluss: Ich bleibe dran" },
];
