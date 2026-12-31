import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { NoirBegruessung } from "../intro-noir";
import { klang } from "../noir-buehne";
import { ANTON_SCHRIFT, TEXT_SCHRIFT } from "../stil";
import { Untertitel } from "../Untertitel";
import { FAHRT, GELB, klemm, von } from "./phase10b-standbilder";
import { Z } from "./reel-21-zigaretten-zeiten";

/**
 * Reel 21 „600 Zigaretten im Monat, ohne Tabaksteuer“ (skripte/reel-21-steuerfreie-zigaretten.md).
 * Held ist eine einzige Schachtel mit orangem Aufreißfaden. Der Faden wird in der Begrüßung zum Strich des Kanals.
 * 3D-Bilder aus blender/zigaretten.py, alle Medien privat in public/reel-21/.
 */
export const REEL21_SEK = Z.ende + 1.35;

const ORANGE = "#ff7410";
const LINEAR = Easing.linear, RUHIG = Easing.inOut(Easing.quad);
/** Quellenzeile, auf dem Handy lesbar */
const Quelle: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 236 }) => (
  <div style={{ position: "absolute", left: 60, top, whiteSpace: "nowrap", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 33, lineHeight: 1.1, color: "#eef1f4", textShadow: "0 2px 6px #000, 0 0 16px #000" }}>{children}</div>
);
const datei = (n: string) => staticFile(`reel-21/${n}`);

/* Beginn der 3D-Szenen, gleich wie BEGINN in blender/zigaretten.py */
const FILM = { einstieg: 0, lohn: Z.diese - 0.5, steuer: Z.dass - 0.35, halle: Z.weltkrieg - 0.9, bank: Z.wenig - 0.6, tisch: Z.ausnahme - 1 };
type Szene = keyof typeof FILM;

/* Schnitte, alle vom Wort aus gedacht */
const T = {
  gruss: Z.willkommen - 0.12,
  lohn: Z.diese - 0.48,
  steuer: Z.dass - 0.3,
  foto: Z.grund - 0.3,
  halle: Z.weltkrieg - 0.3,
  bank: Z.wenig - 0.45,
  griff: Z.verhindern - 0.35,
  geschenk: Z.idee - 0.2,
  tisch: Z.ausnahme - 1,
  hof: Z.bundesrechnungshof - 0.3,
  berichte: Z.neunundachtzig - 0.7,
  brief: Z.siebzehn + 0.05,
  amt: Z.inzwischen - 0.3,
  gesetz: Z.herbst - 0.4,
  kosten: Z.gekostet - 1.35,
  beleg: Z.allein - 0.3,
  schluss: Z.angefangen - 0.25,
};

/** Ein Bild der vorgerenderten 3D-Szene, an der Wortzeit ausgerichtet. */
const Film: React.FC<{ szene: Szene; s: number; bis: number; ab?: number }> = ({ szene, s, bis, ab = 0 }) => (
  <Img src={datei(`${szene}/${String(Math.min(bis, Math.max(ab, Math.round((s - FILM[szene]) * 30)))).padStart(4, "0")}.jpg`)} style={{ position: "absolute", width: 1080, height: 1920 }} />
);
const Wort: React.FC<{ x: number; y: number; k: number; g?: number; farbe?: string; children: React.ReactNode }> = ({ x, y, k, g = 46, farbe = "#f3ece0", children }) => k > 0 && (
  <div style={{ position: "absolute", left: x - 500, width: 1000, top: y, textAlign: "center", opacity: k, translate: `0px ${14 * (1 - k)}px`, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: g, color: farbe, textShadow: "0 3px 12px #000, 0 0 24px #000" }}>{children}</div>
);

/* 1: Eine Schachtel im Licht, dann die ganze Monatsmenge */
const Einstieg: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill>
    <Film szene="einstieg" s={s} bis={213} />
    {/* Bis „600“ ist nur die eine Schachtel zu sehen */}
    <AbsoluteFill style={{ opacity: von(s, Z.sechshundert - 0.12, 0.22, 1, 0, LINEAR), background: "linear-gradient(180deg, rgba(3,3,5,0) 72%, #030305 84%), linear-gradient(90deg, #030305 0%, #030305 13%, rgba(3,3,5,0) 20%, rgba(3,3,5,0) 85%, #030305 90%)" }} />
    <Wort x={540} y={1216} k={von(s, Z.sechshundert + 1.0, 0.35) * (1 - von(s, Z.warum - 0.35, 0.25))} g={50}>Bis zu 30 Schachteln im Monat</Wort>
  </AbsoluteFill>
);

/* Begrüßung: Der Aufreißfaden löst sich, fliegt eine Schleife und zieht den Strich unter den Namen */
const NAME_AB = Z.strichermittler - 0.02;
const BAHN = "M183 746C420 742 700 744 885 784C1130 838 1090 1130 800 1120C520 1110 560 860 800 900C1040 940 1130 1290 900 1440C690 1570 -20 1490 -20 1566C-20 1612 20 1618 70 1618";
const Faden: React.FC<{ s: number }> = ({ s }) => {
  const kopf = interpolate(s, [T.gruss - 0.3, NAME_AB - 0.05], [0.235, 1], { ...klemm, easing: Easing.inOut(Easing.sin) });
  const ende = interpolate(s, [T.gruss - 0.16, NAME_AB + 0.3], [0, 1], { ...klemm, easing: Easing.inOut(Easing.sin) });
  if (s < T.gruss - 0.3 || ende >= 0.999) return null;
  const strich = { pathLength: 1, strokeDasharray: `${Math.max(0.001, kopf - ende)} 2`, strokeDashoffset: -ende, fill: "none", strokeLinecap: "butt" as const };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible", filter: "drop-shadow(0 0 14px rgba(255,116,16,0.55))" }}>
      <path d={BAHN} stroke="#a53c02" strokeWidth={14} transform="translate(0 4)" {...strich} />
      <path d={BAHN} stroke={ORANGE} strokeWidth={12} {...strich} />
      <path d={BAHN} stroke="#ffb067" strokeWidth={2.5} transform="translate(0 -3.5)" {...strich} />
    </svg>
  );
};

/* 2: Lohnzettel. Der Strich wandert nach oben und gibt ihn frei */
const Lohn: React.FC<{ s: number }> = ({ s }) => {
  const y = von(s, T.lohn, 0.46, 1618, -30, FAHRT);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${Math.max(0, y)}px 0 0 0)` }}>
        <Film szene="lohn" s={s} bis={228} />
        <AbsoluteFill style={{ height: 330, background: "linear-gradient(180deg, rgba(4,5,8,0.92) 0%, rgba(4,5,8,0.85) 76%, rgba(4,5,8,0) 100%)" }} />
        <Quelle top={202}>{s < Z.verkaufen - 0.3 ? "Symbolische Darstellung" : "Aufdruck nachgebaut nach § 44 Tabaksteuerverordnung"}</Quelle>
      </AbsoluteFill>
      {y > -20 && <div style={{ position: "absolute", left: von(s, T.lohn, 0.2, 70, -20), width: von(s, T.lohn, 0.2, 940, 1120), top: y - 5, height: 10, background: ORANGE, boxShadow: `0 0 18px ${ORANGE}, 0 0 44px rgba(255,116,16,0.7)` }} />}
    </AbsoluteFill>
  );
};

/* 3: Geschenkt gegen gekauft */
const Steuer: React.FC<{ s: number }> = ({ s }) => {
  const zwei = von(s, Z.verzichtet - 0.25, 0.4);
  return (
    <AbsoluteFill>
      <Film szene="steuer" s={s} bis={350} />
      <Wort x={752} y={498} k={von(s, Z.haelfte + 0.45, 0.35) * (1 - von(s, Z.verzichtet - 0.95, 0.25))} g={52} farbe="#ff9a4d">Tabaksteuer</Wort>
      <Wort x={245} y={1236} k={zwei} g={48}>geschenkt</Wort>
      <Wort x={800} y={1236} k={zwei} g={48}>gekauft</Wort>
      {s > Z.aber - 0.1 && <Quelle top={202}>Vereinfacht, Anteil je nach Marke · Bundesrechnungshof 2026</Quelle>}
    </AbsoluteFill>
  );
};

/* Fotos und Belege in Querfenstern */
const Fenster: React.FC<{ src: string; top: number; hoehe: number; k: number; s: number; ab: number; breit: number; y?: number; aus?: 1 | -1; dx?: number; filter?: string }> = ({ src, top, hoehe, k, s, ab, breit, y = 0, aus = 1, dx = -30, filter }) => (
  <div style={{ position: "absolute", left: 40, top, width: 1000, height: hoehe, overflow: "hidden", borderRadius: 6, boxShadow: "0 40px 90px rgba(0,0,0,0.8), 0 0 0 2px rgba(255,255,255,0.10)", translate: `${1100 * aus * (1 - k)}px 0px` }}>
    <Img src={src} style={{ position: "absolute", width: breit, left: -(breit - 1000) / 2 + von(s, ab, 6, -dx / 2, dx / 2, LINEAR), top: y, filter }} />
  </div>
);
type Stelle = { x: number; y: number; b: number; h: number; ab: number };
/** Ausschnitt einer echten Seite, volle Zeilenbreite. Alle Maße in Seitenpunkten. */
const Blatt: React.FC<{ src: string; seite: number; x: number; y: number; b: number; h: number; top: number; s: number; stellen: Stelle[]; dreh?: number }> = ({ src, seite, x, y, b, h, top, s, stellen, dreh = 0 }) => {
  const m = 1000 / b;
  return (
    <div style={{ position: "absolute", left: 40, top, width: 1000, height: h * m, overflow: "hidden", borderRadius: 4, background: "#fff", scale: String(von(s, stellen[0].ab - 2.5, 6, 1, 1.035, LINEAR)), rotate: `${dreh}deg`, boxShadow: "0 40px 90px rgba(0,0,0,0.8)" }}>
      <Img src={src} style={{ position: "absolute", width: seite * m, left: -x * m, top: -y * m }} />
      {stellen.map((z) => (
        <div key={`${z.x}-${z.y}`} style={{ position: "absolute", left: (z.x - x) * m - 5, top: (z.y - y) * m - 2, width: (z.b * m + 10) * von(s, z.ab, 0.45, 0, 1, RUHIG), height: z.h * m + 4, background: GELB, opacity: 0.6, mixBlendMode: "multiply" }} />
      ))}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,214,160,0.10), rgba(30,24,16,0.16))" }} />
    </div>
  );
};

/* 4: Die Fabrik von damals */
const Damals: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill style={{ opacity: 1 }}>
    <Fenster src={datei("foto/fabrik.jpg")} s={s} ab={T.foto} top={340} hoehe={620} breit={1080} k={von(s, T.foto, 0.5, 0, 1, FAHRT)} filter="contrast(1.05) brightness(0.96)" />
    <div style={{ position: "absolute", left: 44, top: 990, opacity: von(s, T.foto + 0.35, 0.35), translate: `${-30 * (1 - von(s, T.foto + 0.35, 0.4))}px 0px`, color: "#fff", textShadow: "0 8px 26px #000" }}>
      <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 118, lineHeight: 1.2 }}>UM 1922</div>
      <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 40, color: "#e8dfd0" }}>Zigarettenfabrik in Hannover</div>
    </div>
    <Quelle top={280}>Ansichtskarte, gemeinfrei · Wikimedia Commons</Quelle>
  </AbsoluteFill>
);

/* 5: Bundesrechnungshof */
const Hof: React.FC<{ s: number }> = ({ s }) => {
  const zwei = von(s, Z.prueft - 0.2, 0.55, 0, 1, FAHRT);
  return (
    <AbsoluteFill>
      <Fenster src={datei("foto/brh.jpg")} s={s} ab={T.hof} top={282} hoehe={700 - 210 * zwei} breit={1060} y={-430 - 90 * zwei} k={von(s, T.hof, 0.5, 0, 1, FAHRT)} />
      <div style={{ position: "absolute", left: 60, top: 1010, opacity: von(s, T.hof + 0.35, 0.3) * (1 - von(s, Z.prueft - 0.35, 0.2)), fontFamily: ANTON_SCHRIFT, fontSize: 92, lineHeight: 1.2, color: "#fff", textShadow: "0 8px 26px #000" }}>BUNDESRECHNUNGSHOF</div>
      <Fenster src={datei("foto/brh-innen.jpg")} s={s} ab={Z.prueft} top={796} hoehe={500} breit={1060} y={-70} k={zwei} aus={-1} dx={26} />
      <Quelle top={202}>{zwei < 0.5 ? "Bundesrechnungshof in Bonn" : "Bundesrechnungshof in Bonn, außen und Lesesaal"}</Quelle>
      <Quelle top={238}>{zwei < 0.5 ? "Foto" : "Fotos"}: S. Steinke, CC BY-SA 4.0</Quelle>
    </AbsoluteFill>
  );
};

/** Bild einer Originalzeile in Seitenpunkten; Zeichenketten sind Auslassungen von uns. */
type Reihe = (string | [name: string, breite: number])[];
/** Wenige Originalwörter eines Berichts, groß und schmal neu umbrochen. Dahinter liegt die ganze Seite, aus der sie stammen. */
const Zeilen: React.FC<{ s: number; ab: number; m: number; top: number; reihen: Reihe[]; marken: { zeile: number; von?: number; breite: number; ab: number }[]; seite?: string; seiteY?: number; dunkel?: number; frei?: number; dreh?: number }> = ({ s, ab, m, top, reihen, marken, seite, seiteY = 0, dunkel = 0, frei, dreh = -0.5 }) => {
  const vor = von(s, ab + 0.12, 0.5, 0, 1, FAHRT), lauf = von(s, ab, 5, 0, 1, LINEAR);
  return (
    <AbsoluteFill>
      {seite && (
        <div style={{ position: "absolute", left: 70, top: top - 150, width: 940, height: 1000, overflow: "hidden", borderRadius: 4, rotate: "1.6deg", translate: `0px ${-14 * lauf}px`, filter: "brightness(0.42) blur(1px)", boxShadow: "0 40px 90px rgba(0,0,0,0.8)" }}>
          <Img src={datei(seite)} style={{ position: "absolute", width: 940, top: -seiteY }} />
        </div>
      )}
      <div style={{ position: "absolute", left: 40, top, width: 1000, padding: "34px 0 34px 46px", boxSizing: "border-box", borderRadius: 4, background: "#fff", rotate: `${dreh - 2 * (1 - vor)}deg`, scale: String(0.8 + 0.2 * vor + 0.018 * lauf), translate: `0px ${90 * (1 - vor)}px`, opacity: Math.min(1, vor * 3), filter: `brightness(${1 - 0.72 * dunkel})`, boxShadow: "0 40px 90px rgba(0,0,0,0.85)" }}>
        {reihen.map((r, i) => (
          <div key={i} style={{ position: "relative", height: 62 * m, display: "flex", alignItems: "center", opacity: frei === i ? 1 - Math.min(1, dunkel * 3) : 1 }}>
            {r.map((t) => typeof t === "string"
              ? <span key={t} style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 500, fontSize: 38 * m, color: "#8a8478", margin: `0 ${6 * m}px` }}>{t}</span>
              : <Img key={t[0]} src={datei(`dok/z-${t[0]}.png`)} style={{ height: 62 * m, width: t[1] * m }} />)}
            {marken.filter((q) => q.zeile === i).map((q) => (
              <div key={q.ab} style={{ position: "absolute", left: (q.von ?? 0) * m, top: 4 * m, height: 54 * m, width: q.breite * m * von(s, q.ab, 0.35, 0, 1, RUHIG), background: GELB, opacity: 0.7, mixBlendMode: "multiply" }} />
            ))}
          </div>
        ))}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,214,160,0.12), rgba(30,24,16,0.16))" }} />
      </div>
    </AbsoluteFill>
  );
};
const Brief: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 44, top: 268, opacity: von(s, T.brief + 0.2, 0.3), fontFamily: ANTON_SCHRIFT, fontSize: 150, lineHeight: 1.2, color: "#fff", textShadow: "0 8px 26px #000" }}>2017</div>
    <Zeilen s={s} ab={T.brief} m={2.5} top={640} seite="dok/brh-2017-s309.jpg" seiteY={470} reihen={[[["17-1", 355]], [["17-2", 120], "[…]", ["17-3", 115]], [["17-4", 345]]]} marken={[{ zeile: 2, breite: 345, ab: Z.weiterhin - 0.45 }]} />
    <Quelle top={232}>Haltung des Finanzministeriums laut Bundesrechnungshof</Quelle>
  </AbsoluteFill>
);
const Amt: React.FC<{ s: number }> = ({ s }) => {
  const b = von(s, Z.inzwischen + 1.75, 0.55, 0, 1, FAHRT);
  return (
    <AbsoluteFill>
      <Fenster src={datei("foto/bmf.jpg")} s={s} ab={T.amt} top={282} hoehe={600 - 270 * b} breit={1090} y={-22 - 120 * b} k={von(s, T.amt, 0.5, 0, 1, FAHRT)} />
      <div style={{ position: "absolute", left: 60, top: 916 - 412 * b, opacity: von(s, T.amt + 0.35, 0.3), fontFamily: ANTON_SCHRIFT, fontSize: 84, lineHeight: 1.2, color: "#fff", textShadow: "0 4px 14px #000, 0 8px 26px #000" }}>FINANZMINISTERIUM</div>
      <Zeilen s={s} ab={Z.inzwischen + 1.75} m={1.85} top={630} dreh={0.4} reihen={[[["26a-1", 399]], [["26a-2", 428]], [["26a-3", 374]], [["26a-4", 489]], [["26a-5", 217]]]}
        marken={[{ zeile: 0, breite: 399, ab: Z.inzwischen + 2.35 }, { zeile: 1, breite: 314, ab: Z.inzwischen + 2.65 }]} />
      <Quelle top={202}>Foto: Gerd Eichmann, CC BY 4.0</Quelle>
      {b > 0.5 && <Quelle top={238}>Text: Bundesrechnungshof 2026</Quelle>}
    </AbsoluteFill>
  );
};
/* 6: Die Steuer steigt, die Ausnahme bleibt */
const Gesetz: React.FC<{ s: number }> = ({ s }) => {
  const b = von(s, Z.blieb - 0.7, 0.5, 0, 1, FAHRT);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `0px ${1300 * (1 - von(s, T.gesetz, 0.55, 0, 1, FAHRT)) - 60 * b}px`, scale: String(1 - 0.06 * b), filter: `brightness(${1 - 0.6 * b})` }}>
        <Blatt src={datei("dok/bgbl-309.jpg")} seite={1800} x={150} y={190} b={1500} h={1200} top={400} s={s} dreh={-0.6} stellen={[{ x: 552, y: 908, b: 695, h: 33, ab: Z.hoehere - 0.1 }]} />
      </div>
      <Zeilen s={s} ab={Z.blieb - 0.8} m={2.75} top={560} dreh={0.5} reihen={[[["26b-1", 306]], [["26b-2", 267]], [["26b-3", 319]], [["26b-4", 277]]]} marken={[{ zeile: 1, breite: 186, ab: Z.blieb - 0.02 }]} />
      <Quelle top={232}>{b > 0.5 ? "Bundesrechnungshof 2026 über das neue Gesetz" : "Bundesgesetzblatt, 20. Oktober 2026"}</Quelle>
    </AbsoluteFill>
  );
};

/* 7: Was es gekostet hat. Die Summe wächst aus der Zeile heraus, der übrige Text wird dunkel */
const Beleg: React.FC<{ s: number }> = ({ s }) => {
  const fort = von(s, T.schluss - 0.05, 0.4, 0, 1, RUHIG), g = von(s, Z.millionen - 0.75, 0.6, 0, 1, FAHRT), m = 2.4, puls = von(s, Z.millionen - 0.15, 2.4, 0, 1, LINEAR);
  return (
    <AbsoluteFill style={{ opacity: 1 - fort }}>
      <Zeilen s={s} ab={T.beleg} m={m} top={430} seite="dok/brh-2026-s2.jpg" seiteY={560} dunkel={g} frei={3} reihen={[[["26c-1", 373]], [["26c-2", 352]], [["26c-3", 293]], [["26c-4", 304]], [["26c-5", 232]]]}
        marken={[{ zeile: 0, breite: 373, ab: Z.allein + 0.1 }]} />
      {g > 0 && (
        <div style={{ position: "absolute", left: 86 - 66 * g, top: 911 - 171 * g, width: 304 * m + (1040 - 304 * m) * g, background: "#fff", borderRadius: 4, opacity: Math.min(1, g * 6), scale: String(1 + 0.03 * puls), rotate: `${-0.5 - 0.7 * g}deg`, boxShadow: `0 ${30 * g}px ${90 * g}px rgba(0,0,0,0.9), 0 0 ${120 * g}px rgba(255,190,40,0.28)` }}>
          <Img src={datei("dok/z-26c-4.png")} style={{ display: "block", width: "100%" }} />
          <div style={{ position: "absolute", inset: 0, background: GELB, mixBlendMode: "multiply" }} />
        </div>
      )}
      <Wort x={540} y={986} k={von(s, Z.millionen + 0.1, 0.35)} g={50}>geschätzt, alle Tabakwaren</Wort>
      <Quelle top={232}>Bundesrechnungshof 2026, Bemerkung Nr. 27</Quelle>
    </AbsoluteFill>
  );
};

const Ton: React.FC<{ ab: number; src: string; v: number; dauer?: number }> = ({ ab, src, v, dauer = 2 }) => (
  <Sequence from={Math.max(0, Math.round(ab * 30))} durationInFrames={Math.round(dauer * 30)} layout="none">
    <Audio src={src} volume={v} />
  </Sequence>
);
const eigen = (n: string) => datei(`ton/${n}.wav`);
/** Musik: trägt die Suche, wird für die Kostenfrage dünner und schweigt bei der Summe. */
const pegel = (s: number) => interpolate(s, [0, 0.3, Z.warum - 0.2, Z.warum + 0.1, T.gruss, T.gruss + 0.3, T.tisch - 0.1, T.tisch + 0.5, T.hof, T.hof + 0.5, T.kosten, T.kosten + 1, T.beleg - 0.5, T.beleg, T.schluss, T.schluss + 1.2, Z.ende + 0.7, Z.ende + 0.78], [0.7, 0.9, 0.9, 0.2, 0.3, 1, 1, 0.35, 0.35, 0.9, 0.9, 0.55, 0.45, 0, 0, 0.55, 0.55, 0], klemm);

const OHNE: [number, number][] = [[Z.willkommen * 1000 - 150, Z.diese * 1000 - 60]];
const STILLE = [Z.willkommen - 0.1, T.steuer, T.foto, T.tisch, T.amt, T.kosten, T.beleg, T.schluss].map((x) => x * 1000);

export const Reel21Zigaretten: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = useCurrentFrame() / fps;
  const zwischen = (a: number, b: number) => s >= a && s < b;
  const tafel = (a: number, b: number, grund: string, kind: React.ReactNode) => zwischen(a, b) && (
    <AbsoluteFill style={{ opacity: von(s, a, 0.2, 0, 1, LINEAR) }}>
      <Img src={datei(`foto/grund-${grund}.jpg`)} style={{ position: "absolute", width: 1080, height: 1920, scale: String(von(s, a, b - a, 1.04, 1.1, LINEAR)) }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,5,8,0.62) 0%, rgba(4,5,8,0.18) 30%, rgba(4,5,8,0.18) 60%, rgba(4,5,8,0.6) 100%)" }} />
      {kind}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070b" }}>
      {s < T.gruss + 0.1 && <Einstieg s={s} />}
      <Sequence from={Math.round(T.gruss * 30)} durationInFrames={Math.round((T.lohn + 0.5 - T.gruss) * 30)}>
        <NoirBegruessung nameAb={NAME_AB - T.gruss} ende={T.lohn + 0.8 - T.gruss} bild="figur/intro-noir.jpg" />
      </Sequence>
      <Faden s={s} />
      {zwischen(T.lohn, T.steuer) && <Lohn s={s} />}
      {zwischen(T.steuer, T.foto + 0.2) && <Steuer s={s} />}
      {tafel(T.foto, T.halle + 0.2, "halle", <Damals s={s} />)}
      {zwischen(T.halle, T.bank) && <AbsoluteFill style={{ opacity: von(s, T.halle, 0.2, 0, 1, LINEAR) }}><Film szene="halle" s={s} bis={80} /></AbsoluteFill>}
      {zwischen(T.bank, T.griff) && <Film szene="bank" s={s} bis={62} />}
      {zwischen(T.griff, T.geschenk) && <Film szene="halle" s={s} ab={125} bis={222} />}
      {zwischen(T.geschenk, T.tisch + 0.35) && <Film szene="bank" s={s} ab={135} bis={338} />}
      {zwischen(T.halle, T.tisch) && <Quelle top={202}>Symbolische Darstellung</Quelle>}
      {zwischen(T.tisch, T.hof + 0.2) && <AbsoluteFill style={{ opacity: von(s, T.tisch, 0.35, 0, 1, LINEAR) }}><Film szene="tisch" s={s} bis={160} /></AbsoluteFill>}
      {tafel(T.hof, T.berichte, "tisch", <Hof s={s} />)}
      {zwischen(T.berichte, T.brief + 0.25) && <Film szene="tisch" s={s} ab={255} bis={425} />}
      {tafel(T.brief, T.amt + 0.2, "tag", <Brief s={s} />)}
      {tafel(T.amt, T.gesetz + 0.2, "tisch", <Amt s={s} />)}
      {tafel(T.gesetz, T.kosten + 0.05, "tag", <Gesetz s={s} />)}
      {zwischen(T.kosten, T.beleg + 0.25) && <AbsoluteFill style={{ opacity: von(s, T.kosten, 0.25, 0, 1, LINEAR) }}><Film szene="tisch" s={s} ab={865} bis={1145} /></AbsoluteFill>}
      {s >= T.schluss - 0.1 && <Film szene="tisch" s={s} ab={1286} bis={1434} />}
      {tafel(T.beleg, T.schluss - 0.05, "stapel", <Beleg s={s} />)}
      {!zwischen(T.gruss, T.lohn + 0.3) && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,4,7,0.5) 0%, rgba(3,4,7,0.1) 11%, rgba(3,4,7,0) 18%, rgba(3,4,7,0) 64%, rgba(3,4,7,0.5) 71%, rgba(3,4,7,0.4) 100%)" }} />}
      {!getInputProps().ohneUntertitel && <Untertitel datei="reel-21/untertitel.json" ruhig groesse={64} top={1335} ohne={OHNE} stille={STILLE} />}
      <Audio src={datei("audio.wav")} />
      <Audio src={datei("musik.wav")} volume={(f) => 0.8 * pegel(f / 30)} />
      <Ton ab={0.02} src={eigen("schalter")} v={0.5} />
      <Ton ab={Z.sechshundert - 0.05} src={eigen("reihen")} v={0.6} />
      <Ton ab={Z.staat1 - 0.05} src={klang("papier")} v={0.2} />
      <Ton ab={Z.keine} src={klang("whoosh-weich")} v={0.26} />
      <Ton ab={T.gruss - 0.3} src={eigen("faden")} v={0.55} />
      <Ton ab={T.gruss} src={eigen("schalter")} v={0.4} />
      <Ton ab={T.lohn} src={klang("whoosh-weich")} v={0.2} />
      <Ton ab={Z.beschaeftigte + 0.12} src={eigen("marker")} v={0.4} />
      <Ton ab={Z.lohn - 0.47} src={eigen("schachtel")} v={0.5} />
      <Ton ab={Z.verkaufen - 0.1} src={eigen("kippen")} v={0.45} />
      <Ton ab={Z.verschenkt - 0.35} src={eigen("schleife")} v={0.4} />
      <Ton ab={Z.haelfte - 0.05} src={eigen("schachtel")} v={0.35} />
      <Ton ab={Z.verzichtet + 0.1} src={eigen("sinken")} v={0.5} />
      <Ton ab={T.foto} src={klang("papier")} v={0.28} />
      <Ton ab={T.halle - 0.1} src={eigen("halle")} v={0.5} dauer={T.tisch - T.halle + 0.3} />
      <Ton ab={Z.mitgehen - 0.05} src={eigen("leder")} v={0.5} />
      <Ton ab={Z.geschenkt2 - 0.1} src={eigen("schachtel")} v={0.4} />
      <Ton ab={Z.klauen - 0.2} src={eigen("leder")} v={0.35} />
      <Ton ab={Z.deshalb + 0.78} src={klang("stempel-dumpf")} v={0.5} />
      <Ton ab={T.tisch + 0.1} src={eigen("uhr")} v={0.3} dauer={T.hof - T.tisch} />
      <Ton ab={T.hof} src={klang("whoosh-weich")} v={0.18} />
      <Ton ab={Z.prueft - 0.2} src={klang("papier")} v={0.24} />
      <Ton ab={T.brief} src={klang("papier")} v={0.3} />
      <Ton ab={T.amt} src={klang("whoosh-weich")} v={0.16} />
      <Ton ab={Z.inzwischen + 1.75} src={klang("papier")} v={0.26} />
      <Ton ab={T.gesetz} src={klang("papier")} v={0.3} />
      <Ton ab={Z.blieb - 0.75} src={klang("papier")} v={0.26} />
      <Ton ab={Z.schaetzungen + 1.05} src={eigen("kippen")} v={0.4} />
      <Ton ab={Z.tabak - 0.88} src={eigen("schachtel")} v={0.36} />
      <Ton ab={Z.tabak - 0.58} src={eigen("schachtel")} v={0.26} />
      <Ton ab={Z.angst + 0.1} src={eigen("leder")} v={0.34} />
      <Ton ab={T.beleg} src={klang("papier")} v={0.34} />
      <Ton ab={Z.millionen - 1.0} src={klang("wucht")} v={0.22} />
      <Ton ab={Z.ende + 0.73} src={eigen("schalter")} v={0.6} />
      {BERICHTE.map((t) => <Ton key={t} ab={t} src={eigen("bericht")} v={0.6} />)}
    </AbsoluteFill>
  );
};
/* Aufschlag der Berichte auf dem Tisch (blender/zigaretten.py, tisch) */
const BERICHTE = [Z.neunundachtzig + 0.12, Z.wieder - 0.38, Z.wieder + 0.32, Z.rechnungshof2 + 0.12];

/** Cover: offene Schachtel vor der ganzen Monatsmenge. */
export const CoverZigaretten: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#05070b" }}>
    <Img src={datei("cover.jpg")} style={{ position: "absolute", width: 1080, height: 1920 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,4,7,0.78) 0%, rgba(3,4,7,0.62) 26%, rgba(3,4,7,0) 40%, rgba(3,4,7,0) 72%, rgba(3,4,7,0.75) 88%)" }} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 262, textAlign: "center", fontFamily: ANTON_SCHRIFT, color: "#fff", lineHeight: 1.12, textShadow: "0 8px 30px #000" }}>
      <div style={{ fontSize: 158, whiteSpace: "nowrap" }}>600 ZIGARETTEN</div>
      <div style={{ fontSize: 133, color: GELB, whiteSpace: "nowrap" }}>OHNE TABAKSTEUER?</div>
    </div>
  </AbsoluteFill>
);
