import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { RauerGrund } from "../doku-bausteine";
import { NoirBegruessung } from "../intro-noir";
import { ausholen, c01, lauf, mix, NOIR_GRUEN, NOIR_ORANGE, NOIR_ROT, rein, SANFT, schwung, weg } from "../noir-buehne";
import { Stempel } from "../requisiten";
import { ANTON_SCHRIFT, TEXT_SCHRIFT, ZAHLEN_SCHRIFT } from "../stil";
import { Z } from "../reel13-zeiten";

// Reel 13 – WhatsApp „Ghost Pairing“ (Polizei Heidekreis 04.12. / Verden 08.12.2026).
// HELD: der achtstellige Kopplungscode „4827-1935“ + Leuchtkabel zum Geister-Handy der Täter.
// Zustände: tippt sich (Hook) → Kabel steckt → auf Fake-Seite eingetippt → Kabel hängt → Kabel reißt (Abmelden) → durchgestrichen „NIE“.
// Bildschirme sind nachgestellt (Kennzeichnung „NACHGESTELLT“), Belege echt.

export const R = "reel-ghost";
export const T = Z;
export const ENDE = Math.round((Z.dran + 1.4) * 100) / 100;
const f = (s: number) => Math.round(s * 30);

const GEIST = "#7ee8fa";
const WA = "#25d366";
const ZIFFERN = "48271935";
const NUMMER = "+49 176 •••• 4821";

/* ───────────── Bühne ───────────── */
const Buehne: React.FC<{ children: React.ReactNode; zoom?: number; ursprung?: string; ueber?: React.ReactNode }> = ({ children, zoom = 1, ursprung = "50% 45%", ueber }) => (
  <AbsoluteFill style={{ backgroundColor: "#04070a", overflow: "hidden" }}>
    <RauerGrund ton="#0a0f12" />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 45% at 50% 42%, rgba(126,232,250,0.10) 0%, rgba(0,0,0,0) 70%)" }} />
    <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: ursprung }}>{children}</AbsoluteFill>
    {ueber}
  </AbsoluteFill>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>
);

const Schild: React.FC<{ text: string; farbe?: string; schrift?: number; dunkel?: boolean; k?: number; style?: React.CSSProperties }> = ({ text, farbe = NOIR_ORANGE, schrift = 56, dunkel = true, k = 1, style }) => (
  <div style={{ position: "absolute", padding: "12px 30px", borderRadius: 14, background: farbe, fontFamily: ANTON_SCHRIFT, fontSize: schrift, letterSpacing: 2, color: dunkel ? "#05080a" : "#fff", boxShadow: "0 16px 40px rgba(0,0,0,0.8)", whiteSpace: "nowrap", opacity: c01(k * 2), transform: `scale(${0.6 + 0.4 * k})`, ...style }}>
    {text}
  </div>
);

const Mitte: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>{children}</div>
);

const Nachgestellt: React.FC<{ top?: number; right?: number }> = ({ top = 150, right = 40 }) => (
  <div style={{ position: "absolute", top, right, padding: "6px 14px", border: "2px solid rgba(255,255,255,0.5)", borderRadius: 8, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: "rgba(255,255,255,0.75)" }}>NACHGESTELLT</div>
);

/** Große Reaktion der Figur: Karte fliegt mit Schwung ins Bild und wieder hinaus */
const Reaktion: React.FC<{ bild: string; s: number; ab: number; bis: number; groesse?: number; style?: React.CSSProperties }> = ({ bild, s, ab, bis, groesse = 580, style }) => {
  if (s < ab - 0.05 || s > bis + 0.35) return null;
  const k = ausholen(s, ab, 0.45);
  const w = weg(s, bis, 0.3);
  return (
    <div style={{ position: "absolute", width: groesse, height: groesse, borderRadius: 44, overflow: "hidden", border: `10px solid ${NOIR_ORANGE}`, boxShadow: "0 30px 90px rgba(0,0,0,0.95)", opacity: c01(k * 2) * (1 - w), transform: `translate(${(1 - k) * 220 + w * 260}px, ${(1 - k) * 240}px) rotate(${3 + 6 * (1 - k)}deg) scale(${0.8 + 0.2 * k})`, ...style }}>
      <Img src={staticFile(`posen/${bild}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

const Funken: React.FC<{ x: number; y: number; s: number; ab: number; farbe?: string; g?: number }> = ({ x, y, s, ab, farbe = "#fff", g = 1 }) => {
  const k = lauf(s, ab, ab + 0.45, 0, 1);
  if (k <= 0 || k >= 1) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${g})`} opacity={1 - k}>
      {new Array(10).fill(0).map((_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.3;
        return <line key={i} x1={Math.cos(a) * 20 * k} y1={Math.sin(a) * 20 * k} x2={Math.cos(a) * (40 + 90 * k)} y2={Math.sin(a) * (40 + 90 * k)} stroke={i % 2 ? farbe : NOIR_ORANGE} strokeWidth={7} strokeLinecap="round" />;
      })}
      <circle r={30 * (1 - k) + 6} fill="#fff" />
    </g>
  );
};

/* ───────────── Held: der Code ───────────── */
const Chip: React.FC<{ n?: number; farbe?: string; durch?: number; glimmen?: number }> = ({ n = 8, farbe = GEIST, durch = 0, glimmen = 0 }) => (
  <g>
    <rect x={-412} y={-82} width={824} height={164} rx={30} fill="none" stroke={farbe} strokeWidth={26} opacity={0.2 * glimmen} />
    <rect x={-410} y={-80} width={820} height={160} rx={28} fill="#0b1013" stroke={farbe} strokeWidth={6} />
    {ZIFFERN.split("").map((z, i) => {
      const x = i < 4 ? -380 + i * 90 : 30 + (i - 4) * 90;
      const sicht = c01(n - i);
      return (
        <g key={i} opacity={sicht} transform={`translate(${x + 40} 0) scale(${0.6 + 0.4 * sicht})`}>
          <rect x={-40} y={-56} width={80} height={112} rx={14} fill="#15232a" stroke={farbe} strokeWidth={3} />
          <text y={28} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={80} fill="#f4fbff">{z}</text>
        </g>
      );
    })}
    <rect x={-14} y={-5} width={28} height={10} rx={4} fill={farbe} opacity={c01(n - 3.5)} />
    {durch > 0 && <line x1={-440} y1={50} x2={-440 + 880 * durch} y2={50 - 100 * durch} stroke={NOIR_ROT} strokeWidth={20} strokeLinecap="round" />}
  </g>
);

const Kabel: React.FC<{ s: number; d: string; k: number; farbe?: string; dicke?: number }> = ({ s, d, k, farbe = GEIST, dicke = 1 }) =>
  k <= 0 ? null : (
    <g>
      <path d={d} pathLength={1} fill="none" stroke={farbe} strokeWidth={28 * dicke} opacity={0.18} strokeDasharray={`${k} 1`} strokeLinecap="round" />
      <path d={d} pathLength={1} fill="none" stroke={farbe} strokeWidth={9 * dicke} strokeDasharray={`${k} 1`} strokeLinecap="round" />
      {k >= 1 && <path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={6 * dicke} strokeDasharray="0.012 0.06" strokeDashoffset={-s * 0.35} strokeLinecap="round" />}
    </g>
  );

/* ───────────── Telefone ───────────── */
const Telefon: React.FC<{ id: string; x: number; y: number; g?: number; geist?: boolean; rand?: string; k?: number; flacker?: number; children?: React.ReactNode }> = ({ id, x, y, g = 1, geist = false, rand, k = 1, flacker = 0, children }) => {
  const r = rand ?? (geist ? GEIST : "#3a3f4a");
  return (
    <g transform={`translate(${x} ${y}) scale(${g * (0.85 + 0.15 * k)})`} opacity={c01(k * 2) * (geist ? 0.82 + 0.18 * flacker : 1)}>
      <defs>
        <clipPath id={`clip-${id}`}><rect x={-200} y={-410} width={400} height={820} rx={40} /></clipPath>
      </defs>
      {geist && <rect x={-236} y={-456} width={472} height={912} rx={70} fill="none" stroke={GEIST} strokeWidth={24} opacity={0.15} />}
      <rect x={-222} y={-442} width={444} height={884} rx={60} fill={geist ? "#071216" : "#0e0f14"} stroke={r} strokeWidth={8} strokeDasharray={geist ? "22 12" : undefined} />
      <g clipPath={`url(#clip-${id})`}>
        <rect x={-200} y={-410} width={400} height={820} fill={geist ? "#06161b" : "#0b141a"} />
        {children}
        {geist && new Array(28).fill(0).map((_, i) => <rect key={i} x={-200} y={-410 + i * 30} width={400} height={3} fill={GEIST} opacity={0.08} />)}
      </g>
      <rect x={-56} y={-428} width={112} height={26} rx={13} fill="#050507" />
    </g>
  );
};

const Kopf: React.FC<{ titel: string; unter?: string; farbe?: string; punkte?: number }> = ({ titel, unter, farbe = "#6b7c85", punkte = 0 }) => (
  <g>
    <rect x={-200} y={-410} width={400} height={96} fill="#1f2c34" />
    <circle cx={-148} cy={-360} r={28} fill={farbe} />
    <text x={-148} y={-350} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={28} fill="#fff">{titel[0]}</text>
    <text x={-106} y={unter ? -366 : -350} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={28} fill="#e9edef">{titel}</text>
    {unter && <text x={-106} y={-336} fontFamily={TEXT_SCHRIFT} fontSize={20} fill="#8696a0">{unter}</text>}
    <g transform={`translate(176 -360) scale(${1 + 0.6 * punkte})`}>
      {[-14, 0, 14].map((dy) => <circle key={dy} cy={dy} r={4.5} fill={punkte > 0 ? NOIR_ORANGE : "#aebac1"} />)}
    </g>
  </g>
);

const Blase: React.FC<{ y: number; zeilen: string[]; eigen?: boolean; k?: number; farbe?: string; rand?: string; schrift?: number }> = ({ y, zeilen, eigen = false, k = 1, farbe, rand, schrift = 26 }) => {
  if (k <= 0) return null;
  const w = Math.min(360, Math.max(...zeilen.map((z) => z.length)) * schrift * 0.52 + 40);
  const h = zeilen.length * (schrift + 8) + 26;
  const x = eigen ? 186 - w : -186;
  return (
    <g opacity={c01(k * 2)} transform={`translate(${eigen ? 186 : -186} ${y}) scale(${0.7 + 0.3 * k}) translate(${eigen ? -186 : 186} ${-y})`}>
      <rect x={x} y={y} width={w} height={h} rx={18} fill={farbe ?? (eigen ? "#005c4b" : "#202c33")} stroke={rand} strokeWidth={rand ? 4 : 0} />
      {zeilen.map((z, i) => <text key={i} x={x + 20} y={y + 20 + schrift * 0.8 + i * (schrift + 8)} fontFamily={TEXT_SCHRIFT} fontSize={schrift} fill="#e9edef">{z}</text>)}
    </g>
  );
};

const ChatListe: React.FC<{ namen?: string[]; geist?: boolean }> = ({ namen = ["Mama", "Lena", "Chefin", "Fußball-Gruppe"], geist }) => (
  <g>
    <rect x={-200} y={-410} width={400} height={96} fill="#1f2c34" />
    <text x={-170} y={-348} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={34} fill={geist ? GEIST : WA}>WhatsApp</text>
    {namen.map((n, i) => (
      <g key={n} transform={`translate(0 ${-270 + i * 110})`}>
        <circle cx={-146} cy={0} r={36} fill={["#7c5c9e", "#3d7d6e", "#9e6a3d", "#4a6a9e"][i % 4]} opacity={geist ? 0.6 : 1} />
        <text x={-92} y={-6} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={28} fill="#e9edef">{n}</text>
        <rect x={-92} y={14} width={200 - i * 22} height={14} rx={7} fill="#3b4a54" />
      </g>
    ))}
  </g>
);

const Tippen: React.FC<{ x: number; y: number; s: number; ab: number }> = ({ x, y, s, ab }) => {
  if (s < ab - 0.25 || s > ab + 0.8) return null;
  const k = lauf(s, ab, ab + 0.5, 0, 1);
  const da = rein(s, ab - 0.25, 0.25);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={30 + 50 * k} fill="none" stroke="#fff" strokeWidth={5} opacity={(1 - k) * 0.9 * (s >= ab ? 1 : 0)} />
      <circle r={26} fill="#fff" opacity={0.75 * da * (1 - weg(s, ab + 0.5, 0.3))} />
    </g>
  );
};

/** Ort mit Stecknadel (HTML) */
const Ort: React.FC<{ s: number; ab: number; textAb: number; name: string; top?: number }> = ({ s, ab, textAb, name, top = 170 }) => {
  const k = schwung(s, ab);
  const n = Math.floor(lauf(s, textAb, textAb + 0.45, 0, name.length, (x) => x));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: c01(k * 2) }}>
      <svg width={70} height={92} viewBox="-35 -86 70 92" style={{ transform: `translateY(${-60 * (1 - Math.min(1, k))}px)` }}>
        <path d="M0 0 C-10 -24 -32 -40 -32 -58 A32 32 0 1 1 32 -58 C32 -40 10 -24 0 0 Z" fill={NOIR_ROT} stroke="#000" strokeWidth={3} />
        <circle cy={-58} r={12} fill="#fff" />
      </svg>
      <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 68, letterSpacing: 3, color: "#fff", minWidth: 40 }}>{name.slice(0, Math.max(0, n)) || " "}</div>
    </div>
  );
};

/* ───────────── 1. HOOK ───────────── */
export const HookSzene: React.FC<{ s: number }> = ({ s }) => {
  const n = lauf(s, 0.02, 1.1, 0, 8, (x) => x);
  const geistK = rein(s, T.fremdes - 0.1, 0.4);
  const kabelK = lauf(s, T.handy1, T.whatsapp1 + 0.1, 0, 1);
  const verbunden = lauf(s, T.whatsapp1, T.whatsapp1 + 0.27, 0, 1) * (1 - lauf(s, T.wie1 - 0.3, T.wie1 - 0.03, 0, 1));
  const blitz = s > T.whatsapp1 && s < T.whatsapp1 + 0.35 ? 1 - (s - T.whatsapp1) / 0.35 : 0;
  const frageK = ausholen(s, T.wie1, 0.45);
  const dunkel = lauf(s, T.wie1 - 0.1, T.wie1 + 0.3, 0, 0.6);
  const glimm = s > T.code1 ? 0.6 + 0.4 * Math.sin((s - T.code1) * 10) : 0;
  return (
    <Buehne zoom={lauf(s, 0, T.willkommen, 1.0, 1.03) + lauf(s, 0, 0.55, 0.16, 0)} ursprung="50% 18%">
      <Svg>
        <Kabel s={s} k={kabelK} d="M 720 375 C 720 300, 540 335, 540 278 M 540 278 C 540 335, 360 300, 360 375" />
        <Telefon id="hook-ich" x={290} y={850} g={1.05} rand={kabelK >= 1 ? GEIST : undefined} flacker={blitz}>
          <ChatListe />
          <rect x={-200} y={-410} width={400} height={820} fill={GEIST} opacity={blitz * 0.5} />
        </Telefon>
        <Telefon id="hook-geist" x={790} y={850} g={1.05} geist k={geistK} flacker={Math.sin(s * 23) > 0.6 ? 1 : 0}>
          <g opacity={c01(verbunden * 3 + (s > T.wie1 ? 1 : 0))}><ChatListe geist /></g>
          <text y={30} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={60} fill={GEIST} opacity={s > T.whatsapp1 ? 0 : 1}>FREMD</text>
        </Telefon>
        <g transform={`translate(540 215) scale(${0.74 * (s > T.code1 ? 1 + 0.06 * Math.sin((s - T.code1) * 10) : 1)})`}>
          <Chip n={n} farbe={s > T.code1 ? NOIR_ORANGE : GEIST} glimmen={glimm} />
        </g>
        {verbunden > 0 && (
          <g transform={`translate(540 850) scale(${0.8 + 0.2 * verbunden})`} opacity={verbunden}>
            <rect x={-160} y={-34} width={320} height={68} rx={34} fill={GEIST} />
            <text y={16} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={42} fill="#04070a" letterSpacing={2}>VERKNÜPFT</text>
          </g>
        )}
      </Svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,1) 70%)", opacity: dunkel }} />
      <Reaktion bild="a-9-lupe-nah-am-bildschirm" s={s} ab={T.wie1} bis={99} groesse={520} style={{ left: 500, top: 830 }} />
      <div style={{ position: "absolute", left: 50, width: 440, top: 1110, fontFamily: ANTON_SCHRIFT, fontSize: 80, lineHeight: 1.0, color: "#fff", opacity: c01(frageK * 2), transform: `translateX(${-40 * (1 - frageK)}px)`, textShadow: "0 6px 20px #000" }}>
        WIE KOMMEN<br />SIE AN DEN<br /><span style={{ color: NOIR_ORANGE }}>CODE?</span>
      </div>
    </Buehne>
  );
};

/* ───────────── 2. BEGRÜSSUNG ───────────── */
export const Begruessung: React.FC = () => (
  <Sequence from={f(T.willkommen)} durationInFrames={f(T.fall - 0.15) - f(T.willkommen)} layout="none">
    <NoirBegruessung nameAb={T.name - T.willkommen} ende={T.fall - 0.15 - T.willkommen} bild="figur/intro-noir.jpg" />
  </Sequence>
);

/* ───────────── 3. FALL OSTERHOLZ ───────────── */
const Kapuze: React.FC<{ x: number; y: number; g?: number }> = ({ x, y, g = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${g})`}>
    <path d="M-90 120 C-90 20 -70 -70 0 -90 C70 -70 90 20 90 120 Z" fill="#0a1418" stroke={GEIST} strokeWidth={4} opacity={0.95} />
    <ellipse cx={0} cy={-10} rx={46} ry={54} fill="#020405" />
    <circle cx={-16} cy={-14} r={6} fill={GEIST} /><circle cx={16} cy={-14} r={6} fill={GEIST} />
  </g>
);

export const FallSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const kapK = rein(s, T.unbekannte, 0.5);
  const uebK = rein(s, T.konto1, 0.3);
  const glitch = s > T.konto1 && s < T.konto1 + 0.4 ? Math.sin(s * 90) * 12 : 0;
  const chefK = rein(s, T.schreiben1, 0.45);
  const flug = lauf(s, T.schreiben1, T.schreiben1 + 0.6, 0, 1);
  const geldFlug = lauf(s, T.ueberweist, T.ueberweist + 0.8, 0, 1);
  const betragK = ausholen(s, T.dreistelligen - 0.05, 0.45);
  const linksX = mix(540, 285, chefK);
  const g = mix(1.3, 1.06, chefK);
  const y = mix(830, 800, chefK);
  const kap = kapK * (1 - chefK);
  return (
    <Buehne zoom={lauf(s, ab, ab + 6, 1.0, 1.04)}>
      <Ort s={s} ab={T.fall} textAb={T.osterholz - 0.1} name="LANDKREIS OSTERHOLZ" top={140} />
      <Svg>
        <g opacity={kap}>
          <g transform={`translate(${-260 * (1 - kapK)} 0)`}><Kapuze x={185} y={760} g={1.5} /></g>
          <g transform={`translate(${260 * (1 - kapK)} 0)`}><Kapuze x={900} y={860} g={1.3} /></g>
        </g>
        <Telefon id="fall-ma" x={linksX + glitch} y={y} g={g} rand={uebK > 0 ? GEIST : undefined}>
          <Kopf titel="WhatsApp" unter="Konto: Mitarbeiterin" farbe="#3d7d6e" />
          <ChatListe namen={["Chefin", "Team Küche", "Mama"]} />
          <rect x={-200} y={-410} width={400} height={820} fill={GEIST} opacity={uebK * 0.16} />
          {uebK > 0 && <text y={300} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={58} fill={GEIST} opacity={uebK}>ÜBERNOMMEN</text>}
          <g opacity={rein(s, T.mitarbeiterin, 0.3)}>
            <rect x={-180} y={140} width={360} height={84} rx={16} fill="#f4f1ea" />
            <text y={178} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={36} fill="#04070a">MITARBEITERIN</text>
            <text y={210} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={24} fill="#555" opacity={rein(s, T.gastronomie, 0.3)}>Gastronomie</text>
          </g>
        </Telefon>
        {chefK > 0 && (
          <Telefon id="fall-chefin" x={795} y={800} g={1.06} k={chefK}>
            <Kopf titel="Mitarbeiterin" unter="online" farbe="#3d7d6e" />
            <Blase y={-290} zeilen={["Hi! Mir ist was", "Blödes passiert…"]} k={ausholen(s, T.chefin1, 0.35)} schrift={28} />
            <Blase y={-160} zeilen={["Kannst du mir", "schnell Geld schicken?", "Erklär's dir später."]} k={ausholen(s, T.erfundenen - 0.1, 0.35)} schrift={28} />
            <Blase y={60} eigen zeilen={["Okay, ist raus."]} k={ausholen(s, T.ueberweist, 0.35)} schrift={28} />
            <g opacity={rein(s, T.chefin1, 0.3)}>
              <rect x={-120} y={150} width={240} height={70} rx={16} fill="#f4f1ea" />
              <text y={198} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={40} fill="#04070a">CHEFIN</text>
            </g>
          </Telefon>
        )}
        {flug > 0 && flug < 1 && (
          <g transform={`translate(${mix(420, 680, flug)} ${560 - Math.sin(flug * Math.PI) * 140})`}>
            <rect x={-50} y={-30} width={100} height={60} rx={14} fill="#202c33" stroke={GEIST} strokeWidth={4} />
          </g>
        )}
        {geldFlug > 0 && geldFlug < 1 && (
          <g transform={`translate(${mix(795, 120, geldFlug)} ${mix(780, 260, geldFlug) - Math.sin(geldFlug * Math.PI) * 200}) rotate(${geldFlug * 30}) scale(1.4)`}>
            <rect x={-70} y={-40} width={140} height={80} rx={10} fill="#3c7a3a" stroke="#cfe8c8" strokeWidth={4} />
            <text y={20} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={52} fill="#e8f5e3">€</text>
          </g>
        )}
        <g transform="translate(795 620)"><Stempel s={s} ab={T.erfundenen + 0.25} text="ERFUNDEN" breite={400} dreh={-8} /></g>
      </Svg>
      <Mitte top={1300}>
        <Schild text="HOHER DREISTELLIGER BETRAG" farbe={NOIR_ROT} dunkel={false} schrift={56} k={betragK} />
      </Mitte>
    </Buehne>
  );
};

/* ───────────── 5. CHAT: Nachricht vom bekannten Kontakt ───────────── */
export const ChatSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = schwung(s, ab);
  const tagK = ausholen(s, T.bekannten, 0.45);
  return (
    <Buehne zoom={lauf(s, ab, ab + 2.4, 1.0, 1.05)}>
      <Nachgestellt />
      <Svg>
        <Telefon id="chat" x={540} y={850} g={1.3} k={Math.min(1, k)}>
          <Kopf titel="Lena" unter="online" farbe="#3d7d6e" />
          <Blase y={-280} zeilen={["Hey du! Kurze Frage :)"]} k={ausholen(s, T.nachricht, 0.35)} />
        </Telefon>
        {tagK > 0 && <path d="M 250 240 C 230 270, 250 300, 300 320" stroke={NOIR_ORANGE} strokeWidth={8} fill="none" opacity={tagK} />}
      </Svg>
      <div style={{ position: "absolute", left: 50, top: 140 }}>
        <Schild text="ABSENDER: BEKANNT" farbe={NOIR_ORANGE} schrift={54} k={tagK} style={{ position: "relative" }} />
      </div>
    </Buehne>
  );
};

/* ───────────── 7. FAKE-SEITE ───────────── */
const FakeWebseite: React.FC<{ s: number; nummerAb: number; modalAb: number; code?: number; bestaetigt?: number }> = ({ s, nummerAb, modalAb, code = 0, bestaetigt = 0 }) => {
  const n = Math.floor(lauf(s, nummerAb, nummerAb + 1.0, 0, NUMMER.length, (x) => x));
  const modal = rein(s, modalAb, 0.3);
  return (
    <g>
      <rect x={-200} y={-410} width={400} height={820} fill="#f2efe8" />
      <rect x={-200} y={-410} width={400} height={80} fill="#dcd6ca" />
      <rect x={-184} y={-392} width={368} height={44} rx={22} fill="#fff" stroke={NOIR_ROT} strokeWidth={3} />
      <text x={-166} y={-362} fontFamily={TEXT_SCHRIFT} fontSize={19} fill="#b32020">malwettbewerb-voting.info</text>
      <text x={0} y={-282} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={30} fill="#2a2a33">Kinder-Malwettbewerb</text>
      <text x={0} y={-246} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={22} fill="#555">Stimme jetzt ab!</text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${i % 2 ? 92 : -92} ${-140 + Math.floor(i / 2) * 170})`}>
          <rect x={-80} y={-70} width={160} height={140} rx={12} fill={["#e8c9a0", "#b9d3c4", "#c9c1e0", "#e7b8b8"][i]} stroke={i === 2 ? NOIR_ORANGE : "none"} strokeWidth={5} />
          <circle cx={-20} cy={-10} r={26} fill="rgba(0,0,0,0.12)" /><path d="M-60 50 L-10 0 L30 40 L60 10" stroke="rgba(0,0,0,0.25)" strokeWidth={6} fill="none" />
          <text x={56} y={-44} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={22} fill="#333">{i + 5}</text>
        </g>
      ))}
      <rect x={-160} y={200} width={320} height={64} rx={32} fill="#2f7d4f" />
      <text y={242} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={26} fill="#fff">Für Bild 7 abstimmen</text>
      {modal > 0 && (
        <g opacity={modal}>
          <rect x={-200} y={-410} width={400} height={820} fill="#000" opacity={0.45} />
          <g transform={`translate(0 ${30 * (1 - modal)})`}>
            <rect x={-180} y={-150} width={360} height={code > 0 ? 410 : 300} rx={22} fill="#fff" />
            <text y={-100} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={26} fill="#222">Bitte bestätige</text>
            <text y={-68} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={26} fill="#222">deine Nummer</text>
            <rect x={-150} y={-36} width={300} height={66} rx={12} fill="#f6f6f6" stroke={NOIR_ORANGE} strokeWidth={4} />
            <text x={-134} y={8} fontFamily={ZAHLEN_SCHRIFT} fontSize={28} fill="#111">{NUMMER.slice(0, n)}{Math.floor(s * 3) % 2 && n < NUMMER.length ? "|" : ""}</text>
            <rect x={-150} y={56} width={300} height={56} rx={28} fill={bestaetigt > 0 ? NOIR_ORANGE : "#2f7d4f"} />
            <text y={94} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={24} fill="#fff">{bestaetigt > 0 ? "Bestätigt" : "Weiter"}</text>
            {code > 0 && (
              <g opacity={code}>
                <text y={152} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={20} fill="#444">Code eingeben:</text>
                <rect x={-150} y={168} width={300} height={66} rx={12} fill="#f6f6f6" stroke={GEIST} strokeWidth={4} />
                <text y={214} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={34} fill="#111" letterSpacing={2}>4827-1935</text>
              </g>
            )}
          </g>
        </g>
      )}
    </g>
  );
};

export const FakeSeiteSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const seite = s >= T.gefaelschte;
  return (
    <Buehne zoom={lauf(s, ab, T.undJetzt, 1.0, 1.05)} ursprung="50% 55%">
      <Nachgestellt />
      <Svg>
        <Telefon id="fake" x={540} y={850} g={1.3}>
          {!seite ? (
            <g>
              <Kopf titel="Lena" unter="online" farbe="#3d7d6e" />
              <Blase y={-280} zeilen={["Hey du! Kurze Frage :)"]} />
              <Blase y={-190} zeilen={["Bitte stimm kurz für", "meine Nichte ab!"]} />
              <g transform="translate(0 -40)">
                <rect x={-186} y={0} width={330} height={96} rx={16} fill="#202c33" />
                <rect x={-186} y={0} width={8} height={96} fill={WA} />
                <text x={-164} y={40} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={22} fill="#e9edef">Malwettbewerb 2026</text>
                <text x={-164} y={72} fontFamily={TEXT_SCHRIFT} fontSize={20} fill="#53bdeb">malwettbewerb-voting.info</text>
              </g>
              <Tippen x={-20} y={8} s={s} ab={T.link} />
            </g>
          ) : (
            <g opacity={rein(s, T.gefaelschte, 0.25)}><FakeWebseite s={s} nummerAb={T.telefonnummer - 0.1} modalAb={T.dort} /></g>
          )}
        </Telefon>
        <g transform="translate(780 270)"><Stempel s={s} ab={T.gefaelschte + 0.2} text="GEFÄLSCHT" breite={400} dreh={-8} /></g>
      </Svg>
    </Buehne>
  );
};

/* ───────────── 8. DER TRICK: im Hintergrund startet die echte Verknüpfung ───────────── */
const GeistBildschirm: React.FC<{ s: number; nummerAb: number; codeAb?: number; verbundenAb?: number }> = ({ s, nummerAb, codeAb = 9999, verbundenAb = 9999 }) => {
  const n = Math.floor(lauf(s, nummerAb, nummerAb + 0.7, 0, NUMMER.length, (x) => x));
  const code = rein(s, codeAb, 0.3);
  const ok = rein(s, verbundenAb, 0.3);
  return (
    <g>
      <rect x={-200} y={-410} width={400} height={96} fill="#10262c" />
      <text x={-176} y={-350} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={26} fill={GEIST}>Gerät verknüpfen</text>
      <text x={0} y={-230} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={22} fill="#b9d8de">Mit Telefonnummer</text>
      <text x={0} y={-200} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={22} fill="#b9d8de">verknüpfen</text>
      <rect x={-170} y={-160} width={340} height={66} rx={12} fill="#0c1b20" stroke={GEIST} strokeWidth={3} />
      <text x={-152} y={-116} fontFamily={ZAHLEN_SCHRIFT} fontSize={28} fill="#e9fbff">{NUMMER.slice(0, n)}</text>
      {code > 0 && (
        <g opacity={code * (1 - ok)}>
          <text y={-20} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={22} fill="#b9d8de">Code auf dem Handy eingeben:</text>
          <text y={50} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={56} fill="#fff" letterSpacing={3}>4827-1935</text>
        </g>
      )}
      {ok > 0 && (
        <g opacity={ok}>
          <circle cy={20} r={70} fill={GEIST} />
          <path d="M-32 20 L-8 46 L36 -8" stroke="#04070a" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text y={140} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={28} fill={GEIST}>Verknüpft</text>
        </g>
      )}
      {code <= 0 && s > nummerAb + 0.8 && <circle cy={20} r={40} fill="none" stroke={GEIST} strokeWidth={8} strokeDasharray="60 200" transform={`rotate(${s * 400} 0 20)`} />}
    </g>
  );
};

export const TrickSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const trickK = ausholen(s, T.trick - 0.05, 0.45);
  const hint = rein(s, T.hintergrund, 0.5);
  const vor = rein(s, T.trick, 0.4);
  const geistX = mix(mix(1300, 1010, vor), 795, hint);
  const kopie = lauf(s, T.starten, T.starten + 0.6, 0, 1);
  const logoK = ausholen(s, T.echte - 0.05, 0.4);
  const ichX = mix(540, 285, hint);
  return (
    <Buehne>
      <Nachgestellt />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 45%, rgba(4,18,22,0.9) 55%)", opacity: hint }} />
      <div style={{ position: "absolute", left: 560, right: 20, top: 1305, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 54, color: GEIST, letterSpacing: 3, opacity: hint }}>IM HINTERGRUND</div>
      <div style={{ position: "absolute", left: 45, width: 480, top: 1305, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 54, color: "#fff", letterSpacing: 3, opacity: hint }}>DU</div>
      <Svg>
        <Telefon id="trick-ich" x={ichX} y={820} g={mix(1.22, 1.06, hint)}>
          <FakeWebseite s={s} nummerAb={-10} modalAb={-10} />
        </Telefon>
        {hint > 0 && (
          <Telefon id="trick-geist" x={geistX} y={820} g={1.06} geist flacker={Math.sin(s * 19) > 0.7 ? 1 : 0}>
            <GeistBildschirm s={s} nummerAb={T.starten + 0.3} />
          </Telefon>
        )}
        {kopie > 0 && kopie < 1 && (
          <g transform={`translate(${mix(285, 795, kopie)} ${mix(830, 720, kopie) - Math.sin(kopie * Math.PI) * 160})`}>
            <rect x={-150} y={-30} width={300} height={60} rx={14} fill={NOIR_ORANGE} />
            <text y={12} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={28} fill="#04070a">{NUMMER}</text>
          </g>
        )}
        {logoK > 0 && (
          <g transform={`translate(795 215) scale(${0.6 + 0.4 * logoK})`} opacity={c01(logoK * 2)}>
            <rect x={-190} y={-70} width={380} height={140} rx={24} fill="#fbf6ee" />
            <image href={staticFile(`${R}/whatsapp-logo.png`)} x={-165} y={-60} width={330} height={121} />
          </g>
        )}
        <g transform="translate(795 335)"><Stempel s={s} ab={T.echte + 0.15} text="ECHTE FUNKTION" farbe={WA} breite={440} dreh={-5} /></g>
      </Svg>
      <Mitte top={110}>
        <Schild text="DER TRICK" schrift={96} k={trickK * (1 - weg(s, T.hintergrund - 0.1, 0.25))} />
      </Mitte>
      <div style={{ position: "absolute", left: 560, right: 20, top: 1380, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 38, color: "#cfeff5", opacity: rein(s, T.geraeteverknuepfung, 0.3) }}>Geräteverknüpfung gestartet</div>
    </Buehne>
  );
};

/* ───────────── 10. HÖHEPUNKT: Code in WhatsApp eingeben → Kabel hängt ───────────── */
const WaCodeDialog: React.FC<{ s: number; tippAb: number; bestAb: number }> = ({ s, tippAb, bestAb }) => {
  const n = Math.floor(lauf(s, tippAb, tippAb + 0.6, 0, 8, (x) => x));
  const code = "4827-1935";
  const zeig = code.slice(0, n + (n > 4 ? 1 : 0));
  const best = rein(s, bestAb, 0.2);
  const fakeWeg = lauf(s, tippAb - 0.35, tippAb - 0.05, 0, 1);
  return (
    <g>
      {fakeWeg < 1 && (
        <g transform={`translate(${-420 * fakeWeg} 0)`}>
          <rect x={-200} y={-410} width={400} height={820} fill="#f2efe8" />
          <rect x={-186} y={-396} width={372} height={46} rx={23} fill="#fff" stroke={NOIR_ROT} strokeWidth={3} />
          <text x={-170} y={-364} fontFamily={TEXT_SCHRIFT} fontSize={20} fill="#b32020">abstimmung-jetzt.info</text>
          <text y={-230} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={30} fill="#222">Dein Code:</text>
          <rect x={-170} y={-200} width={340} height={96} rx={16} fill="#fff" stroke={NOIR_ORANGE} strokeWidth={5} />
          <text y={-136} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={50} fill="#111">4827-1935</text>
          <text y={-40} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={24} fill="#444">Jetzt in WhatsApp</text>
          <text y={-8} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={24} fill="#444">eingeben, um abzustimmen</text>
        </g>
      )}
      <g transform={`translate(${420 * (1 - fakeWeg)} 0)`}>
      <rect x={-200} y={-410} width={400} height={96} fill="#1f2c34" />
      <text x={-176} y={-350} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={30} fill={WA}>WhatsApp</text>
      <rect x={-186} y={-280} width={372} height={480} rx={24} fill="#1f2c34" />
      <text y={-216} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={30} fill="#e9edef">Neues Gerät</text>
      <text y={-178} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={30} fill="#e9edef">verknüpfen</text>
      <text y={-128} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={22} fill="#8696a0">Code eingeben, der auf dem</text>
      <text y={-100} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={22} fill="#8696a0">anderen Gerät angezeigt wird</text>
      <rect x={-160} y={-70} width={320} height={80} rx={14} fill="#0b141a" stroke={n > 0 ? NOIR_ORANGE : "#3b4a54"} strokeWidth={4} />
      <text y={-16} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={44} fill="#fff" letterSpacing={2}>{zeig}</text>
      <rect x={-150} y={60} width={300} height={74} rx={37} fill={best > 0 ? NOIR_ORANGE : WA} />
      <text y={108} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={28} fill="#04070a">{best > 0 ? "Bestätigt" : "Bestätigen"}</text>
      </g>
    </g>
  );
};

export const CodeSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const flug = lauf(s, T.gibst + 0.05, T.gibst + 0.55, 0, 1);
  const kabelK = lauf(s, T.haengt, T.haengt + 0.45, 0, 1);
  const leucht = rein(s, T.handy2, 0.3);
  const alarm = ausholen(s, T.konto3 - 0.05, 0.4);
  const ruck = s > T.haengt + 0.4 && s < T.haengt + 0.75 ? Math.sin(s * 80) * 8 : 0;
  const zoom = lauf(s, ab, T.haengt, 1.0, 1.02) + lauf(s, T.haengt, T.haengt + 0.5, 0, 0.04);
  return (
    <Buehne zoom={zoom} ursprung="50% 42%" ueber={<>
      <Nachgestellt />
      <Mitte top={1340}><Schild text="FREMDES HANDY AN DEINEM KONTO" farbe={NOIR_ROT} dunkel={false} schrift={60} k={alarm} /></Mitte>
    </>}>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 45%, rgba(4,18,22,0.9) 55%)" }} />
      <Svg>
        <Telefon id="code-ich" x={285 + ruck} y={830} g={1.06} rand={kabelK >= 1 ? GEIST : undefined}>
          <WaCodeDialog s={s} tippAb={T.gibst + 0.55} bestAb={T.bestaetigst + 0.15} />
          <Tippen x={0} y={97} s={s} ab={T.bestaetigst + 0.05} />
          <rect x={-200} y={-410} width={400} height={820} fill={GEIST} opacity={kabelK >= 1 ? 0.12 : 0} />
        </Telefon>
        <Telefon id="code-geist" x={795} y={830} g={1.06} geist flacker={leucht}>
          <GeistBildschirm s={s} nummerAb={-10} codeAb={ab - 0.5} verbundenAb={T.handy2} />
        </Telefon>
        <g transform={`translate(285 ${mix(685, 798, flug)}) scale(${mix(0.42, 0.38, flug)})`} opacity={flug > 0 && flug < 1 ? 1 : 0}>
          <Chip farbe={NOIR_ORANGE} glimmen={1 - flug} />
        </g>
        <g>
          <Kabel s={s} k={kabelK} dicke={1.6} d="M 795 365 C 795 110, 285 110, 285 365" />
        </g>
        <Funken x={795} y={365} s={s} ab={T.haengt - 0.05} farbe={GEIST} g={1.6} />
        <Funken x={285} y={365} s={s} ab={T.haengt + 0.4} farbe={GEIST} g={1.6} />
      </Svg>
    </Buehne>
  );
};

/* ───────────── 11. DAS GEMEINE: läuft normal weiter ───────────── */
export const GemeinSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const gemK = ausholen(s, T.gemeine - 0.05, 0.45);
  const okK = ausholen(s, T.normal - 0.05, 0.45);
  const lesK = ausholen(s, T.lesen - 0.05, 0.35);
  const raus = ausholen(s, T.schreiben2, 0.3);
  const nameK = ausholen(s, T.namen - 0.05, 0.4);
  return (
    <Buehne zoom={lauf(s, ab, T.rotenburg, 1.0, 1.04)} ueber={<>
      <Mitte top={110}><Schild text="DAS GEMEINE" schrift={84} k={gemK * (1 - weg(s, T.lesen - 0.2, 0.25))} /></Mitte>
      <div style={{ position: "absolute", left: 560, right: 20, top: 120, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 64, color: GEIST, letterSpacing: 2, opacity: rein(s, T.lesen + 0.1, 0.3) }}>LIEST MIT</div>
      <div style={{ position: "absolute", left: 0, width: 570, top: 1330, display: "flex", justifyContent: "center" }}>
        <Schild text="LÄUFT GANZ NORMAL" farbe={WA} schrift={50} k={okK} style={{ position: "relative" }} />
      </div>
      <div style={{ position: "absolute", left: 540, right: 0, top: 1330, display: "flex", justifyContent: "center" }}>
        <Schild text="IN DEINEM NAMEN" farbe={NOIR_ROT} dunkel={false} schrift={50} k={nameK} style={{ position: "relative" }} />
      </div>
      <Reaktion bild="b-schockiert-mund" s={s} ab={T.gemeine} bis={T.normal - 0.2} groesse={560} style={{ left: 490, top: 640 }} />
    </>}>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 45%, rgba(4,18,22,0.9) 55%)" }} />
      <Svg>
        <Telefon id="gem-ich" x={285} y={830} g={1.06} rand={okK > 0 ? WA : undefined}>
          <Kopf titel="Mama" unter="online" farbe="#7c5c9e" />
          <Blase y={-280} zeilen={["Kommst du Sonntag", "zum Essen?"]} schrift={28} />
          <Blase y={-150} eigen zeilen={["Klar, bis dann!"]} schrift={28} />
          <Blase y={-40} zeilen={["Bist du heute", "Abend da?"]} k={lesK} schrift={28} />
        </Telefon>
        <Telefon id="gem-geist" x={795} y={830} g={1.06} geist flacker={Math.sin(s * 17) > 0.6 ? 1 : 0}>
          <Kopf titel="Mama" unter="mitgelesen" farbe="#4a3a5e" />
          <Blase y={-280} zeilen={["Kommst du Sonntag", "zum Essen?"]} schrift={28} farbe="#0d3a40" />
          <Blase y={-150} eigen zeilen={["Klar, bis dann!"]} schrift={28} farbe="#0d4a52" />
          <Blase y={-40} zeilen={["Bist du heute", "Abend da?"]} k={lesK} schrift={28} farbe="#0d3a40" />
          <Blase y={110} eigen zeilen={["Ich bin's. Kannst du", "mir kurz was leihen?"]} k={raus} farbe={NOIR_ROT} schrift={28} />
        </Telefon>
        <g transform="translate(795 300)" opacity={lesK}>
          <ellipse rx={80} ry={44} fill="#04070a" stroke={GEIST} strokeWidth={8} />
          <circle r={24} fill={GEIST} /><circle r={10} fill="#04070a" />
        </g>
        {lesK > 0 && <path d="M 420 750 C 540 690, 560 690, 660 750" stroke={GEIST} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-s * 60} fill="none" opacity={lesK} />}
      </Svg>
    </Buehne>
  );
};

/* ───────────── 12. ROTENBURG: Zahlungsaufforderung an die Kontakte ───────────── */
const KONTAKTE: [number, number][] = [[235, 470], [845, 470], [235, 930], [845, 930]];
const Person: React.FC<{ farbe?: string; r?: number }> = ({ farbe = "#55636b", r = 70 }) => (
  <g>
    <circle r={r} fill="#1a2428" stroke={farbe} strokeWidth={6} />
    <circle cy={-r * 0.22} r={r * 0.32} fill={farbe} />
    <path d={`M${-r * 0.55} ${r * 0.62} C${-r * 0.5} ${r * 0.15} ${r * 0.5} ${r * 0.15} ${r * 0.55} ${r * 0.62}`} fill={farbe} />
  </g>
);

export const RotenburgSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const mitteK = schwung(s, ab + 0.15);
  const belegK = rein(s, T.vierstelligen - 0.35, 0.35);
  const fokus = lauf(s, T.vierstelligen - 0.1, T.vierstelligen + 0.4, 0, 1);
  return (
    <Buehne>
      <Ort s={s} ab={ab} textAb={T.rotenburg - 0.05} name="LANDKREIS ROTENBURG" top={140} />
      <Svg>
        {KONTAKTE.map(([x, y], i) => {
          const k = Math.max(0.55, schwung(s, T.kontakte + i * 0.1));
          const an = rein(s, T.kontakte + i * 0.1, 0.3);
          const b = ausholen(s, T.zahlungsaufforderung + i * 0.12, 0.35);
          return (
            <g key={i} opacity={0.35 + 0.65 * an}>
              <line x1={540} y1={700} x2={x} y2={y} stroke={GEIST} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-s * 60} opacity={0.6} />
              <g transform={`translate(${x} ${y}) scale(${Math.min(1.05, k)})`}><Person farbe={b > 0 ? NOIR_ROT : "#7d8b92"} r={92} /></g>
              {b > 0 && (
                <g transform={`translate(${x} ${y + (y < 700 ? -150 : 150)}) scale(${0.6 + 0.4 * b})`} opacity={c01(b * 2)}>
                  <rect x={-195} y={-56} width={390} height={112} rx={20} fill={s > T.limit ? "#8a1c1c" : NOIR_ROT} stroke={s > T.limit ? NOIR_ORANGE : "none"} strokeWidth={4} />
                  <text y={-8} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill="#fff">{s > T.limit + i * 0.08 ? "Mein Limit ist" : "Bitte überweis"}</text>
                  <text y={30} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill="#fff">{s > T.limit + i * 0.08 ? "erreicht …" : "mir schnell …"}</text>
                </g>
              )}
            </g>
          );
        })}
        <g transform={`translate(540 700) scale(${Math.min(1.1, mitteK) * 1.9})`} opacity={c01(mitteK * 2)}>
          <circle r={86} fill="none" stroke={GEIST} strokeWidth={5} strokeDasharray="16 10" />
          <Person farbe={GEIST} />
        </g>
        <g transform="translate(540 700)"><Stempel s={s} ab={T.angeblich} text="AUSREDE" breite={380} dreh={-8} /></g>
      </Svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 52, color: GEIST, letterSpacing: 2, opacity: rein(s, T.frau, 0.3) * (1 - belegK) }}>IHR KONTO</div>
      {belegK > 0 && (
        <div style={{ position: "absolute", left: 45, width: 990, top: 1150, opacity: belegK, transform: `translateY(${40 * (1 - belegK)}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 30, color: "#f4f1ea", marginBottom: 10 }}>
            <div style={{ width: 10, height: 36, borderRadius: 4, background: NOIR_ORANGE }} />Presseportal · Polizei Heidekreis
          </div>
          <div style={{ position: "relative", height: 190, overflow: "hidden", borderRadius: 14, boxShadow: "0 20px 60px rgba(0,0,0,0.9)" }}>
            <Img src={staticFile(`${R}/beleg-polizei-rotenburg.png`)} style={{ position: "absolute", left: -45, top: -880, width: 1080 }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 190, boxShadow: `inset 0 0 0 ${4 * fokus}px ${NOIR_ORANGE}`, borderRadius: 14 }} />
          </div>
        </div>
      )}
    </Buehne>
  );
};

/* ───────────── 14. NIEMAND HAT ÜBERWIESEN ───────────── */
export const NiemandSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const gruen = rein(s, T.niemand - 0.1, 0.35);
  const zaehl = s >= T.niemand - 0.1 ? 1 : 0;
  const betrag = zaehl >= 1 ? "0 €" : "? €";
  const wackel = zaehl < 1 ? Math.sin(s * 30) * 4 : 0;
  return (
    <Buehne>
      <Svg>
        {KONTAKTE.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <Person farbe={gruen > 0.5 ? NOIR_GRUEN : NOIR_ROT} />
            {gruen > 0 && <g transform={`translate(52 -52) scale(${schwung(s, T.niemand + i * 0.06)})`}><circle r={30} fill={NOIR_GRUEN} /><path d="M-13 0 L-3 11 L14 -10" stroke="#04070a" strokeWidth={7} fill="none" strokeLinecap="round" /></g>}
          </g>
        ))}
        <g transform="translate(540 1250)"><Stempel s={s} ab={T.niemand} text="NIEMAND ÜBERWIESEN" farbe={NOIR_GRUEN} breite={640} dreh={-5} /></g>
      </Svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", opacity: rein(s, ab, 0.3) }}>
        <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 40, color: "#cfd8dc", letterSpacing: 3 }}>ÜBERWIESEN</div>
        <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 220, color: zaehl >= 1 ? NOIR_GRUEN : "#fff", lineHeight: 1.05, transform: `rotate(${wackel}deg) scale(${zaehl >= 1 ? 0.9 + 0.1 * Math.min(1.1, schwung(s, T.niemand - 0.1)) : 1})` }}>{betrag}</div>
      </div>
    </Buehne>
  );
};

/* ───────────── 15. PRÜFEN: Verknüpfte Geräte ───────────── */
const Zeile: React.FC<{ y: number; text: string; icon: string; hervor?: number; farbe?: string }> = ({ y, text, icon, hervor = 0, farbe = NOIR_ORANGE }) => (
  <g transform={`translate(0 ${y})`}>
    <rect x={-190} y={-44} width={380} height={88} rx={14} fill={farbe} opacity={0.18 * hervor} stroke={farbe} strokeWidth={5 * hervor} />
    <circle cx={-146} r={24} fill="#2a3942" />
    <text x={-146} y={9} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={24} fill="#aebac1">{icon}</text>
    <text x={-104} y={10} fontFamily={TEXT_SCHRIFT} fontWeight={hervor > 0.5 ? 800 : 600} fontSize={28} fill="#e9edef">{text}</text>
  </g>
);

export const PruefSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const pruefK = ausholen(s, T.pruef - 0.05, 0.45);
  const geraeteK = rein(s, T.verknuepften + 0.2, 0.3);
  const pfadK = rein(s, T.iphone - 0.05, 0.3);
  const android = s >= T.android - 0.05;
  const punkte = s > T.punkte && s < T.steht ? 0.5 + 0.5 * Math.sin((s - T.punkte) * 12) : 0;
  const liste = s >= T.steht - 0.1;
  const listK = rein(s, T.steht - 0.1, 0.4);
  const unbekannt = rein(s, T.kennst, 0.3);
  const abK = rein(s, T.melde, 0.25);
  const raus = lauf(s, T.sofort, T.sofort + 0.45, 0, 1);
  const okK = ausholen(s, T.sofort + 0.25, 0.4);
  const riss = lauf(s, T.sofort, T.sofort + 0.25, 0, 1);
  const fall = lauf(s, T.sofort + 0.1, T.sofort + 0.45, 0, 1, (x) => x * x);
  const ichX = mix(540, 400, listK);
  const geistX = mix(1150, 975, listK);
  return (
    <Buehne zoom={lauf(s, ab, ab + 9, 1.0, 1.03)} ueber={<>
      <Mitte top={150}><Schild text="PRÜF JETZT" farbe={WA} schrift={90} k={pruefK * (1 - weg(s, T.iphone - 0.2, 0.25))} /></Mitte>
      <div style={{ position: "absolute", left: 40, right: 40, top: 140, opacity: c01(pfadK * 2) * (1 - listK) }}>
        <div style={{ background: "#f4f1ea", borderRadius: 18, padding: "14px 24px", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 44, color: "#111", textAlign: "center" }}>
          {android ? <>Android: <span style={{ color: NOIR_ORANGE }}>drei Punkte</span> › Verknüpfte Geräte</> : <>iPhone: <span style={{ color: s > T.einstellungen ? NOIR_ORANGE : "#111" }}>Einstellungen</span> › Verknüpfte Geräte</>}
        </div>
      </div>
      {liste && unbekannt > 0 && raus < 1 && (
        <Mitte top={1330}><Schild text="UNBEKANNT?" farbe={NOIR_ROT} dunkel={false} schrift={64} k={unbekannt * (1 - raus)} /></Mitte>
      )}
      <Mitte top={1330}><Schild text="SOFORT ABMELDEN" farbe={WA} schrift={64} k={okK} /></Mitte>
      <Nachgestellt top={230} right={24} />
    </>}>
      <Svg>
        {liste && (
          <g transform={`translate(${geistX} ${850 + fall * 1100}) rotate(${fall * 15})`} opacity={1 - fall * 0.6}>
            <Telefon id="pruef-geist" x={0} y={0} g={1.0} geist flacker={Math.sin(s * 19) > 0.6 ? 1 : 0}>
              <ChatListe geist />
            </Telefon>
          </g>
        )}
        {liste && (() => {
          const m = mix(ichX, geistX, 0.5);
          const d1 = `M ${ichX} 340 C ${ichX} 150, ${m - 40 * riss} ${150 + 60 * riss}, ${m - 20 * riss} ${170 + 80 * riss}`;
          const d2 = `M ${m + 20 * riss} ${170 + 80 * riss + fall * 300} C ${m + 60 * riss} ${150 + fall * 600}, ${geistX} ${150 + fall * 900}, ${geistX} ${430 + fall * 900}`;
          return (
            <g opacity={listK}>
              {[d1, d2].map((d, i) => (
                <g key={i} opacity={i === 1 ? 1 - fall : 1}>
                  <path d={d} fill="none" stroke={GEIST} strokeWidth={40} opacity={0.18 * (1 - riss)} strokeLinecap="round" />
                  <path d={d} fill="none" stroke={riss > 0 ? NOIR_ROT : GEIST} strokeWidth={14} strokeLinecap="round" />
                </g>
              ))}
            </g>
          );
        })()}
        <Funken x={mix(ichX, 975, 0.5)} y={190} s={s} ab={T.sofort - 0.02} farbe={GEIST} g={2.2} />
        {s > T.sofort - 0.02 && s < T.sofort + 0.12 && <circle cx={mix(ichX, 975, 0.5)} cy={190} r={160} fill="#fff" opacity={0.9} />}
        <Telefon id="pruef" x={ichX} y={860} g={mix(1.42, 1.18, listK)}>
          {!liste ? (
            <g>
              <Kopf titel="Einstellungen" farbe="#2a3942" punkte={punkte} />
              <Zeile y={-250} text="Konto" icon="K" />
              <Zeile y={-150} text="Datenschutz" icon="D" />
              <Zeile y={-50} text="Verknüpfte Geräte" icon="V" hervor={geraeteK} />
              <Zeile y={50} text="Chats" icon="C" />
              <Zeile y={150} text="Speicher" icon="S" />
              <Tippen x={-40} y={-50} s={s} ab={T.verknuepften + 0.15} />
              {/* iPhone: Reiter unten, „Einstellungen“ leuchtet */}
              <g opacity={1 - c01((s - (T.android - 0.05)) * 5)}>
                <rect x={-200} y={300} width={400} height={110} fill="#1f2c34" />
                {["Chats", "Anrufe", "Status", "Einstellungen"].map((n, i) => {
                  const an = i === 3 && s > T.einstellungen - 0.05;
                  return <g key={n} transform={`translate(${-150 + i * 100} 345)`}>
                    <circle r={18} fill={an ? NOIR_ORANGE : "#3b4a54"} />
                    <text y={46} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={i === 3 ? 17 : 19} fill={an ? NOIR_ORANGE : "#8696a0"}>{n}</text>
                  </g>;
                })}
                <Tippen x={150} y={345} s={s} ab={T.einstellungen} />
              </g>
              {/* Android: Menü über die drei Punkte */}
              {s > T.punkte + 0.15 && (
                <g opacity={rein(s, T.punkte + 0.15, 0.2)}>
                  <rect x={-20} y={-330} width={210} height={230} rx={12} fill="#233138" stroke="#3b4a54" strokeWidth={2} />
                  {["Neue Gruppe", "Verknüpfte Geräte", "Einstellungen"].map((n, i) => (
                    <g key={n} transform={`translate(0 ${-280 + i * 70})`}>
                      {i === 1 && <rect x={-14} y={-34} width={198} height={56} rx={8} fill={NOIR_ORANGE} opacity={0.3} />}
                      <text x={0} y={2} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={21} fill="#e9edef">{n}</text>
                    </g>
                  ))}
                </g>
              )}
              <Tippen x={176} y={-360} s={s} ab={T.punkte + 0.05} />
            </g>
          ) : (
            <g opacity={listK}>
              <rect x={-200} y={-410} width={400} height={96} fill="#1f2c34" />
              <text x={-176} y={-350} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={28} fill="#e9edef">Verknüpfte Geräte</text>
              <rect x={-170} y={-280} width={340} height={64} rx={32} fill={WA} />
              <text y={-238} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={24} fill="#04070a">Gerät hinzufügen</text>
              <text x={-180} y={-160} fontFamily={TEXT_SCHRIFT} fontSize={20} fill="#8696a0">GERÄTESTATUS</text>
              <g transform={`translate(${-420 * raus} 0)`} opacity={1 - raus}>
                <rect x={-190} y={-130} width={380} height={110} rx={14} fill={NOIR_ROT} opacity={0.2 * unbekannt} stroke={NOIR_ROT} strokeWidth={5 * unbekannt} />
                <rect x={-170} y={-100} width={56} height={40} rx={6} fill="none" stroke="#aebac1" strokeWidth={4} />
                <text x={-96} y={-82} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={24} fill="#e9edef">Chrome (Windows)</text>
                <text x={-96} y={-48} fontFamily={TEXT_SCHRIFT} fontSize={20} fill={WA}>Aktiv</text>
              </g>
              {abK > 0 && raus < 1 && (
                <g opacity={abK * (1 - raus)}>
                  <rect x={-170} y={20} width={340} height={70} rx={35} fill={NOIR_ROT} />
                  <text y={66} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={28} fill="#fff">Abmelden</text>
                </g>
              )}
              <Tippen x={0} y={55} s={s} ab={T.melde + 0.25} />
              {okK > 0 && <text y={-80} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={30} fill={WA} opacity={c01(okK * 2)}>Abgemeldet</text>}
            </g>
          )}
        </Telefon>
      </Svg>
    </Buehne>
  );
};

/* ───────────── 16. REGEL: nie eintippen, nie bestätigen ───────────── */
export const RegelSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const chipK = schwung(s, ab);
  const nieK = ausholen(s, T.nie - 0.05, 0.4);
  const durch = lauf(s, T.nie, T.nie + 0.35, 0, 1);
  const hoch = lauf(s, T.fremden - 0.3, T.fremden + 0.1, 0, 1);
  const seiteK = ausholen(s, T.fremden - 0.1, 0.4);
  const dialogVor = rein(s, ab, 0.3);
  const dialogK = ausholen(s, T.bestaetige - 0.1, 0.4);
  const xK = lauf(s, T.bestaetige + 0.5, T.bestaetige + 0.8, 0, 1);
  const gruenK = ausholen(s, T.gestartet - 0.1, 0.45);
  return (
    <Buehne>
      <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 170, color: NOIR_ROT, lineHeight: 1, opacity: c01(nieK * 2), transform: `scale(${0.6 + 0.4 * nieK})` }}>NIE</div>
      <Svg>
        <g transform={`translate(540 ${mix(640, 420, hoch)}) scale(${mix(1.25, 1.08, hoch) * Math.min(1.05, chipK)})`}><Chip farbe={durch > 0 ? NOIR_ROT : GEIST} durch={durch} /></g>
        {seiteK > 0 && (
          <g transform={`translate(540 680) scale(${1.1 * (0.6 + 0.4 * seiteK)})`} opacity={c01(seiteK * 2)}>
            <rect x={-420} y={-90} width={840} height={180} rx={22} fill="#f2efe8" />
            <rect x={-400} y={-74} width={800} height={46} rx={23} fill="#fff" stroke={NOIR_ROT} strokeWidth={3} />
            <text x={-380} y={-42} fontFamily={TEXT_SCHRIFT} fontSize={24} fill="#b32020">irgendeine-fremde-seite.info</text>
            <text x={-380} y={30} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={30} fill="#222">In WhatsApp eingeben:</text>
            <rect x={-20} y={-4} width={280} height={60} rx={12} fill="#fff" stroke="#999" strokeWidth={3} />
            <text x={0} y={38} fontFamily={ZAHLEN_SCHRIFT} fontSize={34} fill="#111">4827-1935</text>
            <path d="M 300 -20 L 380 60 M 380 -20 L 300 60" stroke={NOIR_ROT} strokeWidth={16} strokeLinecap="round" />
          </g>
        )}
        {dialogVor > 0 && (
          <g transform={`translate(540 1060) scale(${1.3 * (0.85 + 0.15 * dialogK)})`} opacity={0.3 * dialogVor + 0.7 * c01(dialogK * 2)}>
            <rect x={-380} y={-120} width={760} height={240} rx={26} fill="#1f2c34" stroke="#3b4a54" strokeWidth={3} />
            <text y={-52} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={38} fill="#e9edef">Neues Gerät verknüpfen?</text>
            <rect x={-340} y={10} width={310} height={80} rx={40} fill={s > T.bestaetige + 0.9 ? WA : "#2a3942"} />
            <text x={-185} y={62} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={32} fill={s > T.bestaetige + 0.9 ? "#04070a" : "#e9edef"}>Abbrechen</text>
            <rect x={30} y={10} width={310} height={80} rx={40} fill="#3b4a54" opacity={1 - 0.6 * xK} />
            <text x={185} y={62} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={32} fill="#e9edef" opacity={1 - 0.6 * xK}>Bestätigen</text>
            {xK > 0 && <line x1={40} y1={50} x2={40 + 290 * xK} y2={50} stroke={NOIR_ROT} strokeWidth={14} strokeLinecap="round" />}
            <Tippen x={-185} y={50} s={s} ab={T.bestaetige + 0.9} />
          </g>
        )}
      </Svg>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1255, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 80, lineHeight: 1.02, color: "#fff", opacity: c01(gruenK * 2), transform: `translateY(${30 * (1 - gruenK)}px)` }}>
        NUR WENN <span style={{ color: WA }}>DU</span> ES<br />SELBST GESTARTET HAST
      </div>
    </Buehne>
  );
};

/* ───────────── 17. GELD-BITTE → ANRUFEN ───────────── */
export const GeldSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const blaseK = ausholen(s, T.bittet - 0.05, 0.4);
  const geldK = rein(s, T.geld - 0.05, 0.3);
  const rufK = ausholen(s, T.ruf - 0.05, 0.45);
  const frageK = ausholen(s, T.geld - 0.05, 0.4);
  return (
    <Buehne ueber={<>
      <div style={{ position: "absolute", left: 600, right: 30, top: 300, fontFamily: ANTON_SCHRIFT, fontSize: 84, lineHeight: 1.0, color: NOIR_ORANGE, opacity: c01(frageK * 2) * (s < T.ruf - 0.1 ? 1 : 0) }}>GELD<br />PER<br />CHAT?</div>
      <div style={{ position: "absolute", left: 610, right: 30, top: 300, fontFamily: ANTON_SCHRIFT, color: WA, opacity: s < T.ruf - 0.1 ? 0 : c01(rufK * 2) }}>
        <div style={{ fontSize: 120, lineHeight: 0.95 }}>RUF</div>
        <div style={{ fontSize: 120, lineHeight: 0.95 }}>AN!</div>
        <div style={{ fontSize: 44, lineHeight: 1.1, color: "#fff", marginTop: 18 }}>UNTER DER<br />NUMMER, DIE<br />DU KENNST</div>
      </div>
      <Reaktion bild="b-zeigt-auf-dich" s={s} ab={T.ruf + 0.1} bis={99} groesse={400} style={{ left: 620, top: 960 }} />
    </>}>
      <Svg>
        <Telefon id="geld" x={320} y={830} g={1.16}>
          <Kopf titel="Mama" unter="online" farbe="#7c5c9e" />
          <Blase y={-280} zeilen={["Hallo Schatz, ich", "hab ein neues Problem"]} k={blaseK} schrift={30} />
          <Blase y={-150} zeilen={["Kannst du mir", "1.800 € leihen?", "Dringend!"]} k={ausholen(s, T.bittet + 0.4, 0.35)} schrift={30} rand={geldK > 0.5 ? NOIR_ORANGE : undefined} />
          {rufK > 0 && (
            <g opacity={c01(rufK * 2)}>
              <rect x={-200} y={-410} width={400} height={820} fill="#0b141a" opacity={0.9} />
              <text y={-200} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={40} fill="#e9edef">Mama</text>
              <text y={-155} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={26} fill="#8696a0">Anruf auf Mobil …</text>
              {[0, 1, 2].map((i) => { const p = ((s - T.ruf) * 1.2 + i / 3) % 1; return <circle key={i} cy={150} r={90 + p * 90} fill="none" stroke={WA} strokeWidth={6} opacity={(1 - p) * 0.7} />; })}
              <circle cy={150} r={90} fill={WA} />
              <path d="M-46 -52 C-56 -42 -60 -20 -40 10 C-20 40 10 60 34 58 C50 56 58 44 60 36 L34 14 C26 8 18 10 14 18 L8 28 C-10 18 -24 4 -32 -12 L-22 -18 C-14 -22 -12 -30 -18 -38 Z" fill="#04070a" transform="translate(0 150)" />
            </g>
          )}
        </Telefon>
      </Svg>
    </Buehne>
  );
};

/* ───────────── 18. SCHLUSS ───────────── */
export const SchlussSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const zoom = lauf(s, ab, ENDE, 1.0, 1.1, SANFT);
  const k = rein(s, ab, 0.4);
  const chipK = ausholen(s, ab + 0.35, 0.45);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, opacity: k }}>
        <Img src={staticFile("posen/a-22-taschenlampe-im-dunkeln.jpg")} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.9) 80%)" }} />
      <Svg>
        <g transform={`translate(540 300) scale(${0.62 * (0.6 + 0.4 * chipK)})`} opacity={c01(chipK * 2)}><Chip farbe={NOIR_ROT} durch={1} /></g>
      </Svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 64, color: "#fff", letterSpacing: 3, opacity: c01(chipK * 2) }}>CODE NIE WEITERGEBEN</div>
    </AbsoluteFill>
  );
};

/* ───────────── GENAU EIN COVER ───────────── */
export const CoverGhost: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#04070a", overflow: "hidden" }}>
    <RauerGrund ton="#0a0f12" />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 45% at 50% 62%, rgba(126,232,250,0.10) 0%, rgba(0,0,0,0) 70%)" }} />
    <Svg>
      <Kabel s={0.4} k={1} farbe="#5aa6b3" d="M 795 935 C 795 760, 285 760, 285 935" />
      <Telefon id="cov-ich" x={285} y={1230} g={0.68} rand="#5aa6b3"><ChatListe /></Telefon>
      <Telefon id="cov-geist" x={795} y={1230} g={0.68} geist rand="#5aa6b3" flacker={0}>
        <ChatListe geist />
        <rect x={-140} y={200} width={280} height={90} rx={18} fill="#0d2a30" stroke="#5aa6b3" strokeWidth={4} />
        <text y={264} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={64} fill="#9fd6df">FREMD</text>
      </Telefon>
      <g transform="translate(540 780) scale(0.8)"><Chip farbe={NOIR_ROT} glimmen={1} /></g>
    </Svg>
    <Img src={staticFile("posen/a-9-lupe-nah-am-bildschirm.jpg")} style={{ position: "absolute", left: 250, top: 1290, width: 580, height: 580, objectFit: "cover", WebkitMaskImage: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 60%, transparent 100%)" }} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 120, textAlign: "center", fontFamily: ANTON_SCHRIFT, lineHeight: 1.0, letterSpacing: 2 }}>
      <div style={{ fontSize: 158, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke" }}>WHATSAPP</div>
      <div style={{ fontSize: 158, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke" }}>GEKAPERT</div>
      <div style={{ marginTop: 22, display: "inline-block", padding: "8px 34px", borderRadius: 16, background: NOIR_ROT, fontSize: 92, color: "#fff" }}>MIT 8 ZEICHEN</div>
    </div>
  </AbsoluteFill>
);
