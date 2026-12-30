// Aufteilung der Untertitel in Seiten (animationen/src/untertitel-seiten.ts), Beispiele aus eigenen Videos.
import assert from "node:assert/strict";
import { test } from "node:test";
import { laden } from "../tools/pruefhilfe.mjs";

const { satzSeiten, ruhigeSeiten, seitenZeit } = laden('export * from "./src/untertitel-seiten"');
// "Wort" 300 ms lang; Zahl = Pause in ms davor; führendes "+" = ohne Leerzeichen angehängt
const worte = (...liste) => {
  let t = 0;
  const aus = [];
  for (const x of liste) {
    if (typeof x === "number") { t += x; continue; }
    aus.push({ text: x.startsWith("+") ? x.slice(1) : ` ${x}`, startMs: t, endMs: t + 300, timestampMs: t, confidence: null });
    t += 300;
  }
  return aus;
};
const texte = (s) => s.map((p) => p.text);

test("bisherige Aufteilung bleibt für alte Videos gleich", () => {
  const c = worte("Der", "Link", "führt", "auf", "eine", "falsche", "Seite,", "und", "die", "will");
  assert.deepEqual(texte(satzSeiten(c, 1080)), ["Der Link führt auf", "eine falsche Seite,", "und die will"]);
});

test("ruhig: kein Wort allein, kein Schnitt mitten im zusammengesetzten Wort", () => {
  const c = worte("Und", "hier", "wird", "es", "heikel,", "wenn", "alle", "39", "AfD", "+-Abgeordneten", "für", "Siegmund", "gestimmt", "haben,", "passen", "die", "Zahlen.");
  const s = texte(ruhigeSeiten(c));
  assert.equal(s.join(" "), "Und hier wird es heikel, wenn alle 39 AfD-Abgeordneten für Siegmund gestimmt haben, passen die Zahlen.");
  for (const p of s) {
    assert.ok(p.includes(" "), `Einzelwort: ${p}`);
    assert.ok(!p.startsWith("-") && p.length <= 40, p);
    assert.ok(!/ (der|die|das|für|und|39)$/.test(p), `trennt eine Wortgruppe: ${p}`);
  }
});

test("ruhig: Zahl am Satzende trennt, Datum nicht", () => {
  assert.deepEqual(texte(ruhigeSeiten(worte("Zweiter", "Wahlgang,", "44.", 300, "Ulrich", "Siegmund", "gewinnt."))), ["Zweiter Wahlgang, 44.", "Ulrich Siegmund gewinnt."]);
  assert.deepEqual(texte(ruhigeSeiten(worte("Magdeburg,", "8.", 300, "Dezember."))), ["Magdeburg, 8. Dezember."]);
});

test("ruhig: jedes Wort bleibt genau einmal mit seiner Zeit", () => {
  const c = worte("So,", "wie", "du", "sonst", "deinen", "Laptop", "verbindest.", 700, "Unabhängigkeitserklärungsverhandlungsführerin", "sagt", "Nein.", "Ja.");
  assert.deepEqual(ruhigeSeiten(c).flatMap((p) => p.tokens.map((t) => t.fromMs)), c.map((x) => x.startMs));
  assert.deepEqual(ruhigeSeiten([]), []);
});

test("Seiten überlappen nie und stehen nach dem letzten Wort noch kurz", () => {
  const s = ruhigeSeiten(worte("Brich", "ab.", 2000, "Keine", "Abstimmung", "braucht", "das."));
  const z = s.map((_, i) => seitenZeit(s, i, 30, 600));
  assert.deepEqual(z, [{ von: 0, bis: 36 }, { von: 78, bis: 132 }]);
});

test("bewusste Stille beendet den Nachlauf sofort, die nächste Seite bleibt", () => {
  const s = ruhigeSeiten(worte("Alle", "haben", "ihn", "gewählt.", 900, "Dann", "fehlen", "noch", "fünf."));
  const ohne = s.map((_, i) => seitenZeit(s, i, 30, 600));
  const ende = Math.round((s[0].startMs + s[0].durationMs) * 0.03);
  const mit = s.map((_, i) => seitenZeit(s, i, 30, 600, [s[0].startMs + s[0].durationMs]));
  assert.ok(ohne[0].bis > ende);
  assert.equal(mit[0].bis, ende);
  assert.deepEqual(mit[1], ohne[1]);
});
