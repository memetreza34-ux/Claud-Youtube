import { BELEG, FIGUR, type Inhalt, type PlanInfo, type Szene } from "./typen";

// Was zeigt eine Szene? Erst `zeigt`, sonst aus dem Baustein-Typ und – bei „eigen“ – aus der notiz gelesen.
// Seit Reel 12 sind fast alle Szenen „eigen“; ohne das hier sah der Prüfer weder Figur noch Belege (Reel 18: „88 s ohne Figur“).
const AUS_NOTIZ: [Inhalt, RegExp][] = [
  ["figur", /\bFigur|Begrüßung|Taschenlampe|Strichermittler|Ich bleibe dran|\bMeme/i],
  ["beleg", /Beleg|Primärquelle|Startseite|Webseite|Pressemitteilung|\bVZ\b|\b[\w-]+\.(de|nrw|com|org)\b/i],
  ["foto", /Foto|Polaroid|Porträt|Archivbild|Symbolbild/i],
  ["held", /\bHeld/],
  ["hoehepunkt", /Höhepunkt/i],
];
export const inhalte = (s: Szene): Set<Inhalt> => {
  if (s.zeigt) return new Set(s.zeigt);
  const m = new Set<Inhalt>();
  if (FIGUR.includes(s.typ)) m.add("figur"); // Reaktionen zählen mit ihrer eigenen Zeit (unten)
  if (BELEG.includes(s.typ)) m.add("beleg");
  if (s.typ === "foto3d" || s.typ === "ausschnitte") m.add("foto");
  if (s.typ === "eigen" && s.notiz) AUS_NOTIZ.forEach(([k, re]) => re.test(s.notiz!) && m.add(k));
  return m;
};

// Prüft einen Szenenplan auf die Regie-Regeln (planung/regie-system.md).
// FEHLER = nur technische Probleme (Lücken, Überlappung, zu früh zu Ende).
// HINWEIS = Denkanstoß, keine Grenze: Jede Szene soll so gut wie möglich sein (Arman, 28.11.2026).
export type Befund = { stufe: "FEHLER" | "HINWEIS"; zeit: number; text: string };

export const pruefePlan = (plan: Szene[], info: PlanInfo): Befund[] => {
  const b: Befund[] = [];
  const kurz = info.format === "9:16";
  const p = [...plan].sort((x, y) => x.ab - y.ab);
  const add = (stufe: Befund["stufe"], zeit: number, text: string) => b.push({ stufe, zeit: Math.round(zeit * 10) / 10, text });
  if (!p.length) return [{ stufe: "FEHLER", zeit: 0, text: "Plan ist leer" }];

  // 1. Lücken und Überlappungen
  if (p[0].ab > 0.05) add("FEHLER", 0, `Lücke am Anfang bis ${p[0].ab} s`);
  for (let i = 1; i < p.length; i++) {
    const d = p[i].ab - p[i - 1].bis;
    if (d > 0.05) add("FEHLER", p[i - 1].bis, `Lücke von ${d.toFixed(2)} s`);
    if (d < -0.05) add("FEHLER", p[i].ab, `Szenen überlappen (${(-d).toFixed(2)} s)`);
  }
  if (p[p.length - 1].bis < info.ende - 0.05) add("FEHLER", p[p.length - 1].bis, `Plan endet vor dem Ton (${info.ende} s)`);
  p.forEach((sz) => {
    if (sz.bis - sz.ab > 6 && !sz.klaenge?.length && !sz.atmo)
      add("HINWEIS", sz.ab, `${(sz.bis - sz.ab).toFixed(1)} s ohne eigenen Klang – gibt es ein Ereignis/Wort, das man hören sollte (klaenge/atmo)?`);
  });

  // 2. Dauer pro Szene
  const [min, max] = kurz ? [1.5, 7] : [2.5, 10];
  const maxEigen = kurz ? 14 : 25; // eigene Szenen tragen mehrere Zustände – die misst tools/neuigkeit.py
  p.forEach((s) => {
    const d = s.bis - s.ab;
    const begruessung = /Begrüßung/i.test(s.notiz ?? "") || (s.typ === "eigen" && s.komponente === "begruessung"); // soll kurz sein
    if (d < min && !begruessung) add("HINWEIS", s.ab, `${s.typ}: nur ${d.toFixed(1)} s – zu kurz zum Erfassen`);
    if (s.typ === "eigen") {
      if (d > maxEigen) add("HINWEIS", s.ab, `eigen „${s.komponente}“: ${d.toFixed(1)} s – teilen? Mindestens einen Zustand pro ${kurz ? "2,5" : "4"} s einplanen (neuigkeit.py)`);
    } else if (d > max) add("HINWEIS", s.ab, `${s.typ}: ${d.toFixed(1)} s – zu lang, teilen oder zweite Szene einbauen`);
  });

  // 3. Abwechslung
  for (let i = 1; i < p.length; i++) {
    if (p[i].typ === p[i - 1].typ && p[i].typ !== "eigen") add("HINWEIS", p[i].ab, `zweimal hintereinander „${p[i].typ}“ – ist das wirklich die beste Darstellung?`);
  }
  for (let i = 0; i + 5 <= p.length; i++) {
    const zaehl: Record<string, number> = {};
    p.slice(i, i + 5).forEach((s) => (zaehl[s.typ] = (zaehl[s.typ] ?? 0) + 1));
    Object.entries(zaehl).forEach(([t, n]) => {
      if (n >= 3 && t !== "eigen") add("HINWEIS", p[i].ab, `„${t}“ ${n}× in fünf Szenen – mehr mischen`);
    });
  }
  let belegFolge = 0;
  p.forEach((s) => {
    belegFolge = BELEG.includes(s.typ) ? belegFolge + 1 : 0;
    if (belegFolge === 3) add("HINWEIS", s.ab, "drei Belege hintereinander – Erklärung oder Figur dazwischen");
  });
  const typen = new Set(p.map((s) => s.typ));
  const minTypen = kurz ? 5 : 8;
  const meistEigen = p.filter((s) => s.typ === "eigen").length > p.length / 2; // dann sagt die Typen-Zahl nichts
  if (!meistEigen && typen.size < minTypen) add("HINWEIS", 0, `nur ${typen.size} verschiedene Darstellungsarten – reicht die Vielfalt für dieses Video?`);

  // 4. Hook: nie mit stehender Figur anfangen
  if (p[0].typ === "figur") add("HINWEIS", 0, "Video beginnt mit Figur-Bild – Hook sollte die Sache selbst zeigen");

  // 5. Figur, Belege und echte Fotos regelmäßig (auch in eigenen Szenen, siehe inhalte())
  const inh = p.map((s) => ({ s, m: inhalte(s) }));
  const zeitenVon = (k: Inhalt) => inh.filter((x) => x.m.has(k)).map((x) => x.s.ab);
  const figurZeiten = zeitenVon("figur").concat(p.filter((s) => s.reaktion).map((s) => s.reaktion!.ab));
  const belegZeiten = zeitenVon("beleg");
  const abstand = (zeiten: number[], grenze: number, was: string) => {
    const z = [0, ...zeiten.sort((x, y) => x - y), info.ende];
    for (let i = 1; i < z.length; i++) if (z[i] - z[i - 1] > grenze) add("HINWEIS", z[i - 1], `${Math.round(z[i] - z[i - 1])} s ohne ${was}`);
  };
  abstand(figurZeiten, kurz ? 25 : 60, "Figur/Meme/Reaktion");
  abstand(belegZeiten, kurz ? 40 : 90, "echten Beleg");
  if (!zeitenVon("foto").length)
    add("HINWEIS", 0, "kein echtes Foto (Ort, Person, Firma) geplant – Arman will echte Bilder, nicht nur Grafik (Reel 10, 14)");

  // 6. Höhepunkt von Anfang an planen (Tagebuch: Reels 10, 12, 13, 18 brauchten dafür 2–3 Kritiker-Runden)
  const hoehe = inh.filter((x) => x.m.has("hoehepunkt")).map((x) => x.s);
  if (!hoehe.length) add("HINWEIS", 0, "kein Höhepunkt markiert (notiz „Höhepunkt: …“ oder zeigt: [\"hoehepunkt\"]) – welcher Satz löst die Hook-Frage auf? Er bekommt eine eigene Szene");
  if (hoehe.length > 1) add("HINWEIS", hoehe[1].ab, `${hoehe.length} Höhepunkte markiert – genau einer bekommt die große Bühne`);
  hoehe.slice(0, 1).forEach((h) => {
    if (h.bis - h.ab < (kurz ? 3 : 5)) add("HINWEIS", h.ab, `Höhepunkt nur ${(h.bis - h.ab).toFixed(1)} s – der wichtigste Moment bekommt mehr Zeit, nicht weniger`);
    if (h.ab < info.ende * 0.3) add("HINWEIS", h.ab, "Höhepunkt im ersten Drittel – trägt der Rest danach noch?");
  });

  // 7. Held nicht überstrapazieren (Reel 18: Nachbau-Held zu oft → höchstens 4 Auftritte, sonst im echten Bild bleiben)
  const held = inh.filter((x) => x.m.has("held")).length;
  if (held > 4) add("HINWEIS", 0, `Held in ${held} Szenen – höchstens 4 Auftritte, sonst Requisiten aufs echte Foto pinnen`);

  return b.sort((x, y) => x.zeit - y.zeit);
};
