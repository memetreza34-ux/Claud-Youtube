import type { Szene, SzenenTyp } from "./typen";

// Technische Prüfung eines Szenenplans: Kann dieser Plan jedes Bild des Videos zeigen?
// Nur harte Fehler, keine Gestaltung (die steht in pruefen.ts). Läuft vor der Produktion
// (tools/regie-pruefen.mjs, tools/pruefen.py) und einmal je Plan beim Rendern (Regie.tsx).
//
// Geprüft wird Bild für Bild mit derselben Regel wie im Renderer (ab ≤ Bild/fps < bis). Rundungsreste
// zwischen zwei Szenen, in die kein Bild fällt, sind darum kein Fehler – eine echte 1-Bild-Lücke schon.

export type PlanFehler = { zeit: number; text: string };

export type PlanUmfang = {
  fps: number;
  bilder?: number; // Länge der Komposition in Bildern; fehlt sie, zählt nur der Plan selbst
  eigene?: string[]; // Namen aus eigeneSzenen; fehlt die Angabe, wird die Registrierung nicht geprüft
  istIcon?: (name: string) => boolean; // Lucide-Name bekannt?
};

// Record statt Liste: Kommt ein Szenentyp dazu, verlangt TypeScript hier einen Eintrag.
const PFLICHT: Record<SzenenTyp, string[]> = {
  artikel: ["bild", "quelle"],
  browser: ["bild", "bildHoehe", "url"],
  pinnwand: ["elemente"],
  bauplan: ["knoten", "linien"],
  meme: ["pose"],
  memeZwei: ["nein", "ja"],
  memeStufen: ["stufen"],
  memeErwartung: ["erwartung", "realitaet"],
  memeChaos: ["pose"],
  memeZoom: ["pose"],
  chat: ["titel", "nachrichten"],
  terminal: ["zeilen"],
  akte: ["aktenzeichen", "titel", "zeilen"],
  karte: ["mitte", "massstab", "orte"],
  figur: ["bild"],
  zahl: ["wert", "label"],
  foto3d: ["bild", "tiefe"],
  ausschnitte: ["elemente"],
  wortSchnitt: ["belege"],
  eigen: ["komponente"],
};
const DARF_LEER_SEIN = new Set(["linien"]);
const ZEITFELDER = new Set(["ab", "bis", "untenAb", "alarmAb", "rotAb"]);

export const szeneBei = (plan: Szene[], s: number): Szene | undefined => plan.find((p) => s >= p.ab && s < p.bis);

const leer = (w: unknown) => w === undefined || w === null || w === "" || (typeof w === "number" && !Number.isFinite(w));

const kaputteZeiten = (wert: unknown, pfad: string): string[] => {
  if (Array.isArray(wert)) return wert.flatMap((w, i) => kaputteZeiten(w, `${pfad}[${i}]`));
  if (typeof wert === "number") return Number.isFinite(wert) ? [] : [`${pfad} = ${wert}`];
  if (!wert || typeof wert !== "object") return [];
  return Object.entries(wert).flatMap(([k, w]) =>
    ZEITFELDER.has(k) && w !== undefined && !(typeof w === "number" && Number.isFinite(w) && w >= 0) ? [`${pfad}.${k} = ${String(w)}`] : kaputteZeiten(w, `${pfad}.${k}`),
  );
};

const inhaltsFehler = (sz: Szene, u: PlanUmfang): string[] => {
  const pflicht = PFLICHT[sz.typ];
  if (!pflicht) return [`unbekannter Szenentyp „${String(sz.typ)}“`];
  const felder = sz as unknown as Record<string, unknown>;
  const f = pflicht.filter((k) => leer(felder[k])).map((k) => `Pflichtangabe „${k}“ fehlt`);
  pflicht.forEach((k) => {
    if (Array.isArray(felder[k]) && !(felder[k] as unknown[]).length && !DARF_LEER_SEIN.has(k)) f.push(`„${k}“ ist leer`);
  });
  if (f.length) return f; // Folgefehler vermeiden
  f.push(...kaputteZeiten(sz, sz.typ).map((t) => `ungültiger Zahlenwert: ${t}`));
  if (sz.reaktion && !(sz.reaktion.bis > sz.reaktion.ab)) f.push("Reaktion endet nicht nach ihrem Anfang");
  if (sz.typ === "eigen" && u.eigene && !u.eigene.includes(sz.komponente)) f.push(`eigene Szene „${sz.komponente}“ ist nicht in eigeneSzenen eingetragen`);
  if (sz.typ === "bauplan") {
    const ids = sz.knoten.map((k) => k.id);
    sz.linien.forEach((l) => [l.von, l.nach].forEach((id) => (ids.includes(id) ? null : f.push(`Linie verweist auf unbekannten Knoten „${id}“`))));
    if (u.istIcon) sz.knoten.forEach((k) => (u.istIcon!(k.icon) ? null : f.push(`Icon „${k.icon}“ gibt es nicht`)));
  }
  const verweis = (was: string, i: number, n: number) => (Number.isInteger(i) && i >= 0 && i < n ? null : f.push(`${was} verweist auf Nr. ${i}, es gibt nur ${n}`));
  if (sz.typ === "karte") (sz.routen ?? []).forEach((r) => [r.von, r.nach].forEach((i) => verweis("Route", i, sz.orte.length)));
  if (sz.typ === "pinnwand") {
    (sz.faeden ?? []).forEach(([a, b]) => [a, b].forEach((i) => verweis("Faden", i, sz.elemente.length)));
    (sz.fokus ?? []).forEach(([, i]) => (i === null ? null : verweis("Fokus", i, sz.elemente.length)));
  }
  return f;
};

const name = (p: Szene) => (p.typ === "eigen" ? `eigen „${p.komponente}“` : p.typ);

export const validierePlan = (plan: Szene[], u: PlanUmfang): PlanFehler[] => {
  const f: PlanFehler[] = [];
  const add = (zeit: number, text: string) => f.push({ zeit: Number.isFinite(zeit) ? zeit : 0, text });
  if (!Array.isArray(plan) || !plan.length) return [{ zeit: 0, text: "Plan ist leer" }];
  if (!(Number.isFinite(u.fps) && u.fps > 0)) return [{ zeit: 0, text: `ungültige Bildrate ${u.fps}` }];
  if (u.bilder !== undefined && !(Number.isInteger(u.bilder) && u.bilder > 0)) return [{ zeit: 0, text: `ungültige Länge der Komposition: ${u.bilder} Bilder` }];

  let zeitenOk = true;
  plan.forEach((p, i) => {
    if (!Number.isFinite(p.ab) || !Number.isFinite(p.bis) || p.ab < 0) {
      zeitenOk = false;
      add(p.ab, `Szene ${i + 1} (${name(p)}): ungültige Zeit ${p.ab}–${p.bis}`);
    } else if (p.bis <= p.ab) {
      zeitenOk = false;
      add(p.ab, `Szene ${i + 1} (${name(p)}): Ende ${p.bis} liegt nicht nach dem Anfang ${p.ab}`);
    } else inhaltsFehler(p, u).forEach((t) => add(p.ab, `Szene ${i + 1} (${name(p)}): ${t}`));
  });
  if (!zeitenOk) return f; // mit kaputten Zeiten sagt die Bildprüfung nichts

  const planEnde = Math.max(...plan.map((p) => p.bis));
  const bilder = u.bilder ?? Math.ceil(planEnde * u.fps - 1e-6);
  // Zusammenhängende Bilder mit gleichem Problem zu einer Meldung fassen
  const strecken = (problem: (s: number) => string | null, text: (n: number, was: string, bisEnde: boolean) => string) => {
    let start = 0;
    let was: string | null = null;
    for (let b = 0; b <= bilder; b++) {
      const jetzt = b < bilder ? problem(b / u.fps) : null;
      if (jetzt === was) continue;
      if (was !== null) add(start / u.fps, text(b - start, was, b === bilder));
      start = b;
      was = jetzt;
    }
  };
  strecken(
    (s) => (szeneBei(plan, s) ? null : "leer"),
    (n, _, bisEnde) => (bisEnde && u.bilder !== undefined ? `Plan endet zu früh: ${n} Bilder am Schluss ohne Szene (Plan bis ${planEnde.toFixed(2)} s, Video ${(bilder / u.fps).toFixed(2)} s)` : `Lücke: ${n} Bilder (${(n / u.fps).toFixed(2)} s) ohne Szene`),
  );
  strecken(
    (s) => {
      const d = plan.filter((p) => s >= p.ab && s < p.bis);
      return d.length > 1 ? d.map(name).join(" und ") : null;
    },
    (n, was) => `Überschneidung: ${was} gleichzeitig, ${n} Bilder (gezeigt wird nur die erste)`,
  );
  if (u.bilder !== undefined) {
    const videoEnde = u.bilder / u.fps;
    plan.forEach((p, i) => {
      if (p.ab >= videoEnde) add(p.ab, `Szene ${i + 1} (${name(p)}) beginnt erst nach dem Ende des Videos (${videoEnde.toFixed(2)} s)`);
    });
    if ((planEnde - videoEnde) * u.fps > 1) add(videoEnde, `Plan ist ${(planEnde - videoEnde).toFixed(2)} s länger als das Video – das Ende wird abgeschnitten`);
  }
  // Szenen, die zwischen zwei Bilder fallen, sieht niemand
  plan.forEach((p, i) => {
    const b = Math.max(0, Math.floor(p.ab * u.fps) - 1);
    if (p.bis - p.ab < 2 / u.fps && ![0, 1, 2, 3, 4].some((d) => (b + d) / u.fps >= p.ab && (b + d) / u.fps < p.bis)) add(p.ab, `Szene ${i + 1} (${name(p)}) ist kürzer als ein Bild und nie zu sehen`);
  });
  return f.sort((a, b) => a.zeit - b.zeit);
};

export const planOderAbbruch = (plan: Szene[], u: PlanUmfang): Szene[] => {
  const f = validierePlan(plan, u);
  if (f.length) throw new Error(`Szenenplan ungültig, Rendern abgebrochen:\n${f.map((x) => `  ${x.zeit.toFixed(2)} s  ${x.text}`).join("\n")}`);
  return plan;
};
