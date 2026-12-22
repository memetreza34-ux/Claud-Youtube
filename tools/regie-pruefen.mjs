// Prüft einen Szenenplan gegen die Regie-Regeln (planung/regie-system.md).
//   node tools/regie-pruefen.mjs animationen/src/plaene/<video>.ts [--json <datei>]
// Der Plan muss `export const PLAN` und `export const INFO` haben.
// Exit 0 = ok/Hinweise, 1 = FEHLER im Plan, 2 = Plan nicht ladbar. Registrierung eigener Szenen, Komposition
// und Dateien prüft tools/kompositionen-pruefen.mjs (alles zusammen: python3 tools/pruefen.py).
import fs from "node:fs";
import path from "node:path";
import { ANIM, ausfuehren, laden, zeitText as zeit } from "./pruefhilfe.mjs";

await ausfuehren("regie-pruefen", (args) => {
  if (args.length !== 1) throw new Error("Aufruf: node tools/regie-pruefen.mjs <plan.ts>");
  const datei = path.resolve(args[0]);
  if (!fs.existsSync(datei)) throw new Error(`${datei} fehlt`);
  const { PLAN: plan, INFO: info, pruefePlan, inhalte, istIcon } = laden(
    `export { PLAN, INFO } from ${JSON.stringify(datei)}; export { pruefePlan, inhalte } from ${JSON.stringify(path.join(ANIM, "src", "regie", "pruefen.ts"))};
     import * as Icons from "lucide-react"; export const istIcon = (n) => Icons[n] !== undefined;`,
  );
  if (!Array.isArray(plan) || !info) throw new Error(`${datei} exportiert kein PLAN/INFO`);
  const befunde = pruefePlan(plan, info, { istIcon });

  // Klang-Dateien müssen existieren, sonst bricht das Rendern ab
  plan.forEach((s) => {
    const namen = [...(s.klaenge ?? []).map((k) => k.name), ...(s.atmo ? [s.atmo.name] : [])];
    namen.forEach((n) => {
      if (!fs.existsSync(path.join(ANIM, "public", "klang", `${n}.wav`)))
        befunde.push({ stufe: "FEHLER", zeit: s.ab, text: `Klang „${n}“ fehlt in public/klang/ (tools/klang.py ${n} …)` });
    });
    (s.klaenge ?? []).forEach((k) => {
      if (k.ab < s.ab - 0.05 || k.ab > s.bis) befunde.push({ stufe: "HINWEIS", zeit: k.ab, text: `Klang „${k.name}“ liegt außerhalb seiner Szene` });
    });
  });
  befunde.sort((a, b) => a.zeit - b.zeit);

  console.log(`\n${info.titel} (${info.format}, ${info.ende.toFixed(1)} s) – ${plan.length} Szenen\n`);
  const typen = {};
  plan.forEach((s) => (typen[s.typ] = (typen[s.typ] ?? 0) + 1));
  console.log("Bausteine:", Object.entries(typen).map(([t, n]) => `${t} ×${n}`).join(", "));
  console.log("");
  const kuerzel = { figur: "F", beleg: "B", foto: "O", held: "H", hoehepunkt: "!" };
  console.log("Spalte „zeigt“: F Figur · B Beleg · O echtes Foto · H Held · ! Höhepunkt (aus zeigt oder notiz gelesen)\n");
  plan.forEach((s) => {
    const zeigt = inhalte(s);
    console.log(`  ${zeit(s.ab)}–${zeit(s.bis)}  ${String(s.typ).padEnd(9)} ${Object.keys(kuerzel).map((k) => (zeigt.has(k) ? kuerzel[k] : "·")).join("")}  ${s.kapitel ? `[Kapitel ${s.kapitel.nr}] ` : ""}${s.reaktion ? "[+Reaktion] " : ""}${s.notiz ?? ""}`);
  });
  console.log("");
  if (!befunde.length) console.log("✅ Keine Befunde – der Plan hält alle Regie-Regeln ein.");
  befunde.forEach((b) => console.log(`${b.stufe === "FEHLER" ? "❌" : "⚠️ "} ${zeit(b.zeit)}  ${b.text}`));
  const fehler = befunde.filter((b) => b.stufe === "FEHLER").length;
  console.log(`\n${fehler} Fehler, ${befunde.length - fehler} Hinweise`);
  return befunde;
});
