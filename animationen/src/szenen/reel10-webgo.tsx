import React from "react";
import { AbsoluteFill, Img, interpolate, random, Sequence, staticFile } from "remotion";
import { RauerGrund } from "../doku-bausteine";
import { NoirBegruessung } from "../intro-noir";
import { c01, EXPO, klemm, lauf, mix, NOIR_GRUEN, NOIR_ORANGE, NOIR_ROT, rein, SANFT, schwung, weg } from "../noir-buehne";
import { Brief, Stempel } from "../requisiten";
import { ANTON_SCHRIFT, TEXT_SCHRIFT, ZAHLEN_SCHRIFT } from "../stil";
import { Z } from "../reel10-zeiten";

// Reel 10 – webgo: Angreifer hatten Transfercodes.
// HELD: der Transfercode als Schlüssel mit Anhänger. Er liegt in der Kundenakte des Hosters, kommt heraus,
// passt ins Schloss eines fremden Anbieters, holt das Schild „deine-firma.de“ vom eigenen Haus – und bricht,
// als webgo die Codes deaktiviert. Eine durchgehende Bühne (Akte · Haus · fremder Anbieter), die Kamera fährt mit.

export const R = "reel-webgo";
export const T = Z;
export const ENDE = Z.ich + 2.2;
const f = (s: number) => Math.round(s * 30);

// Welt-Koordinaten der Bühne
const BODEN = 1250;
const AKTE_X = 420;
const HAUS_X = 1340;
const FREMD_X = 2240;
const ZONE_Y = 960; // Bildmitte über den Untertiteln
/** Kamera-Höhe, bei der der Boden auf ≈ 0,77 der Bildhöhe liegt (Fläche bis zu den Untertiteln nutzen) */
const yB = (z: number, hoeher = 0) => BODEN - 520 / z - hoeher;

/** Zeitpunkt, an dem der Schlüssel bricht: direkt nach dem Beleg „deaktiviert“ */
export const BRUCH = Z.pins - 0.1;

type KF = [t: number, x: number, y: number, z: number];
const KAMERA: KF[] = [
  [0, HAUS_X + 110, yB(1.35), 1.35],
  [Z.warum, HAUS_X + 80, yB(1.3, -40), 1.3],
  [Z.dritten - 0.2, AKTE_X - 20, yB(1.45), 1.45],
  [Z.zugriff, AKTE_X + 40, BODEN - 400, 1.75],
  [Z.hamburger, AKTE_X, yB(1.45, 40), 1.45],
  [Z.nicht - 0.8, HAUS_X + 20, yB(1.35), 1.35],
  [Z.kundenverwaltung - 0.45, AKTE_X, yB(1.45), 1.45],
  [Z.dort - 0.2, AKTE_X, yB(1.12, 60), 1.12],
  [Z.einzelne, AKTE_X, yB(1.05, 40), 1.05],
  [Z.haken + 0.85, AKTE_X, yB(1.05, 40), 1.05],
  [Z.schluessel, HAUS_X + 180, yB(1.08, -20), 1.08],
  [Z.neuen, FREMD_X, yB(1.25), 1.25],
  [Z.anbieter1 + 0.25, FREMD_X - 60, BODEN - 200, 1.9],
  [Z.holt, FREMD_X - 230, yB(1.05, -80), 1.05],
  [Z.holt + 0.55, 1770, yB(0.74, -60), 0.74],
  [Z.domainHat, FREMD_X - 160, yB(1.0, -60), 1.0],
  [Z.mails, FREMD_X - 120, yB(1.05, -60), 1.05],
  [BRUCH - 0.05, FREMD_X - 60, yB(1.05), 1.05],
  [BRUCH + 0.7, 1800, yB(0.68, -80), 0.68],
  [Z.postfaecher, HAUS_X + 20, yB(1.2, -40), 1.2],
  [Z.gegen - 0.2, AKTE_X + 60, yB(1.0, 40), 1.0],
];
const kamera = (s: number) => {
  let [, x, y, z] = KAMERA[0];
  for (let i = 1; i < KAMERA.length; i++) {
    const [t, kx, ky, kz] = KAMERA[i];
    const k = lauf(s, t - 0.1, t + 0.65, 0, 1, SANFT);
    x = mix(x, kx, k);
    y = mix(y, ky, k);
    z = mix(z, kz, k);
  }
  return { x, y, z };
};

/** echtes webgo-Logo (Ausschnitt der Startseite) auf weißer Plakette */
const LOGO_B = 226, LOGO_H = 80;
const LogoPlakette: React.FC<{ breite: number; rand?: string }> = ({ breite, rand = "#9a9aa3" }) => {
  const h = (breite * LOGO_H) / LOGO_B;
  return (
    <g>
      <rect x={-breite / 2 - 18} y={-h / 2 - 10} width={breite + 36} height={h + 20} rx={12} fill="#fff" stroke={rand} strokeWidth={4} />
      <image href={staticFile(`reel-webgo/webgo-logo.png`)} x={-breite / 2} y={-h / 2} width={breite} height={h} />
    </g>
  );
};

const K = { stroke: "#09090c", strokeWidth: 6, strokeLinejoin: "round" as const };
const PAPIER = "#f2eee6";

/* ───────────── Requisiten dieser Bühne ───────────── */

/** Der Held: Schlüssel mit Anhänger. bruch 0–1 = bricht in der Mitte, rot = Warnfarbe */
const Schluessel: React.FC<{ s: number; bruch?: number; rot?: number; glanz?: number; text?: string; flip?: boolean }> = ({ s, bruch = 0, rot = 0, glanz = 0, text = "TRANSFERCODE", flip = false }) => {
  const metall = rot > 0.5 ? "#c9473f" : "#d9a441";
  const dunkel = rot > 0.5 ? "#7d2420" : "#8b6321";
  const leuchten = rot > 0.5 ? NOIR_ROT : NOIR_ORANGE;
  const teil = (seite: -1 | 1) => (
    <g transform={`translate(${seite * bruch * 40} ${bruch * (seite > 0 ? 60 : 20)}) rotate(${seite * bruch * 18})`}>
      {seite < 0 ? (
        <g>
          <circle cx={-150} cy={0} r={78} fill={metall} {...K} />
          <circle cx={-150} cy={0} r={34} fill="#111" {...K} strokeWidth={4} />
          <rect x={-80} y={-20} width={90} height={40} fill={metall} {...K} />
        </g>
      ) : (
        <g>
          <rect x={10} y={-20} width={170} height={40} fill={metall} {...K} />
          <path d="M120 20 v36 h22 v-20 h18 v32 h20 V20 Z" fill={metall} {...K} />
          <rect x={10} y={-14} width={170} height={8} fill="#fff" opacity={0.35} />
        </g>
      )}
    </g>
  );
  return (
    <g style={{ filter: `drop-shadow(0 0 ${18 + glanz * 30}px ${leuchten})` }}>
      {/* Anhänger mit Code */}
      <g transform={`translate(-150 ${flip ? -70 : 70}) scale(1 ${flip ? -1 : 1}) rotate(${8 + Math.sin(s * 3) * 4})`}>
        <line x1={0} y1={-40} x2={0} y2={10} stroke="#bbb" strokeWidth={5} />
        <rect x={-130} y={10} width={260} height={96} rx={12} fill={PAPIER} {...K} strokeWidth={5} />
        <text y={52} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={34} fill={rot > 0.5 ? NOIR_ROT : "#1d1d22"} letterSpacing={2}>{text}</text>
        <text y={90} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={32} fill="#55555c" letterSpacing={4}>K7r+Hx4/mQ9c</text>
      </g>
      {teil(-1)}
      {teil(1)}
      <circle cx={-150} cy={0} r={78} fill="none" stroke={dunkel} strokeWidth={0} />
    </g>
  );
};

/** Kundenakte des Hosters: Aktenschrank. auf = Schublade offen 0–1, rot = Alarmlicht */
const Akte: React.FC<{ auf: number; rot: number; schild: number }> = ({ auf, rot, schild }) => (
  <g>
    <rect x={-210} y={-580} width={420} height={580} rx={14} fill="#26262d" {...K} />
    <rect x={-210} y={-580} width={420} height={580} rx={14} fill={NOIR_ROT} opacity={rot * 0.18} />
    {[0, 1, 2].map((i) => {
      const dy = -560 + i * 186;
      const raus = i === 0 ? auf * 90 : 0;
      return (
        <g key={i} transform={`translate(0 ${raus * 0.15}) scale(${1 + raus / 900})`}>
          <rect x={-190} y={dy} width={380} height={170} rx={10} fill={i === 0 ? "#34343c" : "#2d2d34"} stroke={i === 0 && rot > 0.3 ? NOIR_ROT : "#09090c"} strokeWidth={i === 0 && rot > 0.3 ? 7 : 5} />
          <rect x={-60} y={dy + 70} width={120} height={26} rx={13} fill="#5a5a63" />
          <rect x={-170} y={dy + 16} width={340} height={44} rx={4} fill={PAPIER} opacity={0.92} />
          <text y={dy + 46} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={900} fontSize={24} fill="#1d1d22">{["KUNDENVERWALTUNG", "VERTRÄGE", "RECHNUNGEN"][i]}</text>
        </g>
      );
    })}
    {/* Schild oben: wer und wo */}
    <g opacity={schild} transform={`translate(0 ${-650 + (1 - schild) * 30})`}>
      <LogoPlakette breite={250} rand={NOIR_ORANGE} />
    </g>
  </g>
);

/** Brecheisen der Unbefugten: setzt an der obersten Schublade an */
const Brecheisen: React.FC<{ k: number; hebel: number }> = ({ k, hebel }) => (
  <g transform={`translate(${260 + (1 - k) * 500} ${-470}) rotate(${-25 + hebel * 22})`} opacity={c01(k * 3)}>
    <path d="M-80 0 L360 0" stroke="#111" strokeWidth={26} strokeLinecap="round" />
    <path d="M-80 0 L360 0" stroke="#5c5c66" strokeWidth={14} strokeLinecap="round" />
    <path d="M-80 0 q-40 0 -50 -30" stroke="#5c5c66" strokeWidth={14} fill="none" strokeLinecap="round" />
  </g>
);

/** Das eigene Haus = die Domain. schild 1 = Schild hängt, browser/post = Webseite und Mails sind da */
const Haus: React.FC<{ s: number; schild: number; browser: number; post: number; schutz: number; dunkel?: number }> = ({ s, schild, browser, post, schutz, dunkel = 0 }) => (
  <g opacity={1 - dunkel * 0.45}>
    <path d="M-280 0 V-560 L0 -760 L280 -560 V0 Z" fill="#2a2420" {...K} />
    {[[-170, -470], [70, -470]].map(([x, y], i) => (
      <g key={i}>
        <rect x={x} y={y} width={100} height={120} rx={6} fill={i === 0 ? (browser > 0.5 ? "#ffcf7a" : "#3a3430") : "#ffcf7a"} opacity={0.4 + 0.5 * (i === 0 ? browser : 1)} {...K} strokeWidth={4} />
        {i === 0 && browser > 0.5 && <g transform={`translate(${x + 14} ${y + 18})`}>
          <rect width={72} height={84} rx={6} fill="#fff" />
          <rect width={72} height={16} rx={4} fill="#1d1d22" />
          <rect x={10} y={28} width={52} height={8} fill="#999" /><rect x={10} y={44} width={40} height={8} fill="#bbb" /><rect x={10} y={60} width={46} height={8} fill="#bbb" />
        </g>}
      </g>
    ))}
    <rect x={-70} y={-250} width={140} height={250} rx={8} fill="#4a2f1e" {...K} />
    <circle cx={44} cy={-125} r={9} fill={NOIR_ORANGE} />
    {/* Briefkasten = E-Mails */}
    <g transform="translate(170 -190)">
      <rect x={-50} y={-40} width={100} height={80} rx={10} fill="#3d3d45" {...K} strokeWidth={4} />
      <rect x={-36} y={-14} width={72} height={10} rx={4} fill="#111" />
      {post > 0.5 && <rect x={-30} y={-56} width={60} height={40} rx={3} fill={PAPIER} {...K} strokeWidth={3} transform={`rotate(${Math.sin(s * 4) * 4})`} />}
    </g>
    {/* Haken: laut webgo nicht betroffen */}
    {schutz > 0.01 && <g transform={`translate(0 -860) scale(${0.6 + 0.4 * Math.min(1.08, schutz)})`} opacity={c01(schutz * 2)}>
      <circle r={62} fill="rgba(5,5,6,0.8)" stroke={NOIR_GRUEN} strokeWidth={8} style={{ filter: `drop-shadow(0 0 20px ${NOIR_GRUEN})` }} />
      <path d="M-26 2 L-6 22 L30 -20" stroke={NOIR_GRUEN} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>}
    {/* Schild-Halter */}
    <line x1={-150} y1={-560} x2={-150} y2={-520} stroke="#777" strokeWidth={4} opacity={schild} />
    <line x1={150} y1={-560} x2={150} y2={-520} stroke="#777" strokeWidth={4} opacity={schild} />
  </g>
);

/** Domain-Schild (fliegt beim Umzug von Haus zu Haus) */
const DomainSchild: React.FC<{ rot?: number }> = ({ rot = 0 }) => (
  <g>
    <rect x={-220} y={-50} width={440} height={100} rx={14} fill="#0f0f12" stroke={rot > 0.5 ? NOIR_ROT : NOIR_ORANGE} strokeWidth={6} style={{ filter: `drop-shadow(0 0 16px ${rot > 0.5 ? NOIR_ROT : NOIR_ORANGE})` }} />
    <text y={18} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={900} fontSize={50} fill="#f4f1ea">deine-firma.de</text>
  </g>
);

/** Fremder Anbieter: dunkles Hochhaus mit Schlüsselloch */
const Fremdbau: React.FC<{ s: number }> = ({ s }) => (
  <g>
    <rect x={-240} y={-900} width={480} height={900} rx={8} fill="#221d26" {...K} style={{ filter: `drop-shadow(0 0 26px ${NOIR_ROT}55)` }} />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={-190 + (i % 3) * 140} y={-840 + Math.floor(i / 3) * 150} width={100} height={90} rx={4} fill={random(`f${i}`) > 0.55 ? "#7a1f1f" : "#26222a"} opacity={0.6 + 0.4 * Math.sin(s * 2 + i)} />
    ))}
    <rect x={-80} y={-260} width={160} height={260} rx={6} fill="#0b0b0e" {...K} />
    <circle cx={0} cy={-130} r={20} fill="#000" stroke={NOIR_ROT} strokeWidth={4} />
    <path d="M-9 -118 L9 -118 L5 -86 L-5 -86 Z" fill="#000" stroke={NOIR_ROT} strokeWidth={3} />
    <g transform="translate(0 -960)">
      <rect x={-200} y={-40} width={400} height={80} rx={10} fill="#111" stroke="#555" strokeWidth={4} />
      <text y={14} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={40} fill="#bbb" letterSpacing={3}>NEUER ANBIETER</text>
    </g>
  </g>
);

const Datenkarte: React.FC<{ titel: string; zeile: string; farbe?: string; gruen?: number }> = ({ titel, zeile, farbe = NOIR_ORANGE, gruen = 0 }) => (
  <g>
    <rect x={-115} y={-62} width={230} height={124} rx={12} fill={PAPIER} stroke={gruen > 0.5 ? NOIR_GRUEN : farbe} strokeWidth={5} style={{ filter: `drop-shadow(0 0 14px ${gruen > 0.5 ? NOIR_GRUEN : farbe}88)` }} />
    <text y={-14} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={36} fill={gruen > 0.5 ? "#15803d" : "#1d1d22"} letterSpacing={2}>{titel}</text>
    <text y={32} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={700} fontSize={26} fill="#55555c">{zeile}</text>
  </g>
);

const Kalender: React.FC<{ tag: string; k: number }> = ({ tag, k }) => (
  <g transform={`scale(${0.5 + 0.5 * Math.min(1.08, k)})`} opacity={c01(k * 2)}>
    <rect x={-95} y={-110} width={190} height={220} rx={14} fill={PAPIER} {...K} />
    <rect x={-95} y={-110} width={190} height={60} rx={14} fill={NOIR_ROT} {...K} />
    <text y={-68} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={40} fill="#fff" letterSpacing={3}>DEZ</text>
    <text y={80} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={130} fill="#1d1d22">{tag}</text>
  </g>
);

/* ───────────── DIE BÜHNE ───────────── */

const KARTEN = [
  { t: () => Z.namen, titel: "NAME", zeile: "Max Muster", x: -230, y: -1290 },
  { t: () => Z.adressen, titel: "ADRESSE", zeile: "Hauptstr. ••", x: -80, y: -1420 },
  { t: () => Z.bank, titel: "IBAN", zeile: "DE•• •••• ••••", x: 80, y: -1420 },
  { t: () => Z.rechnungen, titel: "RECHNUNG", zeile: "Nr. 2026-••••", x: 230, y: -1290 },
];

/** Wo ist der Schlüssel (Welt-Koordinaten, Drehung, Größe)? */
const schluesselOrt = (s: number) => {
  // Hook: fällt vor deinem Haus ins Licht
  if (s < Z.dort) {
    const rein_ = lauf(s, Z.wort - 0.1, Z.wort + 0.5, 600, 0, EXPO);
    return { x: HAUS_X + 260 + rein_, y: 1010, r: -18, g: 0.85, dreh: 0, zeig: s >= Z.wort - 0.1 && s < Z.willkommen };
  }
  // in der Akte, dann steigt er heraus
  const hoch = lauf(s, Z.einzelne - 0.1, Z.codes1 + 0.4, 0, 1, EXPO);
  let x = AKTE_X;
  let y = mix(BODEN - 520, BODEN - 960, hoch);
  let r = mix(0, -12, hoch);
  let g = mix(0.6, 1.1, hoch);
  // zum eigenen Haus
  const zumHaus = lauf(s, Z.schluessel - 0.2, Z.schluessel + 0.7, 0, 1, EXPO);
  x = mix(x, HAUS_X + 260, zumHaus);
  y = mix(y, 980, zumHaus);
  // ins Schloss des fremden Anbieters
  const zumFremd = lauf(s, Z.neuen - 0.1, Z.anbieter1 + 0.5, 0, 1, EXPO);
  x = mix(x, FREMD_X - 105, zumFremd);
  y = mix(y, BODEN - 130, zumFremd);
  g = mix(g, 0.62, zumFremd);
  r = mix(r, 0, zumFremd);
  const dreh = lauf(s, Z.holt - 0.4, Z.holt + 0.05, 0, 1, EXPO);
  return { x, y, r, g, dreh, zeig: s >= Z.einzelne - 0.15 && s < Z.gegen };
};

/** Wo hängt das Domain-Schild? */
const schildOrt = (s: number) => {
  const weg1 = lauf(s, Z.holt, Z.holt + 0.8, 0, 1, EXPO);
  const zurueck = lauf(s, BRUCH + 0.15, BRUCH + 0.9, 0, 1, EXPO);
  const k = weg1 * (1 - zurueck);
  const x = mix(HAUS_X, FREMD_X, k);
  const y = mix(BODEN - 520, BODEN - 700, k) - Math.sin(k * Math.PI) * 420;
  const g = 1 + Math.sin(k * Math.PI) * 1.1 + (k > 0.98 ? 0.15 : 0);
  return { x, y, g, r: Math.sin(k * Math.PI) * 16, rot: weg1 > 0.5 && zurueck < 0.5 ? 1 : 0 };
};

export const Buehne: React.FC<{ s: number }> = ({ s }) => {
  const cam = kamera(s);
  const sk = schluesselOrt(s);
  const sch = schildOrt(s);
  const gefahr = (s >= Z.warum && s < Z.willkommen) || (s >= Z.zugriff && s < Z.nicht) || (s >= Z.holt && s < BRUCH + 0.4);
  const rotLicht = gefahr ? 1 : 0;
  // Unbefugte an der Akte
  const eisen = rein(s, Z.unbefugte - 0.1, 0.5) * (1 - rein(s, Z.angaben, 0.3));
  const hebel = lauf(s, Z.zugriff - 0.15, Z.zugriff + 0.2, 0, 1, EXPO);
  const auf = s >= Z.zugriff ? Math.min(1, hebel + (s >= Z.dort ? 1 : 0)) : 0;
  // Webseite und Mails wandern zum Fremden und kommen zurück
  const webWeg = lauf(s, Z.webseite2 - 0.1, Z.webseite2 + 0.6, 0, 1, EXPO) * (1 - lauf(s, Z.postfaecher - 0.2, Z.postfaecher + 0.5, 0, 1, EXPO));
  const postWeg = lauf(s, Z.mails - 0.1, Z.mails + 0.6, 0, 1, EXPO) * (1 - lauf(s, Z.postfaecher, Z.postfaecher + 0.6, 0, 1, EXPO));
  const schutz = s >= Z.webseiten && s < Z.dort ? schwung(s, Z.webseiten) : s >= Z.postfaecher && s < Z.gegen ? schwung(s, Z.postfaecher) : 0;
  const bruch = lauf(s, BRUCH, BRUCH + 0.45, 0, 1, EXPO);
  const sperre = lauf(s, Z.sperre - 0.15, Z.sperre + 0.15, 0, 1, EXPO);
  const drift = lauf(s, Z.sperre + 0.2, Z.sperre + 2.4, 0, 1, SANFT);
  return (
    <AbsoluteFill style={{ backgroundColor: "#060607", overflow: "hidden" }}>
      <RauerGrund />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${540 - cam.x * cam.z} ${ZONE_Y - cam.y * cam.z}) scale(${cam.z})`}>
          {/* Boden */}
          <rect x={-800} y={BODEN} width={4400} height={900} fill="#0c0c0f" />
          <line x1={-800} y1={BODEN} x2={3600} y2={BODEN} stroke={NOIR_ORANGE} strokeWidth={3} opacity={0.35} />
          {/* Akte */}
          <g transform={`translate(${AKTE_X} ${BODEN})`}>
            <Akte auf={auf} rot={s >= Z.zugriff && s < Z.dort ? 1 : s >= Z.dort ? 0.4 : 0} schild={rein(s, Z.hamburger - 0.1, 0.4)} />
            {eisen > 0 && <Brecheisen k={eisen} hebel={hebel} />}
            {/* Kalender 3. Dezember */}
            <g transform="translate(-250 -840)"><Kalender tag="3" k={schwung(s, Z.dritten - 0.05) * (1 - rein(s, Z.zugriff - 0.25, 0.3))} /></g>
            {/* Daten fliegen aus der Schublade */}
            {KARTEN.map((kt, i) => {
              const t0 = kt.t() - 0.1;
              if (s < t0) return null;
              const k = lauf(s, t0, t0 + 0.55, 0, 1, EXPO);
              const x = mix(0, kt.x, k) + drift * (900 + i * 120);
              const y = mix(-480, kt.y + 200, k) + Math.sin(s * 1.6 + i) * 10 - drift * (i % 2 ? 60 : -40);
              return <g key={i} transform={`translate(${x} ${y}) rotate(${mix(0, (i - 1.5) * 7, k)}) scale(${0.45 + 0.4 * k})`} opacity={1 - c01((drift - 0.8) * 5)}><Datenkarte titel={kt.titel} zeile={kt.zeile} /></g>;
            })}
            {/* Sperre: hält den Code auf, nicht die Daten */}
            {sperre > 0 && <g transform="translate(290 0)">
              <rect x={-16} y={-360} width={32} height={360} fill="#333" {...K} strokeWidth={4} />
              <g transform={`rotate(${90 - sperre * 90} 0 -330)`}>
                {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-60 * (i + 1)} y={-355} width={60} height={50} fill={i % 2 ? "#fff" : NOIR_ROT} stroke="#1d1d22" strokeWidth={3} />)}
              </g>
              <g transform="translate(60 -430)" opacity={sperre}>
                <rect x={-120} y={-38} width={240} height={76} rx={12} fill="#f4f1ea" stroke="#1d1d22" strokeWidth={4} />
                <text y={18} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={50} fill={NOIR_ROT} letterSpacing={3}>SPERRE</text>
              </g>
            </g>}
          </g>
          {/* Haus = deine Domain */}
          <g transform={`translate(${HAUS_X} ${BODEN}) scale(${s < Z.webseite - 0.1 ? 0.9 : 0.9 + 0.1 * Math.min(1.06, schwung(s, Z.webseite - 0.1))})`}>
            <Haus s={s} schild={sch.x === HAUS_X ? 1 : 0} browser={1 - webWeg} post={1 - postWeg} schutz={schutz} dunkel={rein(s, Z.holt + 0.3, 0.4) * (1 - rein(s, BRUCH + 0.8, 0.4))} />
          </g>
          {s >= Z.stand - 0.1 && s < Z.gegen && <g transform={`translate(${HAUS_X} ${BODEN - 1000}) scale(${Math.min(1.06, schwung(s, Z.stand - 0.1))})`}>
            <rect x={-330} y={-44} width={660} height={88} rx={10} fill="#111" stroke={NOIR_GRUEN} strokeWidth={4} />
            <text y={16} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={900} fontSize={40} fill={NOIR_GRUEN} letterSpacing={2}>LAUT WEBGO · STAND 5.12.</text>
          </g>}
          {s >= Z.webseite + 0.5 && s < Z.dritten && <g transform={`translate(${HAUS_X} ${BODEN - 395}) scale(${Math.min(1.06, schwung(s, Z.webseite + 0.5))})`}>
            <text x={-110} y={14} textAnchor="end" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={38} fill="#e9e6df">bei</text>
            <g transform="translate(40 0)"><LogoPlakette breite={200} /></g>
          </g>}
          {s >= Z.adresse - 0.15 && s < Z.neuen + 0.3 && <g transform={`translate(${HAUS_X + 60} ${BODEN - 930}) scale(${0.78 * Math.min(1.06, schwung(s, Z.adresse - 0.15)) * (1 - rein(s, Z.neuen, 0.3))})`}>
            <rect x={-380} y={-62} width={760} height={124} rx={62} fill="#f4f3f0" stroke={NOIR_ORANGE} strokeWidth={6} style={{ filter: `drop-shadow(0 0 24px ${NOIR_ORANGE}88)` }} />
            <text x={-320} y={20} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={58} fill="#1d1d22">{"https://deine-firma.de".slice(0, Math.floor(lauf(s, Z.adresse, Z.netz + 0.3, 0, 22, (x) => x)))}</text>
          </g>}
          {/* Fremder Anbieter */}
          {s >= Z.neuen - 0.2 && <g transform={`translate(${FREMD_X} ${BODEN + (1 - Math.min(1, schwung(s, Z.neuen - 0.2))) * 300})`}><Fremdbau s={s} /></g>}
          {/* Webseite und Mails auf dem Weg */}
          {webWeg > 0.01 && webWeg < 0.99 && <g transform={`translate(${mix(HAUS_X - 120, FREMD_X - 100, webWeg)} ${BODEN - 560 - Math.sin(webWeg * Math.PI) * 300}) scale(${1.3 + Math.sin(webWeg * Math.PI) * 2.2})`}>
            <rect x={-70} y={-55} width={140} height={110} rx={8} fill="#fff" {...K} strokeWidth={4} /><rect x={-70} y={-55} width={140} height={22} rx={6} fill="#1d1d22" /><text y={-38} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={13} fill="#fff">deine-firma.de</text><rect x={-56} y={-20} width={112} height={26} rx={4} fill={NOIR_ORANGE} opacity={0.7} /><rect x={-56} y={14} width={80} height={8} fill="#bbb" /><rect x={-56} y={30} width={100} height={8} fill="#bbb" />
          </g>}
          {webWeg >= 0.99 && <g transform={`translate(${FREMD_X - 90} ${BODEN - 600}) scale(1.6)`}><rect x={-70} y={-55} width={140} height={110} rx={8} fill="#fff" stroke={NOIR_ROT} strokeWidth={5} /><rect x={-70} y={-55} width={140} height={22} rx={6} fill="#1d1d22" /><text y={-38} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={13} fill="#fff">deine-firma.de</text><rect x={-56} y={-20} width={112} height={26} rx={4} fill={NOIR_ROT} opacity={0.6} /><rect x={-56} y={14} width={80} height={8} fill="#bbb" /><rect x={-56} y={30} width={100} height={8} fill="#bbb" /></g>}
          {[0, 1, 2].map((i) => {
            const k = c01(postWeg * 1.4 - i * 0.2);
            if (k <= 0.01) return null;
            return <g key={i} transform={`translate(${mix(HAUS_X + 170, FREMD_X + 120 + i * 40, k)} ${BODEN - 250 - Math.sin(k * Math.PI) * (200 + i * 60) - k * i * 90}) rotate(${k * 20}) scale(${1.8 + Math.sin(k * Math.PI) * 1.8})`}>
              <rect x={-44} y={-30} width={88} height={60} rx={4} fill={PAPIER} {...K} strokeWidth={4} /><path d="M-44 -30 L0 6 L44 -30" fill="none" stroke="#1d1d22" strokeWidth={4} />
            </g>;
          })}
          {/* Domain-Schild */}
          {s >= Z.webseite - 0.1 && <g transform={`translate(${sch.x} ${sch.y}) rotate(${sch.r}) scale(${Math.min(1.06, schwung(s, Z.webseite - 0.1)) * sch.g * (1 + 0.12 * Math.max(0, Math.sin(lauf(s, Z.adresse - 0.1, Z.netz + 0.4, 0, Math.PI, (x) => x))))})`}><DomainSchild rot={sch.rot} /></g>}
          {/* Schatten-Hand im Hook */}
          {s >= Z.warum - 0.2 && s < Z.willkommen && <g transform={`translate(${HAUS_X + 260 + 560 - lauf(s, Z.warum - 0.2, Z.gefaehrlich + 0.3, 0, 400, EXPO)} 1000)`}>
            <path d="M0 -40 C -60 -60, -120 -30, -150 -10 C -170 0, -160 20, -130 15 L -60 5 C -20 30, 40 40, 300 40 L 300 -50 C 120 -60, 60 -60, 0 -40 Z" fill="#000" opacity={0.92} />
          </g>}
          {/* Der Held */}
          {sk.zeig && <g transform={`translate(${sk.x} ${sk.y}) rotate(${sk.r}) scale(${sk.g} ${sk.g * Math.cos(sk.dreh * Math.PI)})`}>
            <Schluessel s={s} bruch={bruch} rot={gefahr || bruch > 0 ? 1 : 0} glanz={(s >= Z.einzelne && s < Z.codes1 + 0.8) || (s >= Z.holt && s < BRUCH) ? 1 : 0} text={s >= Z.transfercode - 0.05 ? "TRANSFERCODE" : ""} flip={Math.cos(sk.dreh * Math.PI) < 0} />
          </g>}
          {bruch > 0 && s < Z.gegen && <g transform={`translate(${FREMD_X - 120} ${BODEN - 470})`}><Stempel s={s} ab={BRUCH + 0.05} text="DEAKTIVIERT" breite={520} /></g>}
          {/* Service-PIN wird zurückgesetzt */}
          {s >= Z.pins - 0.1 && s < Z.gegen && <g transform={`translate(${FREMD_X - 150} ${BODEN - 1170}) scale(${Math.min(1.06, schwung(s, Z.pins - 0.1)) * (1 - rein(s, Z.postfaecher - 0.4, 0.3))})`}>
            <rect x={-230} y={-80} width={460} height={160} rx={16} fill="#111" stroke={s >= Z.zurueck ? NOIR_GRUEN : NOIR_ORANGE} strokeWidth={6} />
            <text y={-28} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={900} fontSize={30} fill="#bbb" letterSpacing={3}>SERVICE-PIN</text>
            <text y={50} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={80} fill={s >= Z.zurueck ? NOIR_GRUEN : "#fff"} letterSpacing={20}>
              {s < Z.zurueck - 0.4 ? "4821" : s < Z.zurueck ? String(Math.floor(random(`p${Math.floor(s * 20)}`) * 9000) + 1000) : "NEU"}
            </text>
          </g>}
        </g>
      </svg>
      {/* Licht: Orange, bei Gefahr rot */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,0.62) 78%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${rotLicht ? "rgba(239,68,68,0.16)" : "rgba(255,138,31,0.08)"} 0%, transparent 60%)`, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/* ───────────── BELEGE: echter Ausschnitt, kaum gezoomt, Markierung steckt schon im Screenshot ───────────── */

/** Echter Screenshot (1080 breit, Hochformat), 1 : 1 gezeigt. oben = erste sichtbare Bildzeile (an einer Absatzgrenze),
 *  von = optionaler Start weiter oben (Einstieg beim Kopf, dann Fahrt zur Markierung). Unten endet der Ausschnitt vor
 *  den Chat-/Cookie-Symbolen der Seiten (ab ≈ 1775). */
export const BelegAusschnitt: React.FC<{ s: number; ab: number; bild: string; oben: number; von?: number; bis?: number; quelle: string; zusatz?: { ab: number; text: string }; kopf?: number; fokus?: [y0: number, y1: number] }> = ({ s, ab, bild, oben, von, bis = 1765, quelle, zusatz, kopf, fokus }) => {
  const k = rein(s, ab, 0.5);
  const KOPF = kopf ? Math.round(kopf * 0.8) : 0;
  // ganze Seitenbreite mit weißem Rand zeigen (q), oben 24 px Luft: keine Zeile an der Kante
  const q = 0.92, RAND_O = 24;
  const hoehe = Math.min(1170 - (kopf ? KOPF + 16 : 0), (bis - oben) * q + RAND_O);
  // kurze Ausschnitte mittig über den Untertiteln statt oben kleben
  const BLOCK = Math.max(250, 860 - ((kopf ? KOPF + 16 : 0) + hoehe) / 2);
  const TOP = BLOCK + (kopf ? KOPF + 16 : 0);
  const y0 = von ?? oben;
  const zeile = mix(y0, oben, lauf(s, ab + 0.35, ab + 1.5, 0, 1, SANFT));
  const zoom = 1.0 + lauf(s, ab, ab + 5, 0, 0.035, SANFT);
  return (
    <AbsoluteFill style={{ backgroundColor: "#060607", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 30, right: 30, top: BLOCK - 100 - (1 - k) * 30, display: "flex", alignItems: "center", gap: 18, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 38, color: "#f4f1ea", opacity: k }}>
        <div style={{ width: 14, height: 52, borderRadius: 4, background: NOIR_ORANGE }} />{quelle}
      </div>
      <div style={{ position: "absolute", left: 30, top: TOP + (1 - k) * 70, width: 1020, height: hoehe, overflow: "hidden", borderRadius: 20, boxShadow: `0 40px 120px rgba(0,0,0,0.9), 0 0 0 3px rgba(255,138,31,0.4)`, transform: `perspective(1800px) rotateX(${(1 - k) * 10}deg) scale(${zoom})`, transformOrigin: "50% 70%", opacity: k, background: "#fff" }}>
        <Img src={staticFile(bild)} style={{ position: "absolute", left: (1020 - 1080 * q) / 2, top: RAND_O - zeile * q, width: 1080 * q, height: 1920 * q }} />
        {fokus && <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: Math.max(0, RAND_O + (fokus[0] - zeile) * q - 12), background: "rgba(5,5,6,0.72)", opacity: rein(s, ab + 1.0, 0.5) }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: RAND_O + (fokus[1] - zeile) * q + 12, bottom: 0, background: "rgba(5,5,6,0.72)", opacity: rein(s, ab + 1.0, 0.5) }} />
        </>}
      </div>
      {kopf && <div style={{ position: "absolute", left: 30, top: BLOCK + (1 - k) * 70, width: 1020, height: KOPF, overflow: "hidden", borderRadius: 20, opacity: k, background: "#fff", boxShadow: "0 20px 60px rgba(0,0,0,0.8)" }}>
        <Img src={staticFile(bild)} style={{ position: "absolute", left: 78, top: 0, width: 864, height: 1536 }} />
      </div>}
      {zusatz && s >= zusatz.ab && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><g transform={`translate(540 ${TOP + hoehe + 130})`}><Stempel s={s} ab={zusatz.ab} text={zusatz.text} farbe={NOIR_ORANGE} dreh={-3} breite={900} /></g></svg>}
    </AbsoluteFill>
  );
};

/* ───────────── Rechnung, Portal, Kommentar ───────────── */

const Nachgestellt: React.FC = () => (
  <div style={{ position: "absolute", left: 60, top: 80, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: "rgba(255,255,255,0.7)", border: "1.5px solid rgba(255,255,255,0.35)", padding: "4px 12px", borderRadius: 4 }}>NACHGESTELLT</div>
);

export const RechnungSzene: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill style={{ backgroundColor: "#060607" }}>
    <RauerGrund />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(540 ${ZONE_Y - 154}) scale(1.2) rotate(${-2 + Math.sin(s) * 0.6})`} style={{ filter: `drop-shadow(0 34px 40px rgba(0,0,0,0.8)) drop-shadow(-5px -4px 3px rgba(255,138,31,0.5))` }}>
        <Brief s={s} absender="IHR WEBHOSTER" z={{ auf: Z.gefaelschte - 0.3, oeffnen: Z.gefaelschte, stempel: { ab: Z.bestelldaten + 0.55, text: "GEFÄLSCHT" } }} zeilen={[
          { text: "RECHNUNG Nr. 2026-1184" },
          { text: "An: Max Muster", markieren: Z.namen2 - 0.05 },
          { text: "Domain: deine-firma.de", markieren: Z.bestelldaten - 0.05 },
          { text: "Bitte zahlen Sie sofort:" },
          { text: "IBAN DE•• •••• (neu!)", farbe: NOIR_ROT, markieren: Z.bestelldaten + 0.3 },
        ]} />
      </g>
    </svg>
    <Nachgestellt />
  </AbsoluteFill>
);

/** Echte Login-Seite von webgo; die Adresse wird selbst eingetippt */
export const PortalSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const url = "login.webgo.de";
  const n = Math.floor(lauf(s, Z.kundenportal - 0.5, Z.kundenportal + 0.5, 0, url.length, (x) => x));
  const ok = schwung(s, Z.kundenportal + 0.6);
  const k = rein(s, ab, 0.5);
  const B = 980, SK = B / 1080, HB = 1000 * SK;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060607" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 50, top: 170 + (1 - k) * 60, width: B, borderRadius: 26, background: "#f2f2f2", overflow: "hidden", opacity: k, boxShadow: "0 40px 120px rgba(0,0,0,0.9), -6px -4px 0 rgba(255,138,31,0.45)" }}>
        <div style={{ height: 150, background: "#1d1d22", display: "flex", alignItems: "center", padding: "0 28px", gap: 14 }}>
          {[NOIR_ROT, "#f5b400", NOIR_GRUEN].map((c) => <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />)}
          <div style={{ flex: 1, marginLeft: 16, height: 96, borderRadius: 48, background: "#f4f3f0", display: "flex", alignItems: "center", padding: "0 30px", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 56, color: "#1d1d22", gap: 14, boxShadow: ok > 0.3 ? `0 0 0 5px ${NOIR_GRUEN}` : "none" }}>
            <span style={{ color: ok > 0.3 ? "#15803d" : "#999" }}>🔒︎</span>{url.slice(0, n)}<span style={{ opacity: Math.sin(s * 12) > 0 && n < url.length ? 1 : 0 }}>|</span>
          </div>
        </div>
        <div style={{ position: "relative", height: HB, overflow: "hidden" }}>
          <Img src={staticFile(`${R}/webgo-login.png`)} style={{ position: "absolute", left: 0, top: 0, width: B, height: 1920 * SK }} />
        </div>
      </div>
          <div style={{ position: "absolute", left: 50, right: 50, top: 1255, padding: "22px 30px", borderRadius: 20, background: "rgba(5,5,6,0.88)", border: `5px solid ${NOIR_GRUEN}`, display: "flex", alignItems: "center", gap: 24, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 44, color: "#fff", opacity: c01(ok * 2), transform: `translateY(${(1 - Math.min(1, ok)) * 40}px)` }}>
            <svg width={80} height={80}><circle cx={40} cy={40} r={34} fill="none" stroke={NOIR_GRUEN} strokeWidth={7} /><path d="M22 41 L35 54 L58 28" stroke={NOIR_GRUEN} strokeWidth={8} fill="none" strokeLinecap="round" /></svg>
            <div>Echte Rechnungen findest du hier –<br /><span style={{ color: NOIR_GRUEN }}>Adresse selbst eintippen</span></div>
          </div>
      <div style={{ position: "absolute", left: 50, top: 100, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, color: "rgba(255,255,255,0.75)", opacity: k }}>Echte Login-Seite von webgo · login.webgo.de</div>
    </AbsoluteFill>
  );
};

/** Wer ist webgo? Echter Kopf der Startseite (Logo, Domain-Suche, aktueller Warnhinweis) */
export const WebgoSeite: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.5);
  const zoom = 1 + lauf(s, ab, ab + 3, 0, 0.04, SANFT);
  const ort = schwung(s, Z.hamburger + 0.15);
  return (
    <AbsoluteFill style={{ backgroundColor: "#060607" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 30, right: 30, top: 170 - (1 - k) * 30, display: "flex", alignItems: "center", gap: 18, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 38, color: "#f4f1ea", opacity: k }}>
        <div style={{ width: 14, height: 52, borderRadius: 4, background: NOIR_ORANGE }} />webgo.de · Startseite
      </div>
      <div style={{ position: "absolute", left: 240, top: 270, width: 600, height: 212, borderRadius: 26, background: "#fff", opacity: k, transform: `scale(${0.8 + 0.2 * Math.min(1.04, schwung(s, ab))})`, boxShadow: `0 0 60px ${NOIR_ORANGE}55, 0 0 0 5px ${NOIR_ORANGE}` }}>
        <Img src={staticFile(`${R}/webgo-logo.png`)} style={{ position: "absolute", left: 60, top: 35, width: 480, height: 170 }} />
      </div>
      <div style={{ position: "absolute", left: 45, top: 560 + (1 - k) * 70, width: 990, height: 515, overflow: "hidden", borderRadius: 20, opacity: k, transform: `scale(${zoom})`, boxShadow: "0 40px 120px rgba(0,0,0,0.9), 0 0 0 3px rgba(255,138,31,0.4)" }}>
        <Img src={staticFile(`${R}/webgo-kopf.png`)} style={{ position: "absolute", left: 0, top: 0, width: 990, height: 513 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1160, display: "flex", justifyContent: "center", opacity: c01(ort * 2), transform: `scale(${0.7 + 0.3 * Math.min(1.06, ort)})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 40px", borderRadius: 60, background: "#111", border: `5px solid ${NOIR_ORANGE}`, fontFamily: ANTON_SCHRIFT, fontSize: 64, color: "#fff", letterSpacing: 2 }}>
          <svg width={56} height={70}><path d="M28 4 C12 4 4 16 4 28 C4 46 28 66 28 66 C28 66 52 46 52 28 C52 16 44 4 28 4 Z" fill={NOIR_ORANGE} /><circle cx={28} cy={28} r={9} fill="#111" /></svg>
          WEBHOSTER AUS HAMBURG
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const KommentarSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.5);
  const rot = rein(s, Z.passwoerter - 0.05, 0.3);
  const neu = s >= Z.aendere + 0.35;
  const tippt = s >= Z.aendere && !neu;
  const dienste = ["E-MAIL", "FTP", "SHOP"];
  // Karte rückt nach oben, sobald die Dienste dazukommen
  const feld = neu ? NOIR_GRUEN : rot > 0.5 ? NOIR_ROT : "#ddd";
  return (
    <AbsoluteFill style={{ backgroundColor: "#060607" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 50, top: 300 + (1 - k) * 60, width: 980, borderRadius: 26, background: "#f4f3f0", padding: 50, opacity: k, boxShadow: "0 40px 120px rgba(0,0,0,0.9), -6px -4px 0 rgba(255,138,31,0.45)", fontFamily: TEXT_SCHRIFT, boxSizing: "border-box" }}>
        <div style={{ fontWeight: 900, fontSize: 40, color: "#55555c", letterSpacing: 3 }}>KUNDENPORTAL · VERTRAGSKOMMENTAR</div>
        <div style={{ marginTop: 30, fontWeight: 700, fontSize: 56, color: "#1d1d22" }}>FTP-Zugang Agentur</div>
        <div style={{ marginTop: 24, padding: "34px 36px", borderRadius: 18, background: neu ? "rgba(34,197,94,0.14)" : `rgba(239,68,68,${0.16 * rot})`, border: `6px solid ${feld}`, fontWeight: 800, fontSize: 72, color: neu ? "#15803d" : rot > 0.5 ? "#b91c1c" : "#1d1d22", display: "flex", alignItems: "center", gap: 24 }}>
          <span style={{ fontSize: 44, color: "#888" }}>Passwort:</span>
          <span style={{ textDecoration: rot > 0.5 && !s0(neu, tippt) ? "line-through" : "none" }}>
            {neu ? "geändert ✓" : tippt ? Array.from({ length: 9 }, (_, i) => "#%&*@?!$Xq7"[Math.floor(random(`z${i}${Math.floor(s * 20)}`) * 11)]).join("") : "Sommer2026!"}
          </span>
        </div>
        <div style={{ marginTop: 26, fontWeight: 800, fontSize: 40, color: rot > 0.5 && !neu ? NOIR_ROT : "#15803d", opacity: c01(rot * 2) }}>{neu ? "Neues Passwort – nirgends notiert" : "Steht im Portal – war für Angreifer lesbar"}</div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 1110, display: "flex", gap: 26, justifyContent: "center" }}>
        {dienste.map((d, i) => {
          const an = schwung(s, ab + 0.5 + i * 0.15);
          const r = s >= Z.passwoerter + 0.3 + i * 0.12;
          const g = s >= Z.dienst - 0.1 + i * 0.28;
          return (
            <div key={d} style={{ width: 310, height: 340, borderRadius: 24, background: "#16161b", border: `7px solid ${g ? NOIR_GRUEN : r ? NOIR_ROT : "#55555c"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, opacity: c01(an * 2), transform: `scale(${0.6 + 0.4 * Math.min(1.08, an)})`, boxShadow: `0 0 40px ${g ? NOIR_GRUEN : r ? NOIR_ROT : "#000000"}66` }}>
              <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 62, color: "#fff", letterSpacing: 3 }}>{d}</div>
              <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, color: g ? NOIR_GRUEN : r ? NOIR_ROT : "#9a9aa3" }}>{g ? "neu ✓" : r ? "altes Passwort" : "Zugang"}</div>
            </div>
          );
        })}
      </div>
      <Nachgestellt />
    </AbsoluteFill>
  );
};
const s0 = (neu: boolean, tippt: boolean) => neu || tippt;

export const Begruessung: React.FC = () => (
  <Sequence from={f(Z.willkommen)} durationInFrames={f(Z.dritten - 0.2) - f(Z.willkommen)} layout="none">
    <NoirBegruessung nameAb={Z.name - Z.willkommen} ende={Z.dritten - 0.2 - Z.willkommen} bild="figur/intro-noir.jpg" />
  </Sequence>
);

export { interpolate, klemm, weg };

/** Cover: eigene Bühne im Hook-Moment (roter Schlüssel, Schattenhand am Haus) plus Schlagzeile */
export const CoverWebgo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <AbsoluteFill style={{ transform: "translateY(300px)" }}>
      <Buehne s={Z.warum + 0.05} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0.9) 30%, rgba(0,0,0,0) 46%)" }} />
    <div style={{ position: "absolute", left: 70, right: 60, top: 140, fontFamily: TEXT_SCHRIFT }}>
      <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 150, lineHeight: 0.95, color: "#f5f5f5", letterSpacing: 1 }}>
        WEBGO <span style={{ color: NOIR_ORANGE }}>GEHACKT</span>
      </div>
      <div style={{ marginTop: 30, fontWeight: 800, fontSize: 70, lineHeight: 1.1, color: "#f5f5f5", letterSpacing: -1 }}>
        Wer deinen <span style={{ color: NOIR_ORANGE }}>Transfercode</span> hat, holt sich deine Domain
      </div>
    </div>
  </AbsoluteFill>
);
