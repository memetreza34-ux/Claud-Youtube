import type { PlanInfo, Szene } from "../regie/typen";
import { Z } from "../video03-zeiten";

// Video 03 – Der Bankbrief mit dem QR-Code (16:9, ca. 8 Min.).
// Held 1: der Brief (Hook → Ablauf → Falle 1). Held 2: das Handy (Anruf → App-Freigabe → Rückgriff bei der Haftung).
// Aufbau nach langvideo-regeln.md: Ablauf → „es geht noch weiter“ → zentrale Frage → drei Fallen → Wendung (Haftung) → Appell.
export const INFO: PlanInfo = { titel: "Video 03 – QR-Bankbrief", format: "16:9", ende: Z.ende + 0.6 };

export const PLAN: Szene[] = [
  /* ── Hook ── */
  {
    typ: "eigen", komponente: "briefHook", ab: 0, bis: Z.tag,
    notiz: "Hook: der Brief steigt ab Bild 1 aus dem Umschlag, Ort/Datum tippt sich, Handy scannt auf „scannt“",
    stumm: true, atmo: { name: "spannung", laut: 0.1 },
    klaenge: [{ name: "papier", ab: 0.1, laut: 0.4 }, { name: "klick", ab: Z.scannt, laut: 0.35 }, { name: "piepen", ab: Z.scannt + 0.6, laut: 0.2 }],
  },
  {
    typ: "eigen", komponente: "tuerHook", ab: Z.tag, bis: Z.sechsstellig,
    notiz: "Tür geht auf, Silhouette, Karte fliegt in die Hand",
    klaenge: [{ name: "whoosh-weich", ab: Z.fremder - 0.3, laut: 0.3 }, { name: "papier", ab: Z.kreditkarte, laut: 0.35 }],
  },
  { typ: "eigen", komponente: "kontoHook", ab: Z.sechsstellig, bis: Z.wie, notiz: "Kontostand stürzt", klaenge: [{ name: "einschlag", ab: Z.sechsstellig, laut: 0.45 }, { name: "kasse", ab: Z.sechsstellig + 0.2, laut: 0.25 }] },
  { typ: "memeZoom", ab: Z.wie, bis: Z.willkommen, pose: "b-schockiert-mund.jpg", notiz: "Figur reagiert auf die Hook-Frage", klaenge: [{ name: "einschlag", ab: Z.wie + 0.2, laut: 0.3 }] },
  { typ: "eigen", komponente: "begruessung", ab: Z.willkommen, bis: Z.fangen, stumm: true, notiz: "Begrüßung" },

  /* ── Kapitel 1: Der Brief ── */
  { typ: "foto3d", ab: Z.fangen, bis: Z.polizei, bild: "video-03/muelheim.jpg", tiefe: "video-03/muelheim-tiefe.png", bewegung: "rein", staerke: 0.22, hell: 0.75, titel: "Mülheim an der Ruhr", kapitel: { nr: "1", text: "DER BRIEF" }, notiz: "Schauplatz (Symbolbild)" },
  { typ: "artikel", ab: Z.polizei, bis: Z.halb, bild: "video-03/beleg-essen-brief.png", quelle: "Polizei Essen, 18.11.2026", fokusY: 0.33, verhaeltnis: 2200 / 1520, notiz: "Beleg: Polizei Essen, QR-Code-Satz markiert" },
  {
    typ: "eigen", komponente: "briefAblauf", ab: Z.halb, bis: Z.halbe,
    notiz: "Brief: Arbeitsstelle markiert, Sperre rot unterstrichen, QR pulst, Handy scannt, Fake-Seite füllt sich",
    atmo: { name: "raum", laut: 0.1 },
    klaenge: [{ name: "papier", ab: Z.halb, laut: 0.35 }, { name: "klick", ab: Z.arbeitsstelle, laut: 0.3 }, { name: "zischen", ab: Z.gesperrt, laut: 0.25 }, { name: "ding", ab: Z.aufgedruckt, laut: 0.28 }, { name: "klick", ab: Z.scannt2, laut: 0.35 }, { name: "tippen", ab: Z.daten, laut: 0.3 }],
  },

  /* ── Kapitel 2: Der Anruf ── */
  {
    typ: "eigen", komponente: "anrufMuelheim", ab: Z.halbe, bis: Z.naechsten, kapitel: { nr: "2", text: "DER ANRUF" },
    notiz: "Handy klingelt, angeblicher Bankmitarbeiter, Sätze als Blasen (nachgestellt)",
    klaenge: [{ name: "piepen", ab: Z.klingelt, laut: 0.25 }, { name: "piepen", ab: Z.klingelt + 0.9, laut: 0.25 }, { name: "klick", ab: Z.apparat, laut: 0.3 }, { name: "alarm", ab: Z.illegale, laut: 0.15 }, { name: "pop", ab: Z.neue, laut: 0.25 }, { name: "pop", ab: Z.alte, laut: 0.25 }],
  },
  {
    typ: "eigen", komponente: "tuerKurier", ab: Z.naechsten, bis: Z.weitere,
    notiz: "Rückgriff Tür: Kurier nimmt Karte und PIN",
    atmo: { name: "brummen", laut: 0.08 },
    klaenge: [{ name: "whoosh-weich", ab: Z.haustuer - 0.4, laut: 0.3 }, { name: "papier", ab: Z.uebergibt, laut: 0.35 }, { name: "papier", ab: Z.pin, laut: 0.3 }],
  },
  {
    typ: "eigen", komponente: "anrufWeitere", ab: Z.weitere, bis: Z.konto,
    notiz: "Weitere Karten abgefragt, Figur wird misstrauisch, legt auf",
    reaktion: { pose: "a-2-nachdenklich-kinn-halten.jpg", ab: Z.misstrauisch - 0.1, bis: Z.ruft },
    klaenge: [{ name: "pop", ab: Z.weitere, laut: 0.25 }, { name: "klick", ab: Z.fliegt, laut: 0.3 }, { name: "einschlag", ab: Z.spaet, laut: 0.35 }],
  },
  { typ: "artikel", ab: Z.konto, bis: Z.mindestens, bild: "video-03/beleg-essen-summe.png", quelle: "Polizei Essen, 18.11.2026", fokusY: 0.36, verhaeltnis: 2200 / 1520, notiz: "Beleg: niedrige sechsstellige Summe" },
  { typ: "eigen", komponente: "kontoMindestens", ab: Z.mindestens, bis: Z.weiter, notiz: "Rückgriff Kontostand: mindestens 100.000 €", klaenge: [{ name: "kasse", ab: Z.mindestens, laut: 0.3 }] },

  /* ── Kapitel 3: Die Masche (Euskirchen) ── */
  {
    typ: "pinnwand", ab: Z.weiter, bis: Z.fall, kapitel: { nr: "3", text: "DIE MASCHE" },
    elemente: [
      { ab: Z.weiter + 0.2, x: 0.27, y: 0.42, breite: 0.36, bild: "video-03/beleg-essen-summe.png", verhaeltnis: 2200 / 1520, drehung: -4, ausschnittY: 0.35 },
      { ab: Z.weiter + 0.7, x: 0.25, y: 0.82, breite: 0.17, zettel: "Mülheim 16.11." },
      { ab: Z.euskirchen, x: 0.72, y: 0.42, breite: 0.36, bild: "video-03/beleg-eus-nummer.png", verhaeltnis: 2200 / 1520, drehung: 3, ausschnittY: 0.45 },
      { ab: Z.euskirchen + 0.4, x: 0.74, y: 0.82, breite: 0.17, zettel: "Euskirchen 27.11." },
    ],
    faeden: [[0, 2, Z.euskirchen + 0.7], [1, 3, Z.euskirchen + 0.9]],
    notiz: "Kein Einzelfall: zweiter Fall kommt an die Wand, roter Faden",
    klaenge: [{ name: "papier", ab: Z.weiter + 0.2, laut: 0.3 }, { name: "papier", ab: Z.euskirchen, laut: 0.35 }],
  },
  { typ: "artikel", ab: Z.fall, bis: Z.anruf, bild: "video-03/beleg-eus-nummer.png", quelle: "Polizei Euskirchen, 27.11.2026", fokusY: 0.5, verhaeltnis: 2200 / 1520, notiz: "Beleg: echte Banknummer im Display" },
  {
    typ: "eigen", komponente: "anrufEuskirchen", ab: Z.anruf, bis: Z.erzaehlt,
    notiz: "Rückgriff Handy: echte Nummer leuchtet orange",
    reaktion: { pose: "b-lauschen.jpg", ab: Z.akzentfrei + 0.2, bis: Z.erzaehlt },
    klaenge: [{ name: "piepen", ab: Z.anruf, laut: 0.25 }, { name: "ding", ab: Z.echte, laut: 0.3 }, { name: "klick", ab: Z.akzentfrei, laut: 0.3 }],
  },
  {
    typ: "eigen", komponente: "appFalle", ab: Z.erzaehlt, bis: Z.nichtgehackt,
    notiz: "Die Freigabe-Falle: zwei verdächtige Überweisungen, Freigeben-Knopf, Geld fliegt zum Totenkopf",
    atmo: { name: "spannung", laut: 0.1 },
    klaenge: [{ name: "pop", ab: Z.zehntausend, laut: 0.3 }, { name: "pop", ab: Z.zweitausend, laut: 0.3 }, { name: "stempel-dumpf", ab: Z.zurueckgehalten, laut: 0.3 }, { name: "whoosh", ab: Z.erscheint, laut: 0.3 }, { name: "klick", ab: Z.tatsaechlich, laut: 0.4 }, { name: "glitch", ab: Z.gegenteil, laut: 0.25 }, { name: "kasse", ab: Z.gegenteil + 0.3, laut: 0.3 }],
  },
  {
    typ: "artikel", ab: Z.nichtgehackt, bis: Z.frage, bild: "video-03/beleg-eus-storno.png", quelle: "Polizei Euskirchen, 27.11.2026", fokusY: 0.42, verhaeltnis: 2200 / 1520,
    reaktion: { pose: "b-facepalm.jpg", ab: Z.selbst - 0.2, bis: Z.frage },
    notiz: "Beleg: „damit das System sie anschließend stornieren könne“",
  },

  /* ── Kapitel 4: Drei Fallen ── */
  { typ: "memeZoom", ab: Z.frage, bis: Z.drei, pose: "a-2-nachdenklich-kinn-halten.jpg", kapitel: { nr: "4", text: "DREI FALLEN" }, notiz: "zentrale Frage" },
  { typ: "eigen", komponente: "dreiFallen", ab: Z.drei, bis: Z.erste, notiz: "Papier, Code, Daten – drehen sich zu „Falle“", klaenge: [{ name: "pop", ab: Z.drei, laut: 0.25 }, { name: "pop", ab: Z.drei + 0.35, laut: 0.25 }, { name: "pop", ab: Z.drei + 0.7, laut: 0.25 }, { name: "stempel", ab: Z.falle, laut: 0.35 }] },
  { typ: "meme", ab: Z.erste, bis: Z.post, pose: "b-daumen-hoch-lachen.jpg", oben: "E-MAIL VON DER BANK? NIEMALS.", unten: "BRIEF VON DER BANK? KLAR, SCANN ICH!", untenAb: Z.brief2, notiz: "Falle 1: Papier wirkt vertrauenswürdig", klaenge: [{ name: "pop", ab: Z.brief2, laut: 0.3 }] },
  { typ: "eigen", komponente: "briefEinschreiben", ab: Z.post, bis: Z.ersten, notiz: "Rückgriff Brief: Einschreiben-Stempel", klaenge: [{ name: "papier", ab: Z.post, laut: 0.3 }, { name: "stempel", ab: Z.einschreiben, laut: 0.45 }] },
  { typ: "artikel", ab: Z.ersten, bis: Z.commerzbank, bild: "video-03/beleg-vz-einschreiben.png", quelle: "Verbraucherzentrale, Stand 26.11.2026", fokusY: 0.4, verhaeltnis: 2200 / 1520, notiz: "Beleg: Einschreiben, erste Briefe Ende August 2024" },
  { typ: "eigen", komponente: "briefMuenchen", ab: Z.commerzbank, bis: Z.zweite, notiz: "München-Brief, Stempel „gar kein Kunde“", reaktion: { pose: "a-7-achselzucken-ratlos.jpg", ab: Z.keinkonto + 0.3, bis: Z.zweite }, klaenge: [{ name: "stempel", ab: Z.keinkonto, laut: 0.45 }] },
  {
    typ: "eigen", komponente: "url", ab: Z.zweite, bis: Z.adresse - 1.8,
    notiz: "Falle 2: Link lesbar, QR-Code nicht; dann der Code allein, Quishing",
    klaenge: [{ name: "pop", ab: Z.link, laut: 0.3 }, { name: "pop", ab: Z.nicht - 0.9, laut: 0.3 }, { name: "whoosh-weich", ab: Z.muster, laut: 0.25 }, { name: "ding", ab: Z.sofort, laut: 0.25 }, { name: "pop", ab: Z.kwisching, laut: 0.3 }],
  },
  { typ: "artikel", ab: Z.adresse - 1.8, bis: Z.begann - 0.1, bild: "video-03/beleg-vz-bindestrich.png", quelle: "Verbraucherzentrale NRW, Phishing-Radar", fokusY: 0.3, verhaeltnis: 2200 / 1520, notiz: "Beleg: echte Aufnahme der falschen Adresse (Fall München)" },
  {
    typ: "eigen", komponente: "url2", ab: Z.begann - 0.1, bis: Z.dritte,
    notiz: "Adresse groß: Bindestrich statt Schrägstrich",
    klaenge: [{ name: "tippen", ab: Z.begann, laut: 0.3 }, { name: "einschlag", ab: Z.bindestrich, laut: 0.35 }, { name: "glitch", ab: Z.andere, laut: 0.2 }],
  },
  {
    typ: "eigen", komponente: "datenKette", ab: Z.dritte, bis: Z.nummer,
    notiz: "Falle 3: Daten wandern von der Fake-Seite zum Täter, dann klingelt das Handy",
    reaktion: { pose: "b-gluehbirne-idee.jpg", ab: Z.trick - 0.1, bis: Z.vorbereitung + 1.2 },
    klaenge: [{ name: "whoosh-weich", ab: Z.name, laut: 0.25 }, { name: "whoosh-weich", ab: Z.geburtsdatum, laut: 0.25 }, { name: "whoosh-weich", ab: Z.adresse2, laut: 0.25 }, { name: "whoosh-weich", ab: Z.telefonnummer, laut: 0.25 }, { name: "piepen", ab: Z.anruf2, laut: 0.25 }],
  },
  {
    typ: "eigen", komponente: "spoof", ab: Z.nummer, bis: Z.dezember,
    notiz: "Rufnummer flackert: fremd → Bank",
    klaenge: [{ name: "glitch", ab: Z.faelschen, laut: 0.25 }],
  },
  { typ: "artikel", ab: Z.dezember, bis: Z.trotzdem, bild: "video-03/beleg-bnetza.png", quelle: "Bundesnetzagentur, 29.11.2022", fokusY: 0.22, verhaeltnis: 2200 / 1520, notiz: "Beleg: keine deutschen Rufnummern aus ausländischen Netzen" },
  { typ: "eigen", komponente: "spoofEcht", ab: Z.trotzdem, bis: Z.telekom, notiz: "Rückgriff: echte Nummer trotzdem im Display", klaenge: [{ name: "ding", ab: Z.trotzdem + 0.5, laut: 0.3 }] },
  { typ: "meme", ab: Z.telekom, bis: Z.wendung, pose: "a-3-warnung-fingerzeig.jpg", oben: "VERTRAU NICHT DER NUMMER", unten: "LEG AUF. RUF SELBST AN.", untenAb: Z.leg, notiz: "Rat der Telekom als Merksatz" },

  /* ── Kapitel 5: Wer zahlt? ── */
  {
    typ: "eigen", komponente: "waage", ab: Z.wendung, bis: Z.beispiel, kapitel: { nr: "5", text: "WER ZAHLT?" },
    notiz: "Waage Kunde gegen Bank: Handy mit Freigabe fällt auf die Kundenseite, Stempel, Richterhammer",
    atmo: { name: "spannung", laut: 0.08 },
    klaenge: [{ name: "whoosh", ab: Z.problem, laut: 0.3 }, { name: "einschlag", ab: Z.problem + 0.55, laut: 0.4 }, { name: "stempel", ab: Z.fahrlaessig, laut: 0.45 }, { name: "stempel-dumpf", ab: Z.gericht + 0.2, laut: 0.45 }],
  },
  {
    typ: "akte", ab: Z.beispiel, bis: Z.zahlen + 1.0, aktenzeichen: "3 U 3/23", titel: "OLG Frankfurt, 06.12.2023",
    zeilen: [{ text: "SMS-Link geöffnet" }, { text: "Anruf: falscher Bankmitarbeiter" }, { text: "3 Aufträge bestätigt (laut Gericht)" }, { text: "Echtzeit-Überweisung: 49.999,99 €" }, { text: "Urteil: grob fahrlässig" }],
    stempel: { text: "BANK MUSS NICHT ZAHLEN", ab: Z.zahlen },
    lupe: { ab: Z.drei2 - 0.3, bis: Z.fuenfzig + 1.0, zeile: 2 },
    notiz: "Fallakte zum Urteil",
    atmo: { name: "spannung", laut: 0.08 },
    klaenge: [{ name: "papier", ab: Z.beispiel, laut: 0.3 }, { name: "klick", ab: Z.sms, laut: 0.25 }, { name: "kasse", ab: Z.fuenfzig, laut: 0.25 }, { name: "stempel", ab: Z.zahlen, laut: 0.45 }],
  },
  {
    typ: "artikel", ab: Z.zahlen + 1.0, bis: Z.pauschal - 2.2, bild: "video-03/beleg-olg.png", quelle: "vzbv-Urteilsdatenbank: OLG Frankfurt, 3 U 3/23", fokusY: 0.45, verhaeltnis: 2200 / 1520,
    reaktion: { pose: "b-mind-blown.jpg", ab: Z.rechtsanwalt + 0.4, bis: Z.verbraucherzentrale + 0.4 },
    notiz: "Beleg: Rechtsanwalt und Steuerberater",
  },
  { typ: "eigen", komponente: "zitate", ab: Z.pauschal - 2.2, bis: Z.frag, notiz: "Echte Zitate vzbv, Schlüsselwörter markiert", atmo: { name: "raum", laut: 0.08 }, klaenge: [{ name: "papier", ab: Z.pauschal - 2.0, laut: 0.3 }, { name: "papier", ab: Z.erkennen - 0.9, laut: 0.3 }] },

  /* ── Kapitel 6: So schützt du dich ── */
  { typ: "memeZoom", ab: Z.frag, bis: Z.regeln, pose: "b-zeigt-auf-dich.jpg", kapitel: { nr: "6", text: "SO SCHÜTZT DU DICH" }, notiz: "Direkte Frage an den Zuschauer" },
  {
    typ: "eigen", komponente: "regelnHeld", ab: Z.regeln, bis: Z.falls - 0.2,
    notiz: "Vier Regeln, jede mit ihrem Helden (QR durchgestrichen, Knopf wird rot, Kartenrückseite, Hand stoppt)",
    klaenge: [{ name: "pop", ab: Z.erstens, laut: 0.3 }, { name: "zischen", ab: Z.erstens + 0.9, laut: 0.25 }, { name: "pop", ab: Z.zweitens, laut: 0.3 }, { name: "einschlag", ab: Z.niemals, laut: 0.3 }, { name: "pop", ab: Z.drittens, laut: 0.3 }, { name: "papier", ab: Z.drittens + 0.2, laut: 0.25 }, { name: "pop", ab: Z.viertens, laut: 0.3 }, { name: "stempel-dumpf", ab: Z.viertens + 0.9, laut: 0.3 }],
  },
  {
    typ: "eigen", komponente: "regeln", ab: Z.falls - 0.2, bis: Z.schick,
    notiz: "Zusammenfassung der vier Regeln + Notfall-Liste",
    klaenge: [{ name: "whoosh", ab: Z.falls, laut: 0.3 }, { name: "ding", ab: Z.sperren, laut: 0.25 }, { name: "ding", ab: Z.zurueckrufen, laut: 0.25 }, { name: "ding", ab: Z.polizei2, laut: 0.25 }, { name: "ding", ab: Z.aufheben, laut: 0.25 }],
  },
  { typ: "figur", ab: Z.schick, bis: Z.ende + 0.6, bild: "posen/b-salutieren.jpg", zoomVon: 1.0, zoomBis: 1.1, ursprung: "50% 35%", notiz: "Schluss: Video teilen, Ich bleibe dran", atmo: { name: "spannung", laut: 0.08 }, klaenge: [{ name: "ding", ab: Z.bleibe, laut: 0.3 }] },
];
