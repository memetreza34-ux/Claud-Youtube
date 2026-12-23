// Prüft alle Kompositionen aus Root.tsx ohne Rendern: Registrierung, Szenenpläne, eigene Szenen, Dateien.
//   node tools/kompositionen-pruefen.mjs [--komposition <id>] [--produktion] [--medien <public-ordner>]
//                                        [--animationen <ordner>] [--json <datei>]
// - Registrierung: IDs eindeutig und gültig, Länge/fps/Größe sinnvoll
// - Szenenplan jeder Regie-Komposition gegen ihre echte Länge, fps und eigeneSzenen (src/regie/validierung.ts)
// - jeder Plan in src/plaene/ wird von einer Komposition benutzt (sonst bliebe er unbemerkt ungeprüft)
// - Dateien aus Plan, <Regie>-Angaben und Code gegen public/. Private Medien fehlen im öffentlichen Checkout:
//   ohne --produktion zählen sie als „nicht geprüft“, mit --produktion als FEHLER.
// Grenze: Dateinamen, die erst beim Rendern zusammengesetzt werden, sieht die Prüfung nicht (Anzahl wird genannt).
import fs from "node:fs";
import path from "node:path";
import { ANIM, REPO, ausfuehren, laden, option, schalter } from "./pruefhilfe.mjs";

const OEFFENTLICH = /^(klang|figur|karten)\//; // liegt im Repo, muss immer da sein
const ENDUNG = "png|jpe?g|webp|mp4|mov|webm|wav|mp3|json";

// Alle Dateien, die ein Szenenplan nennt (Pfade relativ zu public/)
const planDateien = (wert, feld = "") => {
  if (Array.isArray(wert)) return wert.flatMap((w) => planDateien(w, feld));
  if (typeof wert === "string") return feld === "pose" ? [`posen/${wert}`] : ["bild", "tiefe", "grund"].includes(feld) ? [wert] : [];
  if (!wert || typeof wert !== "object") return [];
  return Object.entries(wert).flatMap(([k, w]) => planDateien(w, k));
};
const planKlaenge = (plan) => plan.flatMap((s) => [...(s.klaenge ?? []).map((k) => k.name), ...(s.atmo ? [s.atmo.name] : [])]).map((n) => `klang/${n}.wav`);

// Dateinamen aus dem Quelltext; `${R}/x.png` wird über die Konstante R (hier oder in einem Import) aufgelöst
const codeDateien = (datei, lesen) => {
  const text = lesen(datei);
  const mitNamen = [...text.matchAll(/import\s+(?:type\s+)?([^;]*?)\s+from\s+"(\.[^"]+)"/g)]
    .map((m) => ({ namen: m[1].match(/[\w$]+/g) ?? [], pfad: [".tsx", ".ts"].map((e) => path.join(path.dirname(datei), m[2] + e)).find((p) => fs.existsSync(p)) }))
    .filter((i) => i.pfad);
  const importe = mitNamen.map((i) => i.pfad);
  // nur aus der Datei, die den Namen wirklich liefert (mehrere Szenen-Dateien haben je ein eigenes R)
  const konstante = (n) => [datei, ...mitNamen.filter((i) => i.namen.includes(n)).map((i) => i.pfad)].map((d) => lesen(d).match(new RegExp(`const ${n} = "([^"]+)"`))?.[1]).find(Boolean);
  const heim = ["R", "V", "V3"].map(konstante).find(Boolean);
  const fest = [], lose = [];
  let offen = 0;
  for (const m of text.matchAll(new RegExp(`(["'\`])([^"'\`\\s]*\\.(?:${ENDUNG}))\\1`, "g"))) {
    let p = m[2];
    if (/^[.-]/.test(p)) continue; // Import oder Namensendung („-hoch.png“)
    p = p.replace(/^\$\{(\w+)\}/, (ganz, n) => konstante(n) ?? ganz);
    if (p.includes("${")) offen++;
    else if (p.includes("/")) fest.push(p);
    else lose.push(p);
  }
  return { fest, lose, offen, heim, importe };
};

await ausfuehren("kompositionen-pruefen", (args) => {
  const nur = option(args, "--komposition");
  const anim = path.resolve(option(args, "--animationen") ?? ANIM);
  const medien = path.resolve(option(args, "--medien") ?? path.join(anim, "public"));
  const produktion = schalter(args, "--produktion");
  if (args.length) throw new Error(`unbekannte Angabe: ${args.join(" ")}`);
  if (!fs.existsSync(medien)) throw new Error(`Medienordner ${medien} fehlt`);
  const src = path.join(anim, "src");
  const plaene = fs.readdirSync(path.join(src, "plaene")).filter((d) => d.endsWith(".ts") && !d.startsWith("._"));

  // Remotion und React melden beim Laden außerhalb des Browsers Dinge, die hier nichts bedeuten
  const konsole = { error: console.error, warn: console.warn };
  console.error = console.warn = () => {};
  const befunde = [];
  const add = (stufe, text) => befunde.push({ stufe, text });
  const regie = []; // {id, plan, dateien}
  let ids, geprueft = 0;
  try {
    const m = laden(
      `import * as Icons from "lucide-react"; export const istIcon = (n) => Icons[n] !== undefined;
       export { Composition, Still } from "remotion"; export { RemotionRoot } from "./src/Root"; export { Regie } from "./src/regie/Regie";
       export * as Short from "./src/regie/ShortAusVideo"; export * as V from ${JSON.stringify(path.join(REPO, "animationen/src/regie/validierung.ts"))};
       ${plaene.map((p, i) => `import * as P${i} from "./src/plaene/${p}";`).join("\n")} export const PLAENE = [${plaene.map((_, i) => `P${i}`)}];`,
      anim,
    );
    const kompositionen = [];
    const gehen = (e) => {
      if (Array.isArray(e)) return e.forEach(gehen);
      if (!e || typeof e !== "object") return;
      if (e.type === m.Composition || e.type === m.Still) kompositionen.push(e.props);
      else gehen(e.props?.children);
    };
    gehen(m.RemotionRoot());
    if (!kompositionen.length) throw new Error("Root.tsx enthält keine Komposition");
    ids = kompositionen.map((k) => k.id);
    if (nur && !ids.includes(nur)) {
      add("FEHLER", `Komposition „${nur}“ ist nicht in Root.tsx eingetragen`);
      return melden();
    }
    m.PLAENE.forEach((p, i) => (Array.isArray(p.PLAN) && p.INFO ? null : add("FEHLER", `plaene/${plaene[i]} exportiert kein PLAN/INFO`)));
    const benutzt = new Map(); // Plan → Kompositionen
    const nurShort = new Map(); // Plan → Shorts mit Stücken daraus (Zeiten der Quelle, nicht der Komposition)

    kompositionen.forEach((k, i) => {
      const sage = (t) => add("FEHLER", `${k.id}: ${t}`);
      if (nur && k.id !== nur) return;
      if (!/^[a-zA-Z0-9一-龥-]+$/.test(k.id ?? "")) sage("ungültige ID (nur Buchstaben, Ziffern, -)");
      if (ids.indexOf(k.id) !== i) sage("ID gibt es doppelt");
      if (typeof k.component !== "function") return sage("keine Komponente");
      for (const f of ["durationInFrames", "fps", "width", "height"]) if (!(Number.isInteger(k[f] ?? (f === "durationInFrames" ? 1 : NaN)) && (k[f] ?? 1) > 0)) return sage(`${f} = ${k[f]} ist ungültig`);

      // <Regie>-Kompositionen sind Funktionen ohne Hooks: ein Aufruf liefert das Element samt Plan
      let el;
      try {
        el = k.component(k.defaultProps ?? {});
      } catch {
        return; // Komponente mit Hooks (ältere Reels, Bausteine) – hat keinen Regie-Plan oder fällt unten als „unbenutzter Plan“ auf
      }
      const umfang = { fps: k.fps, eigene: Object.keys(el?.props?.eigeneSzenen ?? {}), istIcon: m.istIcon };
      if (el?.type === m.Regie) {
        const { plan, audio, musik, untertitel } = el.props;
        geprueft++;
        benutzt.set(plan, [...(benutzt.get(plan) ?? []), k]);
        m.V.validierePlan(plan, { ...umfang, bilder: k.durationInFrames }).forEach((f) => sage(`${f.zeit.toFixed(2)} s: ${f.text}`));
        regie.push({ id: k.id, name: k.component.name, dateien: [audio, musik, untertitel?.datei].filter(Boolean).concat(planDateien(plan), planKlaenge(plan)) });
      } else if (el?.type === m.Short.ShortAusVideo) {
        const { plan, stuecke, ordner } = el.props;
        geprueft++;
        nurShort.set(plan, [...(nurShort.get(plan) ?? []), k]);
        m.V.validierePlan(plan, umfang).forEach((f) => sage(`${f.zeit.toFixed(2)} s: ${f.text}`));
        let start = 0;
        stuecke.forEach(([v, b, st], n) => {
          if (!(b > v && v >= 0)) sage(`Stück ${n + 1}: ungültiger Bereich ${v}–${b}`);
          if (Math.abs(st - start) > 1 / k.fps) sage(`Stück ${n + 1} beginnt bei ${st} s, erwartet ${start.toFixed(2)} s`);
          start += b - v;
        });
        if (Math.abs(start * k.fps - k.durationInFrames) > 1) sage(`Stücke ergeben ${start.toFixed(2)} s, Komposition hat ${(k.durationInFrames / k.fps).toFixed(2)} s`);
        for (let b = 0; b < k.durationInFrames; b++) {
          const s = m.Short.langeZeit(b / k.fps, stuecke);
          if (m.V.szeneBei(plan, s)) continue;
          sage(`Bild ${b}: keine Szene bei ${s.toFixed(2)} s des langen Videos`);
          break;
        }
        regie.push({ id: k.id, name: k.component.name, dateien: [`${ordner}/audio.wav`, `${ordner}/musik.wav`, `${ordner}/untertitel.json`, ...planKlaenge(plan)] });
      }
    });

    m.PLAENE.forEach((p, i) => {
      if (nur || !p.PLAN || !p.INFO) return;
      const k = benutzt.get(p.PLAN) ?? nurShort.get(p.PLAN);
      if (!k) return add("FEHLER", `plaene/${plaene[i]} wird von keiner prüfbaren Komposition in Root.tsx benutzt`);
      if (!k.some((x) => (x.height > x.width) === (p.INFO.format === "9:16"))) add("FEHLER", `plaene/${plaene[i]}: Format ${p.INFO.format} passt zu keiner Komposition`);
      // Short mit eigenem Plan: INFO.ende ist das Ende der Quelle; Länge und jedes Bild sind oben über die Stücke geprüft
      if (!benutzt.has(p.PLAN)) return;
      k.forEach((x) => {
        const d = x.durationInFrames - Math.round(p.INFO.ende * x.fps);
        if (Math.abs(d) > 1) add("FEHLER", `${x.id}: Komposition ist ${Math.abs(d)} Bilder ${d > 0 ? "länger" : "kürzer"} als INFO.ende (${p.INFO.ende} s)`);
      });
    });
  } finally {
    Object.assign(console, konsole);
  }
  return melden();

  function melden() {
    if (ids) console.log(`${ids.length} Kompositionen, ${geprueft} mit Szenenplan geprüft`);
    // Dateien
    const puffer = new Map();
    const lesen = (d) => puffer.get(d) ?? puffer.set(d, fs.readFileSync(d, "utf8")).get(d);
    const quellen = fs.readdirSync(src, { recursive: true }).filter((d) => /\.tsx?$/.test(d) && !path.basename(d).startsWith("._")).map((d) => path.join(src, d));
    let auswahl = quellen;
    if (nur) {
      const k = regie[0]?.name;
      const haupt = k && quellen.find((d) => new RegExp(`export const ${k}\\b`).test(lesen(d)));
      auswahl = haupt ? [haupt, ...codeDateien(haupt, lesen).importe.filter((d) => d.includes(`${path.sep}szenen${path.sep}`))] : [];
      if (!haupt && !befunde.length) throw new Error(`${nur} hat keinen lesbaren Szenenplan (<Regie>/<ShortAusVideo>) – Plan und Dateien sind ungeprüft`);
    }
    const gebraucht = new Map(); // Datei → woher
    regie.forEach((r) => r.dateien.forEach((d) => gebraucht.set(d, r.id)));
    const da = (d) => fs.existsSync(path.join(OEFFENTLICH.test(d) ? path.join(anim, "public") : medien, d));
    const alleOrdner = fs.readdirSync(medien, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    let offen = 0;
    const fehlt = [];
    for (const q of auswahl) {
      const c = codeDateien(q, lesen);
      offen += c.offen;
      c.fest.forEach((d) => gebraucht.set(d, path.relative(src, q)));
      c.lose.forEach((d) => {
        // ohne eigenen Ordner (z. B. Root.tsx) reicht es, wenn es die Datei irgendwo in public/ gibt
        const orte = (c.heim ? [c.heim, "posen", "figur", "."] : [".", ...alleOrdner]).map((o) => path.posix.join(o, d));
        if (!orte.some(da) && !gebraucht.has(d)) fehlt.push([orte[0], path.relative(src, q)]);
      });
    }
    gebraucht.forEach((woher, d) => (da(d) ? null : fehlt.push([d, woher])));
    const privat = fehlt.filter(([d]) => !OEFFENTLICH.test(d));
    fehlt.filter(([d]) => OEFFENTLICH.test(d)).forEach(([d, w]) => add("FEHLER", `Datei public/${d} fehlt (${w})`));
    if (produktion) privat.forEach(([d, w]) => add("FEHLER", `Datei public/${d} fehlt (${w})`));
    console.log(`Dateien: ${gebraucht.size} feste Verweise, ${offen} erst beim Rendern bekannte Namen nicht prüfbar`);
    if (privat.length && !produktion) console.log(`NICHT GEPRÜFT: ${privat.length} private Dateien fehlen in diesem Checkout (Produktionsprüfung: --produktion)`);
    befunde.forEach((b) => console.log(`${b.stufe === "FEHLER" ? "❌" : "⚠️ "} ${b.text}`));
    return befunde;
  }
});
