// Gemeinsames für die Node-Prüfer: TypeScript aus animationen/ ohne Rendern laden, Ergebnis wie tools/pruefergebnis.py
// (Exit 0 OK/HINWEIS, 1 FEHLER, 2 NICHT_GEPRUEFT; `--json <datei>`).
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const ANIM = path.join(REPO, "animationen");

// Bündelt den Code mit esbuild (kommt mit Remotion) und führt ihn in Node aus. Kein Browser, kein Rendern, kein Netz.
export const laden = (code, anim = ANIM, plugins) => {
  const require = createRequire(path.join(anim, "package.json"));
  const esbuild = require("esbuild");
  const opt = { stdin: { contents: code, resolveDir: anim, loader: "tsx" }, bundle: true, platform: "node", format: "cjs", write: false, logLevel: "silent", jsx: "automatic" };
  process.noDeprecation = true; // three meldet sonst bei jedem Laden seine CJS-Fassung
  const auswerten = (r) => {
    const mod = { exports: {} };
    new Function("module", "exports", "require", r.outputFiles[0].text)(mod, mod.exports, require);
    return mod.exports;
  };
  return plugins ? esbuild.build({ ...opt, plugins }).then(auswerten) : auswerten(esbuild.buildSync(opt));
};

export const option = (args, name) => {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  const wert = args[i + 1];
  if (!wert || wert.startsWith("--")) throw new Error(`${name} braucht einen Wert`);
  args.splice(i, 2);
  return wert;
};
export const schalter = (args, name) => {
  const i = args.indexOf(name);
  if (i >= 0) args.splice(i, 1);
  return i >= 0;
};

export const zeitText = (t) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${(t % 60).toFixed(1).padStart(4, "0")}`;

// main(args) → befunde [{stufe, text, zeit?}]; jede Ausnahme heißt NICHT_GEPRUEFT
export const ausfuehren = async (werkzeug, main) => {
  const args = process.argv.slice(2);
  let ziel, befunde = [], status, grund;
  try {
    ziel = option(args, "--json");
    if (ziel) fs.rmSync(ziel, { force: true });
    befunde = await main(args);
    const hat = (s) => befunde.some((b) => b.stufe === s);
    status = hat("FEHLER") ? "FEHLER" : hat("HINWEIS") ? "HINWEIS" : "OK";
  } catch (e) {
    befunde = [];
    status = "NICHT_GEPRUEFT";
    grund = String(e?.message ?? e);
  }
  const exit = { OK: 0, HINWEIS: 0, FEHLER: 1, NICHT_GEPRUEFT: 2 }[status];
  const n = (s) => befunde.filter((b) => b.stufe === s).length;
  console.log(`ERGEBNIS ${werkzeug}: ${status}${grund ? ` – ${grund}` : ` (${n("FEHLER")} Fehler, ${n("HINWEIS")} Hinweise)`}`);
  if (ziel) fs.writeFileSync(ziel, JSON.stringify({ werkzeug, status, exit, befunde, ...(grund ? { grund } : {}) }, null, 1) + "\n");
  process.exitCode = exit;
};
