import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { RauerGrund } from "../doku-bausteine";
import { lauf, mix, NOIR_ORANGE, rein, SANFT } from "../noir-buehne";
import { TEXT_SCHRIFT } from "../stil";

// Beleg im Hochformat: Ausschnitt eines 1080 px breiten Screenshots, beginnt und endet zwischen zwei Zeilen.
// Maße in Bildpunkten des Screenshots. „zu“ fährt einmal weiter, „marken“ sind eigene gelbe Markierungen.
export type Marke = { ab: number; x: number; y: number; b: number; h?: number };
export const PapierBeleg: React.FC<{
  s: number; ab: number; bild: string; von: number; bis: number; quelle?: string; mitte?: number;
  zu?: { ab: number; von: number }; marken?: Marke[]; ohneGrund?: boolean;
  ausgelassen?: { x: number; y: number; b: number; h: number }; // Satzrest vor dem Zitat, sichtbar als […] ersetzt
}> = ({ s, ab, bild, von, bis, quelle, mitte = 830, zu, marken = [], ohneGrund = false, ausgelassen: a }) => {
  const g = 990 / 1080;
  const rand = 26;
  const hoehe = (bis - von) * g + 2 * rand;
  const top = mitte - hoehe / 2;
  const k = rein(s, ab, 0.4);
  const start = zu ? mix(von, zu.von, lauf(s, zu.ab, zu.ab + 0.8, 0, 1, SANFT)) : von;
  const y = (wert: number) => rand + (wert - start) * g;
  return (
    <AbsoluteFill style={{ backgroundColor: ohneGrund ? undefined : "#060608", overflow: "hidden" }}>
      {!ohneGrund && <RauerGrund />}
      <AbsoluteFill style={{ transform: `translateY(${(1 - k) * 260}px) scale(${1 + lauf(s, ab, ab + 6, 0, 0.025)})`, transformOrigin: `50% ${mitte}px`, opacity: Math.min(1, k * 3) }}>
        {quelle && (<div style={{ position: "absolute", left: 45, right: 45, top: top - 78, display: "flex", alignItems: "center", gap: 16, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 38, color: "#f4f1ea" }}>
          <div style={{ width: 12, height: 46, borderRadius: 4, background: NOIR_ORANGE }} />
          {quelle}
        </div>)}
        <div style={{ position: "absolute", left: 45, top, width: 990, height: hoehe, borderRadius: 20, background: "#fff", overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,0.9)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: zu ? 0 : rand, bottom: zu ? 0 : rand, overflow: "hidden" }}>
            <Img src={staticFile(bild)} style={{ position: "absolute", left: 0, top: y(0) - (zu ? 0 : rand), width: 990, height: 1920 * g }} />
          </div>
          {a && <div style={{ position: "absolute", left: a.x * g, top: y(a.y), width: a.b * g, height: a.h * g, background: "#fff", color: "#6b7280", fontFamily: TEXT_SCHRIFT, fontSize: a.h * g * 0.6, lineHeight: `${a.h * g}px`, textAlign: "right", paddingRight: 14, boxSizing: "border-box" }}>[…]</div>}
          {marken.map((m) => (
            <div key={`${m.x}-${m.y}`} style={{ position: "absolute", left: m.x * g, top: y(m.y), width: m.b * g * lauf(s, m.ab, m.ab + 0.45, 0, 1), height: (m.h ?? 48) * g, background: "#ffe14d", mixBlendMode: "multiply", borderRadius: 4 }} />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
