import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/Caveat";
import { AbsoluteFill, Easing, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { klang } from "../noir-buehne";
import { ANTON_SCHRIFT, TEXT_SCHRIFT } from "../stil";
import { Untertitel } from "../Untertitel";
import { FAHRT, GELB, klemm, Quelle, Raum, von } from "./phase10b-standbilder";
import { Z } from "./reel-20-rauchmelder-zeiten";

/**
 * Reel 20 „Was ein Rauchmelder über dich verrät“ (skripte/reel-20-rauchmelder.md).
 * Held ist der Messstreifen: Er läuft aus dem Melder, wird zum Tagebuch, zu Stundenpunkten und wartet am Ende an der Tür.
 * 3D-Bilder aus blender/wohnung.py, alle Medien privat in public/reel-20/.
 */
export const REEL20_SEK = Z.ende + 1.6;

const { fontFamily: HAND } = loadFont("normal", { weights: ["700"], subsets: ["latin", "latin-ext"] });
const FEUCHT = "#1766b8", WARM = "#e2540c", TINTE = "#1d2a44";
const LINEAR = Easing.linear, RUHIG = Easing.inOut(Easing.quad);
const datei = (n: string) => staticFile(`reel-20/${n}`);
const bild = (ordner: string, n: number) => datei(`${ordner}/${String(n).padStart(4, "0")}.jpg`);

/* Schnitte, alle vom Wort aus gedacht */
const T = {
  vonovia: Z.deutschlands - 0.22,
  zentrale: Z.neue - 0.25,
  messen: Z.messen - 0.45,
  schlaf: Z.schlaefst - 0.5,
  morgen: Z.morgens - 0.12,
  kueche: Z.abends - 0.3,
  leer: Z.niemand1 - 0.42,
  tagebuch: Z.tagebuch - 1.15,
  techem: Z.techem - 0.3,
  chemnitz: Z.forscher - 0.3,
  raten: Z.raten - 1.35,
  spuren: Z.spuren1 - 0.95,
  deutung: Z.kaelter - 1.1,
  wieder: Z.melder2 - 0.75,
  flur: Z.beweisen - 0.25,
};
const WARTET = 9; // Bild, in dem der Streifen noch sichtbar vor der Schwelle liegt
const FLUR_AB = 105; // Bild, ab dem der Streifen unter der Tür hinausläuft (blender/wohnung.py, flur)

/* ───────── Der Messstreifen ───────── */
const A0 = T.schlaf, A1 = T.tagebuch - 0.1;
const FEUCHTE: [number, number][] = [
  [A0 - 9, 0.3], [A0, 0.27], [Z.schlaefst + 0.7, 0.30], [Z.schlafzimmer, 0.50], [Z.steigt + 0.35, 0.68], [Z.morgens, 0.7], [Z.fenster1 + 0.15, 0.68], [Z.faellt + 0.35, 0.2],
  [Z.abends, 0.3], [Z.schiesst - 0.1, 0.33], [Z.schiesst + 0.55, 0.92], [Z.schiesst + 0.95, 0.8], [T.leer + 1.0, 0.36], [A1, 0.33], [A1 + 30, 0.33],
];
const WAERME: [number, number][] = [[-99, 0.62], [Z.warm + 1.0, 0.6], [Z.warm + 1.7, 0.74], [Z.warm + 2.4, 0.64], [Z.veraenderst, 0.6], [Z.veraenderst + 0.9, 0.76], [Z.veraenderst + 2, 0.68], [999, 0.7]];
const NASS: [number, number][] = [[-99, 0.12], [Z.feucht + 1.2, 0.12], [Z.feucht + 1.8, 0.26], [Z.feucht + 2.4, 0.14], [Z.veraenderst, 0.12], [Z.veraenderst + 0.9, 0.3], [Z.veraenderst + 2, 0.18], [999, 0.2]];
const wert = (p: [number, number][], t: number) => {
  let i = 0;
  while (i < p.length - 2 && t > p[i + 1][0]) i++;
  const [a, va] = p[i], [b, vb] = p[i + 1];
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return va + (vb - va) * k * k * (3 - 2 * k) + 0.007 * Math.sin(t * 23) + 0.006 * Math.sin(t * 9.1 + 1);
};
const STUNDEN = 24;
/** Tag eines anderen Haushalts: gleiche Vorgänge, andere Zeiten. */
const FREMD: [number, number][] = [
  [A0, 0.3], [A0 + 3, 0.27], [A0 + 4, 0.92], [A0 + 5, 0.5], [A0 + 6.4, 0.3], [A0 + 7.2, 0.06], [A0 + 8.2, 0.3], [A0 + 9.8, 0.64], [A1, 0.62],
];
const stundenwerte = (p: [number, number][]) => Array.from({ length: STUNDEN }, (_, i) => {
  const a = A0 + ((A1 - A0) * i) / STUNDEN, b = A0 + ((A1 - A0) * (i + 1)) / STUNDEN;
  let m = 0;
  for (let j = 0; j < 12; j++) m += wert(p, a + ((b - a) * (j + 0.5)) / 12) / 12;
  return { t: (a + b) / 2, v: m };
});
const PUNKTE = stundenwerte(FEUCHTE), PUNKTE_FREMD = stundenwerte(FREMD);
type StreifenProps = {
  s: number; top: number; hoehe: number; ganz?: number; bisT?: number; linie?: number; punkte?: number; verbinden?: number; tag?: typeof PUNKTE;
  spuren?: { p: [number, number][]; farbe: string; ab: number; name?: string }[]; kinder?: (x: (t: number) => number, y: (v: number) => number) => React.ReactNode;
};
/** ganz = 0: Der Stift schreibt, das Papier läuft. ganz = 1: Der ganze Tag liegt auf einem Blatt. */
const Streifen: React.FC<StreifenProps> = ({ s, top, hoehe, ganz = 0, bisT, linie = 1, punkte = 0, verbinden = 0, tag = PUNKTE, spuren, kinder }) => {
  const jetzt = Math.min(s, bisT ?? s);
  const v = 118 + (900 / (A1 - A0) - 118) * ganz, stift = 850 + 140 * ganz;
  const x = (t: number) => stift - (jetzt - t) * v;
  const y = (w: number) => hoehe - 26 - w * (hoehe - 52);
  const alle = spuren ?? [{ p: FEUCHTE, farbe: FEUCHT, ab: -99 }];
  const ab = Math.max(jetzt - (stift + 30) / v, ganz > 0.98 ? A0 : -99);
  const raster = [];
  for (let t = Math.ceil(jetzt - (stift + 40) / v); x(t) < 1130; t++) raster.push(t);
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, height: hoehe, filter: "drop-shadow(0 26px 34px rgba(0,0,0,0.75))" }}>
      <svg width={1080} height={hoehe} style={{ position: "absolute", overflow: "visible" }}>
        <defs>
          <linearGradient id="r20papier" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbf5e6" /><stop offset="0.55" stopColor="#f0e7d3" /><stop offset="1" stopColor="#d6cab0" />
          </linearGradient>
          <linearGradient id="r20rand" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1a120a" stopOpacity="0.5" /><stop offset="0.16" stopColor="#1a120a" stopOpacity="0" />
            <stop offset="0.86" stopColor="#1a120a" stopOpacity="0" /><stop offset="1" stopColor="#1a120a" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <rect x={-20} width={1120} height={hoehe} fill="url(#r20papier)" />
        {[0.2, 0.4, 0.6, 0.8].map((k) => <path key={k} d={`M0 ${k * hoehe}H1080`} stroke="#b9a988" strokeWidth={1.4} opacity={0.6} />)}
        {raster.map((t) => <path key={t} d={`M${x(t)} 18V${hoehe - 18}`} stroke="#b9a988" strokeWidth={t % 4 ? 1.4 : 2.8} opacity={0.6} />)}
        {raster.map((t) => [0, 0.5].map((h) => <rect key={t + h} x={x(t + h) - 6} y={5} width={12} height={7} rx={2} fill="#4a4030" opacity={0.55} />))}
        {alle.map((sp) => {
          const start = Math.max(ab, sp.ab);
          if (jetzt <= start) return null;
          const n = Math.max(2, Math.ceil(((jetzt - start) * v) / 5));
          const d = Array.from({ length: n + 1 }, (_, i) => { const t = start + ((jetzt - start) * i) / n; return `${i ? "L" : "M"}${x(t).toFixed(1)} ${y(wert(sp.p, t)).toFixed(1)}`; }).join("");
          return (
            <g key={sp.farbe}>
              <path d={d} fill="none" stroke={sp.farbe} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={linie} />
              {sp.name && x(sp.ab) > 20 && <text x={x(sp.ab) + 4} y={y(wert(sp.p, sp.ab)) - 26} fontFamily={HAND} fontSize={58} fill={sp.farbe}>{sp.name}</text>}
            </g>
          );
        })}
        {verbinden > 0 && tag.slice(1).map((p, i) => {
          const k = Math.min(1, Math.max(0, verbinden * STUNDEN - i)), a = tag[i];
          return k > 0 && <path key={i} d={`M${x(a.t)} ${y(a.v)}L${x(a.t) + (x(p.t) - x(a.t)) * k} ${y(a.v) + (y(p.v) - y(a.v)) * k}`} stroke={FEUCHT} strokeWidth={5} strokeLinecap="round" />;
        })}
        {punkte > 0 && tag.map((p, i) => {
          const k = Math.min(1, Math.max(0, punkte * (STUNDEN + 3) - i) / 3);
          return k > 0 && <circle key={i} cx={x(p.t)} cy={y(p.v)} r={11 * k} fill={FEUCHT} stroke="#f6efdf" strokeWidth={3} />;
        })}
        {kinder?.(x, y)}
        <rect x={-20} width={1120} height={hoehe} fill="url(#r20rand)" />
        {ganz < 0.9 && alle.map((sp) => {
          if (jetzt < sp.ab) return null;
          const yy = y(wert(sp.p, jetzt));
          return (
            <g key={sp.farbe} opacity={1 - ganz / 0.9} transform={`translate(${stift} ${yy})`}>
              <path d="M4 -3L64 -13H300V13H64L4 3Z" fill="#0e1014" opacity={0.35} transform="translate(5 13)" />
              <path d="M0 0L58 -12H300V12H58Z" fill="#20252e" /><path d="M58 -12H300V-5H58Z" fill="#6b7482" /><path d="M0 0L58 -12V12Z" fill="#c9ced6" />
              <circle r={7} fill={sp.farbe} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
/** Handschrift, die sich von links nach rechts schreibt. */
const Hand: React.FC<{ s: number; ab: number; x: number; y: number; g?: number; farbe?: string; children: string }> = ({ s, ab, x, y, g = 68, farbe = TINTE, children }) => {
  const k = von(s, ab, 0.45, 0, 1, LINEAR);
  return k > 0 ? <text x={x} y={y} textAnchor="middle" fontFamily={HAND} fontSize={g} fill={farbe} style={{ clipPath: `inset(-30% ${100 - 104 * k}% -30% -4%)` }}>{children}</text> : null;
};
/** Mit dem Stift gezogener Kreis. */
const Kringel: React.FC<{ s: number; ab: number; x: number; y: number; rx: number; ry: number }> = ({ s, ab, x, y, rx, ry }) => (
  <path d={`M${x - rx * 0.7} ${y - ry * 0.8}C${x + rx * 0.4} ${y - ry * 1.5} ${x + rx * 1.35} ${y - ry * 0.5} ${x + rx} ${y + ry * 0.35}C${x + rx * 0.6} ${y + ry * 1.35} ${x - rx * 1.2} ${y + ry * 1.2} ${x - rx} ${y}C${x - rx * 0.95} ${y - ry * 0.7} ${x - rx * 0.2} ${y - ry * 1.15} ${x + rx * 0.35} ${y - ry * 1.05}`}
    fill="none" stroke={WARM} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - von(s, ab, 0.4, 0, 1, RUHIG)} opacity={s > ab ? 1 : 0} />
);

/* ───────── Fotos in Querfenstern ───────── */
const Fenster: React.FC<{ src: string; top: number; hoehe: number; links?: number; breite?: number; k?: number; aus?: "links" | "rechts" | "unten"; s: number; ab: number; sek: number; bildBreite: number; x?: number; y?: number; dx?: number; dreh?: number; filter?: string }> = ({
  src, top, hoehe, links = 40, breite = 1000, k = 1, aus = "rechts", s, ab, sek, bildBreite, x = 0, y = 0, dx = -26, dreh = 0, filter,
}) => (
  <div style={{ position: "absolute", left: links, top, width: breite, height: hoehe, overflow: "hidden", borderRadius: 6, rotate: `${dreh}deg`, boxShadow: "0 40px 90px rgba(0,0,0,0.8), 0 0 0 2px rgba(255,255,255,0.10)",
    translate: aus === "unten" ? `0px ${1400 * (1 - k)}px` : `${(aus === "rechts" ? 1100 : -1100) * (1 - k)}px 0px` }}>
    <Img src={src} style={{ position: "absolute", width: bildBreite, left: x + von(s, ab, sek, 0, dx, LINEAR), top: y, filter }} />
  </div>
);

/* 1 und Rückkehr: Die Taschenlampe findet den Melder */
const Decke: React.FC<{ s: number; ab: number; bildAb: number; bis: number }> = ({ s, ab, bildAb, bis }) => (
  <Img src={bild("decke", Math.min(bis, Math.max(bildAb, Math.round(bildAb + (s - ab) * 30))))} style={{ position: "absolute", width: 1080, height: 1920 }} />
);
const Einstieg: React.FC<{ s: number }> = ({ s }) => {
  const a = von(s, Z.kamera - 0.3, 0.5), b = von(s, Z.mikrofon - 0.35, 0.5);
  const karte = (n: string, k: number, links: boolean, weg: number): React.ReactNode => (
    <div style={{ position: "absolute", left: links ? 50 : 550, top: 810, width: 480, height: 480, overflow: "hidden", borderRadius: 8, rotate: `${(links ? -2.2 : 1.8) * k}deg`, translate: `${(links ? -640 : 640) * (1 - k)}px ${60 * (1 - k)}px`,
      border: "10px solid #efe7d6", boxShadow: "0 36px 80px rgba(0,0,0,0.85)", boxSizing: "border-box" }}>
      <Img src={staticFile(`posen/${n}.jpg`)} style={{ position: "absolute", width: links ? 640 : 520, left: links ? -100 : -40, top: links ? -190 : -14, filter: `brightness(${1.12 - 0.4 * weg}) saturate(${1 - 0.6 * weg})` }} />
      <svg width={460} height={460} style={{ position: "absolute", left: 0, top: 0 }}><path d="M42 402C150 300 300 170 420 52" fill="none" stroke={WARM} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - weg} opacity={weg > 0 ? 1 : 0} /></svg>
    </div>
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ translate: `0px ${-400 * von(s, Z.kamera - 0.55, 0.7, 0, 1, FAHRT)}px` }}><Decke s={s} ab={0} bildAb={0} bis={175} /></AbsoluteFill>
      {karte("a-9-lupe-nah-am-bildschirm", a, true, von(s, Z.kamera + 0.28, 0.25, 0, 1, RUHIG))}
      {karte("b-lauschen", b, false, von(s, Z.mikrofon + 0.24, 0.25, 0, 1, RUHIG))}
    </AbsoluteFill>
  );
};

/* 2: Wer baut was ein */
const Vonovia: React.FC<{ s: number }> = ({ s }) => {
  const zwei = von(s, T.zentrale, 0.6, 0, 1, FAHRT), fort = von(s, T.messen, 0.5, 0, 1, FAHRT);
  const name = von(s, Z.vonovia1 - 0.05, 0.4) * (1 - von(s, T.zentrale - 0.1, 0.25));
  return (
    <AbsoluteFill style={{ translate: `0px ${-1300 * fort}px` }}>
      <Fenster src={datei("wohnhaus.jpg")} s={s} ab={T.vonovia} sek={8} top={282} hoehe={740 - 210 * zwei} bildBreite={1180} x={-70} y={-60 - 50 * zwei} k={von(s, T.vonovia, 0.5, 0, 1, FAHRT)} />
      <Fenster src={datei("zentrale.jpg")} s={s} ab={T.zentrale} sek={6} top={832} hoehe={466} bildBreite={1100} x={-50} y={-120} dx={24} k={zwei} aus="links" />
      {name > 0 && <div style={{ position: "absolute", left: 56, top: 1050, opacity: name, translate: `${-34 * (1 - name)}px 0px`, fontFamily: ANTON_SCHRIFT, fontSize: 150, lineHeight: 1.15, color: "#fff", textShadow: "0 10px 30px #000" }}>VONOVIA</div>}
      <Quelle top={202}>{zwei < 0.5 ? "Vonovia-Wohnhaus in Dresden, Archivfoto" : "Oben: Wohnhaus in Dresden · Unten: Zentrale in Bochum"}</Quelle>
      <Quelle top={238}>{zwei < 0.5 ? "Foto: Jörg Blobelt, CC BY-SA 4.0" : "Fotos: Jörg Blobelt, Laurardnk, CC BY-SA 4.0"}</Quelle>
    </AbsoluteFill>
  );
};
const Messen: React.FC<{ s: number }> = ({ s }) => {
  const rein = von(s, T.messen, 0.5, 0, 1, FAHRT), band = von(s, Z.warm - 0.75, 0.55, 0, 1, FAHRT), du = von(s, Z.veraenderst - 0.35, 0.5, 0, 1, FAHRT);
  return (
    <AbsoluteFill style={{ translate: `0px ${1300 * (1 - rein)}px` }}>
      <Fenster src={datei("melder.jpg")} s={s} ab={T.messen} sek={9} top={282} hoehe={1000 - 310 * band} bildBreite={von(s, T.messen, 9, 1120, 1190, LINEAR)} x={-70} y={-90 - 90 * band} dx={-36} filter="brightness(0.93) contrast(1.06)" />
      <div style={{ position: "absolute", left: 590, top: 510, width: 450, height: 452, overflow: "hidden", borderRadius: 8, border: "10px solid #efe7d6", boxSizing: "border-box", boxShadow: "0 36px 80px rgba(0,0,0,0.8)", translate: `${620 * (1 - du)}px 0px`, rotate: `${2 * du}deg` }}>
        <Img src={staticFile("posen/b-zeigt-auf-dich.jpg")} style={{ position: "absolute", width: 480, left: -25, top: -20, filter: "brightness(1.12)" }} />
      </div>
      <div style={{ translate: `${1120 * (1 - band)}px 0px` }}>
        <Streifen s={s} top={1000} hoehe={300} spuren={[{ p: WAERME, farbe: WARM, ab: Z.warm - 0.15, name: "Wärme" }, { p: NASS, farbe: FEUCHT, ab: Z.feucht - 0.1, name: "Feuchte" }]} />
      </div>
      <Quelle top={202}>{band > 0.5 ? "Symbolfoto, nicht das Gerät von Vonovia · Kurven: Modell" : "Symbolfoto, nicht das Gerät von Vonovia"}</Quelle>
      <Quelle top={238}>Foto: Nikolai Twin, CC BY-SA 4.0</Quelle>
    </AbsoluteFill>
  );
};

/* 3: Ein Tag in der Modellwohnung. Die Räume fahren wie an einem Puppenhaus vorbei, der Stift schreibt mit */
const HOCH3 = 48;
const Wolke: React.FC<{ s: number; ab: number; x: number; y: number; n: number; takt: number; hoch: number; g: number; kraft: number }> = ({ s, ab, x, y, n, takt, hoch, g, kraft }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const t = s - ab - i * takt, k = t / 2.1;
      if (k <= 0 || k >= 1) return null;
      const r = g * (0.35 + 1.1 * k);
      return <div key={i} style={{ position: "absolute", left: x - r + 26 * Math.sin(i * 2.3 + t * 1.7) * k, top: y - r - hoch * k, width: 2 * r, height: 2 * r, borderRadius: "50%", opacity: kraft * Math.sin(Math.PI * Math.min(1, k * 1.05)), background: `radial-gradient(circle, rgba(196,220,255,0.9) 0%, rgba(255,255,255,0) 68%)`, filter: "blur(9px)" }} />;
    })}
  </>
);
/** Drei Schwaden vom Topfrand, die ausfransen und zum Melder ziehen. */
const Dampf: React.FC<{ s: number; ab: number }> = ({ s, ab }) => (
  <svg width={1080} height={900} style={{ position: "absolute", left: 0, top: 0, filter: "blur(5px)" }}>
    {[0, 1, 2].flatMap((j) => Array.from({ length: 34 }, (_, i) => {
      const t = s - ab - j * 0.18 - i * 0.07, k = t / 1.9;
      if (k <= 0 || k >= 1) return null;
      const weit = k * k, x = 718 + (j - 1) * 24 + (Math.sin(k * 7 + j * 2.1 + s * 1.1) * 34 + (j - 1) * 46) * k - 62 * weit, y = 634 - 375 * k;
      return <ellipse key={`${j}-${i}`} cx={x} cy={y} rx={7 + 34 * k} ry={16 + 30 * k} fill="#d9d6d2" opacity={0.2 * Math.sin(Math.PI * Math.pow(k, 0.38))} />;
    }))}
  </svg>
);
const Tag: React.FC<{ s: number }> = ({ s }) => {
  const k1 = von(s, T.kueche, 0.5, 0, 1, FAHRT), k2 = von(s, T.leer, 0.5, 0, 1, FAHRT), auf = von(s, T.schlaf, 0.55, 0, 1, FAHRT);
  const ganz = von(s, T.tagebuch, 0.9, 0, 1, FAHRT), weg = von(s, T.techem, 0.5, 0, 1, FAHRT), gross = von(s, Z.raumklima1 - 0.3, 0.7, 0, 1, FAHRT);
  const morgen = s >= T.morgen;
  const schlafbild = morgen ? Math.min(245, 150 + Math.round((s - T.morgen) * 30)) : Math.min(147, Math.round((s - T.schlaf) * 30));
  const raum = (x: number, kind: React.ReactNode) => Math.abs(x) < 1080 && <div style={{ position: "absolute", left: x, top: HOCH3, width: 1080, height: 1920 }}>{kind}</div>;
  const voll: React.CSSProperties = { position: "absolute", width: 1080, height: 1920 };
  const blitz = von(s, T.morgen, 0.5, 1, 0, LINEAR);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#05070b", opacity: 1 - ganz, translate: `0px ${1500 * (1 - auf) - 700 * ganz}px` }}>
        {raum(-1080 * k1, <>
          <Img src={bild("schlaf", schlafbild)} style={voll} />
          {!morgen && <Wolke s={s} ab={Z.schlaefst + 0.15} x={330} y={690} n={9} takt={0.42} hoch={250} g={78} kraft={0.34} />}
          {morgen && blitz > 0 && <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 50% at 62% 28%, rgba(255,206,150,0.9), rgba(255,190,120,0) 80%)", opacity: blitz * 0.75 }} />}
        </>)}
        {raum(1080 * (1 - k1) - 1080 * k2, s >= T.kueche && <>
          <Img src={bild("kueche", Math.min(112, Math.max(0, Math.round((s - T.kueche) * 30))))} style={voll} />
          <Dampf s={s} ab={Z.abends + 0.35} />
        </>)}
        {raum(1080 * (1 - k2), s >= T.leer && <Img src={bild("wohnen", Math.min(108, Math.max(0, Math.round((s - T.leer) * 30))))} style={voll} />)}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,11,0) 57%, rgba(5,7,11,0.95) 68%)" }} />
      </AbsoluteFill>
      {ganz > 0 && <Raumlicht k={ganz} />}
      <div style={{ translate: `${1120 * (1 - von(s, T.schlaf + 0.15, 0.5, 0, 1, FAHRT))}px ${0}px`, opacity: 1 }}>
        <div style={{ rotate: `${-1.2 * ganz * (1 - weg)}deg` }}>
          <Streifen s={s} bisT={A1} top={interpolate(ganz, [0, 1], [1078, 420]) + 510 * weg - 470 * gross} hoehe={222 + 560 * ganz - 442 * weg + 440 * gross} ganz={ganz} linie={1 - 0.75 * von(s, Z.mittelwert - 0.2, 0.7)} punkte={von(s, Z.mittelwert - 0.1, 1.5, 0, 1, LINEAR)}
            kinder={(x, y) => weg < 0.6 && <g opacity={1 - weg / 0.6}>
              <Hand s={s} ab={Z.tagebuch - 0.72} x={x(Z.steigt)} y={y(0.80)}>geschlafen</Hand>
              <Hand s={s} ab={Z.tagebuch - 0.44} x={x(Z.faellt + 0.7)} y={y(0.05)}>gelüftet</Hand>
              <Hand s={s} ab={Z.tagebuch - 0.16} x={x(Z.schiesst + 2.45)} y={y(0.84)}>gekocht</Hand>
              <Hand s={s} ab={Z.tagebuch + 0.12} x={Math.min(940, x(A1 - 0.4))} y={y(0.47)}>weg?</Hand>
            </g>} />
        </div>
      </div>
      {ganz < 0.3 && s > T.schlaf + 0.5 && <Quelle top={192}>Modell, vereinfacht</Quelle>}
      {ganz > 0.7 && s < T.techem - 0.02 && <Quelle top={250}>Modellkurve der Luftfeuchte, aus drei Räumen zusammengesetzt</Quelle>}
      {weg > 0.7 && gross < 0.3 && <Quelle top={878}>Modellkurve, vereinfacht</Quelle>}
      {gross > 0.7 && <Quelle top={392}>{s < Z.mittelwert - 0.1 ? "Angabe laut techem.com · Modellkurve" : "Angabe laut techem.com · Modellkurve, jeder Punkt 1 Stunde"}</Quelle>}
    </AbsoluteFill>
  );
};
const Raumlicht: React.FC<{ k: number }> = ({ k }) => <AbsoluteFill style={{ opacity: k }}><Raum licht="50% 36%"><></></Raum></AbsoluteFill>;

/** Langsame Kamerafahrt auf einen stehenden Beleg. */
const drift = (s: number, ab: number, bis: number, auf: number): React.CSSProperties => ({ scale: String(von(s, ab, bis - ab, 1, auf, LINEAR)), transformOrigin: "50% 42%" });

/* 4: Techem widerspricht. Beleg oben, darunter wird die Linie zu Stundenwerten */
const Techem: React.FC<{ s: number }> = ({ s }) => {
  const k = von(s, T.techem, 0.5, 0, 1, FAHRT), fort = von(s, Z.raumklima1 - 0.3, 0.6, 0, 1, FAHRT);
  return (
    <AbsoluteFill style={{ translate: `${-1100 * (1 - k) - 1150 * fort}px 0px`, ...drift(s, T.techem, Z.raumklima1 + 0.3, 1.045) }}>
      <div style={{ position: "absolute", left: 40, top: 330, width: 1000, height: 440, overflow: "hidden", borderRadius: 6, background: "#fff", boxShadow: "0 40px 90px rgba(0,0,0,0.8)", rotate: "-0.8deg" }}>
        <Img src={datei("techem.png")} style={{ position: "absolute", width: 1000, left: 0, top: 36 }} />
        {/* „Nein.“ auf das Wort, danach der Kernsatz über zwei Zeilen */}
        {[{ t: 176, b: 84, ab: Z.nein - 0.1 }, { t: 272, b: 866, ab: Z.kommt - 0.5 }, { t: 320, b: 350, ab: Z.kommt - 0.1 }].map((z) => (
          <div key={z.t} style={{ position: "absolute", left: 44, top: z.t, width: z.b * von(s, z.ab, 0.45, 0, 1, RUHIG), height: 42, background: GELB, opacity: z.t === 176 ? 0.55 * (1 - von(s, Z.kommt - 0.5, 0.35)) : 0.55, mixBlendMode: "multiply" }} />
        ))}
      </div>
      <Quelle top={202}>Quelle: techem.com, Datenschutz zum Multisensor Plus</Quelle>
      <Quelle top={238}>Abgerufen am 30. Dezember 2026</Quelle>
    </AbsoluteFill>
  );
};

/* 5: Der Versuch aus Chemnitz */
const RAEUME = [{ n: "schlaf", b: 200, mx: 119, my: 24 }, { n: "kueche", b: 60, mx: 191, my: 30 }, { n: "wohnen", b: 6, mx: 140, my: 33 }];
const Chemnitz: React.FC<{ s: number }> = ({ s }) => {
  const k = von(s, T.chemnitz, 0.5, 0, 1, FAHRT), blatt = von(s, Z.chemnitz + 0.55, 0.55, 0, 1, FAHRT), band = von(s, Z.wert - 0.75, 0.55, 0, 1, FAHRT), fort = von(s, T.raten, 0.5, 0, 1, FAHRT);
  return (
    <AbsoluteFill style={{ translate: `0px ${1300 * (1 - k) - 1300 * fort}px`, ...drift(s, T.chemnitz, T.raten + 0.5, 1.04) }}>
      <Fenster src={datei("chemnitz.jpg")} s={s} ab={T.chemnitz} sek={9} top={282} hoehe={612} bildBreite={1016} x={-4} y={-8} dx={-8} />
      <div style={{ position: "absolute", left: 40, top: 806, width: 1000, height: 162, overflow: "hidden", borderRadius: 4, background: "#fff", boxShadow: "0 30px 70px rgba(0,0,0,0.75)", translate: `0px ${1300 * (1 - blatt)}px`, rotate: `${-1.6 * blatt}deg` }}>
        <Img src={datei("studie.png")} style={{ position: "absolute", width: 960, left: 20, top: 32 }} />
      </div>
      {RAEUME.map((d, i) => {
        const a = von(s, Z.drei - 0.3 + i * 0.16, 0.45), puls = Math.max(0, s - Z.sensoren + 0.1 - i * 0.2);
        return a > 0 && (
          <div key={d.n} style={{ position: "absolute", left: 40 + i * 340, top: 1000, width: 320, height: 292, overflow: "hidden", borderRadius: 6, boxShadow: "0 26px 60px rgba(0,0,0,0.8), 0 0 0 2px rgba(255,255,255,0.10)", opacity: Math.min(1, a * 2), translate: `${-1120 * band}px ${120 * (1 - a)}px` }}>
            <Img src={bild(d.n, d.b)} style={{ position: "absolute", width: 340, left: -10, top: -34 }} />
            {puls > 0 && puls < 1.5 && [0, 0.35].map((v) => {
              const q = Math.min(1, Math.max(0, (puls - v) / 0.9));
              return <div key={v} style={{ position: "absolute", left: d.mx - 60 * q, top: d.my - 60 * q, width: 120 * q, height: 120 * q, borderRadius: "50%", border: "4px solid #ffb35c", opacity: 1 - q }} />;
            })}
          </div>
        );
      })}
      <div style={{ translate: `${1120 * (1 - band)}px 0px` }}><Streifen s={s} bisT={A1} top={1052} hoehe={244} ganz={1} linie={0} punkte={von(s, Z.wert - 0.3, 1.3, 0, 1, LINEAR)} /></div>
      <Quelle top={202}>{s < Z.drei - 0.2 ? "TU Chemnitz · Studie: Bergk u. a., Mensch und Computer 2026" : "Nachbau mit eigenen Sensoren, 3 Haushalte · Unten: Modell"}</Quelle>
      <Quelle top={238}>Foto: Lupus in Saxonia, CC BY-SA 4.0</Quelle>
    </AbsoluteFill>
  );
};
const Raten: React.FC<{ s: number }> = ({ s }) => {
  const k = von(s, T.raten, 0.5, 0, 1, FAHRT), fremd = von(s, Z.fremden - 0.35, 0.55, 0, 1, FAHRT), nah = von(s, T.spuren, 0.8, 0, 1, FAHRT), fort = von(s, T.deutung, 0.5, 0, 1, FAHRT);
  const zweifel = (i: number) => 64 * (1 + 0.28 * Math.sin(Math.PI * von(s, Z.manchmal - 0.05 + i * 0.13, 0.55, 0, 1, LINEAR)));
  const flach = (x: (t: number) => number) => (x(T.leer + 0.4) + x(A1)) / 2;
  return (
    <AbsoluteFill style={{ translate: `0px ${1300 * (1 - k) - 1500 * fort}px`, ...drift(s, T.raten, T.deutung + 0.5, 1.05) }}>
      <div style={{ position: "absolute", left: 0, top: 170 - 40 * nah, width: 1080, height: 1080, scale: String(von(s, T.raten, 9, 1, 1.05, LINEAR)), transformOrigin: "50% 40%", opacity: 1 - 0.5 * nah, WebkitMaskImage: "radial-gradient(ellipse 50% 50% at 50% 48%, #000 62%, transparent 100%)", maskImage: "radial-gradient(ellipse 50% 50% at 50% 48%, #000 62%, transparent 100%)" }}>
        <Img src={staticFile("posen/a-2-nachdenklich-kinn-halten.jpg")} style={{ width: 1080, filter: "brightness(1.15)" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, rotate: "3.5deg", translate: `${-1150 * (1 - fremd)}px ${500 * nah}px`, opacity: 1 - nah, transformOrigin: "540px 800px", filter: "brightness(0.80)" }}>
        <Streifen s={s} bisT={A1} top={760} hoehe={220} ganz={1} linie={0} punkte={1} tag={PUNKTE_FREMD} kinder={() => <Hand s={s} ab={Z.fremden - 0.05} x={150} y={72} g={62}>fremde</Hand>} />
      </div>
      <div style={{ rotate: `${-1.5 + 0.7 * nah}deg`, translate: "0px 0px" }}>
        <Streifen s={s} bisT={A1} top={1010 - 330 * nah} hoehe={250 + 350 * nah} ganz={1} linie={0} punkte={1} verbinden={von(s, T.spuren + 0.3, 1.2, 0, 1, LINEAR)}
          kinder={(x, y) => <>
            <g opacity={1 - nah}><Hand s={s} ab={Z.fremden - 1.0} x={150} y={72} g={62}>eigene</Hand></g>
            <Kringel s={s} ab={Z.lueften - 0.1} x={x(Z.faellt + 0.3)} y={y(0.26)} rx={62} ry={62} /><Hand s={s} ab={Z.lueften} x={x(Z.faellt + 0.6)} y={y(0.0)} g={zweifel(0)}>gelüftet?</Hand>
            <Kringel s={s} ab={Z.kochen - 0.1} x={x(Z.schiesst + 0.75)} y={y(0.76)} rx={74} ry={76} /><Hand s={s} ab={Z.kochen} x={Math.min(905, x(Z.schiesst + 2.75))} y={y(0.925)} g={zweifel(1)}>gekocht?</Hand>
            <Kringel s={s} ab={Z.schlafen - 0.1} x={x(Z.steigt + 0.8)} y={y(0.66)} rx={96} ry={54} /><Hand s={s} ab={Z.schlafen} x={x(Z.steigt + 0.4)} y={y(0.92)} g={zweifel(2)}>geschlafen?</Hand>
            <Kringel s={s} ab={Z.hinweise + 0.3} x={flach(x)} y={y(0.36)} rx={92} ry={42} /><Hand s={s} ab={Z.hinweise + 0.5} x={Math.min(925, flach(x))} y={y(0.12)} g={zweifel(3)}>weg?</Hand>
          </>} />
      </div>
      <Quelle top={202}>{nah < 0.5 ? "Nachgestellt, Modellkurven" : "Modellkurve, 1 Wert pro Stunde · nach Bergk u. a. 2026"}</Quelle>
    </AbsoluteFill>
  );
};

/* 6: Eine fallende Kurve, drei Erklärungen */
const Deutung: React.FC<{ s: number }> = ({ s }) => {
  const k = von(s, T.deutung, 0.5, 0, 1, FAHRT), fall = von(s, Z.kaelter - 0.5, 1.0, 0, 1, RUHIG), fort = von(s, T.wieder, 0.35, 0, 1, LINEAR);
  const seit = (ab: number, v: number, bis: number) => Math.max(0, Math.min(bis, Math.round((s - ab + v) * 30)));
  const drei = [
    { n: "fenster", ab: Z.fenster2, b: seit(Z.fenster2, 0.4, 90), w: 1250, x: -290, y: -100, hell: 1 },
    { n: "thermostat", ab: Z.heizung, b: seit(Z.heizung, -0.05, 45), w: 760, x: -24, y: -3, hell: 0.92 },
    { n: "wohnen", ab: Z.niemand2 - 0.25, b: seit(Z.niemand2, 0.45, 100), w: 800, x: -44, y: -290, hell: 1.5 },
  ];
  return (
    <AbsoluteFill style={{ translate: `0px ${1300 * (1 - k)}px`, opacity: 1 - fort, ...drift(s, T.deutung, T.wieder + 0.4, 1.04) }}>
      <div style={{ position: "absolute", left: 40, top: 262, width: 268, height: 1032, borderRadius: 4, background: "linear-gradient(158deg, #fbf5e6, #efe5d0 60%, #d8ccb2)", boxShadow: "0 40px 90px rgba(0,0,0,0.8)" }}>
        <svg width={268} height={1032} viewBox="0 0 268 912" preserveAspectRatio="none" style={{ position: "absolute" }}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M0 ${i * 101}H268`} stroke="#b9a988" strokeWidth={1.4} opacity={0.6} />)}
          {[1, 2, 3].map((i) => <path key={i} d={`M${i * 67} 0V912`} stroke="#b9a988" strokeWidth={1.4} opacity={0.6} />)}
          <path d="M14 118C60 104 84 126 112 128C150 134 140 330 160 520C174 680 190 772 254 790" fill="none" stroke={WARM} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fall} opacity={fall > 0 ? 1 : 0} />
          <text x={24} y={78} fontFamily={HAND} fontSize={58} fill={WARM}>Wärme</text>
        </svg>
      </div>
      {drei.map((d, i) => {
        const a = von(s, d.ab - 0.15, 0.3, 0, 1, RUHIG), top = 262 + i * 348;
        return (
          <React.Fragment key={d.n}>
            <div style={{ position: "absolute", left: 328, top, width: 712, height: 336, overflow: "hidden", borderRadius: 6, boxShadow: "0 30px 70px rgba(0,0,0,0.8)", filter: `brightness(${(0.34 + 0.66 * a) * d.hell}) saturate(${0.35 + 0.65 * a})` }}>
              <Img src={bild(d.n, d.b)} style={{ position: "absolute", width: d.w, left: d.x, top: d.y }} />
            </div>
          </React.Fragment>
        );
      })}
      <Quelle top={202}>Drei mögliche Gründe, eine Kurve · Modell</Quelle>
    </AbsoluteFill>
  );
};

/* 7: Der Streifen wartet an der Schwelle */
const Flur: React.FC<{ s: number }> = ({ s }) => {
  const los = Z.ja + 0.3, zettel = von(s, Z.laut - 0.1, 0.5), kreuz = von(s, Z.ja, 0.26, 0, 1, RUHIG);
  const n = s < los ? Math.round(von(s, T.flur, 1.3, 0, WARTET, RUHIG)) : Math.round(interpolate(s - los, [0, 0.5, 0.75, 2.6], [WARTET, 25, FLUR_AB - 3, 172], klemm));
  const nah = von(s, T.flur + 2.6, Math.max(1, los - T.flur - 2.6), 1, 1.07, RUHIG);
  return (
    <AbsoluteFill style={{ opacity: von(s, T.flur, 0.3, 0, 1, LINEAR) }}>
      <AbsoluteFill style={{ scale: String(nah), transformOrigin: "540px 900px" }}>
        <Img src={bild("flur", Math.max(0, Math.min(172, n)))} style={{ position: "absolute", width: 1080, height: 1920 }} />
      </AbsoluteFill>
      {zettel > 0 && (
        <div style={{ position: "absolute", left: 270, top: 500, width: 540, height: 292, opacity: zettel, translate: `0px ${-46 * (1 - zettel)}px`, rotate: `${-1.6 + 3 * (1 - zettel)}deg`, borderRadius: 4, background: "linear-gradient(158deg, #fffaf0, #f1e8d6 60%, #dacfb8)", boxShadow: "0 28px 60px rgba(0,0,0,0.7)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 40, color: "#1c1f26" }}>Raumklima übertragen?</div>
          <svg width={540} height={292} style={{ position: "absolute" }}>
            {[76, 282].map((x) => <rect key={x} x={x} y={146} width={66} height={66} rx={6} fill="#fffdf6" stroke="#1c1f26" strokeWidth={5} />)}
            <text x={160} y={200} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={58} fill="#1c1f26">Ja</text>
            <text x={366} y={200} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={58} fill="#1c1f26">Nein</text>
            {["M84 152L138 208", "M140 148L80 212"].map((d, i) => <path key={d} d={d} stroke={WARM} strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, Math.max(0, kreuz * 2 - i))} opacity={kreuz * 2 > i ? 1 : 0} />)}
          </svg>
        </div>
      )}
      {zettel < 1 && <div style={{ opacity: 1 - zettel }}><Quelle top={112}>Modell</Quelle></div>}
      {zettel > 0 && <div style={{ position: "absolute", left: 270, width: 540, top: 822, textAlign: "center", opacity: zettel, fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 28, lineHeight: 1.3, color: "#f3ece0", textShadow: "0 2px 8px #000, 0 0 14px #000" }}>Angabe laut Vonovia<br />Modell, Zettel nachgestellt</div>}
    </AbsoluteFill>
  );
};

const Ton: React.FC<{ ab: number; src: string; v: number; dauer?: number }> = ({ ab, src, v, dauer = 2 }) => (
  <Sequence from={Math.max(0, Math.round(ab * 30))} durationInFrames={Math.round(dauer * 30)} layout="none">
    <Audio src={src} volume={v} />
  </Sequence>
);
const eigen = (n: string) => datei(`ton/${n}.wav`);
/** Musik: trägt die Suche, tritt für „Aus Luft wird ein Tagebuch“ und den letzten Satz zurück. */
const pegel = (s: number) => interpolate(s, [0, 0.4, T.tagebuch - 0.3, T.tagebuch + 0.2, T.techem, T.techem + 0.8, T.deutung, T.deutung + 0.6, Z.zustimmst + 0.3, Z.jetzt - 0.2, Z.ja + 0.4, Z.ja + 0.8, REEL20_SEK - 0.1], [0.6, 1, 1, 0.25, 0.25, 0.9, 0.9, 0.62, 0.62, 0.12, 0.12, 0.8, 0], klemm);

export const Reel20Rauchmelder: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = useCurrentFrame() / fps;
  const grund = s >= T.vonovia - 0.1 && s < T.flur + 0.4;
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070b" }}>
      {s < T.vonovia + 0.6 && <Einstieg s={s} />}
      {grund && <AbsoluteFill style={{ opacity: von(s, T.vonovia - 0.05, 0.35, 0, 1, LINEAR) }}><Raum licht={s < T.schlaf ? "36% 28%" : s < T.chemnitz ? "62% 34%" : s < T.deutung ? "42% 30%" : "66% 44%"}><></></Raum></AbsoluteFill>}
      {s >= T.vonovia && s < T.messen + 0.6 && <Vonovia s={s} />}
      {s >= T.messen && s < T.schlaf + 0.7 && <Messen s={s} />}
      {s >= T.chemnitz && s < T.raten + 0.6 && <Chemnitz s={s} />}
      {s >= T.schlaf && s < T.chemnitz + 0.6 && <AbsoluteFill style={{ translate: `0px ${-1300 * von(s, T.chemnitz, 0.5, 0, 1, FAHRT)}px` }}><Tag s={s} /></AbsoluteFill>}
      {s >= T.techem && s < T.chemnitz + 0.6 && <Techem s={s} />}
      {s >= T.raten && s < T.deutung + 0.6 && <Raten s={s} />}
      {s >= T.wieder && s < T.flur + 0.4 && <AbsoluteFill style={{ opacity: von(s, T.wieder, 0.35, 0, 1, LINEAR) }}><Decke s={s} ab={T.wieder} bildAb={176} bis={285} /></AbsoluteFill>}
      {s >= T.deutung && s < T.wieder + 0.4 && <Deutung s={s} />}
      {s >= T.flur && <Flur s={s} />}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,4,7,0.55) 0%, rgba(3,4,7,0.12) 11%, rgba(3,4,7,0) 18%, rgba(3,4,7,0) 64%, rgba(3,4,7,0.55) 71%, rgba(3,4,7,0.45) 100%)" }} />
      {!getInputProps().ohneUntertitel && <Untertitel datei="reel-20/untertitel.json" ruhig groesse={64} top={1335} stille={[T.vonovia, T.messen, T.schlaf, T.tagebuch, T.techem, T.chemnitz, T.raten, Z.fremden + 1.4, T.wieder, T.flur, Z.jetzt - 0.6].map((x) => x * 1000)} />}
      <Audio src={datei("audio.wav")} />
      <Audio src={datei("musik.wav")} volume={(f) => 0.8 * pegel(f / 30)} />
      <Ton ab={0.95} src={klang("wucht")} v={0.32} />
      <Ton ab={1.3} src={klang("piepen")} v={0.10} />
      <Ton ab={Z.kamera - 0.3} src={klang("papier")} v={0.32} />
      <Ton ab={Z.mikrofon - 0.35} src={klang("papier")} v={0.32} />
      <Ton ab={T.vonovia} src={klang("whoosh-weich")} v={0.22} />
      <Ton ab={T.messen} src={klang("whoosh-weich")} v={0.18} />
      <Ton ab={Z.warm - 0.2} src={eigen("stift")} v={0.30} dauer={Math.max(1, T.schlaf - Z.warm)} />
      <Ton ab={T.schlaf} src={eigen("tag")} v={0.46} dauer={A1 - A0 + 1} />
      <Ton ab={Z.tagebuch - 0.72} src={eigen("schreiben")} v={0.42} />
      <Ton ab={T.techem} src={klang("whoosh-weich")} v={0.16} />
      <Ton ab={Z.mittelwert - 0.1} src={eigen("tropfen")} v={0.30} />
      <Ton ab={Z.chemnitz + 0.6} src={klang("papier")} v={0.38} />
      {[0, 1, 2].map((i) => <Ton key={i} ab={Z.sensoren - 0.05 + i * 0.2} src={klang("piepen")} v={0.05} dauer={0.5} />)}
      <Ton ab={Z.fremden - 0.35} src={klang("papier")} v={0.30} />
      {[Z.lueften, Z.kochen, Z.schlafen, Z.hinweise + 0.4].map((t) => <Ton key={t} ab={t - 0.1} src={eigen("kringel")} v={0.40} />)}
      <Ton ab={Z.fenster2 - 0.3} src={eigen("wind")} v={0.30} dauer={2.5} />
      <Ton ab={T.wieder + 0.1} src={klang("wucht")} v={0.20} />
      <Ton ab={T.flur + 0.1} src={eigen("schleifen")} v={0.20} />
      <Ton ab={Z.laut - 0.1} src={klang("papier")} v={0.30} />
      <Ton ab={Z.ja} src={eigen("kringel")} v={0.65} />
      <Ton ab={Z.ja + 0.3} src={eigen("schleifen")} v={0.70} />
    </AbsoluteFill>
  );
};

/** Cover: dieselbe Entdeckung wie im Einstieg, die Frage steht auf dem Mantel. */
export const CoverRauchmelder: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#05070b" }}>
    <Img src={datei("cover.jpg")} style={{ position: "absolute", width: 1080, height: 1920 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,4,7,0) 52%, rgba(3,4,7,0.72) 66%, rgba(3,4,7,0.9) 100%)" }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 1262, textAlign: "center", fontFamily: ANTON_SCHRIFT, color: "#fff", lineHeight: 1.16, textShadow: "0 8px 30px #000" }}>
      <div style={{ fontSize: 98, whiteSpace: "nowrap" }}>WEISS DEIN RAUCHMELDER,</div>
      <div style={{ fontSize: 172, color: GELB, whiteSpace: "nowrap", marginTop: 6 }}>OB DU DA BIST?</div>
    </div>
  </AbsoluteFill>
);
