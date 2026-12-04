import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { useFlaeche } from "./format";
import { ausholen, c01, EXPO, klemm, nachziehen, NOIR_ORANGE } from "./noir-buehne";
import { TEXT_SCHRIFT } from "./stil";

// Teil 4 (04.12.2026) – aus der Tutorial-Auswertung (planung/visuelle-techniken.md, Nachtrag 04.12.):
// FotoAuftritt (Johnny Harris), Ausschnitte (Vox: feste Bühne + Freisteller mit Versatz-Kontur),
// WortSchnitt (Match-Cut auf ein Wort quer durch viele Belege).

// ---------- FotoAuftritt: Foto „kommt durch die Linse“ ----------
// Startet etwas tiefer und unscharf, gleitet in ~0,3 s mit langem Auslauf an seinen Platz und wird scharf.
// Dazu im Plan ein „klick“/„kamera“-Klang auf ab (macht die Regie bei foto3d automatisch).
export const FotoAuftritt: React.FC<{ s: number; ab: number; dauer?: number; weg?: number; children: React.ReactNode }> = ({ s, ab, dauer = 0.32, weg = 46, children }) => {
  const k = interpolate(s, [ab, ab + dauer], [0, 1], { ...klemm, easing: EXPO });
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - k) * weg}px) scale(${1.04 - 0.04 * k})`, filter: k < 1 ? `blur(${(1 - k) * 26}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

// ---------- Ausschnitte: Vox-Bühne ----------
// Fester Hintergrund (bleibt stehen = wirkt wie eine durchgehende Einstellung), davor freigestellte
// Bilder (tools/freistellen.sh), die gestaffelt aufspringen (ausholen + nachziehen).
// stil "halbton": schwarz-weiß mit Rasterpunkten (Zeitungs-Look, macht echte Fotos zum Noir-Stil);
// hoehe = Anteil der kürzeren Bildseite (passt in beiden Formaten). Jeder Ausschnitt bekommt eine versetzte orange Kontur dahinter (Tiefe ohne 3D).
export type AusschnittEl = { bild: string; ab: number; x: number; y: number; hoehe: number; drehung?: number; stil?: "farbe" | "halbton"; kontur?: boolean; rot?: boolean };

export const Ausschnitte: React.FC<{ s: number; grund?: string; elemente: AusschnittEl[]; kamera?: [t: number, zoom: number, x: number, y: number][] }> = ({ s, grund, elemente, kamera }) => {
  const { W, H } = useFlaeche();
  // ruhige Kamera: langsamer Drift, optional Fahrt zu Punkten (zoom, x/y 0 … 1 = Bildpunkt in die Mitte)
  const kp = kamera && kamera.length > 1 ? kamera : [[0, 1.04, 0.5, 0.5] as [number, number, number, number], [9999, 1.04, 0.5, 0.5] as [number, number, number, number]];
  const ts = kp.map((k) => k[0]);
  const zoom = interpolate(s, ts, kp.map((k) => k[1]), { ...klemm, easing: EXPO });
  const fx = interpolate(s, ts, kp.map((k) => k[2]), { ...klemm, easing: EXPO });
  const fy = interpolate(s, ts, kp.map((k) => k[3]), { ...klemm, easing: EXPO });
  const drift = Math.sin(s * 0.35) * 6;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0b0a09" }}>
      <AbsoluteFill style={{ transform: `translate(${(0.5 - fx) * W * zoom + drift}px, ${(0.5 - fy) * H * zoom}px) scale(${zoom})`, transformOrigin: "50% 50%" }}>
        {grund ? <Img src={staticFile(grund)} style={{ position: "absolute", left: -0.08 * W, top: -0.08 * H, width: W * 1.16, height: H * 1.16, objectFit: "cover", filter: "brightness(0.55) saturate(0.6)" }} /> : null}
        {elemente.map((e, i) => {
          const k = ausholen(s, e.ab, 0.5);
          const dreh = nachziehen((t, t0) => ausholen(t, t0, 0.6), s, e.ab, 0.08);
          const h = e.hoehe * Math.min(W, H); // an der kürzeren Seite: gleiche Größe in 16:9 und 9:16
          const halbton = e.stil === "halbton";
          return (
            <div key={i} style={{ position: "absolute", left: e.x * W, top: e.y * H, height: h, transform: `translate(-50%, -100%) scale(${Math.max(0, k)}) rotate(${(e.drehung ?? 0) + (1 - dreh) * -6}deg)`, transformOrigin: "50% 100%", opacity: c01(k * 3) }}>
              <div style={{ position: "relative", height: h }}>
                {/* versetzte Kontur dahinter: dieselbe Silhouette, einfarbig, etwas versetzt */}
                {e.kontur !== false ? (
                  <Img src={staticFile(e.bild)} style={{ position: "absolute", left: 14, top: 10, height: h, filter: `brightness(0) saturate(100%) ${e.rot ? "invert(36%) sepia(90%) saturate(3500%) hue-rotate(345deg)" : "invert(62%) sepia(95%) saturate(1800%) hue-rotate(352deg)"}`, opacity: 0.95 }} />
                ) : null}
                <Img
                  src={staticFile(e.bild)}
                  style={{ position: "relative", height: h, filter: halbton ? "grayscale(1) contrast(1.35) brightness(1.05)" : "drop-shadow(0 18px 30px rgba(0,0,0,0.6))" }}
                />
                {halbton ? (
                  // Rasterpunkte nur innerhalb der Silhouette (Maske = das Bild selbst)
                  <div
                    style={{
                      position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.55,
                      WebkitMaskImage: `url(${staticFile(e.bild)})`, WebkitMaskSize: "100% 100%",
                      background: "radial-gradient(circle, #000 32%, transparent 36%) 0 0 / 7px 7px",
                    }}
                  />
                ) : null}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- WortSchnitt: Match-Cut auf ein Wort ----------
// Viele Belege (Screenshots), jeweils so verschoben, dass dasselbe Wort genau in der Bildmitte steht.
// Das Wort bleibt ruhig, drumherum wechselt alles – erst langsam (8 Bilder), dann immer schneller.
// punkt = Position des Wortes im Screenshot (0 … 1). Dazu je Bild ein leiser „klick“ (Regie macht das).
export type WortBeleg = { bild: string; punkt: [x: number, y: number]; breite?: number };

export const wortSchnittZeiten = (ab: number, anzahl: number, start = 8 / 30, ende = 3 / 30) => {
  const z: number[] = [];
  let t = ab;
  for (let i = 0; i < anzahl; i++) {
    z.push(t);
    t += start + (ende - start) * (anzahl > 1 ? i / (anzahl - 1) : 0);
  }
  return z;
};

export const WortSchnitt: React.FC<{ s: number; ab: number; belege: WortBeleg[]; wort?: string; start?: number; ende?: number }> = ({ s, ab, belege, wort, start, ende }) => {
  const { W, H, hoch } = useFlaeche();
  const zeiten = wortSchnittZeiten(ab, belege.length, start, ende);
  let i = 0;
  zeiten.forEach((t, j) => (s >= t ? (i = j) : null));
  const b = belege[i];
  const breite = (b.breite ?? (hoch ? 1.5 : 1.15)) * W;
  const letzter = i === belege.length - 1;
  const nach = letzter ? c01((s - zeiten[i]) / 0.6) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#f2efe8", overflow: "hidden" }}>
      {/* translate in % des Bildes selbst: der Wort-Punkt landet genau in der Mitte, egal wie hoch der Screenshot ist */}
      <Img src={staticFile(b.bild)} style={{ position: "absolute", width: breite, left: W / 2, top: H / 2, transform: `translate(${-b.punkt[0] * 100}%, ${-b.punkt[1] * 100}%)`, filter: `brightness(${1 - 0.45 * nach})` }} />
      {/* Rand dunkler, die Mitte bleibt das Ziel */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 22%, rgba(5,5,6,0.55) 75%)" }} />
      {wort && letzter ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: H / 2 + (hoch ? 120 : 90), textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 900, fontSize: hoch ? 64 : 56, color: NOIR_ORANGE, letterSpacing: 3, opacity: nach, transform: `translateY(${(1 - nach) * 16}px)` }}>
          <span style={{ background: "rgba(5,5,6,0.92)", padding: "10px 28px", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>{wort}</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
