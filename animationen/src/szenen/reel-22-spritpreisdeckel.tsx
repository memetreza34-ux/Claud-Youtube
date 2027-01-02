import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { NoirBegruessung } from "../intro-noir";
import { klang } from "../noir-buehne";
import { ANTON_SCHRIFT, TEXT_SCHRIFT } from "../stil";
import { Untertitel } from "../Untertitel";
import { FAHRT, GELB, klemm, von } from "./phase10b-standbilder";
import { Z } from "./reel-22-spritpreisdeckel-zeiten";
import ORTE from "./reel-22-punkte.json";

/**
 * Reel 22 „Spritpreisdeckel: Warum du kaum etwas sparst“ (skripte/reel-22-spritpreisdeckel.md).
 * Der orange Strich ist der Deckel, von der ersten bis zur letzten Szene. In der Begrüßung wird er zum Strich des Kanals.
 * 3D-Bilder aus blender/spritpreis.py, alle Medien privat in public/reel-22/.
 */
export const REEL22_SEK = Z.ende + 2.6;

const ORANGE = "#ff7410";
const LINEAR = Easing.linear, RUHIG = Easing.inOut(Easing.quad);
const datei = (n: string) => staticFile(`reel-22/${n}`);

/* Beginn der 3D-Szenen, gleich wie BEGINN in blender/spritpreis.py */
const FILM = { nacht: 0, saeule: Z.seit - 0.6, karte: Z.aber - 0.6, kurve: Z.uebrig - 1.05 };
type Szene = keyof typeof FILM;

/* Schnitte, alle vom Wort aus gedacht */
const T = {
  gruss: Z.willkommen - 0.12,
  saeule: Z.seit - 0.42,
  lager: Z.aber - 0.35,
  karte: Z.elf - 0.42,
  amt: Z.absicht - 0.3,
  teuer: Z.verhindern + 0.15,
  kurve: Z.uebrig - 0.98,
  zurueck: Z.auch - 0.45,
  blatt: Z.warnung - 0.5,
  zeile: Z.bundes - 0.1,
};

const Film: React.FC<{ szene: Szene; s: number; bis: number; ab?: number }> = ({ szene, s, bis, ab = 0 }) => (
  <Img src={datei(`${szene}/${String(Math.min(bis, Math.max(ab, Math.round((s - FILM[szene]) * 30)))).padStart(4, "0")}.jpg`)} style={{ position: "absolute", width: 1080, height: 1920 }} />
);
/** Bildschirmort eines Punktes aus dem 3D-Modell, jedes dritte Bild gemessen */
const ort = (szene: keyof typeof ORTE, name: string, s: number): [number, number] => {
  const l = (ORTE[szene] as unknown as Record<string, [number, number][]>)[name];
  const f = Math.max(0, Math.min(l.length - 1.001, ((s - FILM[szene]) * 30) / 3)), i = Math.floor(f), k = f - i;
  return [l[i][0] * (1 - k) + l[i + 1][0] * k, l[i][1] * (1 - k) + l[i + 1][1] * k];
};
const Quelle: React.FC<{ children: React.ReactNode; top?: number; k?: number }> = ({ children, top = 202, k = 1 }) => (
  <div style={{ position: "absolute", left: 60, top, opacity: k, whiteSpace: "nowrap", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 33, lineHeight: 1.1, color: "#eef1f4", textShadow: "0 2px 6px #000, 0 0 16px #000" }}>{children}</div>
);
/** Beschriftung, mittig auf einem Punkt */
const Wort: React.FC<{ x: number; y: number; k: number; g?: number; farbe?: string; schatten?: boolean; children: React.ReactNode }> = ({ x, y, k, g = 42, farbe = "#f3f7f8", schatten = true, children }) => k > 0 && (
  <div style={{ position: "absolute", left: x - 500, width: 1000, top: y - g * 0.6, textAlign: "center", opacity: k, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: g, lineHeight: 1.2, color: farbe, textShadow: schatten ? "0 3px 12px #000, 0 0 24px #000" : undefined }}>{children}</div>
);

/* Begrüßung: Der Deckel löst sich von den Masten, sinkt und wird zum Strich unter dem Namen */
const NAME_AB = Z.strichermittler - 0.02;
const Loesen: React.FC<{ s: number }> = ({ s }) => {
  const a = T.gruss - 0.2, [x, y] = ort("nacht", "strich", T.gruss - 0.1);
  const k = interpolate(s, [a, NAME_AB - 0.02], [0, 1], { ...klemm, easing: Easing.inOut(Easing.cubic) });
  const breit = interpolate(k, [0, 0.3, 0.62, 1], [960, 620, 60, 18], klemm);
  if (s < a || s > NAME_AB + 0.02) return null;
  const links = interpolate(k, [0, 0.62, 1], [x - 480, 84, 70], klemm);
  return <div style={{ position: "absolute", left: links, top: y - 20 + (1613 - y + 20) * k, width: breit, height: 38 - 28 * k, borderRadius: 4, background: `linear-gradient(180deg, #ffb26b, ${ORANGE} 40%, #e85c00)`, boxShadow: `0 0 26px ${ORANGE}, 0 0 80px rgba(255,116,16,0.6)`, opacity: von(s, a, 0.08) }} />;
};

/* 3/4: Woraus der Deckel gemacht wird */
const Saeule: React.FC<{ s: number }> = ({ s }) => {
  const y = von(s, T.saeule, 0.5, 1618, -30, FAHRT), d = ort("saeule", "strich", s), g = ort("saeule", "gewicht", s);
  const n = Math.floor((s - Z.werktag + 0.35) * 30 / 20), tag = s > Z.werktag - 0.35 && s < Z.gross1 - 0.1 ? ["Montag", "Dienstag", "Mittwoch"][Math.min(2, n)] : "Deckel";
  const schicht = (n: string, ab: number, text: string, farbe: string) => {
    const [x, h] = ort("saeule", n, s);
    return <Wort x={(x + d[0]) / 2 - 6} y={h} k={von(s, ab, 0.22)} g={40} farbe={farbe} schatten={farbe[1] === "f"}>{text}</Wort>;
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${Math.max(0, y)}px 0 0 0)` }}>
        <Film szene="saeule" s={s} bis={Math.round((Z.aber + 0.3 - FILM.saeule) * 30)} />
        <Wort x={g[0]} y={g[1] - 30} k={1} g={44} farbe="#fff">Tankrabatt</Wort>
        <Wort x={g[0]} y={g[1] + 26} k={1} g={42} farbe="#fff">knapp 17 Cent</Wort>
        {schicht("einkauf", Z.gross1, "Großhandel", "#f4fbfc")}
        {schicht("aufschlag", Z.aufschlag - 0.25, "fester Aufschlag", "#1b1710")}
        {schicht("steuer", Z.mehrwert, "Mehrwertsteuer", "#10131f")}
        <Wort x={d[0]} y={d[1] - 62} k={von(s, Z.deckel1 + 0.5, 0.3)} g={50} farbe="#ffa05a">{tag}</Wort>
        <Quelle top={136} k={von(s, Z.fester, 0.3)}>Vereinfacht dargestellt</Quelle>
      </AbsoluteFill>
      {y > -20 && <div style={{ position: "absolute", left: von(s, T.saeule, 0.2, 70, -20), width: von(s, T.saeule, 0.2, 940, 1120), top: y - 5, height: 10, background: ORANGE, boxShadow: `0 0 18px ${ORANGE}, 0 0 44px rgba(255,116,16,0.7)` }} />}
    </AbsoluteFill>
  );
};

/* Echte Fotos in Querfenstern */
const Fenster: React.FC<{ src: string; top: number; hoehe: number; s: number; ab: number; breit: number; y?: number; aus?: 1 | -1; dx?: number; dreh?: number }> = ({ src, top, hoehe, s, ab, breit, y = 0, aus = 1, dx = -36, dreh = 0 }) => {
  const k = von(s, ab, 0.5, 0, 1, FAHRT);
  return (
    <div style={{ position: "absolute", left: 40, top, width: 1000, height: hoehe, overflow: "hidden", borderRadius: 6, rotate: `${dreh + 3 * aus * (1 - k)}deg`, boxShadow: "0 40px 90px rgba(0,0,0,0.8), 0 0 0 2px rgba(255,255,255,0.10)", translate: `${1120 * aus * (1 - k)}px 0px` }}>
      <Img src={src} style={{ position: "absolute", width: breit, left: -(breit - 1000) / 2 + von(s, ab, 5, -dx / 2, dx / 2, LINEAR), top: y }} />
    </div>
  );
};
const Binde: React.FC<{ s: number; ab: number; top: number; children: React.ReactNode }> = ({ s, ab, top, children }) => (
  <div style={{ position: "absolute", left: 40, top, padding: "14px 26px", background: "rgba(5,8,12,0.9)", borderLeft: `8px solid ${ORANGE}`, opacity: von(s, ab, 0.3), fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 46, color: "#fff" }}>{children}</div>
);
const Gross: React.FC<{ s: number; ab: number; top: number; g?: number; children: React.ReactNode }> = ({ s, ab, top, g = 96, children }) => (
  <div style={{ position: "absolute", left: 44, top, opacity: von(s, ab, 0.3), translate: `${-30 * (1 - von(s, ab, 0.4))}px 0px`, whiteSpace: "nowrap", fontFamily: ANTON_SCHRIFT, fontSize: g, lineHeight: 1.2, color: "#fff", textShadow: "0 8px 26px #000" }}>{children}</div>
);

/* 5–8 und 11: elf Tanks */
const Karte: React.FC<{ s: number }> = ({ s }) => {
  const d = ort("karte", "links", s), p = ort("karte", "billig", s);
  const fern = 1 - von(s, T.blatt - 0.25, 0.2), nah = s < T.amt + 0.3 ? von(s, Z.billigen - 0.05, 0.3) : 0, wieder = von(s, Z.auch + 0.25, 0.4), k = Math.max(nah, wieder) * fern;
  const o4 = ort("karte", "vierter", s), mass = s < T.amt + 0.3 ? von(s, Z.billigen + 0.05, 0.45, 0, 1, FAHRT) : 0;
  const unten = p[1] - 16, spitze = unten - Math.max(52, (unten - d[1] - 30) * mass);
  return (
    <AbsoluteFill>
      <Film szene="karte" s={s} bis={Math.round((T.blatt + 0.3 - FILM.karte) * 30)} />
      <AbsoluteFill style={{ height: 300, background: "linear-gradient(180deg, rgba(4,6,9,0.75), rgba(4,6,9,0))" }} />
      <Gross s={s} ab={Z.elf + 0.15} top={204} g={104}><span style={{ opacity: 1 - von(s, Z.welcher - 0.2, 0.3) }}>11 REGIONEN</span></Gross>
      <Quelle top={156} k={1 - von(s, T.blatt - 0.25, 0.2)}>Vereinfacht dargestellt</Quelle>
      {s < Z.richtet && s > Z.welcher + 1 && <Quelle top={196} k={von(s, Z.welcher + 1, 0.3) * (1 - von(s, Z.drei + 1.5, 0.3))}>Höhe = Preis im Großhandel</Quelle>}
      {k > 0 && <Wort x={d[0] + 190} y={d[1] - 58} k={k} g={50} farbe="#ffa05a">Deckel</Wort>}
      {k > 0 && <Wort x={p[0] + 5} y={p[1] + 50} k={k * (1 - von(s, Z.orientieren - 0.75, 0.25))} g={30} farbe="#10131f" schatten={false}>Preis hier</Wort>}
      {s > Z.richtet && <Quelle top={196} k={von(s, Z.richtet + 0.1, 0.3) * fern}>Höhe = Preis an der Zapfsäule</Quelle>}
<Wort x={Math.min(920, o4[0] + 16)} y={(d[1] + o4[1]) / 2 - 22} k={von(s, Z.sogar - 0.2, 0.3) * (1 - 0.55 * von(s, Z.niemand - 1.3, 0.6)) * fern} g={42} farbe="#cfeefa">möglicher<br />Anstieg</Wort>
      {mass > 0 && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: p[0] - 150, top: d[1] + 10, width: 300, height: p[1] - d[1] - 10, opacity: 0.2 * mass, background: `radial-gradient(closest-side, ${ORANGE}, rgba(255,116,16,0))` }} />
          <svg width={1080} height={1920} style={{ position: "absolute", filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.8))" }}>
            <path d={`M ${p[0]} ${unten} V ${spitze} M ${p[0] - 20} ${unten - 24} L ${p[0]} ${unten} L ${p[0] + 20} ${unten - 24} M ${p[0] - 20} ${spitze + 24} L ${p[0]} ${spitze} L ${p[0] + 20} ${spitze + 24}`} fill="none" stroke={ORANGE} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, mass * 3)} />
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* 9/10: Nur die Spitze wird gekappt, sie ist 6 bis 8 Euro wert */
const Kurve: React.FC<{ s: number }> = ({ s }) => {
  const d = ort("kurve", "deckel", s), fort = von(s, Z.abseits - 0.45, 0.25), z = von(s, Z.sechs - 0.08, 0.3, 0, 1, FAHRT), j = von(s, Z.ganzen - 0.1, 0.4, 0, 1, FAHRT), r = von(s, Z.rwi - 0.25, 0.45, 0, 1, FAHRT) * (1 - fort);
  // Langsames Herangehen, solange die Kurve steht; die 3D-Fahrt zum Kalender nimmt es wieder zurück
  const nah = 1 + 0.04 * von(s, Z.rwi - 0.2, Z.abseits - 0.5 - Z.rwi + 0.2, 0, 1, LINEAR) * (1 - von(s, Z.abseits - 0.5, 0.9, 0, 1, FAHRT));
  return (
    <AbsoluteFill style={{ scale: String(nah), transformOrigin: "50% 45%" }}>
      <Film szene="kurve" s={s} bis={Math.round((T.zurueck + 0.3 - FILM.kurve) * 30)} />
      <AbsoluteFill style={{ height: 330, background: "linear-gradient(180deg, rgba(4,6,9,0.8), rgba(4,6,9,0))" }} />
      <Wort x={190} y={d[1] - 54} k={von(s, Z.hilft - 0.4, 0.3) * (1 - fort)} g={50} farbe="#ffa05a">Deckel</Wort>
      <Wort x={300} y={d[1] + 395} k={von(s, Z.hilft - 0.1, 0.3) * (1 - fort)} g={44}>Preis ohne Deckel</Wort>
      {fort < 1 && <Quelle top={156} k={von(s, Z.hilft - 0.4, 0.3) * (1 - fort)}>Vereinfacht dargestellt</Quelle>}
      {r > 0 && (
        <div style={{ position: "absolute", left: 60 - 620 * (1 - von(s, Z.rwi - 0.25, 0.45, 0, 1, FAHRT)), top: 262, width: 430, padding: "22px 26px", boxSizing: "border-box", background: "#fff", borderRadius: 6, opacity: r, boxShadow: "0 30px 70px rgba(0,0,0,0.8)" }}>
          <Img src={datei("foto/rwi.svg")} style={{ display: "block", width: "100%" }} />
        </div>
      )}
      {r > 0 && <Quelle top={480} k={r}>Leibniz-Institut für<br />Wirtschaftsforschung</Quelle>}
      {z > 0 && (
        <AbsoluteFill style={{ opacity: 1 - von(s, T.zurueck - 0.1, 0.15) }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 122, textAlign: "center", opacity: z, scale: String(0.86 + 0.14 * z), fontFamily: ANTON_SCHRIFT, fontSize: 150, lineHeight: 1.15, color: "#fff", whiteSpace: "nowrap", textShadow: "0 8px 30px #000, 0 0 60px rgba(0,0,0,0.9)" }}><span style={{ display: "inline-block", translate: `${262 * (1 - j)}px 0px` }}>6–8 €</span> <span style={{ opacity: j }}>IM JAHR</span></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 302, textAlign: "center", opacity: von(s, Z.euro - 0.2, 0.3), fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 34, lineHeight: 1.25, color: "#eef1f4", textShadow: "0 2px 6px #000, 0 0 16px #000" }}>RWI-Rechnung für ein ganzes Jahr, 800 Liter,<br />ohne 12-Uhr-Regel, ohne Autobahn</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* 12: Das Original. Erst das Deckblatt, dann die Stelle, groß gesetzt aus den Originalzeilen */
const A: [string, number][] = [["a1", 1189], ["a2", 1214], ["a3", 1246]], B: [string, number][] = [["b1", 1269], ["b2", 1088], ["b3", 1189]];
const Blatt: React.FC<{ s: number }> = ({ s }) => {
  const v = von(s, T.blatt + 0.05, 0.55, 0, 1, FAHRT), w = von(s, T.zeile, 0.5, 0, 1, FAHRT), m = 0.70, zug = von(s, Z.begruendung + 0.1, 1.3, 0, 1, RUHIG);
  const reihe = ([n, b]: [string, number]) => <Img key={n} src={datei(`dok/z-${n}.png`)} style={{ display: "block", height: 129 * m, width: b * m, marginBottom: 6 }} />;
  return (
    <AbsoluteFill style={{ scale: String(von(s, T.zeile, REEL22_SEK - T.zeile, 1, 1.04, LINEAR)), transformOrigin: "50% 40%" }}>
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 60, top: 300 - 40 * w, width: 960, height: 980, overflow: "hidden", borderRadius: 4, background: "#fff", translate: `0px ${-1400 * (1 - v)}px`, rotate: `${-1.2 + 2.4 * w}deg`, scale: String(1 - 0.05 * w + 0.02 * von(s, T.blatt, 4, 0, 1, LINEAR)), filter: `brightness(${1 - 0.66 * w})`, boxShadow: "0 40px 90px rgba(0,0,0,0.85)" }}>
          <Img src={datei("dok/seite1.jpg")} style={{ position: "absolute", width: 1130, left: -84, top: -24 }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 130, background: "linear-gradient(180deg, rgba(255,255,255,0), #fff 75%)" }} />
          <div style={{ position: "absolute", left: 36, top: 148, width: 300 * von(s, T.blatt + 0.5, 0.35, 0, 1, RUHIG), height: 40, background: GELB, opacity: 0.6 * (1 - w), mixBlendMode: "multiply" }} />
        </div>
        {w > 0 && (
          <div style={{ position: "absolute", left: 50, top: 350, width: 980, padding: "40px 0 46px 34px", boxSizing: "border-box", borderRadius: 4, background: "#fff", opacity: Math.min(1, w * 12), translate: `0px ${120 * (1 - w)}px`, scale: String(0.84 + 0.16 * w + 0.012 * von(s, T.zeile, 4, 0, 1, LINEAR)), rotate: `${-0.4 - 2 * (1 - w)}deg`, boxShadow: "0 40px 90px rgba(0,0,0,0.9)" }}>
            {A.map(reihe)}
            <div style={{ height: 66, fontFamily: TEXT_SCHRIFT, fontWeight: 500, fontSize: 48, color: "#8a8478" }}>[…]</div>
            <div style={{ position: "relative" }}>
              {B.map(reihe)}
              <div style={{ position: "absolute", left: 842, bottom: 24, fontFamily: TEXT_SCHRIFT, fontWeight: 500, fontSize: 48, color: "#8a8478" }}>[…]</div>
            </div>
          </div>
        )}
        <Quelle top={202} k={von(s, T.blatt + 0.55, 0.3)}>Verordnung der Bundesregierung, Fassung vom 02.12.2026</Quelle>
        {w > 0.5 && <Quelle top={242}>Begründung, Seite 15</Quelle>}
      </AbsoluteFill>
      {/* Der Deckel unterstreicht die Stelle und bleibt als Letztes stehen */}
      {zug > 0 && <div style={{ position: "absolute", left: 84, top: 1062, width: 828 * zug, height: 13, borderRadius: 3, rotate: "-0.4deg", transformOrigin: "0 50%", background: ORANGE, boxShadow: `0 0 16px rgba(255,116,16,0.7)` }} />}
    </AbsoluteFill>
  );
};

const Ton: React.FC<{ ab: number; src: string; v: number; dauer?: number }> = ({ ab, src, v, dauer = 2.5 }) => (
  <Sequence from={Math.max(0, Math.round(ab * 30))} durationInFrames={Math.round(dauer * 30)} layout="none">
    <Audio src={src} volume={v} />
  </Sequence>
);
const eigen = (n: string) => datei(`ton/${n}.wav`);
/** Musik: trägt die Erklärung, schweigt fast beim Blick unter den Deckel, bei „im ganzen Jahr“ und am Schluss. */
const pegel = (s: number) => interpolate(s, [0, 0.4, Z.warum - 0.2, Z.warum + 0.1, T.gruss, T.gruss + 0.3, Z.richtet - 0.9, Z.richtet - 0.3, Z.billigen, Z.billigen + 0.4, T.amt - 0.2, T.amt + 0.4, Z.sechs - 0.6, Z.ganzen - 0.6, T.zurueck, T.zurueck + 1, Z.niemand - 0.3, T.blatt - 0.2, T.blatt + 0.5, Z.ende, REEL22_SEK - 0.5, REEL22_SEK - 0.1], [0.5, 0.8, 0.8, 0.15, 0.3, 1, 1, 0.5, 0.45, 0.15, 0.15, 0.9, 0.85, 0.1, 0.15, 0.8, 0.5, 0.08, 0.75, 0.6, 0.35, 0], klemm);

const OHNE: [number, number][] = [[Z.willkommen * 1000 - 150, Z.seit * 1000 - 60]];
const STILLE = [Z.willkommen - 0.1, T.lager, T.karte, T.amt, T.zurueck, T.blatt].map((x) => x * 1000);

export const Reel22Spritpreisdeckel: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = useCurrentFrame() / fps;
  const zwischen = (a: number, b: number) => s >= a && s < b;
  const blende = (a: number, kind: React.ReactNode, d = 0.25) => <AbsoluteFill style={{ opacity: von(s, a, d, 0, 1, LINEAR) }}>{kind}</AbsoluteFill>;
  const tafel = (a: number, b: number, grund: string, kind: React.ReactNode) => zwischen(a, b) && blende(a, (
    <>
      <Img src={datei(`foto/grund-${grund}.jpg`)} style={{ position: "absolute", width: 1080, height: 1920, scale: String(von(s, a, b - a, 1.04, 1.1, LINEAR)) }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,5,8,0.62) 0%, rgba(4,5,8,0.18) 30%, rgba(4,5,8,0.18) 60%, rgba(4,5,8,0.6) 100%)" }} />
      {kind}
    </>
  ), 0.2);
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070b" }}>
      {s < T.gruss + 0.1 && <Film szene="nacht" s={s} bis={Math.round((T.gruss + 0.1) * 30)} />}
      <Sequence from={Math.round(T.gruss * 30)} durationInFrames={Math.round((T.saeule + 0.5 - T.gruss) * 30)}>
        <NoirBegruessung nameAb={NAME_AB - T.gruss} ende={T.saeule + 0.8 - T.gruss} bild="figur/intro-noir.jpg" />
      </Sequence>
      <Loesen s={s} />
      {zwischen(T.saeule, T.lager + 0.2) && <Saeule s={s} />}
      {tafel(T.lager, T.karte + 0.3, "saeule", (
        <>
          <Fenster src={datei("foto/tanklager.jpg")} s={s} ab={T.lager} top={430} hoehe={600} breit={1090} />
          <Binde s={s} ab={T.lager + 0.3} top={1040}>Großhandel</Binde>
          <Quelle top={370}>Tanklager in Braunschweig · Foto: TeWeBs, CC BY-SA 4.0</Quelle>
        </>
      ))}
      {zwischen(T.karte, T.amt + 0.25) && blende(T.karte, <Karte s={s} />, 0.3)}
      {tafel(T.amt, T.teuer + 0.25, "karte", (
        <>
          <Fenster src={datei("foto/bmwk.jpg")} s={s} ab={T.amt} top={400} hoehe={690} breit={1060} y={-62} aus={-1} dx={30} dreh={-1.4} />
          <Binde s={s} ab={T.amt + 0.3} top={1030}>Bundeswirtschaftsministerium</Binde>
          <Quelle top={336}>Berlin, 2009 · Foto: Karsten11, gemeinfrei</Quelle>
        </>
      ))}
      {zwischen(T.teuer, T.kurve + 0.3) && blende(T.teuer, <Karte s={s} />)}
      {zwischen(T.kurve, T.zurueck + 0.3) && blende(T.kurve, <Kurve s={s} />, 0.16)}
      {zwischen(T.zurueck, T.blatt + 0.3) && blende(T.zurueck, <Karte s={s} />, 0.3)}
      {tafel(T.blatt, REEL22_SEK + 1, "karte", <Blatt s={s} />)}
      {!zwischen(T.gruss, T.saeule + 0.3) && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,4,7,0.45) 0%, rgba(3,4,7,0.1) 11%, rgba(3,4,7,0) 18%, rgba(3,4,7,0) 64%, rgba(3,4,7,0.45) 71%, rgba(3,4,7,0.4) 100%)" }} />}
      {!getInputProps().ohneUntertitel && <Untertitel datei="reel-22/untertitel.json" ruhig groesse={64} top={1335} ohne={OHNE} stille={STILLE} />}
      <Audio src={datei("audio.wav")} />
      <Audio src={datei("musik.wav")} volume={(f) => 0.8 * pegel(f / 30)} />
      <Ton ab={0} src={eigen("regen")} v={0.30} dauer={T.gruss} />
      <Ton ab={Z.spritpreis - 0.65} src={eigen("schiene")} v={0.55} />
      <Ton ab={Z.warum - 0.05} src={eigen("an")} v={0.16} />
      <Ton ab={T.gruss - 0.15} src={klang("whoosh-weich")} v={0.24} />
      <Ton ab={T.gruss} src={eigen("schalter")} v={0.4} />
      <Ton ab={NAME_AB} src={eigen("zug")} v={0.28} />
      <Ton ab={T.saeule} src={klang("whoosh-weich")} v={0.2} />
      <Ton ab={T.saeule} src={eigen("hall")} v={0.16} dauer={12} />
      <Ton ab={Z.weg - 0.1} src={eigen("kette")} v={0.42} />
      <Ton ab={Z.weg + 0.05} src={eigen("steigen")} v={0.45} />
      <Ton ab={Z.deckel1 - 0.15} src={eigen("rasten")} v={0.5} />
      {[0, 20, 40].map((f) => <Ton key={f} ab={Z.werktag - 0.35 + (f + 6) / 30} src={eigen("rasten")} v={0.22} />)}
      <Ton ab={Z.gross1 - 0.03} src={eigen("glas")} v={0.34} />
      <Ton ab={Z.aufschlag - 0.28} src={eigen("glas")} v={0.34} />
      <Ton ab={Z.mehrwert - 0.03} src={eigen("glas")} v={0.34} />
      <Ton ab={Z.teurer1 - 0.15} src={eigen("steigen")} v={0.5} />
      <Ton ab={Z.teurer1 + 0.7} src={eigen("rasten")} v={0.34} />
      <Ton ab={T.lager} src={klang("whoosh-weich")} v={0.2} />
      <Ton ab={T.karte} src={eigen("hall")} v={0.2} dauer={12} />
      <Ton ab={Z.elf - 0.1} src={eigen("elf")} v={0.42} />
      <Ton ab={Z.welcher - 0.1} src={eigen("ordnen")} v={0.42} />
      <Ton ab={Z.durchschnitt} src={eigen("zug")} v={0.28} />
      <Ton ab={Z.nein - 0.02} src={eigen("aus")} v={0.34} />
      <Ton ab={Z.faellt - 0.12} src={eigen("aus")} v={0.45} />
      <Ton ab={Z.faellt + 0.18} src={eigen("schiene")} v={0.5} />
      <Ton ab={Z.drei - 0.17} src={eigen("drei1")} v={0.4} />
      <Ton ab={Z.drei + 0.07} src={eigen("drei2")} v={0.4} />
      <Ton ab={Z.drei + 0.3} src={eigen("drei3")} v={0.4} />
      <Ton ab={Z.drei + 1.02} src={eigen("rasten")} v={0.55} />
      <Ton ab={Z.drei + 1.75} src={eigen("steigen")} v={0.3} />
      <Ton ab={Z.drei + 2.75} src={eigen("rasten")} v={0.4} />
      <Ton ab={Z.billigen} src={eigen("an")} v={0.34} />
      <Ton ab={T.amt} src={klang("whoosh-weich")} v={0.18} />
      <Ton ab={Z.draufzahlen - 0.72} src={eigen("schiene")} v={0.2} dauer={0.62} />
      <Ton ab={Z.draufzahlen - 0.25} src={eigen("flackern")} v={0.42} />
      <Ton ab={Z.hoeher - 0.45} src={eigen("steigen")} v={0.22} />
      <Ton ab={Z.hoeher - 0.1} src={eigen("an")} v={0.38} />
      <Ton ab={T.kurve} src={eigen("linie")} v={0.24} dauer={3.6} />
      <Ton ab={Z.sonst + 0.1} src={eigen("schnitt")} v={0.42} />
      <Ton ab={Z.rwi - 0.25} src={klang("papier")} v={0.2} />
      <Ton ab={Z.abseits - 0.4} src={klang("whoosh-weich")} v={0.2} />
      <Ton ab={Z.abseits + 0.18} src={eigen("muenze")} v={0.5} />
      <Ton ab={Z.achthundert + 0.1} src={eigen("muenze")} v={0.5} />
      <Ton ab={Z.sechs} src={eigen("muenze")} v={0.45} />
      <Ton ab={Z.acht - 0.55} src={eigen("rollen")} v={0.34} />
      <Ton ab={T.zurueck} src={eigen("hall")} v={0.2} dauer={12} />
      <Ton ab={Z.orientieren - 0.5} src={eigen("schwellen")} v={0.34} dauer={3.4} />
      <Ton ab={T.blatt} src={klang("papier")} v={0.34} />
      <Ton ab={T.zeile} src={klang("papier")} v={0.3} />
      <Ton ab={Z.begruendung + 0.15} src={eigen("zug")} v={0.34} />
    </AbsoluteFill>
  );
};

/** Cover: Der Deckel schwebt knapp über der Preistafel. */
export const CoverSpritpreisdeckel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#05070b" }}>
    <Img src={datei("cover.jpg")} style={{ position: "absolute", width: 1080, height: 1920 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,4,7,0.55) 0%, rgba(3,4,7,0.35) 26%, rgba(3,4,7,0) 40%, rgba(3,4,7,0) 72%, rgba(3,4,7,0.75) 90%)" }} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 250, textAlign: "center", fontFamily: ANTON_SCHRIFT, color: "#fff", lineHeight: 1.12, textShadow: "0 8px 30px #000" }}>
      <div style={{ fontSize: 134, whiteSpace: "nowrap" }}>SPRITPREISDECKEL:</div>
      <div style={{ fontSize: 137, color: ORANGE, whiteSpace: "nowrap" }}>KAUM ERSPARNIS?</div>
    </div>
  </AbsoluteFill>
);
