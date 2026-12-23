import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { TEXT_SCHRIFT } from "../stil";

/**
 * Phase 08a: sechs Standbilder als Qualitätsprobe. Das Bild kommt aus Blender (blender/szene*.py),
 * Remotion legt nur Schrift und Filmlook darüber. Kein Reel, keine Stimme.
 * Bilder liegen privat in public/phase-08a/render/.
 */
export type Probe = { szene: 1 | 2 | 3; zustand: "a" | "b" };

const HELL = "0 2px 5px rgba(0,0,0,0.55), 0 4px 26px rgba(0,0,0,0.75)";

const Zeile: React.FC<{ x: number; y: number; gross: string; klein?: string; dunkel?: boolean; g?: number; kg?: number; rechts?: boolean }> = ({ x, y, gross, klein, dunkel, g = 60, kg, rechts }) => (
  <div style={{ position: "absolute", top: y, [rechts ? "right" : "left"]: x, textAlign: rechts ? "right" : "left", fontFamily: TEXT_SCHRIFT, color: dunkel ? "#17181c" : "#fff", textShadow: dunkel ? "none" : HELL }}>
    <div style={{ fontWeight: 800, fontSize: g, lineHeight: 1.1, letterSpacing: -0.5 }}>{gross}</div>
    {klein && <div style={{ fontWeight: 500, fontSize: kg ?? Math.max(34, g * 0.58), lineHeight: 1.3 }}>{klein}</div>}
  </div>
);

const Titel: React.FC<{ gross: string; klein: string; hinweis: string; top?: number; dunkel?: boolean }> = ({ gross, klein, hinweis, top = 120, dunkel }) => (
  <div style={{ position: "absolute", left: 90, right: 90, top, textAlign: "center", fontFamily: TEXT_SCHRIFT, color: dunkel ? "#1b1512" : "#fff", textShadow: dunkel ? "none" : HELL }}>
    <div style={{ fontWeight: 800, fontSize: 74, lineHeight: 1.1, letterSpacing: -1 }}>{gross}</div>
    <div style={{ fontWeight: 600, fontSize: 48, lineHeight: 1.3 }}>{klein}</div>
    <div style={{ fontWeight: 500, fontSize: 28, lineHeight: 1.35, marginTop: 14, opacity: 0.85 }}>{hinweis}</div>
  </div>
);

const Zahl: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translateX(-50%)", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 96, lineHeight: 1, letterSpacing: -2, color: "#fff", textShadow: HELL }}>{text}</div>
);

const Herkunft: React.FC<{ text: string; dunkel?: boolean; y?: number }> = ({ text, dunkel, y = 1600 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: y, fontFamily: TEXT_SCHRIFT, fontWeight: 500, fontSize: 27, lineHeight: 1.35, color: dunkel ? "rgba(20,20,24,0.8)" : "rgba(255,255,255,0.88)", textShadow: dunkel ? "none" : HELL }}>{text}</div>
);

const Schleier: React.FC<{ von: string }> = ({ von }) => <AbsoluteFill style={{ background: von }} />;

const SCHRIFT: Record<string, React.ReactNode> = {
  "1a": (
    <>
      <Zeile x={60} y={56} gross="Andreas Scheuer" klein="früherer Verkehrsminister, CSU" dunkel g={52} />
      <Zeile x={40} y={1520} rechts gross="725" klein="Seiten zur Maut" g={104} kg={40} />
    </>
  ),
  "1b": (
    <>
      <Schleier von="linear-gradient(180deg, rgba(24,15,9,0) 80%, rgba(24,15,9,0.93) 87%)" />
      <Zeile x={60} y={1656} gross="Zwei Zeugen, zwei Versionen" klein="Schulenberg (CTS Eventim) und Minister Scheuer" g={58} kg={38} />
      <Herkunft y={1784} text="Bundestag, Drucksache 19/30500, S. 517 (Sicht von FDP, Linken, Grünen)" />
    </>
  ),
  "2a": <Titel top={1575} dunkel gross="83 Stimmen, geheim" klein="39 Sitze hat die AfD" hinweis="Modell im Foto des Landtags (2018), Plätze vereinfacht" />,
  "2b": (
    <>
      <Schleier von="linear-gradient(180deg, rgba(8,10,14,0.72) 0%, rgba(8,10,14,0.45) 16%, rgba(8,10,14,0) 27%)" />
      <Titel gross="Mindestens fünf" klein="Stimmen kamen nicht von der AfD" hinweis="Schema. Die Wahl war geheim, 39 ist die Zahl der AfD-Sitze." />
      <Zahl x={250} y={870} text="34" />
      <Zahl x={800} y={880} text="44" />
      <Zahl x={330} y={1735} text="5" />
    </>
  ),
  "3a": (
    <>
      <Schleier von="linear-gradient(180deg, rgba(3,14,12,0.88) 0%, rgba(3,14,12,0.7) 14%, rgba(3,14,12,0) 27%)" />
      <Titel gross="Der Auftrag" klein="KI-Agenten sollen an Chips arbeiten" hinweis="Nachgebaut. Symbolbild: Mikroskopfoto eines Nvidia-Chips" />
    </>
  ),
  "3b": (
    <>
      <Schleier von="linear-gradient(180deg, rgba(40,10,30,0.45) 0%, rgba(40,10,30,0) 22%)" />
      <Titel gross="Und sie?" klein="Planen eine Gruppenhochzeit" hinweis="Frei nachgebaut. Quelle: OpenAI, laut ZDFheute" />
    </>
  ),
};

/** Feines Filmkorn und Randabfall: verbindet Foto, Modell und Schrift zu einem Bild. */
const Filmlook: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.30) 100%)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "overlay" }}>
      <filter id="korn"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={8} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width={1080} height={1920} filter="url(#korn)" />
    </svg>
  </>
);

export const Phase08aBild: React.FC<Probe> = ({ szene, zustand }) => (
  <AbsoluteFill style={{ backgroundColor: "#111" }}>
    <Img src={staticFile(`phase-08a/render/szene${szene}-${zustand}.png`)} style={{ width: 1080, height: 1920 }} />
    <Filmlook />
    {SCHRIFT[`${szene}${zustand}`]}
  </AbsoluteFill>
);
