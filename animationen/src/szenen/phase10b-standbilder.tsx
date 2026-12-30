import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { RauerGrund } from "../doku-bausteine";
import { ANTON_SCHRIFT, TEXT_SCHRIFT } from "../stil";

/**
 * Phase 10c: überarbeitete Bilder zu Szene 1, 4, 5 und 8 von „Fünf Stimmen“ (skripte/probe-fuenf-stimmen-v2.md).
 * Jede Szene hängt an s (Sekunden seit Szenenbeginn), das Standbild ist also ein echter Moment der späteren Bewegung.
 * Papier = abgegebene Stimme, Blau = AfD-Sitz, Gelb = die Zahl, um die es gerade geht.
 */
export type Phase10bProps = { szene: "1" | "1b" | "2" | "3a" | "3b" | "4" | "6" | "7" | "8" | "9"; s: number };

export const GELB = "#ffd23f";
export const BLAU = "#2b9bf4";
export const PAPIER = "linear-gradient(158deg, #fffaf0 0%, #f1eadb 55%, #d9cfbc 100%)";
export const klemm = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const AUS = Easing.bezier(0.16, 1, 0.3, 1);
export const FAHRT = Easing.bezier(0.7, 0, 0.2, 1);
export const von = (s: number, ab: number, dauer: number, a = 0, b = 1, easing = AUS) => interpolate(s, [ab, ab + dauer], [a, b], { ...klemm, easing });
/** Fester, wiederholbarer Zufall von -1 bis 1. */
const streu = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };

export const Quelle: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 236 }) => (
  <div style={{ position: "absolute", left: 60, top, whiteSpace: "nowrap", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 28, color: "#d5dae0", textShadow: "0 2px 10px #000" }}>{children}</div>
);
const Zeile: React.FC<{ vor: string; wort: string; nach?: string }> = ({ vor, wort, nach = "" }) => (
  <div style={{ position: "absolute", left: 90, right: 150, top: 1270, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 62, lineHeight: 1.2, color: "#fff", textShadow: "0 3px 8px #000, 0 0 26px rgba(0,0,0,0.8)" }}>
    {vor} <span style={{ color: GELB }}>{wort}</span>{nach}
  </div>
);
/** Alter rauer Grund, aber mit einer Lichtquelle: warm von oben links, zum Rand dunkel. */
export const Raum: React.FC<{ children: React.ReactNode; licht?: string }> = ({ children, licht = "38% 30%" }) => (
  <AbsoluteFill style={{ backgroundColor: "#06080c", overflow: "hidden" }}>
    <RauerGrund ton="#10141b" />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 58% at ${licht}, rgba(255,196,128,0.20) 0%, rgba(120,140,170,0.10) 45%, rgba(0,0,0,0) 75%)` }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.55) 100%)" }} />
    {children}
  </AbsoluteFill>
);
export const Kopf: React.FC<{ zahl: number; wort: string; farbe: string; g?: number }> = ({ zahl, wort, farbe, g = 220 }) => (
  <div style={{ fontFamily: ANTON_SCHRIFT, textAlign: "center", color: "#fff", textShadow: "0 6px 14px rgba(0,0,0,0.75), 0 18px 50px rgba(0,0,0,0.8)" }}>
    <div style={{ fontSize: g, lineHeight: 1.08, color: farbe, letterSpacing: 2 }}>{zahl}</div>
    <div style={{ fontSize: 50, lineHeight: 1.15, letterSpacing: 4 }}>{wort}</div>
  </div>
);

/* ───────── Szene 1: 44 Stimmen gegen 39 Sitze als zwei Stöße, einzeln zählbar ───────── */
export const FUSS = 1212, TAKT = 12.6, BREIT = 398, DECK = 30;
export const Stoss: React.FC<{ n: number; x: number; sitz?: boolean; s: number; ab: number; dauer: number }> = ({ n, x, sitz, s, ab, dauer }) => {
  if (s < ab) return null;
  const lagen = Array.from({ length: n }, (_, i) => ({ i, k: von(s, ab + (i / n) * dauer, 0.22) })).filter((l) => l.k > 0);
  const oben = lagen[lagen.length - 1];
  return (
    <>
      <div style={{ position: "absolute", left: x - 34, top: FUSS - 16, width: BREIT + 100, height: 50, borderRadius: "50%", background: "rgba(0,0,0,0.9)", filter: "blur(18px)" }} />
      {lagen.map(({ i, k }) => (
        <div key={i} style={{
          position: "absolute", left: x + (sitz ? streu(i) * 1.2 : streu(i) * 4), top: FUSS - (i + 1) * TAKT - (1 - k) * 12, width: BREIT, height: TAKT, borderRadius: 1.5, opacity: k, filter: `brightness(${0.74 + 0.26 * (i / 43)})`,
          background: sitz ? "linear-gradient(90deg, #63bbff 0%, #2b9bf4 26%, #1f84d6 70%, #14609f 100%)" : "linear-gradient(90deg, #fffcf3 0%, #f1eadb 34%, #ddd4c2 72%, #b3a894 100%)",
          boxShadow: sitz ? "inset 0 1.5px 0 rgba(255,255,255,0.32), inset 0 -2.5px 1.5px rgba(3,24,48,0.55)" : "inset 0 1.5px 0 rgba(255,255,255,0.75), inset 0 -2.5px 1.5px rgba(74,60,38,0.55)",
        }} />
      ))}
      {/* Oberseite, damit der Stoß ein Körper ist */}
      {oben && (
        <div style={{ position: "absolute", left: x + (sitz ? streu(oben.i) * 1.2 : streu(oben.i) * 4), top: FUSS - (oben.i + 1) * TAKT - (1 - oben.k) * 12 - DECK + 1, width: BREIT, height: DECK, clipPath: "polygon(6% 0, 94% 0, 100% 100%, 0 100%)", background: sitz ? "linear-gradient(100deg, #9ad5ff 0%, #5db7fb 45%, #3a9be6 100%)" : "linear-gradient(100deg, #ffffff 0%, #fbf6ea 50%, #e6decd 100%)" }} />
      )}
    </>
  );
};
const Einstieg: React.FC<{ s: number }> = ({ s }) => {
  const zaehl = (ab: number, dauer: number, n: number) => Math.round(interpolate(s, [ab, ab + dauer], [0, n], klemm));
  const oben = (n: number) => FUSS - Math.max(6, n) * TAKT;
  const a = zaehl(0.1, 1.5, 44), b = zaehl(1.7, 1.2, 39);
  return (
    <Raum>
      <div style={{ position: "absolute", left: 40, top: 286, width: 1000, height: 600, overflow: "hidden", borderRadius: 6, boxShadow: "0 40px 90px rgba(0,0,0,0.8)" }}>
        <Img src={staticFile("phase-08a/bild/saal-1825.jpg")} style={{ position: "absolute", left: -70, top: -40, width: 1140, scale: String(von(s, 0, 5.5, 1.06, 1, Easing.linear)), filter: "saturate(0.75) brightness(1.55) contrast(1.05)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,11,17,0.12) 0%, rgba(8,11,17,0.45) 50%, rgba(8,11,17,0.90) 100%)" }} />
      </div>
      <Quelle top={202}>Sitze: Landeswahlleiterin · Stimmen: Landtag Sachsen-Anhalt</Quelle>
      <Quelle top={240}>Foto: Olaf Kosinsky, CC BY-SA 3.0 de (bearbeitet)</Quelle>
      <Stoss n={44} x={104} s={s} ab={0.1} dauer={1.5} />
      <Stoss n={39} x={578} sitz s={s} ab={1.7} dauer={1.2} />
      <div style={{ position: "absolute", left: 104, width: BREIT, top: oben(a) - 350 }}><Kopf zahl={a} wort="STIMMEN" farbe={GELB} /></div>
      {b > 0 && <div style={{ position: "absolute", left: 578, width: BREIT, top: oben(b) - 350 }}><Kopf zahl={b} wort="AFD-SITZE" farbe={BLAU} /></div>}
      <Zeile vor="nur" wort="neununddreißig" nach=" Sitze" />
    </Raum>
  );
};

/* ───────── Szene 1, Variante b: Halbrund aus präzisen Segmenten statt Punkten ───────── */
const RINGE: [number, number][] = [[214, 8], [264, 11], [314, 13], [364, 15], [414, 17], [464, 19]];
const PLAETZE = RINGE.flatMap(([r, n]) => Array.from({ length: n }, (_, i) => ({ r, w0: (i / n) * 180, w1: ((i + 1) / n) * 180 }))).sort((p, q) => p.w0 + p.w1 - q.w0 - q.w1);
const pt = (r: number, w: number) => `${(540 - Math.cos((w * Math.PI) / 180) * r).toFixed(2)} ${(-Math.sin((w * Math.PI) / 180) * r).toFixed(2)}`;
const segment = (r: number, w0: number, w1: number) => {
  const l = (4.5 / r) * (180 / Math.PI), a = r - 20, b = r + 20;
  return `M${pt(a, w0 + l)} L${pt(b, w0 + l)} A${b} ${b} 0 0 1 ${pt(b, w1 - l)} L${pt(a, w1 - l)} A${a} ${a} 0 0 0 ${pt(a, w0 + l)}Z`;
};
const EinstiegHalbrund: React.FC<{ s: number }> = ({ s }) => (
  <Raum licht="60% 34%">
    <Quelle>Sitze: Landeswahlleiterin · Stimmen: Landtag Sachsen-Anhalt</Quelle>
    <div style={{ position: "absolute", left: 60, top: 300, fontFamily: ANTON_SCHRIFT, display: "flex", alignItems: "flex-end", gap: 34, textShadow: "0 10px 30px #000" }}>
      <div style={{ fontSize: 340, lineHeight: 1.02, letterSpacing: 2, color: GELB }}>44</div>
      <div style={{ fontSize: 84, lineHeight: 1.1, paddingBottom: 40, color: "#fff", letterSpacing: 2 }}>STIMMEN</div>
    </div>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="sitzBlau" gradientUnits="userSpaceOnUse" cx={760} cy={-420} r={620}><stop offset="0" stopColor="#7cc8ff" /><stop offset="0.45" stopColor="#2b9bf4" /><stop offset="1" stopColor="#1668b0" /></radialGradient>
        <radialGradient id="sitzGrau" gradientUnits="userSpaceOnUse" cx={560} cy={-460} r={760}><stop offset="0" stopColor="#69727e" /><stop offset="0.6" stopColor="#3b434e" /><stop offset="1" stopColor="#252b34" /></radialGradient>
      </defs>
      <g transform="translate(0 1200)">
        {PLAETZE.map((p, i) => {
          const k = von(s, 0.2 + i * 0.012, 0.35), d = segment(p.r, p.w0, p.w1), afd = i >= 44;
          return (
            <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 30})`}>
              <path d={d} transform="translate(0 11)" fill={afd ? "#0c3c68" : "#12161c"} />
              <path d={d} fill={afd ? "url(#sitzBlau)" : "url(#sitzGrau)"} stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
            </g>
          );
        })}
      </g>
    </svg>
    <div style={{ position: "absolute", left: 340, width: 400, top: 1010, textAlign: "center", fontFamily: ANTON_SCHRIFT, color: "#fff" }}>
      <div style={{ fontSize: 158, lineHeight: 1.02, color: BLAU }}>39</div>
      <div style={{ fontSize: 44, letterSpacing: 3, lineHeight: 1.1 }}>AFD-SITZE</div>
    </div>
    <Zeile vor="nur" wort="neununddreißig" nach=" Sitze" />
  </Raum>
);

/* ───────── Szene 4 und Übergang: 41 Stimmzettel, ein leeres Feld, die Fahrt hinein öffnet den Saal ───────── */
export const ZIEL = { x: 574, y: 763, b: 171, h: 212 }; // Einzelzettel in Bild 20 von blender/szene2_geheim.py
export const ZB = 88, ZH = (ZB * ZIEL.h) / ZIEL.b, LX = 24, LY = 16, FELD_X = 158, FELD_Y = 476;
export const LEER = { x: FELD_X + 6 * (ZB + LX), y: FELD_Y + 5 * (ZH + LY) };
export const HOCH = 200; // Filmversatz wie in phase10a-probe.tsx

export const Zettel: React.FC<{ i: number }> = ({ i }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: 3, background: PAPIER, rotate: `${streu(i) * 1.5}deg`, boxShadow: "0 1px 1px rgba(0,0,0,0.5), 0 9px 16px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.35)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 5, background: "linear-gradient(180deg, rgba(90,75,50,0.20), rgba(255,255,255,0.55) 45%, rgba(255,255,255,0))" }} />
    <svg viewBox="0 0 96 119" style={{ position: "absolute", inset: 0 }}>
      <circle cx={48} cy={33} r={15} fill="none" stroke="#4b4a48" strokeWidth={2.4} />
      <path d={`M${38 + streu(i + 5)} ${22 + streu(i + 9)} L${59 + streu(i + 2) * 2} ${45 + streu(i + 3)} M${59 + streu(i + 7)} ${21 + streu(i + 4)} L${37 + streu(i + 6) * 2} ${45 + streu(i + 8)}`} stroke="#1b2f66" strokeWidth={3.6} strokeLinecap="round" />
      <path d="M22 78h52M22 90h38" stroke="#8e8879" strokeWidth={2.6} opacity={0.6} />
    </svg>
  </div>
);
const EineFehlt: React.FC<{ s: number }> = ({ s }) => {
  const fahrt = von(s, 2.2, 0.9, 0, 1, FAHRT);
  const auf = von(s, 2.85, 0.6, 0, 1, FAHRT);
  const zoom = 1 + (ZIEL.b / ZB - 1) * fahrt;
  // Der leere Platz landet genau dort, wo im 3D-Bild der Zettel schwebt
  const tx = (ZIEL.x - LEER.x) * fahrt, ty = (ZIEL.y - LEER.y) * fahrt;
  const leer = { l: LEER.x + tx, t: LEER.y + ty, b: ZB * zoom, h: ZH * zoom };
  const r = (a: number, b: number) => a + (b - a) * auf;
  const oeffnung = `inset(${r(leer.t, 0)}px ${r(1080 - leer.l - leer.b, 0)}px ${r(1920 - leer.t - leer.h, 0)}px ${r(leer.l, 0)}px)`;
  const src = staticFile("phase-10c/saal-0020.png");
  const text = 1 - von(s, 2.2, 0.35);
  return (
    <Raum licht="70% 52%">
      <div style={{ opacity: text }}>
        <Quelle>Erster Wahlgang · Landtag Sachsen-Anhalt</Quelle>
        <div style={{ position: "absolute", left: FELD_X, right: 1080 - (LEER.x + ZB), top: 288, display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontFamily: ANTON_SCHRIFT, color: "#fff", textShadow: "0 8px 24px #000" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
            <div style={{ fontSize: 158, lineHeight: 1.05, color: GELB }}>41</div>
            <div style={{ fontSize: 54, lineHeight: 1.2, paddingBottom: 18, letterSpacing: 2 }}>STIMMEN</div>
          </div>
          <div style={{ fontSize: 54, lineHeight: 1.2, paddingBottom: 18, letterSpacing: 2 }}>42 NÖTIG</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${LEER.x}px ${LEER.y}px`, translate: `${tx}px ${ty}px`, scale: String(zoom) }}>
        {Array.from({ length: 41 }, (_, i) => {
          const k = von(s, 0.05 + i * 0.022, 0.3);
          return (
            <div key={i} style={{ position: "absolute", left: FELD_X + (i % 7) * (ZB + LX), top: FELD_Y + Math.floor(i / 7) * (ZH + LY), width: ZB, height: ZH, opacity: k, translate: `0px ${(1 - k) * -26}px`, filter: `brightness(${0.80 + 0.20 * Math.min(1, (i % 7) / 6 * 0.45 + Math.floor(i / 7) / 5 * 0.55)})` }}>
              <Zettel i={i} />
            </div>
          );
        })}
        {/* Das leere Feld: in den Tisch eingelassen, nicht gestrichelt */}
        <div style={{ position: "absolute", left: LEER.x, top: LEER.y, width: ZB, height: ZH, borderRadius: 3, background: "rgba(0,0,0,0.62)", boxShadow: `inset 0 7px 14px rgba(0,0,0,0.95), inset 0 0 0 3px ${GELB}, 0 0 ${34 + 10 * Math.sin(s * 5)}px rgba(255,210,63,0.62)` }} />
      </div>
      {s >= 2.85 && (
        <AbsoluteFill style={{ clipPath: oeffnung }}>
          <Img src={src} style={{ position: "absolute", top: 1920 - HOCH - 1, width: 1080, height: 1920, transform: "scaleY(-1)" }} />
          <Img src={src} style={{ position: "absolute", top: -HOCH, width: 1080, height: 1920 }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,8,12,0.62) 0%, rgba(6,8,12,0.40) 15%, rgba(6,8,12,0) 30%, rgba(6,8,12,0) 76%, rgba(6,8,12,0.45) 100%)" }} />
          <div style={{ opacity: von(s, 3.3, 0.3) }}><Quelle>Modell · Saal: Olaf Kosinsky, CC BY-SA 3.0 de (bearbeitet)</Quelle></div>
        </AbsoluteFill>
      )}
      {s >= 2.85 && auf < 1 && (
        <div style={{ position: "absolute", left: r(leer.l, 0), top: r(leer.t, 0), width: r(leer.b, 1080), height: r(leer.h, 1920), boxSizing: "border-box", border: `${4 * zoom}px solid ${GELB}`, boxShadow: "0 0 60px rgba(255,210,63,0.45), 0 30px 80px rgba(0,0,0,0.7)", opacity: 1 - auf * 0.6 }} />
      )}
      {s < 2.6 ? <Zeile vor="nur eine einzige" wort="Stimme" /> : <Zeile vor="Im" wort="zweiten" />}
    </Raum>
  );
};

/* ───────── Szene 8: amtlicher Auszug, darunter nur die drei entscheidenden Wörter ───────── */
/** Ausschnitt aus Seite 28 des amtlichen PDFs, unverändert. Maße in PDF-Punkten, Ursprung unten links. */
export const AUSSCHNITT = { links: 43, rechts: 510, unten: 667.5, oben: 765 };
export const DOK = 1000, M = DOK / (AUSSCHNITT.rechts - AUSSCHNITT.links);
const MARKEN = [{ x: 388.2, b: 107.6, oben: 702, ab: 0.7 }, { x: 56.7, b: 31.2, oben: 684.5, ab: 1.0 }]; // „in geheimer Abstim-“ und „mung“
const Verfassung: React.FC<{ s: number }> = ({ s }) => {
  const k = von(s, 0, 0.5);
  return (
    <Raum licht="50% 32%">
      <div style={{ position: "absolute", left: 40, top: 420, width: DOK, padding: "50px 0 62px", borderRadius: 3, background: "linear-gradient(165deg, #ffffff 0%, #fbf9f4 60%, #ece7dc 100%)", boxShadow: "0 2px 2px rgba(0,0,0,0.5), 0 14px 26px rgba(0,0,0,0.5), 0 60px 110px rgba(0,0,0,0.75)", translate: `0px ${(1 - k) * 60}px`, rotate: `${-1.6 * (1 - k)}deg`, opacity: k }}>
        <div style={{ position: "relative", width: DOK, height: (AUSSCHNITT.oben - AUSSCHNITT.unten) * M }}>
          <Img src={staticFile("phase-10b/verfassung-art65.png")} style={{ width: "100%", height: "100%", mixBlendMode: "multiply" }} />
          {MARKEN.map((m) => (
            <div key={m.x} style={{ position: "absolute", left: (m.x - AUSSCHNITT.links) * M - 5, top: (AUSSCHNITT.oben - m.oben) * M - 1, width: (m.b * M + 10) * von(s, m.ab, 0.3, 0, 1, Easing.inOut(Easing.quad)), height: 15 * M, borderRadius: "3px 8px 4px 7px", background: GELB, mixBlendMode: "multiply" }} />
          ))}
        </div>
      </div>
      <Quelle top={776}>Verfassung des Landes Sachsen-Anhalt, Art. 65 Abs. 1</Quelle>
      <div style={{ position: "absolute", left: 60, top: 880, fontFamily: ANTON_SCHRIFT, color: "#fff", lineHeight: 1.12, textShadow: "0 10px 30px #000", opacity: von(s, 1.1, 0.3), translate: `0px ${von(s, 1.1, 0.4, 24, 0)}px` }}>
        <div style={{ fontSize: 124 }}>„IN <span style={{ color: GELB }}>GEHEIMER</span></div>
        <div style={{ fontSize: 124 }}>ABSTIMMUNG“</div>
      </div>
      <Zeile vor="Denn die Wahl war" wort="geheim" nach="." />
    </Raum>
  );
};

/* ───────── Szene 2: Name und Ort ───────── */
const Ort: React.FC<{ s: number }> = ({ s }) => (
  <Raum>
    <Quelle top={202}>Landtag in Magdeburg, Archivfoto</Quelle>
    <Quelle top={240}>Foto: Torsten Maue, CC BY-SA 2.0</Quelle>
    <div style={{ position: "absolute", left: 40, top: 300, width: 1000, height: 640, overflow: "hidden", borderRadius: 6, boxShadow: "0 40px 90px rgba(0,0,0,0.8)" }}>
      <Img src={staticFile("phase-10a/landtag.jpg")} style={{ position: "absolute", left: von(s, 0, 3, 0, -40, Easing.linear), top: -90, width: 1040 }} />
    </div>
    <div style={{ position: "absolute", left: 60, top: 985, opacity: von(s, 0.3, 0.3), translate: `${von(s, 0.3, 0.45, -30, 0)}px 0px` }}>
      <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 124, lineHeight: 1.12, color: "#fff", textShadow: "0 10px 30px #000" }}>ULRICH SIEGMUND</div>
      <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 42, lineHeight: 1.3, color: BLAU }}>AfD</div>
    </div>
    <Zeile vor="will" wort="Ministerpräsident" />
  </Raum>
);

/* ───────── Latte: ein Platz je Lamelle, die Linie steht hinter dem 42. ───────── */
export const Latte: React.FC<{ n: number; top: number; zahl?: number; platz?: (i: number) => number; ziel?: number; glut?: number; luecke?: number; blau: (i: number) => number; stimme?: (i: number) => number }> = ({ n, top, zahl = 39, platz = () => 1, ziel = 1, glut = 0.45, luecke = 1, blau, stimme }) => {
  const schritt = 960 / n, linie = 60 + 42 * schritt - 1;
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: top - 116, opacity: zahl > 0 ? 1 : 0, display: "flex", alignItems: "flex-end", gap: 16, fontFamily: ANTON_SCHRIFT, color: "#fff", textShadow: "0 8px 24px #000" }}>
        <div style={{ fontSize: 116, lineHeight: 1, color: BLAU }}>{zahl}</div>
        <div style={{ fontSize: 50, lineHeight: 1.2, letterSpacing: 2, paddingBottom: 4 }}>AFD-SITZE</div>
      </div>
      <div style={{ position: "absolute", right: 1080 - linie + 14, top: top - 70, opacity: ziel, fontFamily: ANTON_SCHRIFT, fontSize: 50, lineHeight: 1.2, letterSpacing: 2, color: "#fff", textShadow: "0 8px 24px #000" }}>42 NÖTIG</div>
      {Array.from({ length: n }, (_, i) => {
        const b = blau(i), p = stimme ? stimme(i) : 0;
        const lage: React.CSSProperties = { position: "absolute", inset: 0, borderRadius: 2 };
        return (
          <div key={i} style={{ position: "absolute", left: 60 + i * schritt, opacity: platz(i), top, width: schritt - (i >= 39 ? 4 : 2.5), height: 190 }}>
            <div style={{ ...lage, background: "rgba(0,0,0,0.6)", boxShadow: `inset 0 0 0 3px ${i >= 39 ? `rgba(255,${Math.round(255 - 45 * luecke)},${Math.round(255 - 192 * luecke)},${0.1 + 0.9 * luecke})` : "rgba(255,255,255,0.10)"}, inset 0 6px 10px rgba(0,0,0,0.9)${i >= 39 ? `, 0 0 ${8 + 14 * glut}px rgba(255,210,63,${glut * luecke})` : ""}` }} />
            {b > 0 && <div style={{ ...lage, opacity: b, background: "linear-gradient(180deg, #7cc8ff 0%, #2b9bf4 9%, #1f84d6 60%, #135a99 100%)", boxShadow: "inset 2px 0 0 rgba(255,255,255,0.30), inset -2.5px 0 1.5px rgba(3,24,48,0.55), 0 10px 16px rgba(0,0,0,0.5)" }} />}
            {p > 0 && <div style={{ ...lage, opacity: p, translate: `0px ${(1 - p) * -70}px`, background: "linear-gradient(180deg, #ffffff 0%, #f1eadb 9%, #ddd4c2 100%)", boxShadow: "inset 2px 0 0 rgba(255,255,255,0.8), inset -2.5px 0 1.5px rgba(74,60,38,0.5), 0 10px 16px rgba(0,0,0,0.5)" }} />}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: linie - 3, top: top - 66, width: 6, height: 286 * ziel, background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.8)" }} />
    </>
  );
};
const Huerde: React.FC<{ s: number }> = ({ s }) => (
  <Raum>
    <Quelle top={202}>Sitze: Landeswahlleiterin · Mehrheit: Landtag Sachsen-Anhalt</Quelle>
    <Quelle top={240}>Archivfoto: Torsten Maue, CC BY-SA 2.0 (Ausschnitt)</Quelle>
    <div style={{ position: "absolute", left: 40, top: 300, width: 1000, height: 470, overflow: "hidden", borderRadius: 6, boxShadow: "0 40px 90px rgba(0,0,0,0.8)" }}>
      <Img src={staticFile("phase-10a/landtag.jpg")} style={{ position: "absolute", left: -40, top: -225, width: 1080 }} />
    </div>
    <Latte n={42} top={960} blau={(i) => (i < 39 ? von(s, 0.3 + i * 0.02, 0.25) : 0)} />
    <Zeile vor="die AfD allein reicht also" wort="nicht" />
  </Raum>
);

/* ───────── Szene 3b: zwei Gruppen Namensschilder, alle gleich ───────── */
export const Schild: React.FC<{ name: string; x: number; y: number; k: number }> = ({ name, x, y, k }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 468, height: 158, opacity: k, translate: `0px ${(1 - k) * 34}px` }}>
    <div style={{ position: "absolute", left: 6, right: 6, bottom: -12, height: 26, borderRadius: "50%", background: "rgba(0,0,0,0.85)", filter: "blur(10px)" }} />
    <div style={{ position: "absolute", left: 12, right: 12, top: 0, height: 14, clipPath: "polygon(1.5% 0, 98.5% 0, 100% 100%, 0 100%)", background: "#8d8779" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 12, bottom: 0, clipPath: "polygon(2.5% 0, 97.5% 0, 100% 100%, 0 100%)", background: "linear-gradient(176deg, #fbf6ea 0%, #e9e2d3 60%, #cfc6b4 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON_SCHRIFT, fontSize: 88, letterSpacing: 2, color: "#17191d" }}>{name}</div>
  </div>
);
export const Gruppe: React.FC<{ top: number; k: number; children: string }> = ({ top, k, children }) => (
  <div style={{ position: "absolute", left: 60, top, fontFamily: ANTON_SCHRIFT, fontSize: 60, lineHeight: 1.2, letterSpacing: 2, color: "#fff", opacity: k, textShadow: "0 8px 24px #000" }}>{children}</div>
);
const Ankuendigung: React.FC<{ s: number }> = ({ s }) => (
  <Raum>
    <Quelle>Ankündigungen vor der Wahl · Quellen: LTO, ZDFheute</Quelle>
    <Schild name="CDU" x={60} y={416} k={von(s, 0, 0.3)} />
    <Schild name="SPD" x={552} y={416} k={von(s, 0.5, 0.3)} />
    <Schild name="GRÜNE" x={60} y={608} k={von(s, 0.9, 0.3)} />
    <Schild name="LINKE" x={552} y={608} k={von(s, 1.4, 0.3)} />
    <Gruppe top={320} k={von(s, 1.9, 0.3)}>WOLLEN SEINE WAHL VERHINDERN</Gruppe>
    <Schild name="BSW" x={60} y={960} k={von(s, 3.6, 0.3)} />
    <Gruppe top={864} k={von(s, 4.2, 0.3)}>WILL SICH ENTHALTEN</Gruppe>
    <Zeile vor="Das BSW will sich" wort="enthalten" nach="." />
  </Raum>
);

/* ───────── Szene 6: neuer Schritt nach der Frage – Grenze bei 39, mindestens fünf darüber ───────── */
const Kern: React.FC<{ s: number }> = ({ s }) => {
  const src = staticFile("phase-10c/saal-0239.png");
  return (
    <AbsoluteFill style={{ backgroundColor: "#111", overflow: "hidden" }}>
      <Img src={src} style={{ position: "absolute", top: 1920 - HOCH - 1, width: 1080, height: 1920, transform: "scaleY(-1)" }} />
      <Img src={src} style={{ position: "absolute", top: -HOCH, width: 1080, height: 1920 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 48% 11% at 76% 21.5%, rgba(6,8,12,0.72) 0%, rgba(6,8,12,0.5) 55%, rgba(6,8,12,0) 100%), linear-gradient(180deg, rgba(6,8,12,0.70) 0%, rgba(6,8,12,0.55) 13%, rgba(6,8,12,0) 19%, rgba(6,8,12,0) 62%, rgba(6,8,12,0.45) 69%, rgba(6,8,12,0.35) 100%)" }} />
      <Quelle top={202}>Modell · Sitze: Landeswahlleiterin · Stimmen: Landtag Sachsen-Anhalt</Quelle>
      <Quelle top={240}>Saal: Olaf Kosinsky, CC BY-SA 3.0 de (bearbeitet)</Quelle>
      <div style={{ position: "absolute", left: 500, width: 400, top: 660, textAlign: "center", fontFamily: ANTON_SCHRIFT, color: "#fff", textShadow: "0 4px 14px rgba(0,20,50,0.8)" }}>
        <div style={{ fontSize: 190, lineHeight: 1.05 }}>39</div>
        <div style={{ fontSize: 54, lineHeight: 1.2, letterSpacing: 3 }}>AFD-SITZE</div>
      </div>
      <div style={{ position: "absolute", left: 490, top: 318, fontFamily: ANTON_SCHRIFT, color: "#fff", textShadow: "0 4px 14px #000, 0 0 40px rgba(0,0,0,0.7)", opacity: von(s, 0.4, 0.3) }}>
        <div style={{ fontSize: 100, lineHeight: 1.12, color: GELB }}>MINDESTENS 5</div>
        <div style={{ fontSize: 48, lineHeight: 1.25, letterSpacing: 1 }}>AUS ANDEREN FRAKTIONEN</div>
      </div>
      <Zeile vor="Mindestens" wort="fünf" />
    </AbsoluteFill>
  );
};

/* ───────── Szene 7: fünf Stimmzettel, keiner trägt einen Namen ───────── */
const Namenlos: React.FC<{ s: number }> = ({ s }) => (
  <Raum licht="40% 24%">
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={{ position: "absolute", left: 67 + i * 194, top: 300, width: 88, height: 109, transformOrigin: "0 0", scale: "1.93", translate: `0px ${Math.sin(s * 1.6 + i) * 5}px` }}><Zettel i={i + 3} /></div>
    ))}
    <Img src={staticFile("posen/a-2-nachdenklich-kinn-halten.jpg")} style={{ position: "absolute", left: 170, top: 540, width: 740, height: 740, filter: "brightness(1.12)", maskImage: "radial-gradient(ellipse 50% 50% at 50% 47%, #000 58%, transparent 98%)" }} />
    <Zeile vor="zeigt das Wahlergebnis" wort="nicht" nach="." />
  </Raum>
);

/* ───────── Szene 9: Antwort auf die Frage – ohne die fünf endet der Balken vor der Linie ───────── */
const Schluss: React.FC<{ s: number }> = ({ s }) => (
  <Raum>
    <Quelle top={202}>Sitze: Landeswahlleiterin · Stimmen: Landtag Sachsen-Anhalt</Quelle>
    <Quelle top={240}>Archivfoto 2018: Olaf Kosinsky, CC BY-SA 3.0 de (Ausschnitt)</Quelle>
    <div style={{ position: "absolute", left: 40, top: 300, width: 1000, height: 470, overflow: "hidden", borderRadius: 6, boxShadow: "0 40px 90px rgba(0,0,0,0.8)" }}>
      <Img src={staticFile("phase-08a/bild/saal-1803.jpg")} style={{ position: "absolute", left: 0, top: -20, width: 1000, filter: "brightness(1.35)" }} />
    </div>
    <Latte n={44} top={960} blau={(i) => (i < 39 ? 1 : 0)} stimme={(i) => (i < 39 ? 0 : 1 - von(s, 1 + (i - 39) * 0.12, 0.35))} />
    <Zeile vor="diesen Wahlgang nicht" wort="gewonnen" nach="." />
  </Raum>
);

const SZENEN = { "1": Einstieg, "1b": EinstiegHalbrund, "2": Ort, "3a": Huerde, "3b": Ankuendigung, "4": EineFehlt, "6": Kern, "7": Namenlos, "8": Verfassung, "9": Schluss };
export const Phase10bStandbild: React.FC<Phase10bProps> = ({ szene, s }) => {
  const Szene = SZENEN[szene];
  return <Szene s={s} />;
};
