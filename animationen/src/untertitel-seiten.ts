import type { Caption, TikTokPage } from "@remotion/captions";

// Aufteilung der Wortzeiten in Untertitel-Seiten (ohne Bild, damit testbar: tests/untertitel.test.mjs).

const ENDE = /[.,!?:;]["“”„]?$/;
const ORDNUNGSZAHL = /^\d+\.$/;

const seite = (woerter: Caption[]): TikTokPage => {
  const tokens = woerter.map((c, i) => ({ text: i === 0 ? c.text.trimStart() : c.text, fromMs: c.startMs, toMs: c.endMs }));
  const start = woerter[0].startMs;
  return { text: tokens.map((t) => t.text).join(""), startMs: start, durationMs: woerter[woerter.length - 1].endMs - start, tokens };
};

// Bisherige Aufteilung: neue Seite nach wechselMs und nach jedem Satzzeichen (Ordnungszahlen wie „8.“ zählen nicht)
export const satzSeiten = (captions: Caption[], wechselMs: number): TikTokPage[] => {
  const seiten: TikTokPage[] = [];
  let aktuell: Caption[] = [];
  const abschliessen = () => {
    if (aktuell.length) seiten.push(seite(aktuell));
    aktuell = [];
  };
  for (const c of captions) {
    if (aktuell.length && c.startMs - aktuell[0].startMs >= wechselMs) abschliessen();
    aktuell.push(c);
    const wort = c.text.trim();
    if (ENDE.test(wort) && !ORDNUNGSZAHL.test(wort)) abschliessen();
  }
  abschliessen();
  return seiten;
};

const SATZENDE = /[.!?:]["“”]?$/;
const NEBEN = /[,;–]["“”]?$/;
const MONAT = /^(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\b/;
// Nach diesen Wörtern gehört das nächste dazu
const HAENGT = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|mein|dein|deine|deinen|deinem|deiner|sein|seine|seinen|seiner|ihr|ihre|ihren|und|oder|in|im|am|an|auf|aus|bei|beim|mit|nach|von|vom|vor|zu|zum|zur|für|durch|über|unter|um|dass|wenn|weil|nicht|noch|je|\d+)$/i;
const MAX_ZEICHEN = 40; // zwei Zeilen bei 60 px auf 1080 Breite
const KNAPP_MS = 1000;
const LANG_MS = 2600;

type Wort = { teile: Caption[]; text: string; startMs: number; endMs: number };

const satzende = (w: Wort, danach: Wort | undefined) => {
  if (!danach) return true;
  if (!SATZENDE.test(w.text)) return danach.startMs - w.endMs > 600;
  // „8. Dezember“ und „im 2. Wahlgang“ gehören zusammen, „44. Ulrich …“ nach einer Pause nicht
  return !(ORDNUNGSZAHL.test(w.text) && (MONAT.test(danach.text) || danach.startMs - w.endMs < 150));
};

// Ruhige Aufteilung: ganze Sinneinheiten statt fester Takt. Unter allen Möglichkeiten je Satz gewinnt die mit
// den wenigsten Blitzseiten, Einzelwörtern und Trennungen mitten in einer Wortgruppe.
export const ruhigeSeiten = (captions: Caption[]): TikTokPage[] => {
  const woerter: Wort[] = [];
  for (const c of captions) {
    const letztes = woerter[woerter.length - 1];
    if (letztes && !/^\s/.test(c.text)) {
      letztes.teile.push(c); // „AfD“ + „-Abgeordneten“ ist ein Wort
      letztes.text += c.text.trim();
      letztes.endMs = c.endMs;
    } else woerter.push({ teile: [c], text: c.text.trim(), startMs: c.startMs, endMs: c.endMs });
  }
  const seiten: TikTokPage[] = [];
  let ab = 0;
  woerter.forEach((w, i) => {
    if (!satzende(w, woerter[i + 1])) return;
    const satz = woerter.slice(ab, i + 1);
    const danach = woerter[i + 1]?.startMs ?? w.endMs + 600;
    ab = i + 1;
    const kosten = (von: number, bis: number) => {
      const teil = satz.slice(von, bis);
      const zeichen = teil.reduce((n, x) => n + x.text.length + 1, -1);
      if (zeichen > MAX_ZEICHEN && teil.length > 1) return Infinity;
      const dauer = (bis < satz.length ? satz[bis].startMs : Math.min(danach, w.endMs + 600)) - teil[0].startMs;
      let k = 1; // jede Seite kostet: lieber wenige ruhige
      if (dauer < KNAPP_MS) k += ((KNAPP_MS - dauer) / 250) ** 2;
      if (dauer > LANG_MS) k += (dauer - LANG_MS) / 400;
      if (zeichen > 30) k += (zeichen - 30) / 10;
      if (teil.length === 1 && satz.length > 1) k += 1.5;
      if (bis < satz.length) {
        const letztes = teil[teil.length - 1].text;
        const beiwort = /^[a-zäöü].*e[nrsm]?$|sche[nrsm]?$/.test(letztes) && /^[A-ZÄÖÜ]/.test(satz[bis].text); // „eine gefälschte | Seite“
        k += NEBEN.test(letztes) ? -0.6 : HAENGT.test(letztes) ? 2.5 : beiwort ? 1.8 : 0.6;
      }
      return k;
    };
    const best: { k: number; von: number }[] = [{ k: 0, von: 0 }];
    for (let b = 1; b <= satz.length; b++) {
      best[b] = { k: Infinity, von: b - 1 };
      for (let a = 0; a < b; a++) {
        const k = best[a].k + kosten(a, b);
        if (k < best[b].k) best[b] = { k, von: a };
      }
    }
    const neu: TikTokPage[] = [];
    for (let b = satz.length; b > 0; b = best[b].von) neu.unshift(seite(satz.slice(best[b].von, b).flatMap((x) => x.teile)));
    seiten.push(...neu);
  });
  return seiten;
};

// Von wann bis wann steht eine Seite (in Bildern)? Endet mit der nächsten oder nachlaufMs nach dem letzten Wort,
// spätestens mit der nächsten bewussten Stille (stille in ms).
export const seitenZeit = (seiten: TikTokPage[], i: number, fps: number, nachlaufMs: number, stille: number[] = []) => {
  const p = seiten[i];
  const von = Math.round((p.startMs / 1000) * fps);
  const naechste = i + 1 < seiten.length ? (seiten[i + 1].startMs / 1000) * fps : Infinity;
  const pause = stille.map((ms) => (ms / 1000) * fps).find((b) => b > von) ?? Infinity;
  return { von, bis: Math.round(Math.min(naechste, pause, von + ((p.durationMs + nachlaufMs) / 1000) * fps)) };
};
