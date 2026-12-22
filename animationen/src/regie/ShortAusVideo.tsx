import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { klang } from "../noir-buehne";
import { Untertitel } from "../Untertitel";
import { Regie } from "./Regie";
import type { Szene } from "./typen";

// Short aus einem langen Video: Bild und Klänge kommen aus dem Szenenplan des langen Videos,
// Ton und Untertitel aus tools/short_aus_video.py (Ordner mit audio.wav, musik.wav, untertitel.json, stuecke.json).
// Jedes Bild des Shorts zeigt genau das Bild des langen Videos zur selben gesprochenen Stelle – nur im Hochformat,
// weil alle Bausteine sich über useFlaeche() an 9:16 anpassen.
export type Stueck = [von: number, bis: number, start: number];

export const shortDauer = (stuecke: Stueck[]) => stuecke.reduce((a, [v, b]) => a + (b - v), 0);

export const langeZeit = (t: number, stuecke: Stueck[]) => {
  for (const [v, b, st] of stuecke) if (t >= st && t < st + (b - v)) return v + (t - st);
  const [v, b] = stuecke[stuecke.length - 1];
  return Math.min(b, v + (t - stuecke[stuecke.length - 1][2]));
};

// Belege für Shorts im Hochformat: aus „x.png“ wird „x-hoch.png“ (tools/screenshots/shot.py … --breite 540 --hoehe 960)
export const planFuerHochformat = (plan: Szene[]): Szene[] =>
  plan.map((p) => (p.typ === "artikel" ? { ...p, bild: p.bild.replace(/\.png$/, "-hoch.png"), verhaeltnis: 9 / 16 } : p));

export const ShortAusVideo: React.FC<{
  plan: Szene[];
  eigeneSzenen: Record<string, (s: number, sz: Szene) => React.ReactNode>;
  stuecke: Stueck[];
  ordner: string; // z. B. "short-03a"
  begruessungStueck?: number; // Index des Stücks mit „Willkommen beim Strichermittler“ (dort keine Untertitel)
}> = ({ plan, eigeneSzenen, stuecke, ordner, begruessungStueck }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const lang = langeZeit(t, stuecke);
  const hochPlan = React.useMemo(() => planFuerHochformat(plan), [plan]); // gleiches Objekt für alle Bilder: Regie prüft den Plan nur einmal
  // Klänge des langen Videos, die in ein Stück fallen, auf die Short-Zeit umrechnen
  const klaenge: { ab: number; name: string; laut: number }[] = [];
  for (const p of plan)
    for (const k of p.klaenge ?? [])
      for (const [v, b, st] of stuecke) if (k.ab >= v && k.ab < b - 0.15) klaenge.push({ ab: st + (k.ab - v), name: k.name, laut: k.laut ?? 0.4 });
  const ohne: [number, number][] =
    begruessungStueck !== undefined ? [[stuecke[begruessungStueck][2] * 1000, (stuecke[begruessungStueck][2] + stuecke[begruessungStueck][1] - stuecke[begruessungStueck][0]) * 1000 - 50]] : [];
  return (
    <AbsoluteFill style={{ backgroundColor: "#050506" }}>
      <Audio src={staticFile(`${ordner}/audio.wav`)} />
      <Audio src={staticFile(`${ordner}/musik.wav`)} />
      {klaenge.map((k, i) => (
        <Sequence key={i} from={Math.round(k.ab * fps)}>
          <Audio src={klang(k.name)} volume={k.laut} />
        </Sequence>
      ))}
      <Regie plan={hochPlan} eigeneSzenen={eigeneSzenen} zeit={lang} />
      <Untertitel datei={`${ordner}/untertitel.json`} top={1920 - 420} wechselMs={1080} groesse={60} saetze ohne={ohne} />
    </AbsoluteFill>
  );
};
