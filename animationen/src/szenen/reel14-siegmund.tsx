import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { RauerGrund } from "../doku-bausteine";
import { NoirBegruessung } from "../intro-noir";
import { ausholen, c01, lauf, mix, NOIR_ORANGE, NOIR_ROT, rein, SANFT, schwung, weg } from "../noir-buehne";
import { Stempel } from "../requisiten";
import { ANTON_SCHRIFT, TEXT_SCHRIFT } from "../stil";
import { Z } from "../reel14-zeiten";

// Reel 14 – Siegmund-Wahl in Sachsen-Anhalt (8.12.2026): 39 AfD-Sitze, 44 Stimmen – woher kamen die fünf?
// HELD: der Sitzplan des Landtags (Halbrund, 83 Punkte). Zustände: grau → 83 gezählt → 41 von 42 → 44 →
// Feueralarm (nur AfD/BSW bleiben) → Parteien gefärbt → Punkte fallen in vier Stapel (44/25/9/5) →
// Variante A / B / Mischung → Urne „GEHEIM“.
// Neutral: Die fünf Zusatzstimmen sind nie einem Sitz zugeordnet, sondern schweben als „?“ über dem Halbrund.

export const R = "reel-siegmund";
export const T = Z;
export const ENDE = Math.round((Z.ende + 1.3) * 100) / 100;
const f = (s: number) => Math.round(s * 30);

const GELB = "#ffd23f";
export const FARBE: Record<string, string> = { linke: "#c2307a", spd: "#e3343a", gruene: "#4caf50", cdu: "#8f99a3", bsw: "#9b59d0", afd: "#2b9bf4" };
const NAME: Record<string, string> = { linke: "LINKE", spd: "SPD", gruene: "GRÜNE", cdu: "CDU", bsw: "BSW", afd: "AFD" };
const ORDNUNG: [string, number][] = [["linke", 8], ["spd", 8], ["gruene", 8], ["cdu", 15], ["bsw", 5], ["afd", 39]];

/* ───────────── Sitzplan ───────────── */
type Sitz = { x: number; y: number; partei: string; nr: number };
const MX = 540, MY = 820;
const REIHEN: [number, number][] = [[200, 8], [248, 11], [296, 13], [344, 15], [392, 17], [440, 19]];
const SITZE: Sitz[] = (() => {
  const roh: { x: number; y: number; w: number }[] = [];
  for (const [r, n] of REIHEN) {
    for (let i = 0; i < n; i++) {
      const w = Math.PI - (i / (n - 1)) * Math.PI;
      roh.push({ x: MX + Math.cos(w) * r, y: MY - Math.sin(w) * r, w });
    }
  }
  roh.sort((a, b) => b.w - a.w);
  const out: Sitz[] = [];
  let k = 0;
  for (const [p, n] of ORDNUNG) for (let i = 0; i < n; i++, k++) out.push({ x: roh[k].x, y: roh[k].y, partei: p, nr: i });
  return out;
})();

export const Buehne: React.FC<{ children: React.ReactNode; zoom?: number; ursprung?: string; ueber?: React.ReactNode; alarm?: number }> = ({ children, zoom = 1, ursprung = "50% 42%", ueber, alarm = 0 }) => (
  <AbsoluteFill style={{ backgroundColor: "#06080c", overflow: "hidden" }}>
    <RauerGrund ton="#0b0e14" />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 45% at 50% 40%, rgba(43,155,244,0.10) 0%, rgba(0,0,0,0) 70%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 40%, rgba(239,68,68,0.45) 0%, rgba(0,0,0,0) 75%)", opacity: alarm }} />
    <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: ursprung }}>{children}</AbsoluteFill>
    {ueber}
  </AbsoluteFill>
);
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>
);
const Schild: React.FC<{ text: React.ReactNode; farbe?: string; schrift?: number; dunkel?: boolean; k?: number; style?: React.CSSProperties }> = ({ text, farbe = NOIR_ORANGE, schrift = 56, dunkel = true, k = 1, style }) => (
  <div style={{ padding: "12px 30px", borderRadius: 14, background: farbe, fontFamily: ANTON_SCHRIFT, fontSize: schrift, letterSpacing: 2, color: dunkel ? "#05080a" : "#fff", boxShadow: "0 16px 40px rgba(0,0,0,0.8)", whiteSpace: "nowrap", opacity: c01(k * 2), transform: `scale(${0.6 + 0.4 * k})`, ...style }}>
    {text}
  </div>
);
const Mitte: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>{children}</div>
);
const Zahl: React.FC<{ wert: number; top: number; farbe?: string; groesse?: number; unter?: string; k?: number }> = ({ wert, top, farbe = "#fff", groesse = 200, unter, k = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: c01(k * 2), transform: `scale(${0.7 + 0.3 * Math.min(1, k)})` }}>
    <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: groesse, lineHeight: 1, color: farbe, textShadow: "0 10px 30px #000" }}>{wert}</div>
    {unter && <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 54, letterSpacing: 4, color: "#fff", marginTop: 6 }}>{unter}</div>}
  </div>
);
/** Große Reaktion der Figur */
const Reaktion: React.FC<{ bild: string; s: number; ab: number; bis: number; groesse?: number; style?: React.CSSProperties }> = ({ bild, s, ab, bis, groesse = 520, style }) => {
  if (s < ab - 0.05 || s > bis + 0.35) return null;
  const k = ausholen(s, ab, 0.45);
  const w = weg(s, bis, 0.3);
  return (
    <div style={{ position: "absolute", width: groesse, height: groesse, borderRadius: 40, overflow: "hidden", border: `10px solid ${NOIR_ORANGE}`, boxShadow: "0 30px 90px rgba(0,0,0,0.95)", opacity: c01(k * 2) * (1 - w), transform: `translate(${(1 - k) * 220 + w * 260}px, ${(1 - k) * 240}px) rotate(${3 + 6 * (1 - k)}deg) scale(${0.8 + 0.2 * k})`, ...style }}>
      <Img src={staticFile(`posen/${bild}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};
/** Fragezeichen-Punkt: eine der fünf Stimmen ohne Herkunft */
export const Frage: React.FC<{ x: number; y: number; r?: number; k?: number; s: number; i: number }> = ({ x, y, r = 22, k = 1, s, i }) => (
  <g transform={`translate(${x} ${y + Math.sin(s * 3 + i) * 6}) scale(${Math.min(1.1, k)})`} opacity={c01(k * 2)}>
    <circle r={r * 1.9} fill={GELB} opacity={0.18} />
    <circle r={r} fill={GELB} />
    <text y={r * 0.42} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={r * 1.25} fill="#06080c">?</text>
  </g>
);

/** Das Halbrund. farbe(sitz, index) bestimmt Füllung, sonst grau. */
export const Halbrund: React.FC<{ farbe?: (z: Sitz, i: number) => string | null; k?: number; g?: number; dy?: number; sichtbar?: (z: Sitz, i: number) => number; labels?: number }> = ({ farbe, k = 1, g = 1, dy = 0, sichtbar, labels = 0 }) => (
  <g transform={`translate(${MX} ${MY + dy}) scale(${g}) translate(${-MX} ${-MY})`}>
    {SITZE.map((z, i) => {
      const auf = Math.min(1, Math.max(0, k * 83 - i * 0.6) / 4);
      const sb = sichtbar ? sichtbar(z, i) : 1;
      const fb = farbe ? farbe(z, i) : null;
      return <circle key={i} cx={z.x} cy={z.y} r={17 * auf} fill={fb ?? "#39414c"} stroke={fb ? "none" : "#6a7480"} strokeWidth={3} opacity={sb} />;
    })}
    {labels > 0 && ORDNUNG.map(([p], j) => {
      const sz = SITZE.filter((z) => z.partei === p);
      const m = sz.reduce((a, z) => [a[0] + z.x, a[1] + z.y], [0, 0]).map((v) => v / sz.length);
      const dx = m[0] - MX, dyy = m[1] - MY, l = Math.hypot(dx, dyy);
      const x = MX + (dx / l) * 560, y = MY + (dyy / l) * 560;
      return <text key={p} x={x} y={y + 14} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={40} fill={FARBE[p]} opacity={c01(labels * 6 - j)}>{NAME[p]} {sz.length}</text>;
    })}
  </g>
);
const Linie42: React.FC<{ k: number }> = ({ k }) => (
  <g opacity={k}>
    <rect x={140} y={890} width={800} height={30} rx={15} fill="#1a1f27" stroke="#3a434f" strokeWidth={3} />
    <rect x={140 + 800 * (42 / 83) - 3} y={872} width={6} height={66} fill="#fff" />
    <text x={140 + 800 * (42 / 83)} y={985} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={40} fill="#fff">42 = MEHRHEIT</text>
  </g>
);
const Balken: React.FC<{ n: number; farbe: string; k?: number }> = ({ n, farbe, k = 1 }) => (
  <rect x={143} y={893} width={Math.max(0, (794 * n) / 83) * k} height={24} rx={12} fill={farbe} />
);

/* ───────────── 1. HOOK ───────────── */
export const HookSzene: React.FC<{ s: number }> = ({ s }) => {
  const zaehl = lauf(s, 0.02, T.sitze1 - 0.5, 0, 39, (x) => x);
  const n = Math.round(zaehl);
  const fragK = (i: number) => schwung(s, T.vierundvierzig1 - 0.1 + i * 0.1);
  const n44 = n + Math.round(lauf(s, T.vierundvierzig1 - 0.1, T.vierundvierzig1 + 0.4, 0, 5, (x) => x));
  const hoch = ausholen(s, T.woher1 - 0.4, 0.3);
  const woher = ausholen(s, T.woher1 - 0.05, 0.4);
  const dunkel = lauf(s, T.woher1 - 0.1, T.woher1 + 0.3, 0, 0.55);
  return (
    <Buehne zoom={lauf(s, 0, T.willkommen, 1.12, 1.0)} ursprung="50% 40%">
      <Svg>
        <g opacity={1 - 0.6 * c01(woher)}><Halbrund k={1} farbe={(z) => (z.partei === "afd" && z.nr < n ? FARBE.afd : null)} /></g>
        {[0, 1, 2, 3, 4].map((i) => (
          <Frage key={i} s={s} i={i} x={340 + i * 100} y={mix(170, 270, fragK(i))} k={fragK(i)} r={30} />
        ))}
      </Svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center", gap: 40, fontFamily: ANTON_SCHRIFT, color: "#fff", transform: `translateY(${-170 * hoch}px) scale(${1 - 0.15 * hoch})` }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 190, lineHeight: 1, color: FARBE.afd, fontFamily: ANTON_SCHRIFT }}>{n}</div>
          <div style={{ fontSize: 56, letterSpacing: 3 }}>AFD-SITZE</div>
        </div>
        <div style={{ textAlign: "center", opacity: c01(fragK(0) * 2) }}>
          <div style={{ fontSize: 190, lineHeight: 1, color: GELB, fontFamily: ANTON_SCHRIFT }}>{Math.max(n44, 39)}</div>
          <div style={{ fontSize: 56, letterSpacing: 3 }}>STIMMEN</div>
        </div>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.9) 80%)", opacity: dunkel }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 124, lineHeight: 1.0, color: "#fff", opacity: c01(woher * 2), transform: `scale(${0.7 + 0.3 * Math.min(1, woher)})`, textShadow: "0 8px 24px #000" }}>
        WOHER KAMEN<br /><span style={{ color: GELB }}>DIE 5?</span>
      </div>
    </Buehne>
  );
};

export const Begruessung: React.FC = () => (
  <Sequence from={f(T.willkommen)} durationInFrames={f(T.magdeburg - 0.15) - f(T.willkommen)} layout="none">
    <NoirBegruessung nameAb={0.55} ende={T.magdeburg - 0.15 - T.willkommen} bild="figur/intro-noir.jpg" />
  </Sequence>
);

/* ───────────── 3. ORT: Magdeburg, Landtag, 83 geheim, 42 ───────────── */
const Urne: React.FC<{ k: number; zu?: number }> = ({ k, zu = 1 }) => (
  <g opacity={c01(k * 2)} transform={`scale(${0.7 + 0.3 * Math.min(1, k)})`}>
    <rect x={-150} y={-110} width={300} height={220} rx={14} fill="#1b2029" stroke="#cfd6de" strokeWidth={6} />
    <rect x={-80} y={-124} width={160} height={16} rx={6} fill="#cfd6de" />
    <g transform={`translate(0 ${-150 + 90 * (1 - zu)})`} opacity={zu}>
      <rect x={-60} y={-60} width={120} height={80} rx={6} fill="#f2efe8" />
      <path d="M-30 -30 L-10 -10 L30 -50" stroke="#111" strokeWidth={8} fill="none" />
    </g>
    <g transform="translate(0 20)">
      <rect x={-46} y={-10} width={92} height={70} rx={10} fill={GELB} />
      <path d="M-28 -10 V-36 A28 28 0 0 1 28 -36 V-10" stroke={GELB} strokeWidth={12} fill="none" />
    </g>
  </g>
);

export const OrtSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const pin = schwung(s, ab + 0.05);
  const name = "MAGDEBURG";
  const nT = Math.floor(lauf(s, ab + 0.1, ab + 0.55, 0, name.length, (x) => x));
  const datum = ausholen(s, T.dezember - 0.1, 0.4);
  const foto = rein(s, ab + 0.05, 0.4) * (1 - c01((s - (T.waehlt - 0.2)) / 0.4));
  const plenar = c01((s - (T.waehlt - 0.3)) / 0.5);
  const ltSchild = ausholen(s, T.landtag - 0.1, 0.4);
  const sitzeK = lauf(s, T.dreiundachtzig - 0.7, T.dreiundachtzig + 0.05, 0, 1, (x) => x);
  const urne = ausholen(s, T.geheim1 - 0.1, 0.4);
  const mehr = rein(s, T.zweiundvierzig - 0.2, 0.3);
  return (
    <Buehne zoom={lauf(s, ab, ab + 10, 1.0, 1.04)}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: c01(pin * 2) }}>
        <svg width={70} height={92} viewBox="-35 -86 70 92"><path d="M0 0 C-10 -24 -32 -40 -32 -58 A32 32 0 1 1 32 -58 C32 -40 10 -24 0 0 Z" fill={NOIR_ROT} stroke="#000" strokeWidth={3} /><circle cy={-58} r={12} fill="#fff" /></svg>
        <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 76, letterSpacing: 3, color: "#fff" }}>{name.slice(0, nT) || " "}</div>
      </div>
      <Mitte top={260}><Schild text="8. DEZEMBER 2026" farbe="#f2efe8" schrift={52} k={datum} /></Mitte>
      {plenar > 0 && (
        <AbsoluteFill style={{ opacity: plenar * 0.62 }}>
          <Img src={staticFile(`${R}/foto-plenar.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${lauf(s, T.waehlt - 0.3, T.erster, 1.18, 1.06)})` }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,8,12,0.45) 0%, rgba(6,8,12,0.15) 45%, rgba(6,8,12,0.7) 80%)" }} />
        </AbsoluteFill>
      )}
      {foto > 0 && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 340, height: 1000, borderRadius: 24, overflow: "hidden", border: "6px solid #f2efe8", boxShadow: "0 30px 90px rgba(0,0,0,0.9)", opacity: c01(foto * 2), transform: `scale(${0.94 + 0.06 * Math.min(1, foto)})` }}>
          <Img src={staticFile(`${R}/foto-landtag.jpg`)} style={{ position: "absolute", height: 1080, top: -40, left: lauf(s, ab, T.waehlt, -40, -440) }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center" }}>
            <Schild text="LANDTAG SACHSEN-ANHALT" farbe={GELB} schrift={54} k={ltSchild} />
          </div>
          <div style={{ position: "absolute", right: 14, bottom: 10, fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 20, color: "rgba(255,255,255,0.85)", textShadow: "0 1px 4px #000" }}>Foto: Torsten Maue, CC BY-SA 2.0</div>
        </div>
      )}
      <Svg>
        {sitzeK > 0 && <Halbrund k={sitzeK} dy={40} />}
        {sitzeK > 0 && mehr > 0 && <g transform="translate(0 40)"><Linie42 k={mehr} /></g>}
        <g transform="translate(540 1150) scale(1.2)" opacity={1 - mehr}><Urne k={urne} zu={lauf(s, T.geheim1, T.geheim1 + 0.5, 0, 1)} /></g>
      </Svg>
      {sitzeK > 0 && <Zahl wert={Math.round(sitzeK * 83)} top={mehr > 0 ? 9999 : 920} unter="ABGEORDNETE" groesse={150} k={1 - c01(urne * 2)} />}
      <Mitte top={1320}><Schild text="GEHEIME WAHL" farbe={GELB} schrift={56} k={urne * (1 - mehr)} /></Mitte>
      <Mitte top={1320}><Schild text="42 STIMMEN NÖTIG" farbe="#fff" schrift={56} k={mehr} /></Mitte>
    </Buehne>
  );
};

/* ───────────── 5. WAHLGANG-Grafiken ───────────── */
export const WahlgangSzene: React.FC<{ s: number; ab: number; nr: 1 | 2 }> = ({ s, ab, nr }) => {
  const ziel = nr === 1 ? 41 : 44;
  const z = Math.round(lauf(s, ab + 0.05, ab + 0.5, nr === 1 ? 35 : 41, ziel, (x) => x));
  const fehlt = nr === 1 ? ausholen(s, T.fehlt - 0.05, 0.4) : 0;
  const pause = nr === 1 ? ausholen(s, T.neunzig - 0.1, 0.4) : 0;
  const uhr = nr === 1 ? lauf(s, T.neunzig, T.zweiter - 0.2, 0, 1) : 0;
  const gew = nr === 2 ? rein(s, ab + 0.55, 0.2) : 0;
  const erste = nr === 2 ? ausholen(s, T.erste - 0.1, 0.45) : 0;
  const puls = nr === 1 && s > T.fehlt ? 0.5 + 0.5 * Math.sin((s - T.fehlt) * 9) : 0;
  return (
    <Buehne zoom={lauf(s, ab, ab + 4, 1.0, 1.04)}>
      <Mitte top={150}><Schild text={nr === 1 ? "1. WAHLGANG" : "2. WAHLGANG"} farbe="#f2efe8" schrift={64} k={schwung(s, ab)} /></Mitte>
      <Svg>
        <g transform="translate(0 40)">
          <Halbrund k={1} farbe={(zz) => (zz.partei === "afd" ? FARBE.afd : null)} sichtbar={() => 1} />
          {nr === 1 && z >= 40 && [0, 1].map((i) => <Frage key={i} s={s} i={i} x={490 + i * 100} y={300} k={schwung(s, ab + 0.6 + i * 0.12)} />)}
          {nr === 1 && <g transform={`translate(${690} 300)`} opacity={fehlt}><circle r={22} fill="none" stroke={NOIR_ROT} strokeWidth={5} strokeDasharray="8 6" /><circle r={22 + 18 * puls} fill="none" stroke={NOIR_ROT} strokeWidth={3} opacity={1 - puls} /></g>}
          {nr === 2 && [0, 1, 2, 3, 4].map((i) => <Frage key={i} s={s} i={i} x={340 + i * 100} y={300} k={schwung(s, ab + 0.4 + i * 0.1)} />)}
          <Linie42 k={1} />
          <Balken n={z} farbe={z >= 42 ? GELB : FARBE.afd} />
        </g>
        {nr === 2 && <g transform="translate(540 1150)"><Stempel s={s} ab={ab + 0.55} text="GEWÄHLT" breite={420} dreh={-8} /></g>}
        {nr === 1 && pause > 0 && (
          <g transform="translate(540 1180)" opacity={c01(pause * 2) * (1 - weg(s, T.zweiter - 0.3, 0.2))}>
            <circle r={110} fill="#14181f" stroke="#fff" strokeWidth={8} />
            <path d={`M0 0 L0 -80`} stroke="#fff" strokeWidth={10} strokeLinecap="round" transform={`rotate(${uhr * 360})`} />
            <path d={`M0 0 L50 0`} stroke={GELB} strokeWidth={10} strokeLinecap="round" transform={`rotate(${uhr * 30 - 90})`} />
          </g>
        )}
      </Svg>
      <Zahl wert={z} top={1060} groesse={170} farbe={z >= 42 ? GELB : FARBE.afd} unter={nr === 1 && fehlt > 0 ? "EINE FEHLT" : "STIMMEN FÜR SIEGMUND"} k={gew > 0 ? 1 - gew : 1 - c01(pause * 2)} />
      {nr === 1 && <Mitte top={1330}><Schild text="90 MINUTEN PAUSE" farbe="#fff" schrift={56} k={pause} /></Mitte>}
      {nr === 2 && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1290, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 72, lineHeight: 1.05, color: "#fff", opacity: c01(erste * 2), transform: `translateY(${30 * (1 - erste)}px)` }}>
          ERSTER MINISTERPRÄSIDENT<br /><span style={{ color: FARBE.afd }}>AUS DER AFD</span>
        </div>
      )}
    </Buehne>
  );
};

/* ───────────── 6. FEUERALARM ───────────── */
export const AlarmSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const an = s > T.feueralarm - 0.1;
  const blink = an ? 0.5 + 0.5 * Math.sin((s - T.feueralarm) * 14) : 0;
  const raus = lauf(s, T.gebaeude - 0.1, T.vereidigt - 0.2, 0, 1);
  const eid = ausholen(s, T.vereidigt - 0.05, 0.45);
  const nurK = ausholen(s, T.saal - 0.05, 0.4);
  return (
    <Buehne alarm={blink * 0.8} zoom={lauf(s, ab, ab + 6, 1.0, 1.05)} ueber={<>
      <Reaktion bild="a-4-schockiert-haende-am" s={s} ab={T.feueralarm + 0.1} bis={T.saal - 0.2} groesse={420} style={{ left: 40, top: 960 }} />
    </>}>
      <Svg>
        <g transform="translate(540 250)" opacity={an ? 1 : rein(s, ab, 0.3)}>
          <path d="M-90 60 L-70 -40 A70 70 0 0 1 70 -40 L90 60 Z" fill={an ? NOIR_ROT : "#552222"} />
          <rect x={-110} y={60} width={220} height={36} rx={8} fill="#cfd6de" />
          {an && [0, 1, 2, 3, 4, 5].map((i) => { const w = -Math.PI / 2 + (i - 2.5) * 0.45; return <line key={i} x1={Math.cos(w) * 110} y1={Math.sin(w) * 110 - 10} x2={Math.cos(w) * (135 + 25 * blink)} y2={Math.sin(w) * (135 + 25 * blink) - 10} stroke={NOIR_ROT} strokeWidth={10} strokeLinecap="round" />; })}
        </g>
        <g transform="translate(0 200)">
          <Halbrund k={1}
            farbe={(z) => (z.partei === "afd" ? FARBE.afd : z.partei === "bsw" ? FARBE.bsw : "#7d8790")}
            sichtbar={(z, i) => (z.partei === "afd" || z.partei === "bsw" ? 1 : 1 - c01(raus * 1.6 - (i % 7) * 0.08))}
          />
        </g>
        {SITZE.filter((z) => z.partei !== "afd" && z.partei !== "bsw").map((z, i) => {
          const p = c01(raus * 1.4 - (i % 7) * 0.06);
          if (p <= 0 || p >= 1) return null;
          return <circle key={i} cx={mix(z.x, z.x < 540 ? -60 : 1140, p)} cy={z.y + 200 + p * 200} r={15} fill="#7d8790" opacity={1 - p} />;
        })}
        <g transform="translate(740 1110) scale(1.7)" opacity={c01(eid * 2)}>
          <rect x={-90} y={-60} width={180} height={120} rx={10} fill="#f2efe8" />
          <text y={16} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={46} fill="#111">EID</text>
        </g>
      </Svg>
      <Mitte top={400}><Schild text="FEUERALARM" farbe={NOIR_ROT} dunkel={false} schrift={78} k={an ? schwung(s, T.feueralarm - 0.1) : 0} style={{ opacity: an ? 0.75 + 0.25 * blink : 0 }} /></Mitte>
      <Mitte top={1280}>
        <Schild farbe="#14181f" dunkel={false} schrift={64} k={nurK} style={{ border: "4px solid #fff" }}
          text={<>IM SAAL: NUR <span style={{ color: FARBE.afd }}>AFD</span> UND <span style={{ color: FARBE.bsw }}>BSW</span></>} />
      </Mitte>
    </Buehne>
  );
};

/* ───────────── 7. RECHNUNG: Parteien färben ───────────── */
export const RechnungSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const titel = ausholen(s, ab + 0.05, 0.45);
  const anAb: Record<string, number> = { afd: T.afd3 - 0.1, cdu: T.cdu1 - 0.1, linke: T.linke1 - 0.15, spd: T.linke1 + 0.35, gruene: T.linke1 + 0.75, bsw: T.bsw2 - 0.1 };
  const labels = (s - ab) / 6;
  const reihe = ORDNUNG.filter(([p]) => s > anAb[p]);
  return (
    <Buehne zoom={lauf(s, ab, ab + 7, 1.0, 1.03)}>
      <Mitte top={140}><Schild text="DIE RECHNUNG" farbe={GELB} schrift={84} k={titel} /></Mitte>
      <Svg>
        <g transform="translate(0 40)">
          <Halbrund k={1} farbe={(z) => (s > anAb[z.partei] ? FARBE[z.partei] : null)} labels={0} />
          {ORDNUNG.map(([p, n]) => {
            const sz = SITZE.filter((z) => z.partei === p);
            const m = sz.reduce((a, z) => [a[0] + z.x, a[1] + z.y], [0, 0]).map((v) => v / sz.length);
            const dx = m[0] - MX, dyy = m[1] - MY, l = Math.hypot(dx, dyy);
            const k = schwung(s, anAb[p]);
            if (s < anAb[p]) return null;
            return (
              <g key={p} transform={`translate(${Math.min(990, Math.max(90, MX + (dx / l) * 530))} ${MY + (dyy / l) * 530 - 10}) scale(${Math.min(1.1, k)})`}>
                <text textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={78} fill={FARBE[p]} stroke="#000" strokeWidth={3} paintOrder="stroke">{n}</text>
                <text y={44} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={40} fill="#fff">{NAME[p]}</text>
              </g>
            );
          })}
        </g>
      </Svg>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1020, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, opacity: c01(labels * 4) }}>
        {reihe.map(([p, n]) => (
          <div key={p} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 12, background: "#14181f", border: `4px solid ${FARBE[p]}`, fontFamily: ANTON_SCHRIFT, fontSize: 46, color: "#fff" }}>
            <div style={{ width: 26, height: 26, borderRadius: 13, background: FARBE[p] }} />{NAME[p]} {n}
          </div>
        ))}
      </div>
      <Mitte top={1300}><Schild text="= 83 SITZE" farbe="#fff" schrift={60} k={ausholen(s, T.bsw2 + 0.3, 0.4)} /></Mitte>
    </Buehne>
  );
};

/* ───────────── 8. STAPEL: 44 / 25 / 9 / 5 ───────────── */
const STAPEL: { name: string; n: number; x: number; farbe: string }[] = [
  { name: "SIEGMUND", n: 44, x: 160, farbe: FARBE.afd },
  { name: "ZIESCHANG", n: 25, x: 400, farbe: FARBE.cdu },
  { name: "V. ANGERN", n: 9, x: 650, farbe: FARBE.linke },
  { name: "ENTHALTUNG", n: 5, x: 910, farbe: "#e9e9e9" },
];
const stapelPos = (st: number, i: number) => ({ x: STAPEL[st].x + ((i % 5) - 2) * 48, y: 1180 - Math.floor(i / 5) * 48 });
/** Wer ist welcher Punkt im Stapel? 0 = Partei-Farbe des Kandidaten, „frage“ = einer der fünf offenen */
const Chip: React.FC<{ farbe: string; text: string }> = ({ farbe, text }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "4px 16px", borderRadius: 12, background: "#14181f", border: `4px solid ${farbe}`, color: "#fff", margin: "0 6px" }}>
    <span style={{ width: 26, height: 26, borderRadius: 13, background: farbe }} />{text}
  </span>
);
const Zeile: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <div style={{ opacity: c01(k * 2), transform: `translateY(${30 * (1 - Math.min(1, k))}px)`, fontFamily: ANTON_SCHRIFT, fontSize: 50, color: "#fff", textAlign: "center", lineHeight: 1.55, whiteSpace: "nowrap" }}>{children}</div>
);
const ANDERE = "CDU · SPD · GRÜNE · LINKE";
const G = 0.72, DY = -220;
const klein = (z: Sitz) => ({ x: MX + (z.x - MX) * G, y: MY + (z.y - MY) * G + DY });
const BSW_Q = SITZE.filter((z) => z.partei === "bsw");
const ANDERE_Q = [
  SITZE.find((z) => z.partei === "cdu" && z.nr === 3)!, SITZE.find((z) => z.partei === "cdu" && z.nr === 10)!,
  SITZE.find((z) => z.partei === "spd" && z.nr === 4)!, SITZE.find((z) => z.partei === "gruene" && z.nr === 4)!,
  SITZE.find((z) => z.partei === "linke" && z.nr === 4)!,
];
export const StapelSzene: React.FC<{ s: number; ab: number; modus: "stapel" | "varianten" }> = ({ s, ab, modus }) => {
  const flug = modus === "stapel" ? lauf(s, ab + 0.1, T.vierunddreissig - 0.2, 0, 1) : 1;
  const sum34 = modus === "stapel" ? ausholen(s, T.vierunddreissig - 0.1, 0.4) : 0;
  const enth = modus === "stapel" ? ausholen(s, T.enthaltungen1 - 0.1, 0.4) : 1;
  // Varianten
  const heikel = modus === "varianten" ? ausholen(s, T.heikel - 0.1, 0.4) : 0;
  const bedingung = modus === "varianten" ? ausholen(s, T.alle1 - 0.05, 0.4) * (1 - weg(s, T.arten - 0.5, 0.3)) : 0;
  const halbK = modus === "varianten" ? c01((s - (T.arten - 0.4)) / 0.4) : 0;
  // Flüge: Zeitpunkt, an dem die fünf Punkte aus dem Sitzplan in einen Stapel fliegen
  const A1 = T.bsw3 + 0.1, A2 = T.enthaltungen2 - 0.1, B1 = T.bsw4 + 0.1, B2 = T.stimmen5 - 0.9;
  const pf = (t0: number) => lauf(s, t0, t0 + 0.8, 0, 1);
  const varA = modus === "varianten" ? c01((s - (T.bsw3 - 0.1)) / 0.5) * (1 - c01((s - (T.bsw4 - 0.2)) / 0.3)) : 0;
  const varB = modus === "varianten" ? c01((s - (T.bsw4 - 0.1)) / 0.5) * (1 - c01((s - (T.mischung - 0.2)) / 0.3)) : 0;
  const misch = modus === "varianten" ? c01((s - (T.mischung - 0.1)) / 0.4) : 0;
  const offen = (st: number, i: number) => (st === 0 && i >= 39) || st === 3;
  const j5 = (st: number, i: number) => (st === 0 ? i - 39 : i);
  const andereFarbe = (j: number) => FARBE[ANDERE_Q[j].partei];
  const farbeOffen = (st: number, i: number) => {
    const j = j5(st, i);
    if (varA > 0) {
      if (st === 0) return pf(A1) >= 1 ? FARBE.bsw : null;
      return pf(A2) >= 1 ? andereFarbe(j) : null;
    }
    if (varB > 0) {
      if (st === 0) return pf(B2) >= 1 ? andereFarbe(j) : null;
      return pf(B1) >= 1 ? FARBE.bsw : null;
    }
    if (misch > 0) return Math.sin(s * 5 + i * 2.1 + st) > 0 ? FARBE.bsw : andereFarbe(j);
    return null;
  };
  const flieger: React.ReactNode[] = [];
  if (modus === "varianten") {
    const flug = (t0: number, quellen: Sitz[], st: number, farbe: (j: number) => string, aktiv: number) => {
      const p = pf(t0);
      if (aktiv <= 0 || p <= 0 || p >= 1) return;
      quellen.forEach((q, j) => {
        const a = klein(q), z = stapelPos(st, st === 0 ? 39 + j : j);
        const pj = c01(p * 1.3 - j * 0.06);
        const x = mix(a.x, z.x, pj), y = mix(a.y, z.y, pj) - Math.sin(pj * Math.PI) * 120;
        const x2 = mix(a.x, z.x, c01(pj - 0.12)), y2 = mix(a.y, z.y, c01(pj - 0.12)) - Math.sin(c01(pj - 0.12) * Math.PI) * 120;
        flieger.push(<g key={`${t0}-${j}`} opacity={pj < 1 ? 1 : 0}>
          <line x1={x2} y1={y2} x2={x} y2={y} stroke={farbe(j)} strokeWidth={14} strokeLinecap="round" opacity={0.45} />
          <circle cx={x} cy={y} r={44} fill={farbe(j)} opacity={0.3} />
          <circle cx={x} cy={y} r={26} fill={farbe(j)} stroke="#fff" strokeWidth={5} />
        </g>);
      });
    };
    flug(A1, BSW_Q, 0, () => FARBE.bsw, varA);
    flug(A2, ANDERE_Q, 3, andereFarbe, varA);
    flug(B1, BSW_Q, 3, () => FARBE.bsw, varB);
    flug(B2, ANDERE_Q, 0, andereFarbe, varB);
  }
  const hell39 = modus === "varianten" ? c01((s - (T.alle1 + 1.0)) / 0.3) * (1 - c01((s - (T.bsw3 - 0.3)) / 0.3)) : 0;
  const wege = modus === "varianten" ? ausholen(s, T.arten - 0.6, 0.4) * (1 - weg(s, T.bsw3 - 0.2, 0.25)) : 0;
  const varTitel = varA > 0 ? "VARIANTE A: BSW WÄHLT SIEGMUND" : varB > 0 ? "VARIANTE B: BSW ENTHÄLT SICH" : misch > 0 ? "AUCH EINE MISCHUNG GEHT" : "";
  const varK = Math.max(varA, varB, misch);
  let idx = 0;
  const punkte: React.ReactNode[] = [];
  STAPEL.forEach((st, si) => {
    for (let i = 0; i < st.n; i++, idx++) {
      const quelle = SITZE[(idx * 37) % 83];
      const ziel = stapelPos(si, i);
      const p = c01(flug * 1.6 - (idx % 20) * 0.03);
      const x = mix(quelle.x, ziel.x, p), y = mix(quelle.y - 80, ziel.y, p);
      const istOffen = offen(si, i);
      const fo = istOffen ? farbeOffen(si, i) : null;
      const sicht = si === 3 ? enth : 1;
      if (istOffen && modus === "varianten" && fo === null) {
        punkte.push(<Frage key={idx} s={s} i={i} x={x} y={y} r={21} />);
      } else {
        punkte.push(<circle key={idx} cx={x} cy={y} r={21} fill={fo ?? st.farbe} opacity={sicht} stroke={istOffen ? GELB : hell39 > 0 && si === 0 ? "#fff" : "none"} strokeWidth={istOffen ? 5 : 4 * hell39} />);
      }
    }
  });
  return (
    <Buehne zoom={modus === "varianten" ? lauf(s, ab, ab + 17, 1.0, 1.03) : 1}>
      {modus === "stapel" && <Mitte top={140}><Schild text="SO WURDE GEWÄHLT" farbe="#f2efe8" schrift={66} k={schwung(s, ab)} /></Mitte>}
      {modus === "varianten" && <Mitte top={140}><Schild text="HIER WIRD ES HEIKEL" farbe={NOIR_ROT} dunkel={false} schrift={70} k={heikel * (1 - c01(varK * 3))} /></Mitte>}
      {modus === "varianten" && varK > 0 && <Mitte top={140}><Schild text={varTitel} farbe={GELB} schrift={52} k={varK} /></Mitte>}
      {modus === "varianten" && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 330, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 62, lineHeight: 1.05, color: "#fff", opacity: c01(bedingung * 2) }}>
          WENN ALLE <span style={{ color: FARBE.afd }}>39 AFD</span>-ABGEORDNETEN<br />SIEGMUND GEWÄHLT HABEN …
        </div>
      )}
      {modus === "varianten" && <Mitte top={660}><Schild text="… PASSEN ZWEI WEGE" farbe="#fff" schrift={60} k={wege} /></Mitte>}
      {modus === "varianten" && varA > 0 && (
        <div style={{ position: "absolute", left: 20, right: 20, top: 625, opacity: c01(varA * 3) }}>
          <Zeile k={ausholen(s, A1 - 0.15, 0.4)}>5 <Chip farbe={FARBE.bsw} text="BSW" /> → SIEGMUND</Zeile>
          <Zeile k={ausholen(s, A2 - 0.15, 0.4)}>5 <Chip farbe="#cfd6de" text={ANDERE} /> → ENTHALTEN</Zeile>
        </div>
      )}
      {modus === "varianten" && varB > 0 && (
        <div style={{ position: "absolute", left: 20, right: 20, top: 625, opacity: c01(varB * 3) }}>
          <Zeile k={ausholen(s, B1 - 0.15, 0.4)}>5 <Chip farbe={FARBE.bsw} text="BSW" /> → ENTHALTEN</Zeile>
          <Zeile k={ausholen(s, B2 - 0.15, 0.4)}>5 <Chip farbe="#cfd6de" text={ANDERE} /> → SIEGMUND</Zeile>
        </div>
      )}
      <Svg>
        {modus === "stapel" && <g opacity={1 - flug}><Halbrund k={1} dy={-80} farbe={(z) => FARBE[z.partei]} /></g>}
        {halbK > 0 && (
          <g opacity={halbK}>
            <Halbrund k={1} g={G} dy={DY} farbe={(z) => FARBE[z.partei]}
              sichtbar={(z) => (z.partei === "bsw" || ANDERE_Q.includes(z) ? 1 : 0.35)} />
          </g>
        )}
        {punkte}
        {flieger}
                {modus === "varianten" && misch > 0 && <g transform="translate(540 700)"><Stempel s={s} ab={T.mischung + 0.4} text="NICHT BEWEISBAR" breite={600} dreh={-6} /></g>}
      </Svg>
      {STAPEL.map((st, si) => (
        <div key={si} style={{ position: "absolute", left: st.x - 125, width: 250, top: 1225, textAlign: "center", opacity: si === 3 ? enth : c01(flug * 3 - 1) }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 72, lineHeight: 1, color: st.farbe === "#e9e9e9" ? "#fff" : st.farbe }}>{st.n}</div>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 34, color: "#fff", letterSpacing: 1 }}>{st.name}</div>
        </div>
      ))}
      {modus === "stapel" && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g opacity={c01(sum34 * 2)}>
            <path d="M 285 1390 L 285 1420 L 765 1420 L 765 1390" stroke={GELB} strokeWidth={8} fill="none" />
            <text x={525} y={1478} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={50} fill={GELB}>ZUSAMMEN 34</text>
          </g>
        </svg>
      )}
      <Reaktion bild="a-2-nachdenklich-kinn-halten" s={s} ab={modus === "varianten" ? T.heikel : 999} bis={T.alle1 + 0.9} groesse={440} style={{ left: 600, top: 520 }} />
    </Buehne>
  );
};

/* ───────────── 10. AUSSAGEN: wer sagt was ───────────── */
type Karte = { wer: string; rolle: string; farbe: string; satz: string; ab: number; x: number; y: number; foto?: { datei: string; w: number; l: number; o: number }; credit?: string };
export const AussagenSzene: React.FC<{ s: number }> = ({ s }) => {
  const karten: Karte[] = [
    { wer: "MERZ", rolle: "Kanzler, CDU", farbe: FARBE.cdu, satz: "„Alle 15 haben Zieschang gewählt.“ Vermutung: BSW", ab: T.kandidatin - 0.05, x: 40, y: 230, foto: { datei: "foto-merz.jpg", w: 753, l: -186, o: -248 }, credit: "Foto: Dati Bendo/EU, CC BY 4.0" },
    { wer: "BSW", rolle: "Generalsekretär Ruhnert", farbe: FARBE.bsw, satz: "Verdacht „abenteuerlich“ – das BSW habe sich enthalten", ab: T.bsw6 - 0.1, x: 40, y: 520 },
    { wer: "SCHWERDTNER", rolle: "Linken-Chefin", farbe: FARBE.linke, satz: "Wirft der CDU vor: fünf Stimmen für Siegmund", ab: T.schwerdtner - 0.1, x: 40, y: 810, foto: { datei: "foto-schwerdtner.jpg", w: 516, l: -158, o: -150 }, credit: "Foto: Olaf Krostitz, CC BY-SA 4.0" },
    { wer: "SÖDER", rolle: "CSU-Chef", farbe: "#5aa0d8", satz: "Schließt CDU-Stimmen nicht aus, glaubt auch an BSW-Stimmen", ab: T.soeder - 0.1, x: 40, y: 1100, foto: { datei: "foto-soeder.jpg", w: 270, l: -34, o: -2 }, credit: "Foto: Mueller/MSC, CC BY 3.0 DE" },
  ];
  const AUF = 1.35;
  const grossListe: { kk: Karte; ab: number; bis: number; satz?: string }[] = [
    ...karten.map((kk) => ({ kk, ab: kk.ab, bis: kk.ab + AUF + 0.1 })),
    { kk: karten[0], ab: T.merz2 - 0.1, bis: T.infame + 1.0, satz: "Nennt den Vorwurf eine „infame Behauptung“" },
  ];
  const runter = lauf(s, T.soeder - 0.6, T.soeder + 0.2, 0, 1);
  return (
    <Buehne ueber={<>
      {grossListe.map((g, i) => {
        if (s < g.ab - 0.05 || s > g.bis + 0.3) return null;
        const k = ausholen(s, g.ab, 0.4), w = weg(s, g.bis, 0.3);
        const D = 680, f = D / 170;
        const infamK = g.satz ? ausholen(s, T.infame - 0.05, 0.35) : 0;
        return (
          <AbsoluteFill key={"g" + i} style={{ opacity: c01(k * 2) * (1 - w) }}>
            <AbsoluteFill style={{ background: "rgba(6,8,12,0.9)" }} />
            <div style={{ position: "absolute", left: (1080 - D) / 2, top: 200, width: D, height: D, borderRadius: D / 2, overflow: "hidden", background: g.kk.farbe, border: `10px solid ${g.kk.farbe}`, boxShadow: "0 30px 90px rgba(0,0,0,0.9)", transform: `scale(${0.8 + 0.2 * Math.min(1, k) + 0.04 * lauf(s, g.ab, g.bis, 0, 1)})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON_SCHRIFT, fontSize: 200, color: "#fff" }}>
              {g.kk.foto ? <Img src={staticFile(`${R}/${g.kk.foto.datei}`)} style={{ position: "absolute", width: g.kk.foto.w * f, left: g.kk.foto.l * f, top: g.kk.foto.o * f }} /> : g.kk.wer}
            </div>
            {infamK > 0 && (
              <div style={{ position: "absolute", left: 0, right: 0, top: 720, display: "flex", justifyContent: "center", opacity: c01(infamK * 2) }}>
                <div style={{ padding: "6px 40px", borderRadius: 16, background: GELB, fontFamily: ANTON_SCHRIFT, fontSize: 150, color: "#06080c", transform: `rotate(-6deg) scale(${1.6 - 0.6 * Math.min(1, infamK)})`, boxShadow: "0 20px 60px rgba(0,0,0,0.9)" }}>„INFAM“</div>
              </div>
            )}
            <div style={{ position: "absolute", left: 50, right: 50, top: 960, textAlign: "center", transform: `translateY(${30 * (1 - Math.min(1, k))}px)` }}>
              <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 96, color: "#fff", lineHeight: 1 }}>{g.kk.wer}</div>
              <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 36, color: g.kk.farbe === FARBE.cdu ? "#cfd6de" : g.kk.farbe, marginTop: 8 }}>{g.kk.rolle}</div>
              <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 62, color: "#fff", lineHeight: 1.15, marginTop: 26 }}>{g.satz ?? g.kk.satz}</div>
            </div>
            {g.kk.credit && <div style={{ position: "absolute", left: 0, right: 0, top: 925, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 20, color: "rgba(255,255,255,0.55)" }}>{g.kk.credit}</div>}
          </AbsoluteFill>
        );
      })}
    </>}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: `translateY(${-120 * runter}px)` }}>
        {karten.map((kk, i) => {
          const k = ausholen(s, kk.ab + AUF, 0.45);
          if (s < kk.ab + AUF - 0.05) return null;
          return (
            <div key={i} style={{ position: "absolute", left: kk.x, right: 40, top: kk.y, height: 250, display: "flex", gap: 24, alignItems: "center", padding: "0 30px", borderRadius: 24, background: "#12161d", border: `6px solid ${kk.farbe}`, boxShadow: `0 20px 50px rgba(0,0,0,0.8), 0 0 ${60 * (i === 2 ? c01((s - T.cdu3) / 0.3) * (1 - c01((s - (T.bsw7 - 0.1)) / 0.3)) : i === 1 ? c01((s - T.bsw7) / 0.3) : 0)}px ${kk.farbe}`, opacity: c01(k * 2), transform: `translateX(${-120 * (1 - k)}px)` }}>
              <div style={{ position: "relative", width: 180, height: 180, borderRadius: 90, overflow: "hidden", background: kk.farbe, border: `5px solid ${kk.farbe}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON_SCHRIFT, fontSize: 72, color: "#fff", flexShrink: 0 }}>
                {kk.foto ? <Img src={staticFile(`${R}/${kk.foto.datei}`)} style={{ position: "absolute", width: kk.foto.w, left: kk.foto.l + 5, top: kk.foto.o + 5 }} /> : kk.wer}
              </div>
              {kk.credit && <div style={{ position: "absolute", right: 16, bottom: 8, fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 18, color: "rgba(255,255,255,0.5)" }}>{kk.credit}</div>}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 56, color: "#fff", lineHeight: 1 }}>{kk.wer} <span style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 28, color: "rgba(255,255,255,0.6)" }}>{kk.rolle}</span></div>
                <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 40, color: "#e9edef", lineHeight: 1.18, marginTop: 10 }}>{kk.satz}</div>
              </div>
            </div>
          );
        })}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {(() => {
            const n = karten.reduce((a, kk) => a + c01((s - kk.ab - AUF) / 0.5), 0);
            const y = 230 + 125 + 290 * n;
            const sicht = 1 - c01((s - (T.soeder - 0.3)) / 0.3);
            const cduK = c01((s - T.cdu2) / 0.3) * (1 - c01((s - T.merz2) / 0.3));
            const bswK = c01((s - (T.vermutung - 0.1)) / 0.3) * (1 - c01((s - (T.bsw6 - 0.2)) / 0.3));
            const gross = ausholen(s, T.fuenf3 - 0.1, 0.4) * (1 - c01((s - T.merz2) / 0.3));
            if (sicht <= 0) return null;
            return (
              <g opacity={sicht}>
                {[0, 1, 2, 3, 4].map((i) => <Frage key={i} s={s} i={i} x={260 + i * (95 + 25 * gross)} y={y - 20} r={34 + 14 * gross} />)}
                {[0, 1, 2, 3, 4].map((i) => <circle key={"c" + i} cx={260 + i * (95 + 25 * gross)} cy={y - 20} r={44 + 14 * gross} fill="none" stroke={FARBE.cdu} strokeWidth={7} opacity={cduK} />)}
                {[0, 1, 2, 3, 4].map((i) => <circle key={"b" + i} cx={260 + i * 95} cy={y - 20} r={46} fill="none" stroke={FARBE.bsw} strokeWidth={8} opacity={bswK} />)}
                <text x={450} y={y - 80} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={48} fill={FARBE.cdu} opacity={cduK}>AUS DER CDU?</text>
                <text x={450} y={y - 80} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={48} fill={FARBE.bsw} opacity={bswK}>AUS DEM BSW?</text>
                <text x={450} y={y + 70} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={40} fill="#fff">DIE 5 STIMMEN</text>
              </g>
            );
          })()}
          {s > T.soeder + 0.2 && [0, 1, 2, 3, 4].map((i) => {
            const k = schwung(s, T.soeder + 0.25 + i * 0.07);
            const ring = i < 3 ? c01((s - T.cdu3) / 0.3) : c01((s - T.bsw7) / 0.3);
            return (
              <g key={"s" + i}>
                <Frage s={s} i={i} x={330 + i * 105} y={1395} r={32} k={k} />
                <circle cx={330 + i * 105} cy={1395} r={44} fill="none" stroke={i < 3 ? FARBE.cdu : FARBE.bsw} strokeWidth={8} opacity={ring} />
              </g>
            );
          })}
        </svg>
      </div>
      <Mitte top={1350}><Schild text="BEWEISE: KEINE" farbe={GELB} schrift={52} k={ausholen(s, T.soeder + 2.4, 0.4)} /></Mitte>
    </Buehne>
  );
};

/* ───────────── 11. SCHLUSS ───────────── */
export const GeheimSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const urne = ausholen(s, ab + 0.05, 0.45);
  const niemand = ausholen(s, T.beweisen - 0.05, 0.35);
  return (
    <Buehne zoom={lauf(s, ab, ab + 3, 1.0, 1.06)}>
      <Svg>
        <g transform="translate(540 780) scale(2.2)"><Urne k={urne} zu={1} /></g>
        {[0, 1, 2, 3, 4].map((i) => {
          const w = (i / 5) * Math.PI * 2 + s * 0.8;
          return <Frage key={i} s={s} i={i} x={540 + Math.cos(w) * 400} y={780 + Math.sin(w) * 330} k={schwung(s, ab + 0.2 + i * 0.08)} r={30} />;
        })}
      </Svg>
      <Mitte top={220}><Schild text="DIE WAHL WAR GEHEIM" farbe={GELB} schrift={66} k={urne} /></Mitte>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1180, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 92, lineHeight: 1.02, color: "#fff", opacity: c01(niemand * 2), transform: `scale(${0.8 + 0.2 * niemand})` }}>
        BEWEISEN KANN<br />ES <span style={{ color: GELB }}>NIEMAND</span>
      </div>
    </Buehne>
  );
};

export const SchlussSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const zoom = lauf(s, ab, ENDE, 1.0, 1.1, SANFT);
  const k = rein(s, ab, 0.3);
  const frage = ausholen(s, T.du - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, opacity: k }}>
        <Img src={staticFile("posen/a-22-taschenlampe-im-dunkeln.jpg")} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.9) 78%)" }} />
      <Svg>
        {[0, 1, 2, 3, 4].map((i) => {
          const p = ausholen(s, T.du + 0.4 + i * 0.12, 0.6);
          return <Frage key={i} s={s} i={i} x={mix(540, 300 + i * 120, Math.min(1, p))} y={mix(300, 1270 + (i % 2) * 40, Math.min(1, p))} r={40} k={p} />;
        })}
      </Svg>
      <Mitte top={220}><Schild text="ICH BLEIBE DRAN" farbe={GELB} schrift={70} k={ausholen(s, T.bleibe - 0.1, 0.4) * (1 - weg(s, T.du - 0.15, 0.2))} /></Mitte>
      <div style={{ position: "absolute", left: 40, right: 40, top: 170, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 84, lineHeight: 1.02, color: "#fff", opacity: c01(frage * 2), transform: `translateY(${-30 * (1 - frage)}px)` }}>
        WOHER KAMEN<br /><span style={{ color: GELB }}>DIE 5 STIMMEN?</span>
        <div style={{ fontSize: 58, marginTop: 14, color: "rgba(255,255,255,0.9)" }}>↓ SCHREIB'S IN DIE KOMMENTARE</div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── GENAU EIN COVER ───────────── */
export const CoverSiegmund: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#06080c", overflow: "hidden" }}>
    <RauerGrund ton="#0b0e14" />
    <Svg>
      <g transform="translate(0 330)">
        <g opacity={0.95}><Halbrund k={1} farbe={(z) => (z.partei === "afd" ? "#1f6fb0" : "#7d8790")} g={1.0} /></g>
      </g>
      {[0, 1, 2, 3, 4].map((i) => <Frage key={i} s={0} i={i} x={300 + i * 120} y={650} r={44} />)}
    </Svg>
    <Img src={staticFile("posen/a-9-lupe-nah-am-bildschirm.jpg")} style={{ position: "absolute", left: 250, top: 1320, width: 600, height: 600, objectFit: "cover", WebkitMaskImage: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 60%, transparent 100%)" }} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 110, textAlign: "center", fontFamily: ANTON_SCHRIFT, lineHeight: 1.0 }}>
      <div style={{ fontSize: 92, color: "#fff", letterSpacing: 2, WebkitTextStroke: "8px #000", paintOrder: "stroke" }}>AFD-MINISTERPRÄSIDENT</div>
      <div style={{ fontSize: 150, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke" }}>39 SITZE</div>
      <div style={{ fontSize: 150, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke" }}><span style={{ color: GELB }}>44</span> STIMMEN</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "8px 34px", borderRadius: 16, background: GELB, fontFamily: ANTON_SCHRIFT, fontSize: 92, color: "#06080c" }}>WOHER KAMEN DIE 5?</div>
    </div>
  </AbsoluteFill>
);
