// Szenenplan-Prüfung: Regeln (validierung.ts), Renderer (Regie.tsx mit Attrappen, kein Browser) und beide Prüfprogramme.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { after, test } from "node:test";
import { ANIM, REPO, laden } from "../tools/pruefhilfe.mjs";

const TMP_BASIS = path.join(REPO, "tests", ".tmp");
fs.mkdirSync(TMP_BASIS, { recursive: true });
const TMP = fs.mkdtempSync(path.join(TMP_BASIS, "node-"));
after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const { validierePlan, planOderAbbruch, szeneBei } = laden('export * from "./src/regie/validierung"');
const F = (ab, bis, mehr = {}) => ({ typ: "figur", ab, bis, bild: "posen/x.jpg", ...mehr });
const E = (ab, bis, komponente) => ({ typ: "eigen", ab, bis, komponente });
const texte = (plan, u = {}) => validierePlan(plan, { fps: 30, ...u }).map((f) => f.text).join("\n");

test("gültige Pläne werden angenommen", () => {
  assert.equal(texte([F(0, 2), F(2, 4)], { bilder: 120 }), "");
  assert.equal(texte([F(0, 2), E(2, 4, "a")], { bilder: 120, eigene: ["a"] }), "");
  assert.equal(texte([F(2, 4), F(0, 2)], { bilder: 120 }), "", "Reihenfolge ist egal");
});

test("Rundungsreste ohne betroffenes Bild sind kein Fehler, ein einziges leeres Bild schon", () => {
  assert.equal(texte([F(0, 1.001), F(1.02, 2)], { bilder: 60 }), "");
  assert.match(texte([F(0, 1), F(1.02, 2)], { bilder: 60 }), /Lücke: 1 Bilder/);
  assert.match(texte([F(0, 1.01), F(1, 2)], { bilder: 60 }), /Überschneidung: .* 1 Bilder/);
  // dieselbe Lücke trifft bei 60 fps mehr Bilder
  assert.equal(texte([F(0, 1.001), F(1.02, 2)], { bilder: 120, fps: 60 }).includes("Lücke: 1 Bilder"), true);
});

test("Zeiten und Länge", () => {
  assert.match(texte([]), /leer/);
  assert.match(texte(undefined), /leer/);
  assert.match(texte([F(0, NaN)]), /ungültige Zeit/);
  assert.match(texte([F(-1, 2)]), /ungültige Zeit/);
  assert.match(texte([F(2, 2)]), /liegt nicht nach dem Anfang/);
  assert.match(texte([F(1, 2)], { bilder: 60 }), /Lücke: 30 Bilder/);
  assert.match(texte([F(0, 1.9)], { bilder: 60 }), /endet zu früh: 3 Bilder/);
  assert.match(texte([F(0, 3)], { bilder: 60 }), /länger als das Video/);
  assert.match(texte([F(0, 2), F(2, 3)], { bilder: 60 }), /beginnt erst nach dem Ende/);
  assert.match(texte([F(0, 1.01), F(1.01, 1.02), F(1.02, 2)], { bilder: 60 }), /nie zu sehen/);
  assert.match(texte([F(0, 1)], { fps: 0 }), /Bildrate/);
  assert.match(texte([F(0, 1)], { bilder: 1.5 }), /ungültige Länge/);
});

test("Inhalt: Registrierung, Pflichtangaben, Verweise, Icons", () => {
  assert.match(texte([E(0, 1, "b")], { eigene: ["a"] }), /„b“ ist nicht in eigeneSzenen/);
  assert.match(texte([{ typ: "quatsch", ab: 0, bis: 1 }]), /unbekannter Szenentyp/);
  assert.match(texte([F(0, 1, { bild: "" })]), /„bild“ fehlt/);
  assert.match(texte([{ typ: "chat", ab: 0, bis: 1, titel: "x", nachrichten: [] }]), /„nachrichten“ ist leer/);
  assert.match(texte([{ typ: "zahl", ab: 0, bis: 1, wert: NaN, label: "x" }]), /„wert“ fehlt/);
  assert.match(texte([{ typ: "memeStufen", ab: 0, bis: 1, stufen: [{ ab: NaN }] }]), /ungültiger Zahlenwert/);
  const plan = [{ typ: "bauplan", ab: 0, bis: 1, knoten: [{ id: "a", icon: "Weg", x: 0, y: 0, ab: 0, label: "" }], linien: [{ von: "a", nach: "z", ab: 0 }] }];
  assert.match(texte(plan, { istIcon: () => false }), /Knoten „z“[\s\S]*Icon „Weg“/);
  assert.match(texte([{ typ: "karte", ab: 0, bis: 1, mitte: [0, 0], massstab: 1, orte: [{ ab: 0 }], routen: [{ von: 0, nach: 3, ab: 0 }] }]), /Route verweist auf Nr. 3/);
});

test("szeneBei springt nie auf eine andere Szene, planOderAbbruch bricht ab", () => {
  assert.equal(szeneBei([F(0, 1)], 1), undefined);
  assert.throws(() => planOderAbbruch([F(0, 1)], { fps: 30, bilder: 60 }), /Rendern abgebrochen/);
});

// ── Echte Regie.tsx: alle Bausteine und Remotion sind Attrappen, React-Hooks laufen mit festem Speicher über mehrere Bilder ──
const regieLaden = async () => {
  const src = path.join(ANIM, "src/regie/Regie.tsx");
  const importe = [...fs.readFileSync(src, "utf8").matchAll(/import\s+(type\s+)?(?:\{([^}]*)\}|\* as \w+)\s+from\s+"([^"]+)"/g)];
  const namen = Object.fromEntries(importe.filter((m) => m[2]).map((m) => [m[3], m[2].split(",").map((n) => n.trim()).filter((n) => n && !n.startsWith("type "))]));
  const extra = {
    remotion: { useCurrentFrame: "() => T.bild", useVideoConfig: "() => T.video", getInputProps: "() => ({})", interpolate: "() => 1", staticFile: "(d) => d", useDelayRender: "() => T.sperre" },
    "../format": { useFlaeche: "() => ({ W: 1080, H: 1920, hoch: true })" },
  };
  return laden('export { Regie } from "./src/regie/Regie"', ANIM, [{
    name: "attrappen",
    setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => {
        if (a.kind === "entry-point" || a.path.startsWith("react/") || a.path.endsWith("/regie/Regie")) return undefined;
        if (a.path === "./validierung" && !a.importer.startsWith("zaehler")) return { path: "zaehler", namespace: "zaehler" };
        if (a.importer !== src) return undefined;
        return { path: a.path, namespace: "attrappe" };
      });
      b.onLoad({ filter: /.*/, namespace: "zaehler" }, () => ({
        resolveDir: path.dirname(src),
        contents: `import * as V from ${JSON.stringify(path.join(ANIM, "src/regie/validierung.ts"))};
          export const szeneBei = V.szeneBei; export const planOderAbbruch = (...a) => { globalThis.__T.pruefungen++; return V.planOderAbbruch(...a); };`,
      }));
      b.onLoad({ filter: /.*/, namespace: "attrappe" }, ({ path: p }) => {
        const T = "const T = globalThis.__T;";
        if (p === "react") return { contents: `${T}
          const gleich = (a, b) => a && b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
          export const useMemo = (f, d) => { const i = T.nr++; if (!gleich(T.fach[i]?.d, d)) T.fach[i] = { d, w: f() }; return T.fach[i].w; };
          export const useEffect = (f, d) => { const i = T.nr++; if (!gleich(T.fach[i]?.d, d)) { T.fach[i] = { d }; T.effekte.push(f); } };
          export const useState = (w) => { const i = T.nr++; T.fach[i] ??= { w }; return [T.fach[i].w, (n) => (T.fach[i].w = n)]; };
          export default { useMemo, useEffect, useState };` };
        if (p === "lucide-react") return { contents: "export const Lock = () => null;" };
        return { contents: T + (namen[p] ?? []).map((n) => `export const ${n} = ${extra[p]?.[n] ?? "() => null"};`).join("\n") };
      });
    },
  }]);
};

const buehne = async (props, bilder = 60) => {
  const T = (globalThis.__T = { bild: 0, nr: 0, fach: [], effekte: [], pruefungen: 0, video: { fps: 30, durationInFrames: bilder }, gestoppt: null, offen: 0 });
  T.sperre = { delayRender: () => ++T.offen, continueRender: () => T.offen--, cancelRender: (e) => (T.gestoppt = e) };
  const { Regie } = await regieLaden();
  return { T, zeige: (bild, mehr) => { T.bild = bild; T.nr = 0; return Regie({ ...props, ...mehr }); } };
};

test("Regie zeigt die richtige Szene und prüft den Plan nur einmal", async () => {
  const gezeigt = [];
  const eigeneSzenen = { a: () => gezeigt.push("a"), b: () => gezeigt.push("b") };
  const { T, zeige } = await buehne({ plan: [E(0, 1, "a"), E(1, 2, "b")], eigeneSzenen });
  for (const b of [0, 29, 30, 59]) zeige(b);
  assert.deepEqual(gezeigt, ["a", "a", "b", "b"]);
  assert.equal(T.pruefungen, 1);
  zeige(0, { plan: [E(0, 2, "a")] });
  assert.equal(T.pruefungen, 2, "neuer Plan wird neu geprüft");
});

test("Regie bricht ab statt schwarz oder mit der falschen Szene zu rendern", async () => {
  for (const [plan, re] of [
    [[E(0, 2, "fehlt")], /nicht in eigeneSzenen/],
    [[E(0, 1, "a")], /endet zu früh/],
    [[E(0, 0.5, "a"), E(1, 2, "a")], /Lücke/],
    [[], /leer/],
  ]) {
    const { zeige } = await buehne({ plan, eigeneSzenen: { a: () => null } });
    assert.throws(() => zeige(0), re);
  }
});

test("Regie mit fremder Zeit (Short) fällt nie auf die letzte Szene zurück", async () => {
  const { zeige } = await buehne({ plan: [E(0, 5, "a")], eigeneSzenen: { a: () => null } });
  zeige(0, { zeit: 4.9 });
  assert.throws(() => zeige(0, { zeit: 5 }), /keine Szene bei 5.000 s/);
});

test("Landkarte: Rendern wartet und bricht bei fehlender Datei ab", async () => {
  const plan = [{ typ: "karte", ab: 0, bis: 2, mitte: [0, 0], massstab: 1, orte: [{ ab: 0 }] }];
  const echt = globalThis.fetch;
  after(() => (globalThis.fetch = echt));
  const { T, zeige } = await buehne({ plan });
  globalThis.fetch = async () => ({ ok: false, status: 404 });
  zeige(0);
  T.effekte.forEach((f) => f());
  assert.equal(T.offen, 1);
  await new Promise((r) => setTimeout(r, 10));
  assert.match(String(T.gestoppt), /HTTP 404/);
  const zwei = await buehne({ plan });
  globalThis.fetch = async () => ({ ok: true, json: async () => ({}) });
  zwei.zeige(0);
  zwei.T.effekte.forEach((f) => f());
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual([zwei.T.offen, zwei.T.gestoppt], [0, null]);
});

// ── Prüfprogramme ──
const lauf = (werkzeug, ...args) => {
  const r = spawnSync("node", [path.join(REPO, "tools", werkzeug), ...args], { encoding: "utf8" });
  return { code: r.status, aus: r.stdout + r.stderr };
};
const planTs = (szenen, info = {}) => `export const INFO = ${JSON.stringify({ titel: "T", format: "9:16", ende: 2, ...info })}; export const PLAN = ${JSON.stringify(szenen)};`;

test("regie-pruefen: Exit 0, 1 und 2", () => {
  const p = path.join(TMP, "plan.ts");
  for (const [inhalt, code, re] of [
    [planTs([F(0, 2)]), 0, /0 Fehler/],
    [planTs([F(0, 1)]), 1, /endet zu früh/],
    [planTs([F(0, 2, { klaenge: [{ name: "gibtsnicht", ab: 0 }] })]), 1, /Klang „gibtsnicht“ fehlt/],
    ["export const X = 1;", 2, /kein PLAN/],
    ["export const PLAN = [", 2, /NICHT_GEPRUEFT/],
  ]) {
    fs.writeFileSync(p, inhalt);
    const r = lauf("regie-pruefen.mjs", p);
    assert.equal(r.code, code, r.aus);
    assert.match(r.aus, re);
  }
  assert.equal(lauf("regie-pruefen.mjs", path.join(TMP, "weg.ts")).code, 2);
  assert.equal(lauf("regie-pruefen.mjs").code, 2);
});

let nr = 0;
const projekt = ({ plan = [E(0, 2, "a")], info, laenge = 60, eigene = "{ a: () => null }", root, mehr = "", id = "Probe" } = {}) => {
  const o = path.join(TMP, `p${nr++}`);
  const datei = (n, t) => (fs.mkdirSync(path.dirname(path.join(o, n)), { recursive: true }), fs.writeFileSync(path.join(o, n), t));
  datei("package.json", "{}");
  datei("public/x/da.jpg", "");
  datei("src/plaene/probe.ts", planTs(plan, info));
  datei("src/regie/Regie.tsx", "export const Regie = (_: any) => null;");
  datei("src/regie/ShortAusVideo.tsx", "export const ShortAusVideo = (_: any) => null; export const langeZeit = (t: number, st: number[][]) => { for (const [v, b, s] of st) if (t >= s && t < s + b - v) return v + t - s; return 1e9; };");
  datei("src/Probe.tsx", `import { Regie } from "./regie/Regie"; import { PLAN } from "./plaene/probe"; export const Probe = () => <Regie plan={PLAN} eigeneSzenen={${eigene}} />;`);
  datei("src/Root.tsx", root ?? `import { Composition } from "remotion"; import { Probe } from "./Probe"; ${mehr}
    export const RemotionRoot = () => <><Composition id="${id}" component={Probe} durationInFrames={${laenge}} fps={30} width={1080} height={1920} />${mehr ? "{MEHR}" : ""}</>;`);
  fs.symlinkSync(fs.realpathSync(path.join(ANIM, "node_modules")), path.join(o, "node_modules"));
  return (...args) => lauf("kompositionen-pruefen.mjs", "--animationen", o, ...args);
};
const erwarte = (r, code, re) => (assert.equal(r.code, code, r.aus), assert.match(r.aus, re));

test("kompositionen-pruefen: Annahme", () => erwarte(projekt()(), 0, /1 Kompositionen, 1 mit Szenenplan geprüft[\s\S]*OK/));

test("kompositionen-pruefen: Ablehnung", () => {
  erwarte(projekt({ eigene: "{}" })(), 1, /nicht in eigeneSzenen/);
  erwarte(projekt({ laenge: 90 })(), 1, /endet zu früh[\s\S]*länger als INFO.ende/);
  erwarte(projekt({ info: { format: "16:9" } })(), 1, /Format 16:9/);
  erwarte(projekt({ id: "Un_gültig" })(), 1, /ungültige ID/);
  erwarte(projekt()("--komposition", "Weg"), 1, /nicht in Root.tsx/);
  erwarte(projekt({ mehr: "const MEHR = <Composition id=\"Probe\" component={Probe} durationInFrames={60} fps={30} width={1080} height={1920} />;" })(), 1, /ID gibt es doppelt/);
  erwarte(projekt({ mehr: "const Leer = () => null; const MEHR = <Composition id=\"L\" component={Leer} durationInFrames={0} fps={30} width={1080} height={1920} />;" })(), 1, /durationInFrames = 0/);
  erwarte(projekt({ root: "import { Composition } from \"remotion\"; const L = () => null; export const RemotionRoot = () => <Composition id=\"L\" component={L} durationInFrames={60} fps={30} width={1080} height={1920} />;" })(), 1, /von keiner prüfbaren Komposition/);
});

test("kompositionen-pruefen: Short aus langem Video", () => {
  const short = (stuecke, laenge) => projekt({ mehr: `import { ShortAusVideo } from "./regie/ShortAusVideo"; import { PLAN } from "./plaene/probe";
    const S = () => <ShortAusVideo plan={PLAN} stuecke={${JSON.stringify(stuecke)}} ordner="x" eigeneSzenen={{ a: () => null }} />;
    const MEHR = <Composition id="S" component={S} durationInFrames={${laenge}} fps={30} width={1080} height={1920} />;` })();
  erwarte(short([[0, 0.5, 0], [1, 1.5, 0.5]], 30), 0, /2 mit Szenenplan/);
  erwarte(short([[0, 0.5, 0], [1, 1.5, 0.7]], 30), 1, /Stück 2 beginnt bei/);
  erwarte(short([[0, 0.5, 0]], 30), 1, /Stücke ergeben 0.50 s/);
  erwarte(short([[1.5, 2.5, 0]], 30), 1, /Bild 15: keine Szene/);
});

test("kompositionen-pruefen: Short mit eigenem Plan, den kein langes Video benutzt", () => {
  const nurShort = (stuecke, info, eigene = "{ a: () => null }") => projekt({ info, root: `import { Composition } from "remotion"; import { ShortAusVideo } from "./regie/ShortAusVideo"; import { PLAN } from "./plaene/probe";
    const S = () => <ShortAusVideo plan={PLAN} stuecke={${JSON.stringify(stuecke)}} ordner="x" eigeneSzenen={${eigene}} />;
    export const RemotionRoot = () => <Composition id="S" component={S} durationInFrames={30} fps={30} width={1080} height={1920} />;` })();
  erwarte(nurShort([[0, 0.5, 0], [1, 1.5, 0.5]]), 0, /1 mit Szenenplan geprüft/);
  erwarte(nurShort([[0, 0.5, 0], [1, 1.5, 0.5]], { format: "16:9" }), 1, /Format 16:9/);
  erwarte(nurShort([[1.5, 2.5, 0]]), 1, /keine Szene/);
  erwarte(nurShort([[0, 1, 0]], undefined, "{}"), 1, /nicht in eigeneSzenen/);
});

test("fehlende private Medien: öffentlich „nicht geprüft“, in der Produktion Fehler", () => {
  const p = projekt({ plan: [F(0, 2, { bild: "x/fehlt.jpg" })] });
  erwarte(p(), 0, /NICHT GEPRÜFT: 1 private/);
  erwarte(p("--produktion"), 1, /x\/fehlt.jpg fehlt/);
  erwarte(projekt({ plan: [F(0, 2, { bild: "x/da.jpg" })] })("--produktion"), 0, /OK/);
  erwarte(projekt({ plan: [E(0, 2, "a"), ].map((s) => ({ ...s, klaenge: [{ name: "weg", ab: 0 }] })) })(), 1, /klang\/weg.wav fehlt/); // öffentlich vorhanden sein müssen Klänge immer
  erwarte(p("--medien", "/gibt/es/nicht"), 2, /Medienordner/);
});
