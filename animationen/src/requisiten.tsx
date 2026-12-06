import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { RauerGrund } from "./doku-bausteine";
import { c01, EXPO, lauf, mix, NOIR_GRUEN, NOIR_ORANGE, NOIR_ROT, rein, schwung, weg } from "./noir-buehne";
import { useFlaeche } from "./format";
import { ANTON_SCHRIFT, TEXT_SCHRIFT, ZAHLEN_SCHRIFT } from "./stil";

/*
  REQUISITEN-HELDEN (seit 06.12.2026, gelernt vom FinanzNeo-Vergleich)
  Ein Gegenstand läuft durch das ganze Video und bekommt auf die Schlüsselwörter neue ZUSTÄNDE,
  statt dass für jeden Satz ein neues Bild kommt. So passt das Bild Wort für Wort zum Skript und
  der Zuschauer behält den Faden. Noir-Stil: dunkel, Orange als Licht, Rot = Gefahr, Grün = sicher.
  Keine Gesichter (Figur-Regel), keine bunten Cartoons. Das Requisit steht im Noir-Licht: harter Schatten
  nach unten und oranges Kantenlicht (`licht={false}` schaltet es ab, z. B. vor einem Foto).

  Jede Zeit ist eine echte Wortzeit aus <video>-zeiten.ts (T.wort). Nicht gesetzt = passiert nie.
  Alle Requisiten sind SVG um den Nullpunkt (Mitte), Größe über `g` (1 = ca. 600 px breit).
  Einbau: <Requisit x={540} y={900} g={1.2}><Karte s={s} z={{ klon: T.kopiert }} /></Requisit>
*/

const NIE = 9999;
const KONTUR = "#0c0c10";
const K = { stroke: KONTUR, strokeWidth: 6, strokeLinejoin: "round" as const };

/** Stellt ein Requisit auf die Fläche (x, y in Pixeln der Komposition) */
export const Requisit: React.FC<{ x: number; y: number; g?: number; dreh?: number; licht?: boolean; children: React.ReactNode }> = ({ x, y, g = 1, dreh = 0, licht = true, children }) => {
  const { W, H } = useFlaeche();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id="noirLicht" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx={0} dy={34} stdDeviation={26} floodColor="#000" floodOpacity={0.75} />
          <feDropShadow dx={-6} dy={-4} stdDeviation={3} floodColor={NOIR_ORANGE} floodOpacity={0.55} />
        </filter>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(${dreh}) scale(${g})`} filter={licht ? "url(#noirLicht)" : undefined}>{children}</g>
    </svg>
  );
};

/** Welcher Zustand gilt gerade? zeiten aufsteigend; −1 = noch keiner */
export const zustand = (s: number, zeiten: number[]) => zeiten.filter((t) => s >= t).length - 1;

/** Stempel, der auf ein Wort aufschlägt (groß → klein, leichtes Nachwackeln) */
export const Stempel: React.FC<{ s: number; ab: number; text: string; farbe?: string; dreh?: number; breite?: number }> = ({ s, ab, text, farbe = NOIR_ROT, dreh = -10, breite = 420 }) => {
  if (s < ab) return null;
  const k = rein(s, ab, 0.18), w = schwung(s, ab + 0.12);
  // Schrift passt sich an, damit der Text nie über den Rahmen läuft
  const fs = Math.min(78, (breite - 70) / (text.length * 0.5));
  return (
    <g transform={`rotate(${dreh + (1 - w) * 4}) scale(${1 + (1 - k) * 0.9})`} opacity={c01(k * 1.6)}>
      <rect x={-breite / 2} y={-56} width={breite} height={112} rx={14} fill="rgba(0,0,0,0.25)" stroke={farbe} strokeWidth={12} />
      <text y={fs / 3} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={fs} fill={farbe} letterSpacing={4}>{text}</text>
    </g>
  );
};

/* ───────────────────────── KREDITKARTE ───────────────────────── */
export type KartenZeiten = {
  /** Karte erscheint (Schwung) */ auf?: number;
  /** Lichtkante fährt über die Karte (Aufmerksamkeit) */ glanz?: number;
  /** PIN-Zettel rutscht hinter der Karte hervor */ pin?: number;
  /** Doppel löst sich nach rechts, rot umrandet (Daten kopiert) */ klon?: number;
  /** Karte wandert nach links aus dem Bild (übergeben, gestohlen) */ weg?: number;
  /** Stempel GESPERRT */ sperre?: number;
  /** Karte bricht in zwei Hälften */ bruch?: number;
};
export const Karte: React.FC<{ s: number; z: KartenZeiten; nummer?: string; bank?: string }> = ({ s, z, nummer = "•••• •••• •••• 4821", bank = "IHRE BANK" }) => {
  const { auf = 0, glanz = NIE, pin = NIE, klon = NIE, weg: wegAb = NIE, sperre = NIE, bruch = NIE } = z;
  if (s < auf) return null;
  const a = schwung(s, auf), wx = lauf(s, wegAb, wegAb + 0.7, 0, -1500, EXPO);
  const b = lauf(s, bruch, bruch + 0.5, 0, 1, EXPO), kl = lauf(s, klon, klon + 0.7, 0, 1, EXPO);
  const gx = lauf(s, glanz, glanz + 0.8, -420, 420);
  const pz = lauf(s, pin, pin + 0.6, 0, 1, EXPO);
  const platz = lauf(s, klon, klon + 0.7, 0, -110, EXPO);
  const Koerper: React.FC<{ rot?: boolean }> = ({ rot }) => (
    <g>
      <rect x={-300} y={-190} width={600} height={380} rx={34} fill="#1d1d24" stroke={rot ? NOIR_ROT : KONTUR} strokeWidth={rot ? 8 : 6} />
      <rect x={-300} y={-190} width={600} height={380} rx={34} fill="url(#kartenLicht)" />
      <text x={-250} y={-118} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={34} fill="#d9d9e0" letterSpacing={3}>{bank}</text>
      <rect x={-250} y={-60} width={96} height={74} rx={12} fill="#d7a64a" {...K} strokeWidth={4} />
      <path d="M-250 -23 H-154 M-202 -60 V14" stroke="#8a6a2a" strokeWidth={4} />
      <text x={-250} y={88} fontFamily={ZAHLEN_SCHRIFT} fontSize={62} fill="#f1f1f4" letterSpacing={6}>{nummer}</text>
      <circle cx={200} cy={128} r={34} fill={NOIR_ORANGE} opacity={0.9} /><circle cx={240} cy={128} r={34} fill="#ffd27a" opacity={0.75} />
    </g>
  );
  return (
    <g transform={`translate(${wx + platz} 0) scale(${0.6 + 0.4 * a})`} opacity={c01(a * 2)}>
      <defs>
        <linearGradient id="kartenLicht" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.14} /><stop offset="0.5" stopColor="#ffffff" stopOpacity={0} /><stop offset="1" stopColor={NOIR_ORANGE} stopOpacity={0.12} /></linearGradient>
        <clipPath id="kartenForm"><rect x={-300} y={-190} width={600} height={380} rx={34} /></clipPath>
        <clipPath id="haelfte-1"><path d="M-320 -210 H40 L-30 0 L60 210 H-320 Z" /></clipPath>
        <clipPath id="haelfte1"><path d="M40 -210 H320 V210 H60 L-30 0 Z" /></clipPath>
      </defs>
      {/* PIN-Zettel hinter der Karte */}
      {pz > 0 && (
        <g transform={`translate(${pz * 170} ${-pz * 210}) rotate(${pz * 12})`}>
          <rect x={-120} y={-80} width={240} height={160} rx={6} fill="#efe6c8" {...K} strokeWidth={4} />
          <text y={22} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={86} fill={NOIR_ROT} letterSpacing={10}>PIN</text>
        </g>
      )}
      {/* Doppel: Daten kopiert */}
      {kl > 0 && (
        <g transform={`translate(${kl * 190} ${kl * 250}) rotate(${kl * 6})`} opacity={0.55 + 0.45 * (random(`k${Math.floor(s * 12)}`) > 0.15 ? 1 : 0)}>
          <Koerper rot />
        </g>
      )}
      {/* Hälften (bei bruch fallen sie auseinander) */}
      {[-1, 1].map((r) => (
        <g key={r} transform={`translate(${r * b * 60} ${b * 30 * r}) rotate(${r * b * 9})`} clipPath={`url(#haelfte${r})`}>
          <Koerper />
          <g clipPath="url(#kartenForm)"><rect x={gx - 40} y={-200} width={80} height={400} fill="white" opacity={0.22} transform="skewX(-20)" /></g>
        </g>
      ))}
      <g transform="translate(40 10)"><Stempel s={s} ab={sperre} text="GESPERRT" breite={460} /></g>
    </g>
  );
};

/* ───────────────────────── HANDY ───────────────────────── */
export type Sprechblase = { ab: number; bis?: number; text: string; luege?: number };
export type HandyZeiten = {
  auf?: number;
  /** klingelt: Ringe, Handy wackelt */ klingel?: number;
  /** angenommen: Gesprächsdauer läuft, Tonwelle */ annehmen?: number;
  /** jede Behauptung des Anrufers als Blase; luege = Zeitpunkt, an dem sie rot durchgestrichen wird */ blasen?: Sprechblase[];
  /** Bildschirm wird rot: WARNUNG */ warnung?: number;
  /** aufgelegt: Bildschirm aus */ auflegen?: number;
};
export const Handy: React.FC<{ s: number; z: HandyZeiten; anrufer?: string; nummer?: string; warnText?: string }> = ({ s, z, anrufer = "Ihre Bank", nummer = "0201 •••• ••• 0", warnText = "BETRUG" }) => {
  const { auf = 0, klingel = NIE, annehmen = NIE, blasen = [], warnung = NIE, auflegen = NIE } = z;
  if (s < auf) return null;
  const a = schwung(s, auf);
  const klingelt = s >= klingel && s < annehmen;
  const wackel = klingelt ? Math.sin(s * 48) * 4 * (Math.sin(s * 6) > 0 ? 1 : 0.2) : 0;
  const rot = rein(s, warnung, 0.35), aus = rein(s, auflegen, 0.3);
  const dauer = Math.max(0, s - annehmen);
  const sichtbar = blasen.filter((b) => s >= b.ab && s < (b.bis ?? NIE)).slice(-3);
  return (
    <g opacity={c01(a * 2)} transform={`scale(${0.7 + 0.3 * a})`}>
      {klingelt && [0, 1, 2].map((i) => { const p = ((s - klingel) * 1.3 + i / 3) % 1; return <rect key={i} x={-230 - p * 140} y={-420 - p * 140} width={460 + p * 280} height={840 + p * 280} rx={80 + p * 60} fill="none" stroke={NOIR_ORANGE} strokeWidth={6} opacity={(1 - p) * 0.6} />; })}
      <g transform={`rotate(${wackel})`}>
        <rect x={-230} y={-420} width={460} height={840} rx={64} fill="#0e0e13" {...K} strokeWidth={8} />
        <rect x={-206} y={-396} width={412} height={792} rx={46} fill="#12203a" />
        <rect x={-206} y={-396} width={412} height={792} rx={46} fill="#5a0d14" opacity={rot * 0.85} />
        <rect x={-60} y={-384} width={120} height={30} rx={15} fill="#050507" />
        {/* Kopf: Anrufer */}
        <g opacity={1 - rot}>
          <circle cy={-250} r={52} fill="#2c4a78" /><path d="M-26 -236 h52 M-22 -262 l22 -16 l22 16 M-18 -258 v22 M0 -258 v22 M18 -258 v22" stroke="#cfe0ff" strokeWidth={6} strokeLinecap="round" />
          <text y={-160} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={44} fill="#f1f4fa">{anrufer}</text>
          <text y={-118} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={600} fontSize={26} fill="#9fb0c8" letterSpacing={2}>{nummer}</text>
          <text y={-74} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={40} fill={NOIR_ORANGE}>{s >= annehmen ? `${String(Math.floor(dauer / 60)).padStart(2, "0")}:${String(Math.floor(dauer % 60)).padStart(2, "0")}` : s >= klingel ? "eingehender Anruf" : ""}</text>
        </g>
        {/* Tonwelle während des Gesprächs */}
        {s >= annehmen && rot < 0.5 && new Array(17).fill(0).map((_, i) => { const hgt = 10 + 60 * Math.abs(Math.sin(s * 9 + i * 1.7)) * (0.4 + 0.6 * random(`w${i}`)); return <rect key={i} x={-170 + i * 21} y={-10 - hgt / 2} width={11} height={hgt} rx={5} fill="#7fb0ff" opacity={0.85 * (1 - aus)} />; })}
        {/* Knöpfe beim Klingeln */}
        {klingelt && <><circle cx={-100} cy={300} r={46} fill={NOIR_ROT} /><circle cx={100} cy={300} r={46 + Math.sin(s * 10) * 4} fill={NOIR_GRUEN} /></>}
        {/* Warnung */}
        {rot > 0 && <g opacity={rot} transform={`translate(0 -170) scale(${0.8 + 0.2 * schwung(s, warnung)})`}>
          <path d="M0 -150 L110 50 H-110 Z" fill="none" stroke="#ffd2d6" strokeWidth={14} strokeLinejoin="round" />
          <text y={30} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={110} fill="#ffd2d6">!</text>
          <text y={150} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={84} fill="#ffd2d6" letterSpacing={4}>{warnText}</text>
        </g>}
        <rect x={-206} y={-396} width={412} height={792} rx={46} fill="#000" opacity={aus * 0.9} />
      </g>
      {/* Sprechblasen neben dem Handy, älteste oben, Lüge wird durchgestrichen */}
      {sichtbar.map((b, i) => {
        const k = rein(s, b.ab, 0.35), l = lauf(s, b.luege ?? NIE, (b.luege ?? NIE) + 0.35, 0, 1, EXPO);
        const y = 300 + (i - sichtbar.length + 1) * 128, breite = Math.min(600, 40 + b.text.length * 21);
        return (
          <g key={b.ab} transform={`translate(${-breite / 2} ${y + (1 - k) * 40})`} opacity={k}>
            <rect x={0} y={0} width={breite} height={104} rx={22} fill={l > 0.5 ? "#2a0d10" : "#f4f1ea"} stroke={l > 0.5 ? NOIR_ROT : KONTUR} strokeWidth={5} />
            <text x={breite / 2} y={66} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill={l > 0.5 ? "#ffb3ba" : "#1b1d24"}>{b.text}</text>
            {l > 0 && <path d={`M18 52 H${18 + (breite - 36) * l}`} stroke={NOIR_ROT} strokeWidth={10} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
};

/* ───────────────────────── BRIEF ───────────────────────── */
export type BriefZeilen = { text: string; markieren?: number; farbe?: string }[];
export type BriefZeiten = {
  auf?: number;
  /** Umschlag öffnet sich, Brief steigt heraus */ oeffnen?: number;
  /** Lichtkegel fährt über den Brief */ licht?: number;
  /** Stempel */ stempel?: { ab: number; text: string; farbe?: string };
  /** Brief zerknüllt und fällt (am Ende: in den Müll) */ knuellen?: number;
};
export const Brief: React.FC<{ s: number; z: BriefZeiten; absender?: string; zeilen: BriefZeilen }> = ({ s, z, absender = "IHRE BANK", zeilen }) => {
  const { auf = 0, oeffnen = NIE, licht = NIE, stempel, knuellen = NIE } = z;
  if (s < auf) return null;
  const a = schwung(s, auf), o = lauf(s, oeffnen, oeffnen + 0.8, 0, 1, EXPO);
  const kn = lauf(s, knuellen, knuellen + 0.5, 0, 1, EXPO), fall = weg(s, knuellen + 0.4, 0.5);
  const lx = lauf(s, licht, licht + 1.6, -380, 380);
  return (
    <g opacity={c01(a * 2) * (1 - fall)} transform={`translate(0 ${fall * 600}) rotate(${kn * 25}) scale(${(0.7 + 0.3 * a) * (1 - kn * 0.65)} ${(0.7 + 0.3 * a) * (1 - kn * 0.7)})`}>
      {/* Brief (steigt aus dem Umschlag) */}
      <g transform={`translate(0 ${mix(150, -170, o)})`}>
        <rect x={-300} y={-380} width={600} height={760} rx={10} fill="#f3efe6" {...K} />
        <text x={-250} y={-300} fontFamily={TEXT_SCHRIFT} fontWeight={900} fontSize={42} fill="#24486e" letterSpacing={2}>{absender}</text>
        {zeilen.map((zl, i) => {
          const y = -210 + i * 78, m = lauf(s, zl.markieren ?? NIE, (zl.markieren ?? NIE) + 0.45, 0, 1, EXPO);
          return (
            <g key={i}>
              <rect x={-262} y={y - 42} width={524 * m} height={58} fill={zl.farbe ?? NOIR_ORANGE} opacity={0.45} />
              <text x={-250} y={y} fontFamily={TEXT_SCHRIFT} fontWeight={m > 0 ? 800 : 600} fontSize={38} fill="#1b1d24">{zl.text}</text>
            </g>
          );
        })}
        <clipPath id="briefForm"><rect x={-300} y={-380} width={600} height={760} rx={10} /></clipPath>
        {s >= licht && s < licht + 1.8 && <g clipPath="url(#briefForm)"><rect x={lx - 60} y={-380} width={120} height={760} fill="#fff7dc" opacity={0.5} transform="skewX(-12)" /></g>}
        {stempel && <g transform="translate(20 230)"><Stempel s={s} ab={stempel.ab} text={stempel.text} farbe={stempel.farbe} /></g>}
      </g>
      {/* Umschlag vorne */}
      {o < 0.98 && <g opacity={1 - c01((o - 0.7) * 4)}>
        <rect x={-330} y={0} width={660} height={400} rx={14} fill="#d9cfb8" {...K} />
        <path d={`M-330 0 L0 ${mix(220, -200, o)} L330 0`} fill="#cbbfa4" {...K} />
      </g>}
    </g>
  );
};

/* ───────────────────────── VORFÜHRUNG ───────────────────────── */
// Komposition „RequisitenDemo“ (9:16, 14 s): zeigt alle Zustände – mit tools/szene.sh prüfen.
export const REQUISITEN_DEMO_SEK = 14;
export const RequisitenDemo: React.FC = () => {
  const s = useCurrentFrame() / 30;
  return (
  <AbsoluteFill>
    <RauerGrund />
    {s < 4.6 && <Requisit x={540} y={1060} g={1.15}><Brief s={s} z={{ auf: 0.1, oeffnen: 0.6, licht: 1.4, stempel: { ab: 3.2, text: "GEFÄLSCHT" }, knuellen: 4.0 }} zeilen={[{ text: "Sehr geehrter Kunde," }, { text: "Ihr Konto wird gesperrt,", markieren: 1.8, farbe: NOIR_ROT }, { text: "wenn Sie nicht bestätigen." }, { text: "Scannen Sie den Code:", markieren: 2.4 }]} /></Requisit>}
    {s >= 4.6 && s < 9.4 && <Requisit x={540} y={860} g={1.05}><Handy s={s} z={{ auf: 4.6, klingel: 4.8, annehmen: 6.0, blasen: [{ ab: 6.4, text: "Illegale Abbuchungen!", luege: 8.6 }, { ab: 7.2, text: "Wir schicken einen Kurier.", luege: 8.9 }], warnung: 8.6 }} /></Requisit>}
    {s >= 9.4 && <Requisit x={540} y={860} g={1.2}><Karte s={s} z={{ auf: 9.4, glanz: 9.8, pin: 10.6, klon: 11.4, sperre: 12.4, bruch: 13.2 }} /></Requisit>}
  </AbsoluteFill>
  );
};
