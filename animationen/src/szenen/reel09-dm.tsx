import React from "react";
import { AbsoluteFill, Img, interpolate, random, Sequence, staticFile } from "remotion";
import { Calendar, Camera, Lock, Mail, Map, MessageCircle, Music, Phone, Settings, ShieldCheck, Skull, Star, X } from "lucide-react";
import { Foto3D } from "../foto3d";
import { NoirBegruessung } from "../intro-noir";
import { EXPO, klemm, lauf, mix, NOIR_GRUEN, NOIR_ORANGE, NOIR_ROT, rein, SANFT, schwung } from "../noir-buehne";
import { TEXT_SCHRIFT, ZAHLEN_SCHRIFT } from "../stil";
import { BelegFahrt } from "../ProbeTodoist";

// Reel 09 – dm-Datenleck über den Bewertungs-Dienstleister.
// Held 1: der Bestellzettel (Hook → Daten → Fake-Mail). Held 2: die Lieferkette dm → Dienstleister → Angreifer.

export const R = "reel-dm";
export const ENDE = 76.0;
const f = (s: number) => Math.round(s * 30);

// Wortzeiten (Sekunden) aus untertitel.json
export const T = {
  daten: 0.8,
  kunden: 1.3,
  ohne: 2.54,
  anzugreifen: 3.52,
  wie: 4.62,
  willkommen: 5.46,
  name: 6.12,
  fakten: 7.18,
  november: 8.1,
  vom: 10.44,
  t15: 10.56,
  t22: 11.54,
  oktober: 12.36,
  unbefugte: 12.96,
  zugriff: 13.64,
  vornamen: 14.16,
  mail: 15.2,
  nummer: 16.36,
  wert: 17.1,
  kundenOnline: 17.7,
  passwoerter: 20.28,
  zahlung: 20.98,
  nicht: 22.44,
  interessant: 23.56,
  lagen: 24.86,
  bestellung: 25.98,
  dmProdukte: 26.9,
  bewerten: 27.66,
  bewertungen: 28.46,
  amerikanisch: 29.7,
  dienstleister: 30.32,
  bazaarvoice: 31.36,
  laut: 32.34,
  bestelldaten: 33.82,
  dort: 35.2,
  brachen: 35.52,
  angreifer: 36.12,
  fachleute: 37.3,
  lieferkette: 38.4,
  man: 39.68,
  grossen: 40.46,
  sondern: 41.44,
  seiner: 42.04,
  und: 43.32,
  arbeitet: 44.3,
  tausende: 45.9,
  haendler: 46.34,
  marken: 46.84,
  lautDm: 47.64,
  zahlreiche: 49.26,
  weltweit: 50.24,
  wieviele: 51.08,
  wer: 52.58,
  offen: 53.92,
  bv2: 54.7,
  gesperrt: 56.72,
  betroffene: 57.22,
  einemail: 58.68,
  hinweise: 59.14,
  missbrauch: 59.68,
  bisher: 61.06,
  mit: 62.14,
  bestellnummer: 62.64,
  betrag: 63.84,
  gefaelscht: 64.76,
  glaubwuerdig: 66.06,
  dmFragt: 67.2,
  oeffne: 70.92,
  app: 72.6,
  webseite: 73.32,
  ich: 74.2,
};

const ZONE = 760; // Mitte der Bildfläche über den Untertiteln
const PAPIER = "#f2eee6";
const TINTE = "#1d1d22";

const ruck = (s: number, t0: number, staerke = 14) => {
  const d = s - t0;
  if (d < 0 || d > 0.35) return 0;
  return Math.sin(d * 70) * staerke * (1 - d / 0.35);
};

const DmLogo: React.FC<{ breite: number; style?: React.CSSProperties }> = ({ breite, style }) => (
  <div style={{ width: breite, height: breite * 0.62, borderRadius: breite * 0.12, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 40px rgba(0,0,0,0.6)", ...style }}>
    <Img src={staticFile(`${R}/dm-logo.png`)} style={{ width: breite * 0.86 }} />
  </div>
);

// kleiner Papierzettel (Datensatz)
const MiniZettel: React.FC<{ x: number; y: number; w?: number; rot?: number; farbe?: string; alpha?: number }> = ({ x, y, w = 86, rot = 0, farbe = NOIR_ORANGE, alpha = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.36, width: w, height: w * 0.72, overflow: "hidden", background: PAPIER, borderRadius: 6, transform: `rotate(${rot}deg)`, opacity: alpha, boxShadow: `0 0 18px ${farbe}aa`, padding: 8, boxSizing: "border-box" }}>
    {w >= 150 ? (
      <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: w * 0.11, lineHeight: 1.35, color: TINTE }}>
        <div style={{ color: farbe }}>Lisa</div>
        <div>lisa.m•••@mail.de</div>
        <div>Nr. 4281 9305</div>
        <div>37,45 €</div>
      </div>
    ) : (
      [0.8, 0.55, 0.7].map((l, i) => <div key={i} style={{ height: w * 0.07, width: `${l * 100}%`, background: i === 0 ? farbe : "#9a958c", borderRadius: 3, marginBottom: w * 0.07 }} />)
    )}
  </div>
);

// Server-Turm des Dienstleisters
const Server: React.FC<{ s: number; groesse: number; rotAb?: number; heilAb?: number; ab?: number }> = ({ s, groesse, rotAb = Infinity, heilAb = Infinity, ab = -1 }) => {
  const rot = s >= rotAb && s < heilAb;
  const farbe = rot ? NOIR_ROT : NOIR_ORANGE;
  const riss = (Number.isFinite(rotAb) ? interpolate(s, [rotAb, rotAb + 0.35], [0, 1], klemm) : 0) * (s < heilAb ? 1 : 0.35);
  const b = groesse;
  const h = groesse * 1.35;
  return (
    <div style={{ position: "relative", width: b, height: h, opacity: ab < 0 ? 1 : rein(s, ab, 0.4), transform: `scale(${ab < 0 ? 1 : 0.7 + 0.3 * Math.min(1.08, schwung(s, ab))})` }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 0, top: i * (h / 3) + 4, width: b, height: h / 3 - 10, borderRadius: 14, background: "linear-gradient(180deg,#2a2a30,#121216)", border: `3px solid ${farbe}`, boxShadow: `0 0 ${rot ? 40 : 22}px ${farbe}88, inset 0 2px 0 rgba(255,255,255,0.08)` }}>
          {[0, 1, 2].map((j) => (
            <div key={j} style={{ position: "absolute", left: 22 + j * 30, top: "40%", width: 14, height: 14, borderRadius: 7, background: (Math.floor(s * 6 + i + j) % 3 === 0) ? farbe : "#333" }} />
          ))}
          <div style={{ position: "absolute", right: 20, top: "38%", width: b * 0.38, height: 10, borderRadius: 5, background: "#3a3a40" }} />
        </div>
      ))}
      <svg width={b} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <polyline points={`${b * 0.62},-10 ${b * 0.45},${h * 0.3} ${b * 0.6},${h * 0.42} ${b * 0.38},${h * 0.75} ${b * 0.5},${h * 0.82} ${b * 0.3},${h + 10}`} fill="none" stroke={NOIR_ROT} strokeWidth={6} strokeDasharray={900} strokeDashoffset={900 * (1 - riss)} style={{ filter: `drop-shadow(0 0 10px ${NOIR_ROT})` }} />
      </svg>
    </div>
  );
};

const Flagge: React.FC<{ breite: number }> = ({ breite }) => (
  <svg width={breite} height={breite * 0.55} viewBox="0 0 38 21" style={{ borderRadius: 4, boxShadow: "0 4px 14px rgba(0,0,0,0.6)" }}>
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={0} y={i * 3} width={38} height={1.5} fill="#b22234" />)}
    {Array.from({ length: 7 }, (_, i) => <rect key={`w${i}`} x={0} y={i * 3 + 1.5} width={38} height={1.5} fill="#fff" />)}
    <rect x={0} y={0} width={16} height={10.5} fill="#3c3b6e" />
  </svg>
);

/* ───────────────────────── 1. HOOK: echte Filiale, Daten gehen nebenan verloren ───────────────────────── */

const SCHILD = { x: 610, y: 330 }; // dm-Schild im Foto
const SERVER_H = { x: 540, y: 1130 }; // Dienstleister unten, klar getrennt

export const HookDm: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const start = 0.1;
  const zettel = Array.from({ length: 6 }, (_, i) => {
    const t0 = start + i * 0.36;
    const k = interpolate(s, [t0, t0 + 1.0], [0, 1], { ...klemm, easing: SANFT });
    if (k <= 0) return null;
    const seite = i % 2 ? 1 : -1;
    const x = mix(SCHILD.x, SERVER_H.x + seite * 60, k) + Math.sin(k * Math.PI) * 260 * seite;
    const y = mix(SCHILD.y + 80, SERVER_H.y - 120, k);
    const nachher = s > T.anzugreifen ? interpolate(s, [T.anzugreifen, T.anzugreifen + 0.9], [0, 1], { ...klemm, easing: EXPO }) : 0;
    const ziel = k >= 1 && nachher === 0;
    return <MiniZettel key={i} x={x + nachher * seite * (260 + i * 40)} y={y + nachher * (60 - i * 70)} w={170} rot={(k + nachher) * 30 * seite} farbe={s >= T.anzugreifen ? NOIR_ROT : NOIR_ORANGE} alpha={ziel ? 0.0 : 1} />;
  });
  const schild = Math.min(1.1, schwung(s, T.ohne));
  const wackel = ruck(s, T.anzugreifen, 22);
  return (
    <AbsoluteFill style={{ backgroundColor: "#050506", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${wackel * 0.3}px)` }}>
        <Foto3D s={s} ab={ab - 0.6} bis={bis + 0.6} bild={`${R}/dm-filiale.jpg`} tiefe={`${R}/dm-filiale-tiefe.png`} bewegung="rein" staerke={0.2} hell={0.9} fokus={[0.3, 0.42]} />
      </AbsoluteFill>
      {/* untere Hälfte: dunkle Bühne für den Dienstleister */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,6,0) 30%, rgba(5,5,6,0.88) 44%, #050506 52%)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${SERVER_H.x}px ${SERVER_H.y}px, ${s >= T.anzugreifen ? "rgba(239,68,68,0.25)" : "rgba(255,138,31,0.16)"}, transparent 40%)` }} />
      {/* Datenweg */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${SCHILD.x} ${SCHILD.y + 90} C ${SCHILD.x + 260} ${SCHILD.y + 400}, ${SERVER_H.x - 260} ${SERVER_H.y - 500}, ${SERVER_H.x} ${SERVER_H.y - 300}`} fill="none" stroke={s >= T.anzugreifen ? NOIR_ROT : NOIR_ORANGE} strokeWidth={6} strokeDasharray="16 16" strokeDashoffset={-s * 70} opacity={rein(s, start, 0.4) * 0.85} style={{ filter: `drop-shadow(0 0 10px ${NOIR_ORANGE})` }} />
      </svg>
      {/* Dienstleister groß unten */}
      <div style={{ position: "absolute", left: SERVER_H.x - 170 + wackel, top: SERVER_H.y - 260 }}>
        <Server s={s} groesse={340} ab={start} rotAb={T.anzugreifen} />
        <div style={{ position: "absolute", right: -70, top: -34, transform: `scale(${Math.min(1.1, schwung(s, start + 0.3))})` }}>
          <Flagge breite={110} />
        </div>
      </div>
      {/* dm selbst bleibt sicher: Schild rastet auf dem Logo ein */}
      <div style={{ position: "absolute", left: SCHILD.x - 190, top: SCHILD.y - 190, width: 380, height: 380, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${schild})`, opacity: s >= T.ohne ? 1 : 0 }}>
        <div style={{ position: "absolute", width: 380, height: 380, borderRadius: 190, border: `7px solid ${NOIR_GRUEN}`, boxShadow: `0 0 40px ${NOIR_GRUEN}`, opacity: 0.55 + 0.25 * Math.sin(s * 6) }} />
        <ShieldCheck size={150} color={NOIR_GRUEN} strokeWidth={2} style={{ position: "absolute", right: -10, top: -10, filter: `drop-shadow(0 0 18px ${NOIR_GRUEN})`, background: "rgba(5,5,6,0.7)", borderRadius: 40 }} />
      </div>
      {zettel}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,6,0) 74%, rgba(5,5,6,0.9) 80%, #050506 100%)" }} />
      <div style={{ position: "absolute", left: 28, bottom: 40, fontFamily: TEXT_SCHRIFT, fontSize: 22, color: "rgba(255,255,255,0.45)" }}>Foto: PantheraLeo1359531, CC BY 4.0 (Symbolbild)</div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── 2. BEGRÜSSUNG ───────────────────────── */

export const Begruessung: React.FC = () => (
  <Sequence from={f(T.willkommen)} durationInFrames={f(T.fakten) - f(T.willkommen)} layout="none">
    <NoirBegruessung nameAb={T.name - T.willkommen} ende={T.fakten - T.willkommen} bild="figur/intro-noir.jpg" />
  </Sequence>
);

/* ───────────────────────── 3. BELEGE ───────────────────────── */

const QUELLE_DM = "Quelle: dm-Pressemitteilung, 29.11.2026";

export const BelegDatum: React.FC<{ s: number }> = ({ s }) => (
  <BelegFahrt
    s={s}
    start={T.fakten}
    bild={`${R}/beleg-dm-dienstleister.png`}
    quelle={QUELLE_DM}
    kamera={[
      [T.fakten, 540, 640, 1.0],
      [T.november - 0.5, 540, 800, 1.0],
      [T.november + 0.2, 540, 1000, 1.04],
      [T.vom, 540, 1010, 1.06],
    ]}
    marken={[{ ab: T.november, box: [425, 1010, 830, 1064] }]}
  />
);

export const BelegDaten: React.FC<{ s: number }> = ({ s }) => (
  <BelegFahrt
    s={s}
    start={T.kundenOnline}
    bild={`${R}/beleg-dm-daten.png`}
    quelle={QUELLE_DM}
    kamera={[
      [T.kundenOnline, 540, 760, 1.0],
      [T.kundenOnline + 0.8, 540, 900, 1.03],
      [T.passwoerter, 540, 910, 1.06],
    ]}
    marken={[]}
  />
);

export const BelegBazaarvoice: React.FC<{ s: number }> = ({ s }) => (
  <BelegFahrt
    s={s}
    start={T.dienstleister}
    bild={`${R}/beleg-dm-dienstleister.png`}
    quelle={QUELLE_DM}
    kamera={[
      [T.dienstleister, 540, 1260, 1.0],
      [T.bazaarvoice - 0.3, 540, 1420, 1.04],
      [T.laut, 540, 1430, 1.06],
    ]}
    marken={[{ ab: T.bazaarvoice - 0.1, box: [80, 1452, 660, 1502] }]}
  />
);

export const BelegWarnung: React.FC<{ s: number }> = ({ s }) => (
  <BelegFahrt
    s={s}
    start={T.dmFragt}
    bild={`${R}/beleg-dm-warnung.png`}
    quelle={QUELLE_DM}
    kamera={[
      [T.dmFragt, 540, 760, 1.0],
      [T.dmFragt + 0.8, 540, 900, 1.03],
      [T.oeffne, 540, 910, 1.06],
    ]}
    marken={[]}
  />
);

/* ───────────────────────── 4. DER BESTELLZETTEL ───────────────────────── */

type Zeile = { label: string; wert: string; ab: number; art: "rot" | "gruen" };
const ZEILEN: Zeile[] = [
  { label: "VORNAME", wert: "Lisa", ab: T.vornamen, art: "rot" },
  { label: "E-MAIL", wert: "lisa.m•••@mail.de", ab: T.mail, art: "rot" },
  { label: "BESTELLNR.", wert: "4281 9305", ab: T.nummer, art: "rot" },
  { label: "BESTELLWERT", wert: "37,45 €", ab: T.wert, art: "rot" },
  { label: "PASSWORT", wert: "••••••••", ab: T.passwoerter, art: "gruen" },
  { label: "ZAHLUNG", wert: "VISA •••• 4421", ab: T.zahlung, art: "gruen" },
];

const Kalender: React.FC<{ s: number }> = ({ s }) => {
  const tage = Array.from({ length: 10 }, (_, i) => 14 + i);
  const auf = rein(s, T.vom, 0.5);
  const hoch = lauf(s, T.zugriff - 0.4, T.zugriff + 0.3, 0, 1);
  const gross = 1.25 - 0.25 * hoch + 0.04 * interpolate(s, [T.vom, T.zugriff], [0, 1], klemm) * (1 - hoch);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: mix(600, 170, hoch), display: "flex", flexDirection: "column", alignItems: "center", opacity: auf, transform: `translateY(${(1 - auf) * -40}px) scale(${gross})` }}>
      <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: s >= T.oktober ? "#fff" : "#777", marginBottom: 16, transform: `scale(${1 + 0.15 * Math.exp(-5 * Math.max(0, s - T.oktober)) * (s >= T.oktober ? 1 : 0)})` }}>OKTOBER 2026</div>
      <div style={{ display: "flex", gap: 8 }}>
        {tage.map((t) => {
          const anTag = t >= 15 && t <= 22 ? T.t15 + ((t - 15) / 7) * (T.t22 - T.t15) : 9999;
          const k = interpolate(s, [anTag, anTag + 0.18], [0, 1], klemm);
          return (
            <div key={t} style={{ width: 72, height: 92, borderRadius: 10, background: k > 0 ? `rgba(239,68,68,${0.25 + 0.6 * k})` : "#17171b", border: `2px solid ${k > 0 ? NOIR_ROT : "#2b2b31"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ZAHLEN_SCHRIFT, fontSize: 52, color: k > 0 ? "#fff" : "#666", transform: `translateY(${-10 * k * Math.exp(-6 * Math.max(0, s - anTag))}px)`, boxShadow: k > 0 ? `0 0 ${18 * k}px ${NOIR_ROT}` : "none" }}>
              {t}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ZettelSzene: React.FC<{ s: number; ab: number; modus: "daten" | "schutz" | "ruhe" }> = ({ s, ab, modus }) => {
  const kartenAb = modus === "daten" ? T.zugriff : ab;
  const auf = Math.min(1.06, schwung(s, kartenAb));
  const scan = modus === "daten" ? interpolate(s, [T.zugriff, T.zugriff + 1.2], [0, 1], klemm) : 1;
  // Kamera: bei „schutz“ Blick auf die unteren Zeilen
  const kamY = modus === "schutz" ? lauf(s, ab, ab + 0.7, 0, -150) : 0;
  const zoom = modus === "schutz" ? lauf(s, ab, ab + 0.7, 1, 1.04) + lauf(s, ab + 0.7, ab + 3.4, 0, 0.06) : modus === "ruhe" ? lauf(s, ab, ab + 3.2, 1, 1.06) : 1 + lauf(s, T.zugriff, T.kundenOnline, 0, 0.04);
  const top = modus === "daten" ? 470 : 300;
  return (
    <AbsoluteFill style={{ backgroundColor: "#050506", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${ZONE}px, rgba(255,138,31,0.14), transparent 60%)` }} />
      {modus === "daten" ? <Kalender s={s} /> : null}
      <div style={{ position: "absolute", left: 50, top: top + kamY, width: 980, transform: `scale(${zoom * (0.85 + 0.15 * auf)}) rotate(${(1 - auf) * -6}deg)`, opacity: Math.min(1, auf * 1.4), transformOrigin: "50% 30%" }}>
        <div style={{ background: PAPIER, borderRadius: 22, padding: "36px 46px 30px", boxShadow: "0 50px 120px rgba(0,0,0,0.85)", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
            <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 52, color: TINTE }}>Deine Bestellung</div>
            <DmLogo breite={150} style={{ boxShadow: "none" }} />
          </div>
          {ZEILEN.map((z, i) => {
            const an = interpolate(s, [z.ab, z.ab + 0.25], [0, 1], klemm);
            const aktiv = modus === "ruhe" ? (z.art === "rot" ? 1 : 0) : an;
            const farbe = z.art === "rot" ? NOIR_ROT : NOIR_GRUEN;
            const gedimmt = z.art === "gruen" && aktiv === 0;
            const puls = aktiv > 0 && modus !== "ruhe" ? Math.exp(-5 * Math.max(0, s - z.ab)) : 0;
            const ruhigRot = modus === "ruhe" && z.art === "rot";
            return (
              <div key={z.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", marginBottom: i === 3 ? 30 : 12, borderRadius: 14, background: aktiv > 0 ? `${farbe}${ruhigRot ? "22" : "2e"}` : "transparent", border: `3px solid ${aktiv > 0 ? farbe : "rgba(0,0,0,0.08)"}`, opacity: gedimmt ? 0.35 : 1, transform: `scale(${1 + 0.05 * puls})`, boxShadow: aktiv > 0 ? `0 0 ${24 * (0.4 + puls)}px ${farbe}66` : "none" }}>
                <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: "#6b665e" }}>{z.label}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 48, color: TINTE }}>{z.wert}</div>
                  {aktiv > 0 && z.art === "gruen" ? <Lock size={44} color={NOIR_GRUEN} strokeWidth={2.6} style={{ transform: `scale(${Math.min(1.15, schwung(s, z.ab))})` }} /> : null}
                </div>
              </div>
            );
          })}
          {/* roter Scan beim Zugriff */}
          {scan > 0 && scan < 1 ? <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 8, background: NOIR_ROT, boxShadow: `0 0 40px 12px ${NOIR_ROT}` }} /> : null}
        </div>
      </div>
      {modus === "ruhe" ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1260, display: "flex", justifyContent: "center", opacity: rein(s, T.missbrauch, 0.4) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 28px", borderRadius: 16, border: `3px solid ${NOIR_GRUEN}`, background: "rgba(34,197,94,0.12)", transform: `scale(${Math.min(1.08, schwung(s, T.missbrauch))})` }}>
            <ShieldCheck size={44} color={NOIR_GRUEN} />
            <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 32, letterSpacing: 3, color: "#fff" }}>KEIN MISSBRAUCH BEKANNT</div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────────────────────── 5. DIE LIEFERKETTE ───────────────────────── */

const W_DM = { x: 290, y: 600 };
const W_HANDY = { x: 310, y: 1060 };
const W_SRV = { x: 800, y: 600 };
const W_ANG = { x: 860, y: 170 };

type Kam = [t: number, x: number, y: number, z: number];
const KAMERA: Kam[] = [
  [T.interessant, 330, 660, 1.6],
  [T.lagen, 330, 680, 1.65],
  [T.bestellung - 0.2, 360, 900, 1.12],
  [T.bewertungen, 540, 860, 1.05],
  [T.dienstleister, 560, 760, 1.2],
  [T.laut, 560, 620, 1.3],
  [T.dort - 0.3, 600, 450, 1.22],
  [T.fachleute, 545, 520, 1.25],
  [T.und, 545, 560, 1.32],
  [T.arbeitet, 800, 640, 1.0],
  [T.tausende, 800, 680, 0.42],
  [T.wieviele, 800, 680, 0.38],
  [T.bv2, 600, 440, 1.2],
  [T.betroffene - 0.2, 600, 450, 1.2],
  [T.betroffene + 0.4, 560, 860, 0.92],
  [T.hinweise, 560, 870, 0.95],
];
const kamera = (s: number) => {
  const ts = KAMERA.map((k) => k[0]);
  const o = { ...klemm, easing: SANFT };
  return { x: interpolate(s, ts, KAMERA.map((k) => k[1]), o), y: interpolate(s, ts, KAMERA.map((k) => k[2]), o), z: interpolate(s, ts, KAMERA.map((k) => k[3]), o) };
};

// Händler rund um den Dienstleister (für „Tausende Händler“)
const HAENDLER = (() => {
  const l: { x: number; y: number; d: number; rot: boolean; id: number }[] = [];
  let id = 0;
  for (let gy = -16; gy <= 16; gy++) {
    for (let gx = -13; gx <= 13; gx++) {
      const x = W_SRV.x + gx * 100 + (random(`hx${gx}${gy}`) - 0.5) * 50;
      const y = W_SRV.y + gy * 100 + (random(`hy${gx}${gy}`) - 0.5) * 50;
      const d = Math.hypot(x - W_SRV.x, y - W_SRV.y);
      if (d < 280) continue;
      if (Math.hypot(x - W_DM.x, y - W_DM.y) < 200) continue;
      l.push({ x, y, d, rot: random(`hr${gx}${gy}`) < 0.42, id: id++ });
    }
  }
  return l;
})();

const Handy: React.FC<{ s: number; breite: number; children?: React.ReactNode }> = ({ breite, children }) => (
  <div style={{ width: breite, height: breite * 2, borderRadius: breite * 0.16, background: "#0d0d10", border: "4px solid #3a3a42", boxShadow: "0 30px 80px rgba(0,0,0,0.8), 0 0 30px rgba(255,138,31,0.15)", padding: breite * 0.05, boxSizing: "border-box" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: breite * 0.11, background: "#16161b", overflow: "hidden", position: "relative" }}>{children}</div>
  </div>
);


const pfadPunkt = (a: { x: number; y: number }, b: { x: number; y: number }, k: number, bogen = 0) => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k) - Math.sin(k * Math.PI) * bogen,
});

export const KetteSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const { x: kx, y: ky, z } = kamera(s);
  const angriff = s >= T.brachen;
  const gesperrt = s >= T.gesperrt;
  const wackel = ruck(s, T.brachen, 16);
  const nachZoom = s >= T.und && s < T.wieviele;
  const handelAuf = (h: (typeof HAENDLER)[number]) => interpolate(s, [T.arbeitet + h.d / 1600, T.arbeitet + h.d / 1600 + 0.3], [0, 1], klemm);
  const rotAuf = (h: (typeof HAENDLER)[number]) => (h.rot ? interpolate(s, [T.zahlreiche + h.d / 1400, T.zahlreiche + h.d / 1400 + 0.2], [0, 1], klemm) : 0);
  const sterne = interpolate(s, [T.dmProdukte, T.bewerten], [0, 5], klemm);
  const kettenK = interpolate(s, [T.lieferkette - 0.6, T.lieferkette + 0.4], [0, 1], { ...klemm, easing: EXPO });
  const schildK = Math.min(1.1, schwung(s, T.grossen));

  return (
    <AbsoluteFill style={{ backgroundColor: "#050506", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${ZONE}px, rgba(255,138,31,0.10), transparent 65%)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${540 - kx * z + wackel}px, ${ZONE - ky * z}px) scale(${z})` }}>
        {/* Händler-Netz */}
        {nachZoom ? (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {HAENDLER.map((h) => {
              const k = handelAuf(h);
              if (k <= 0) return null;
              const r = rotAuf(h);
              const farbe = r > 0.5 ? NOIR_ROT : NOIR_ORANGE;
              return (
                <g key={h.id} opacity={k}>
                  <line x1={h.x} y1={h.y} x2={W_SRV.x} y2={W_SRV.y} stroke={farbe} strokeWidth={2} opacity={0.14 + r * 0.2} />
                  <rect x={h.x - 26} y={h.y - 14} width={52} height={36} rx={5} fill={r > 0.5 ? "#6e1616" : "#1e1e24"} stroke={farbe} strokeWidth={3} />
                  <path d={`M${h.x - 32} ${h.y - 12} L${h.x} ${h.y - 36} L${h.x + 32} ${h.y - 12} Z`} fill={farbe} opacity={0.9} />
                </g>
              );
            })}
          </svg>
        ) : null}

        {nachZoom && z < 0.9 ? (
          <div style={{ position: "absolute", left: W_SRV.x - 260, top: W_SRV.y - 260, width: 520, height: 520, borderRadius: 260, border: `10px solid ${s >= T.zahlreiche ? NOIR_ROT : NOIR_ORANGE}`, boxShadow: `0 0 80px ${s >= T.zahlreiche ? NOIR_ROT : NOIR_ORANGE}`, opacity: rein(s, T.arbeitet + 0.4, 0.5), transform: `scale(${1 + 0.05 * Math.sin(s * 5)})` }} />
        ) : null}
        {/* Verbindung dm → Dienstleister (wird zur Kette) */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {s >= T.bestelldaten - 0.3 ? (
            <line x1={W_DM.x + 120} y1={W_DM.y} x2={W_SRV.x - 120} y2={W_SRV.y} stroke={NOIR_ORANGE} strokeWidth={5} strokeDasharray={600} strokeDashoffset={600 * (1 - interpolate(s, [T.bestelldaten - 0.3, T.bestelldaten + 0.2], [0, 1], klemm))} opacity={1 - kettenK * 0.7} />
          ) : null}
          {kettenK > 0
            ? Array.from({ length: 6 }, (_, i) => {
                const k = (i + 0.5) / 6;
                const px = mix(W_DM.x + 120, W_SRV.x - 120, k);
                const kaputt = i === 5 && angriff && !gesperrt;
                return (
                  <ellipse key={i} cx={px + (kaputt ? 8 : 0)} cy={W_DM.y + (kaputt ? 14 : 0)} rx={34} ry={20} fill="none" stroke={kaputt ? NOIR_ROT : NOIR_ORANGE} strokeWidth={9} opacity={interpolate(kettenK, [i / 6, i / 6 + 0.25], [0, 1], klemm)} transform={`rotate(${i % 2 ? 0 : 0} ${px} ${W_DM.y})`} strokeDasharray={kaputt ? "60 20" : undefined} style={{ filter: `drop-shadow(0 0 8px ${kaputt ? NOIR_ROT : NOIR_ORANGE})` }} />
                );
              })
            : null}
          {/* Angreifer-Leitung */}
          {angriff ? (
            <line x1={W_ANG.x} y1={W_ANG.y + 70} x2={W_SRV.x + 20} y2={W_SRV.y - 140} stroke={gesperrt ? "#555" : NOIR_ROT} strokeWidth={6} strokeDasharray={gesperrt ? "20 26" : "16 10"} strokeDashoffset={gesperrt ? 0 : s * 80} opacity={interpolate(s, [T.brachen, T.brachen + 0.3], [0, 1], klemm)} style={{ filter: gesperrt ? undefined : `drop-shadow(0 0 10px ${NOIR_ROT})` }} />
          ) : null}
          {/* Bestellweg dm → Handy */}
          {s >= T.bestellung - 0.2 && s < T.bewertungen + 1 ? (
            <line x1={W_DM.x} y1={W_DM.y + 120} x2={W_HANDY.x} y2={W_HANDY.y - 200} stroke={NOIR_ORANGE} strokeWidth={3} strokeDasharray="10 12" opacity={0.5 * rein(s, T.bestellung - 0.2) * (1 - rein(s, T.bewertungen + 0.5))} />
          ) : null}
        </svg>

        {/* dm-Laden */}
        <div style={{ position: "absolute", left: W_DM.x - 140, top: W_DM.y - 130, width: 280, display: "flex", flexDirection: "column", alignItems: "center", opacity: rein(s, ab, 0.4) }}>
          <DmLogo breite={240} style={{ boxShadow: `0 0 50px rgba(255,255,255,0.15), 0 20px 60px rgba(0,0,0,0.8)`, transform: `scale(${1 + 0.06 * Math.exp(-5 * Math.max(0, s - T.grossen)) * (s >= T.grossen ? 1 : 0)})` }} />
          <div style={{ marginTop: 14, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: "#aaa" }}>ONLINESHOP</div>
        </div>
        {s >= T.grossen ? (
          <div style={{ position: "absolute", left: W_DM.x - 80, top: W_DM.y - 260, transform: `scale(${schildK})` }}>
            <ShieldCheck size={150} color={NOIR_GRUEN} strokeWidth={1.8} style={{ filter: `drop-shadow(0 0 20px ${NOIR_GRUEN})` }} />
          </div>
        ) : null}

        {/* Datenstapel: hier lagen die Bestelldaten (gehen dann zum Dienstleister) */}
        {s < T.bestelldaten + 0.2
          ? [0, 1, 2, 3].map((i) => {
              const k = Math.min(1.08, schwung(s, T.daten + T.interessant - T.daten + 0.3 + i * 0.12));
              const glanz = s >= T.lagen ? 0.6 + 0.4 * Math.sin((s - T.lagen) * 5 + i) : 0.4;
              return <MiniZettel key={i} x={W_DM.x + 175 + i * 16} y={W_DM.y + 40 - i * 22} w={96} rot={-8 + i * 6} alpha={k * (1 - rein(s, T.bestelldaten - 0.1, 0.3))} farbe={`rgba(255,138,31,${glanz})`} />;
            })
          : null}
        {/* Kunden-Handy mit Sternen */}
        {s < T.bewertungen + 1.2 ? (
          <div style={{ position: "absolute", left: W_HANDY.x - 190, top: W_HANDY.y - 330, opacity: rein(s, T.bestellung - 0.3, 0.4) * (1 - rein(s, T.bewertungen + 0.8, 0.4)) }}>
            <Handy s={s} breite={380}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, background: "#fafafa", padding: "44px 26px", boxSizing: "border-box", fontFamily: TEXT_SCHRIFT, color: TINTE }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
                  <DmLogo breite={70} style={{ boxShadow: "none", border: "1px solid #ddd" }} />
                  <div style={{ fontWeight: 800, fontSize: 24 }}>Hallo Lisa,</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 30, lineHeight: 1.25 }}>Wie gefällt dir dein Produkt?</div>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center", gap: 4 }}>
                {[0, 1, 2, 3, 4].map((i) => {
                  const k = interpolate(sterne, [i, i + 1], [0, 1], klemm);
                  return <Star key={i} size={56} color={NOIR_ORANGE} fill={k > 0.5 ? NOIR_ORANGE : "transparent"} style={{ transform: `scale(${1 + 0.3 * k * Math.exp(-6 * Math.max(0, s - (T.dmProdukte + i * 0.15)))})` }} />;
                })}
              </div>
              <div style={{ position: "absolute", left: 26, right: 26, top: 360, padding: "18px 0", borderRadius: 14, background: NOIR_ORANGE, color: "#fff", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 26, textAlign: "center" }}>Jetzt bewerten</div>
            </Handy>
          </div>
        ) : null}
        {/* Paket dm → Handy */}
        {s >= T.bestellung && s < T.bestellung + 1 ? (() => {
          const k = interpolate(s, [T.bestellung, T.bestellung + 0.8], [0, 1], { ...klemm, easing: SANFT });
          const p = pfadPunkt({ x: W_DM.x, y: W_DM.y + 100 }, { x: W_HANDY.x, y: W_HANDY.y - 300 }, k, -60);
          return <div style={{ position: "absolute", left: p.x - 40, top: p.y - 30, width: 80, height: 60, background: "#b98a5a", borderRadius: 8, border: "3px solid #8a6238", opacity: 1 - rein(s, T.bestellung + 0.75, 0.2) }} />;
        })() : null}
        {/* Sterne fliegen zum Dienstleister */}
        {s >= T.bewertungen && s < T.bewertungen + 1.2
          ? [0, 1, 2].map((i) => {
              const k = interpolate(s, [T.bewertungen + i * 0.12, T.bewertungen + 0.7 + i * 0.12], [0, 1], { ...klemm, easing: SANFT });
              const p = pfadPunkt({ x: W_HANDY.x, y: W_HANDY.y - 150 }, { x: W_SRV.x, y: W_SRV.y + 100 }, k, 140);
              return <Star key={i} size={54} color={NOIR_ORANGE} fill={NOIR_ORANGE} style={{ position: "absolute", left: p.x - 27, top: p.y - 27, opacity: k < 1 ? 1 : 0, filter: `drop-shadow(0 0 12px ${NOIR_ORANGE})` }} />;
            })
          : null}

        {/* Dienstleister */}
        <div style={{ position: "absolute", left: W_SRV.x - 110, top: W_SRV.y - 150 }}>
          <Server s={s} groesse={220} ab={T.bewertungen} rotAb={T.brachen} heilAb={T.gesperrt} />
          <div style={{ position: "absolute", left: -60, right: -60, top: 320, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: "#fff", opacity: rein(s, T.laut - 0.1, 0.4) }}>BAZAARVOICE</div>
          <div style={{ position: "absolute", right: -30, top: -26, opacity: rein(s, T.amerikanisch, 0.3), transform: `scale(${Math.min(1.1, schwung(s, T.amerikanisch))})` }}>
            <Flagge breite={86} />
          </div>
          {gesperrt ? (
            <div style={{ position: "absolute", left: 10, top: -60, transform: `scale(${Math.min(1.12, schwung(s, T.gesperrt))})`, background: "rgba(5,5,6,0.75)", borderRadius: 40 }}>
              <Lock size={200} color={NOIR_GRUEN} strokeWidth={2.2} style={{ filter: `drop-shadow(0 0 22px ${NOIR_GRUEN})` }} />
            </div>
          ) : null}
        </div>

        {/* Bestelldaten fliegen dm → Dienstleister */}
        {s >= T.bestelldaten && s < T.angreifer + 1.4
          ? [0, 1, 2, 3].map((i) => {
              const k = interpolate(s, [T.bestelldaten + i * 0.18, T.bestelldaten + 0.8 + i * 0.18], [0, 1], { ...klemm, easing: SANFT });
              const p = pfadPunkt({ x: W_DM.x + 100, y: W_DM.y - 20 }, { x: W_SRV.x - 60, y: W_SRV.y - 20 }, k, 80);
              // danach: Diebstahl zum Angreifer
              const raus = interpolate(s, [T.angreifer + i * 0.15, T.angreifer + 0.7 + i * 0.15], [0, 1], { ...klemm, easing: SANFT });
              const q = pfadPunkt({ x: W_SRV.x - 60, y: W_SRV.y - 20 }, W_ANG, raus, 60);
              const pos = raus > 0 ? q : p;
              return <MiniZettel key={i} x={pos.x + i * 10} y={pos.y + i * 6} w={74} rot={(i - 1.5) * 12} farbe={raus > 0 || angriff ? NOIR_ROT : NOIR_ORANGE} alpha={raus >= 1 ? 0 : 1} />;
            })
          : null}

        {/* Angreifer */}
        {angriff ? (
          <div style={{ position: "absolute", left: W_ANG.x - 75, top: W_ANG.y - 75, width: 150, height: 150, borderRadius: 75, background: gesperrt ? "#1c1c20" : "#2a0d0d", border: `5px solid ${gesperrt ? "#555" : NOIR_ROT}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.min(1.12, schwung(s, T.brachen))})`, boxShadow: gesperrt ? "none" : `0 0 40px ${NOIR_ROT}` }}>
            <Skull size={90} color={gesperrt ? "#666" : NOIR_ROT} strokeWidth={1.8} />
          </div>
        ) : null}

        {/* Mails an Betroffene */}
        {s >= T.betroffene
          ? [0, 1, 2, 3, 4].map((i) => {
              const ziel = { x: 140 + i * 200, y: 1160 };
              const k = interpolate(s, [T.betroffene + 0.3 + i * 0.12, T.betroffene + 1.1 + i * 0.12], [0, 1], { ...klemm, easing: SANFT });
              const p = pfadPunkt({ x: W_DM.x, y: W_DM.y + 120 }, ziel, k, 100);
              return (
                <React.Fragment key={i}>
                  <div style={{ position: "absolute", left: ziel.x - 80, top: ziel.y - 10, opacity: rein(s, T.betroffene + i * 0.08, 0.3) }}>
                    <Handy s={s} breite={160}>
                      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: k >= 1 ? 1 : 0 }}>
                        <Mail size={80} color={NOIR_ORANGE} style={{ transform: `scale(${1 + 0.3 * Math.exp(-6 * Math.max(0, s - (T.betroffene + 1.1 + i * 0.12)))})` }} />
                      </div>
                    </Handy>
                  </div>
                  {k > 0 && k < 1 ? <Mail size={100} color={NOIR_ORANGE} style={{ position: "absolute", left: p.x - 50, top: p.y - 50, filter: `drop-shadow(0 0 10px ${NOIR_ORANGE})` }} /> : null}
                </React.Fragment>
              );
            })
          : null}
      </div>
      {nachZoom ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", flexDirection: "column", alignItems: "center", opacity: rein(s, T.tausende, 0.4) }}>
          <div style={{ padding: "16px 34px", borderRadius: 18, background: "rgba(5,5,6,0.85)", border: `4px solid ${s >= T.zahlreiche ? NOIR_ROT : NOIR_ORANGE}`, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: "#fff", textAlign: "center" }}>
            BAZAARVOICE
            <div style={{ fontSize: 30, letterSpacing: 3, color: s >= T.zahlreiche ? NOIR_ROT : NOIR_ORANGE, marginTop: 6 }}>{s >= T.zahlreiche ? "ZAHLREICHE BETROFFEN" : "TAUSENDE HÄNDLER & MARKEN"}</div>
          </div>
        </div>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,6,0) 68%, rgba(5,5,6,0.92) 78%, #050506 100%)" }} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 6. FAKE-MAIL (nachgestellt) ───────────────────────── */

const Hervor: React.FC<{ s: number; ab: number; children: React.ReactNode }> = ({ s, ab, children }) => {
  const k = interpolate(s, [ab, ab + 0.3], [0, 1], klemm);
  return <span style={{ background: `rgba(255,138,31,${0.35 * k})`, boxShadow: k > 0 ? `0 0 0 3px rgba(255,138,31,${k})` : "none", borderRadius: 6, padding: "0 4px" }}>{children}</span>;
};

export const FakeMailSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const auf = Math.min(1.05, schwung(s, ab));
  const glaub = s >= T.glaubwuerdig ? 0.5 + 0.5 * Math.sin((s - T.glaubwuerdig) * 8) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#050506", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${ZONE}px, rgba(239,68,68,0.14), transparent 60%)` }} />
      <div style={{ position: "absolute", left: 175, top: 150, transform: `translateY(${(1 - auf) * 300}px) scale(${0.9 + 0.1 * auf})`, opacity: Math.min(1, auf * 1.5) }}>
        <Handy s={s} breite={730}>
          <div style={{ position: "absolute", inset: 0, background: "#fafafa", padding: "70px 44px", boxSizing: "border-box", fontFamily: TEXT_SCHRIFT, color: TINTE }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 26 }}>
              <div style={{ width: 70, height: 70, borderRadius: 35, background: "#e8e3da", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 30 }}>dm</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 36 }}>dm Kundenservice</div>
                <div style={{ fontSize: 30, fontWeight: 700, color: s >= T.gefaelscht ? NOIR_ROT : "#8a857c", background: s >= T.gefaelscht ? "rgba(239,68,68,0.12)" : "transparent", boxShadow: s >= T.gefaelscht ? `0 0 0 3px ${NOIR_ROT}` : "none", borderRadius: 6, padding: "0 4px" }}>service@dm-zahlung-info.com</div>
              </div>
            </div>
            <div style={{ fontWeight: 800, fontSize: 50, marginBottom: 30, lineHeight: 1.2 }}>Zahlung fehlgeschlagen</div>
            <div style={{ fontSize: 42, lineHeight: 1.5 }}>
              Hallo <Hervor s={s} ab={T.mit}>Lisa</Hervor>,<br />
              die Zahlung für deine Bestellung <Hervor s={s} ab={T.bestellnummer}>4281 9305</Hervor> über <Hervor s={s} ab={T.betrag}>37,45 €</Hervor> ist fehlgeschlagen. Bitte bestätige deine Zahlungsdaten innerhalb von 24 Stunden.
            </div>
            <div style={{ marginTop: 50, padding: "30px 0", borderRadius: 18, background: NOIR_ROT, color: "#fff", fontWeight: 800, fontSize: 42, textAlign: "center", transform: `scale(${1 + 0.05 * glaub})`, boxShadow: `0 0 ${30 * glaub}px ${NOIR_ROT}` }}>Jetzt Zahlung bestätigen</div>
          </div>
        </Handy>
      </div>
      <div style={{ position: "absolute", right: 40, top: 160, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: "#888", opacity: rein(s, ab + 0.4) }}>NACHGESTELLT</div>
      {s >= T.gefaelscht ? (
        <div style={{ position: "absolute", left: 300, top: 1180, transform: `rotate(-10deg) scale(${Math.min(1.15, schwung(s, T.gefaelscht))})`, padding: "10px 26px", border: `6px solid ${NOIR_ROT}`, borderRadius: 12, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 52, letterSpacing: 6, color: NOIR_ROT, background: "rgba(5,5,6,0.75)" }}>FÄLSCHUNG</div>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,6,0) 68%, rgba(5,5,6,0.94) 78%, #050506 100%)" }} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── 7. TIPP: selbst öffnen ───────────────────────── */

export const TippSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const kreuz = interpolate(s, [T.oeffne + 0.25, T.oeffne + 0.6], [0, 1], { ...klemm, easing: EXPO });
  const wechsel = interpolate(s, [T.oeffne + 1.1, T.oeffne + 1.5], [0, 1], { ...klemm, easing: SANFT });
  const tipp = s >= T.app ? Math.exp(-4 * (s - T.app)) : 0;
  const url = "dm.de".slice(0, Math.max(0, Math.floor((s - T.webseite) * 12)));
  return (
    <AbsoluteFill style={{ backgroundColor: "#050506", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${ZONE}px, rgba(34,197,94,0.10), transparent 60%)` }} />
      <div style={{ position: "absolute", left: 225, top: 170, opacity: rein(s, ab, 0.3) }}>
        <Handy s={s} breite={630}>
          {/* alte Mail mit Link */}
          <div style={{ position: "absolute", inset: 0, background: "#fafafa", padding: 40, boxSizing: "border-box", opacity: 1 - wechsel, fontFamily: TEXT_SCHRIFT }}>
            <div style={{ fontWeight: 800, fontSize: 46, color: TINTE, marginBottom: 26, marginTop: 30 }}>Zahlung fehlgeschlagen</div>
            {[0.95, 0.8, 0.9, 0.6].map((l, i) => <div key={i} style={{ height: 18, width: `${l * 100}%`, background: "#ddd", borderRadius: 9, marginBottom: 16 }} />)}
            <div style={{ position: "relative", marginTop: 30, padding: "22px 0", borderRadius: 14, background: kreuz > 0.5 ? "#999" : NOIR_ROT, color: "#fff", fontWeight: 800, fontSize: 38, textAlign: "center" }}>
              Jetzt Zahlung bestätigen
              <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none" style={{ position: "absolute", inset: -14, width: "calc(100% + 28px)", height: "calc(100% + 28px)" }}>
                <line x1="4" y1="4" x2="96" y2="36" stroke={NOIR_ROT} strokeWidth="3" strokeDasharray="110" strokeDashoffset={110 * (1 - kreuz)} />
                <line x1="96" y1="4" x2="4" y2="36" stroke={NOIR_ROT} strokeWidth="3" strokeDasharray="110" strokeDashoffset={110 * (1 - kreuz)} />
              </svg>
            </div>
          </div>
          {/* Startbildschirm mit App, dann Browser */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#1b1b22,#0d0d11)", opacity: wechsel }}>
            <div style={{ position: "absolute", left: 40, right: 40, top: 60, height: 76, borderRadius: 38, background: "#2a2a32", display: "flex", alignItems: "center", padding: "0 26px", gap: 14, fontFamily: TEXT_SCHRIFT, fontSize: 32, color: "#fff", opacity: rein(s, T.webseite - 0.2, 0.3), border: s >= T.webseite ? `3px solid ${NOIR_GRUEN}` : "3px solid transparent" }}>
              <Lock size={28} color={NOIR_GRUEN} />
              <span>{url}</span>
            </div>
            <div style={{ position: "absolute", left: 60, right: 60, top: 260, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 46 }}>
              {Array.from({ length: 9 }, (_, i) =>
                i === 4 ? (
                  <div key={i} style={{ position: "relative", transform: `scale(${1 + 0.12 * tipp})` }}>
                    <DmLogo breite={140} style={{ height: 140, borderRadius: 32, boxShadow: s >= T.app ? `0 0 40px ${NOIR_GRUEN}` : "0 8px 20px rgba(0,0,0,0.5)" }} />
                    {s >= T.app ? <div style={{ position: "absolute", left: 70 - 60 * (1 + (1 - tipp)), top: 70 - 60 * (1 + (1 - tipp)), width: 120 * (1 + (1 - tipp)), height: 120 * (1 + (1 - tipp)), borderRadius: "50%", border: `4px solid ${NOIR_GRUEN}`, opacity: tipp }} /> : null}
                  </div>
                ) : (
                  <div key={i} style={{ width: 140, height: 140, borderRadius: 32, background: "#25252c", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.6 }}>
                    {React.createElement([Phone, MessageCircle, Camera, Calendar, Map, Music, Settings, Mail][i > 4 ? i - 1 : i], { size: 64, color: "#9a9aa3", strokeWidth: 1.6 })}
                  </div>
                ),
              )}
            </div>
          </div>
        </Handy>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1310, display: "flex", justifyContent: "center", gap: 20, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, letterSpacing: 4 }}>
        {wechsel < 0.5 ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: NOIR_ROT, opacity: kreuz }}><X size={40} strokeWidth={3} /> LINK NICHT KLICKEN</div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: NOIR_GRUEN, opacity: rein(s, T.app - 0.3, 0.3) }}><ShieldCheck size={40} /> SELBST ÖFFNEN</div>
        )}
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,6,0) 70%, rgba(5,5,6,0.94) 80%, #050506 100%)" }} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── COVER ───────────────────────── */

export const CoverDm: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Img src={staticFile(`${R}/cover-flow.jpg`)} style={{ position: "absolute", left: 0, top: 120, width: 1080, height: 1920, objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0.85) 22%, rgba(0,0,0,0) 42%)" }} />
    <div style={{ position: "absolute", left: 70, right: 60, top: 140, fontFamily: TEXT_SCHRIFT }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 28 }}>
        <DmLogo breite={150} style={{ boxShadow: "none" }} />
        <div style={{ fontWeight: 800, fontSize: 80, color: NOIR_ROT, letterSpacing: -1, lineHeight: 1 }}>DATENLECK</div>
      </div>
      <div style={{ fontWeight: 800, fontSize: 78, lineHeight: 1.08, color: "#f5f5f5", letterSpacing: -1 }}>
        Hacker kamen über den <span style={{ color: NOIR_ORANGE }}>Bewertungs-Dienst</span> – nicht über dm
      </div>
      <div style={{ marginTop: 34, display: "inline-block", padding: "12px 24px", borderRadius: 14, background: "rgba(239,68,68,0.16)", border: `3px solid ${NOIR_ROT}`, fontWeight: 700, fontSize: 40, color: "#fff" }}>
        Achtung vor Fake-Mails mit echter Bestellnummer
      </div>
    </div>
  </AbsoluteFill>
);
