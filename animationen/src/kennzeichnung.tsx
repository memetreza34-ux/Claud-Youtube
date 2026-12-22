import React from "react";
import { TEXT_SCHRIFT } from "./stil";

/**
 * Einzige Kennzeichnung für alles, was wie ein Original aussieht, aber keins ist.
 * Regel und Wortwahl: planung/reel-regeln.md, „Belege und Nachgestelltes“.
 *  nachgestellt = Szene/Nachricht, die es so oder ähnlich gab
 *  beispiel     = erfundene Musterdaten (Konto, Formular)
 *  vereinfacht  = echter Inhalt in eigener Darstellung (z. B. Urteil in Stichpunkten)
 */
export type KennArt = "nachgestellt" | "beispiel" | "vereinfacht";
const TEXT: Record<KennArt, string> = { nachgestellt: "NACHGESTELLT", beispiel: "BEISPIEL", vereinfacht: "VEREINFACHT DARGESTELLT" };

export const Kennzeichnung: React.FC<{ art?: KennArt; text?: string; hell?: boolean; groesse?: number; style?: React.CSSProperties }> = ({
  art = "nachgestellt", text, hell = false, groesse = 30, style,
}) => (
  <div
    style={{
      display: "inline-block", whiteSpace: "nowrap", padding: "6px 16px", borderRadius: 8,
      background: hell ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.7)", border: `2px solid ${hell ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.5)"}`,
      fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: groesse, letterSpacing: 2, lineHeight: 1.2, color: hell ? "#23232a" : "#ffffff",
      ...style,
    }}
  >
    {text ?? TEXT[art]}
  </div>
);
