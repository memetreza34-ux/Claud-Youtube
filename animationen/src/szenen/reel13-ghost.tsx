import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { RauerGrund } from "../doku-bausteine";
import { ausholen, c01, lauf, mix, NOIR_ORANGE, NOIR_ROT, rein, SANFT, schwung, weg } from "../noir-buehne";
import { Stempel } from "../requisiten";
import { ANTON_SCHRIFT, TEXT_SCHRIFT, ZAHLEN_SCHRIFT } from "../stil";
import { Z } from "../reel13-zeiten";
import { PapierBeleg } from "./papier-beleg";

// Reel 13 – WhatsApp „Ghost Pairing“ (Polizei Heidekreis 04.12. / Verden 08.12.2026).
// Fassung 2 (23.12.2026): Die falsche Seite ZEIGT den Code, das Opfer gibt ihn IN WHATSAPP ein. Das fremde Gerät ist ein Laptop.
// HELD: das Kabel zwischen deinem Handy und dem fremden Laptop.
// Zustände: da (Hook) → fehlt, Laptop wartet (Nummer reicht nicht) → steckt (Code eingegeben) → liest mit → reißt (Abmelden).
// Bildschirme sind nachgestellt (Kennzeichnung „NACHGESTELLT“), Belege echt.

export const R = "reel-ghost-v2";
export const T = Z;
export const ENDE = Math.round((Z.ende + 1.1) * 100) / 100;

const GEIST = "#7ee8fa";
const WA = "#25d366";
const CODE = "4827-1935"; // erfunden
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

const Nachgestellt: React.FC<{ top?: number; right?: number }> = ({ top = 60, right = 40 }) => (
  <div style={{ position: "absolute", top, right, padding: "6px 14px", border: "2px solid rgba(255,255,255,0.5)", borderRadius: 8, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: "rgba(255,255,255,0.85)" }}>NACHGESTELLT</div>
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

/* ───────────── Held: das Kabel ───────────── */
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

const Kopf: React.FC<{ titel: string; unter?: string; farbe?: string; punkte?: number; ohnePunkte?: boolean }> = ({ titel, unter, farbe = "#6b7c85", punkte = 0, ohnePunkte = false }) => (
  <g>
    <rect x={-200} y={-410} width={400} height={96} fill="#1f2c34" />
    <circle cx={-148} cy={-360} r={28} fill={farbe} />
    <text x={-148} y={-350} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={28} fill="#fff">{titel[0]}</text>
    <text x={-106} y={unter ? -366 : -350} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={28} fill="#e9edef">{titel}</text>
    {unter && <text x={-106} y={-332} fontFamily={TEXT_SCHRIFT} fontSize={25} fill="#8696a0">{unter}</text>}
    <g transform={`translate(176 -360) scale(${1 + 0.6 * punkte})`} opacity={ohnePunkte ? 0 : 1}>
      {[-14, 0, 14].map((dy) => <circle key={dy} cy={dy} r={4.5} fill={punkte > 0 ? NOIR_ORANGE : "#aebac1"} />)}
    </g>
  </g>
);

const Blase: React.FC<{ y: number; zeilen: string[]; eigen?: boolean; k?: number; farbe?: string; rand?: string; schrift?: number }> = ({ y, zeilen, eigen = false, k = 1, farbe, rand, schrift = 26 }) => {
  if (k <= 0) return null;
  const w = Math.min(360, Math.max(...zeilen.map((z) => z.length)) * schrift * 0.6 + 44);
  const h = zeilen.length * (schrift + 8) + 26;
  const x = eigen ? 186 - w : -186;
  return (
    <g opacity={c01(k * 2)} transform={`translate(${eigen ? 186 : -186} ${y}) scale(${0.7 + 0.3 * k}) translate(${eigen ? -186 : 186} ${-y})`}>
      <rect x={x} y={y} width={w} height={h} rx={18} fill={farbe ?? (eigen ? "#005c4b" : "#202c33")} stroke={rand} strokeWidth={rand ? 4 : 0} />
      {zeilen.map((z, i) => <text key={i} x={x + 20} y={y + 20 + schrift * 0.8 + i * (schrift + 8)} fontFamily={TEXT_SCHRIFT} fontSize={schrift} fill="#e9edef">{z}</text>)}
    </g>
  );
};

const Eingabe: React.FC = () => (
  <g>
    <rect x={-188} y={322} width={312} height={62} rx={31} fill="#202c33" />
    <text x={-160} y={363} fontFamily={TEXT_SCHRIFT} fontSize={28} fill="#8696a0">Nachricht</text>
    <circle cx={160} cy={353} r={31} fill="#00a884" />
    <path d="M148 340 L175 353 L148 366 L153 353 Z" fill="#04120e" />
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

/* ───────────── Fremder Laptop: Bildschirm 640 × 420, Mitte bei (0, 0) ───────────── */
const Laptop: React.FC<{ id: string; x: number; y: number; g?: number; k?: number; an?: number; flacker?: number; farbe?: string; fremd?: boolean; children?: React.ReactNode }> = ({ id, x, y, g = 1, k = 1, an = 1, flacker = 0, farbe = GEIST, fremd = true, children }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${g * (0.88 + 0.12 * k)})`} opacity={c01(k * 2)}>
      <defs><clipPath id={`lap-${id}`}><rect x={-320} y={-210} width={640} height={420} rx={14} /></clipPath></defs>
      <rect x={-346} y={-236} width={692} height={472} rx={34} fill="none" stroke={farbe} strokeWidth={22} opacity={0.15 * an} />
      <rect x={-338} y={-228} width={676} height={456} rx={26} fill="#071216" stroke={farbe} strokeWidth={7} strokeDasharray={fremd ? "22 12" : undefined} opacity={0.45 + 0.55 * an} />
      <g clipPath={`url(#lap-${id})`}>
        <rect x={-320} y={-210} width={640} height={420} fill="#06161b" />
        <g opacity={an * (0.88 + 0.12 * flacker)}>{children}</g>
      </g>
      <path d="M-338 232 L338 232 L356 282 Q356 298 342 298 L-342 298 Q-356 298 -356 282 Z" fill="#0c1b20" stroke={farbe} strokeWidth={5} opacity={0.9} />
      <rect x={-70} y={262} width={140} height={14} rx={7} fill={farbe} opacity={0.35} />
    </g>
  );

const LaptopKopf: React.FC<{ text: string }> = ({ text }) => (
  <g>
    <rect x={-320} y={-210} width={640} height={76} fill="#10262c" />
    {[0, 1, 2].map((i) => <circle key={i} cx={238 + i * 26} cy={-172} r={8} fill={GEIST} opacity={0.5} />)}
    <text x={-176} y={-159} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={34} fill={GEIST}>{text}</text>
  </g>
);

/** Derselbe Chat wie auf dem Handy, breit gesetzt; rollt mit, wenn mehr als vier Nachrichten da sind */
const LaptopChat: React.FC<{ s?: number; mehr?: Nachricht[] }> = ({ s = 0, mehr = [] }) => {
  const alle: Nachricht[] = [{ zeilen: ["Kommst du Sonntag?"], handyAb: -10, laptopAb: -10 }, { zeilen: ["Klar, bis dann!"], eigen: true, handyAb: -10, laptopAb: -10 }, ...mehr];
  const rollen = alle.reduce((r, n, i) => r + (i >= 4 ? 80 * rein(s, n.laptopAb, 0.3) : 0), 0);
  return (
    <g>
      <g transform={`translate(0 ${-rollen})`}>
        {alle.map((n, i) => {
          const text = n.zeilen.join(" ");
          const w = Math.min(468, text.length * 17.4 + 44);
          const k = ausholen(s, n.laptopAb, 0.35);
          const x = n.eigen ? 304 - w : -176;
          return k <= 0 ? null : (
            <g key={text} opacity={c01(k * 2)} transform={`translate(0 ${-120 + i * 80 + 12 * (1 - k)})`}>
              <rect x={x} width={w} height={66} rx={16} fill={n.fremd ? NOIR_ROT : n.eigen ? "#0d5a62" : "#0d3a40"} />
              <text x={x + 20} y={44} fontFamily={TEXT_SCHRIFT} fontWeight={600} fontSize={31} fill="#f1fbff">{text}</text>
            </g>
          );
        })}
      </g>
      <LaptopKopf text="WhatsApp · Mama" />
    </g>
  );
};

/** Das fremde Gerät wartet: Nummer eingetragen, Code da, Freigabe fehlt */
const LaptopVerknuepfen: React.FC<{ s: number; nummerAb: number; wartetAb: number; codeAb?: number; weiterAb?: number }> = ({ s, nummerAb, wartetAb, codeAb = 9999, weiterAb = 9999 }) => {
  const n = Math.floor(lauf(s, nummerAb, nummerAb + 0.6, 0, NUMMER.length, (x) => x));
  const code = rein(s, codeAb, 0.3);
  const wartet = rein(s, wartetAb, 0.3);
  return (
    <g>
      <LaptopKopf text="Gerät verknüpfen" />
      <text x={-176} y={-86} fontFamily={TEXT_SCHRIFT} fontSize={28} fill="#b9d8de">{code > 0.5 ? "Code am Handy eingeben" : "Mit Telefonnummer"}</text>
      <rect x={-176} y={-66} width={470} height={90} rx={16} fill="#0c1b20" stroke={GEIST} strokeWidth={4} />
      <text x={-154} y={-6} fontFamily={ZAHLEN_SCHRIFT} fontSize={48} fill="#e9fbff" opacity={1 - code}>{NUMMER.slice(0, n)}</text>
      <text x={-154} y={-4} fontFamily={ZAHLEN_SCHRIFT} fontSize={56} fill={NOIR_ORANGE} letterSpacing={4} opacity={code}>{CODE}</text>
      {s >= weiterAb - 1.2 && <g opacity={rein(s, weiterAb - 1.2, 0.3) * (1 - wartet)}>
        <rect x={-176} y={48} width={250} height={80} rx={40} fill={s >= weiterAb ? GEIST : "#1d4a54"} />
        <text x={-51} y={101} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill={s >= weiterAb ? "#04070a" : "#e9fbff"}>Anmelden</text>
      </g>}
      <g opacity={wartet}>
        <circle cx={-150} cy={98} r={22} fill="none" stroke={NOIR_ORANGE} strokeWidth={7} strokeDasharray="70 80" transform={`rotate(${s * 260} -150 98)`} />
        <text x={-108} y={111} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={34} fill={NOIR_ORANGE}>Freigabe fehlt</text>
      </g>
    </g>
  );
};

/* Gemeinsamer Aufbau: dein Handy vorn links, der fremde Laptop dahinter rechts */
const HX = 288, HY = 880, HG = 1.2, LX = 738, LY = 740, LG = 0.92;
type Punkt = [number, number];
const K0: Punkt = [HX, HY - 446 * HG], K1: Punkt = [HX, 90], K2: Punkt = [LX, 130], K3: Punkt = [LX, LY - 230 * LG];
const pfad = (a: Punkt, b: Punkt, c: Punkt, d: Punkt) => `M ${a} C ${b}, ${c}, ${d}`;
const KABEL = pfad(K0, K1, K2, K3);
const KABEL_RUECK = pfad(K3, K2, K1, K0); // vom fremden Laptop aus
const halb = (a: Punkt, b: Punkt): Punkt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
// dieselbe Kurve in zwei Hälften, damit sie beim Abmelden genau in der Mitte reißt
const [A1, M1, B2] = [halb(K0, K1), halb(K1, K2), halb(K2, K3)];
const [A2, B1] = [halb(A1, M1), halb(M1, B2)];
const KM = halb(A2, B1);
const Schildchen: React.FC<{ text: string; k?: number; farbe?: string; links: number; breite: number; top: number }> = ({ text, k = 1, farbe = "#fff", links, breite, top }) => (
  <div style={{ position: "absolute", left: links, width: breite, top, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 44, color: farbe, opacity: c01(k * 2) }}>{text}</div>
);
const FremdSchild: React.FC<{ k?: number; text?: string; farbe?: string }> = ({ k = 1, text = "Fremdes Gerät", farbe = GEIST }) => <Schildchen text={text} k={k} farbe={farbe} links={560} breite={500} top={1036} />;
const DeinSchild: React.FC<{ k?: number }> = ({ k = 1 }) => <Schildchen text="Dein Handy" k={k} links={22} breite={532} top={1430} />;

/** Jede Nachricht hat eine Zeit auf dem Handy und eine auf dem Laptop: Verknüpfte Geräte zeigen denselben Verlauf. */
type Nachricht = { zeilen: string[]; eigen?: boolean; handyAb: number; laptopAb: number; fremd?: boolean };
const DeinChat: React.FC<{ s?: number; mehr?: Nachricht[] }> = ({ s = 0, mehr = [] }) => {
  const alle: Nachricht[] = [{ zeilen: ["Kommst du", "Sonntag?"], handyAb: -10, laptopAb: -10 }, { zeilen: ["Klar, bis dann!"], eigen: true, handyAb: -10, laptopAb: -10 }, ...mehr];
  let y = -294;
  return (
    <g>
      <Kopf titel="Mama" unter="online" farbe="#7c5c9e" />
      {alle.map((n) => {
        const oben = y;
        y += n.zeilen.length * 42 + 26 + 14;
        return <Blase key={n.zeilen.join()} y={oben} zeilen={n.zeilen} eigen={n.eigen} schrift={34} k={ausholen(s, n.handyAb, 0.35)} rand={n.fremd ? NOIR_ROT : undefined} farbe={n.fremd ? "#5a1616" : undefined} />;
      })}
      <Eingabe />
    </g>
  );
};

/* ───────────── 1. HOOK: derselbe Chat geht auf einem fremden Laptop an ───────────── */
export const HookSzene: React.FC<{ s: number }> = ({ s }) => {
  const lap = rein(s, 0.05, 0.4);
  const an = rein(s, T.mitlesen - 0.3, 0.2);
  const kabelK = lauf(s, 0.35, T.mitlesen - 0.25, 0, 1);
  const dunkel = lauf(s, T.und - 0.15, T.und + 0.25, 0, 0.6);
  const mehr: Nachricht[] = [
    { zeilen: ["Ich freu mich", "auf dich"], handyAb: T.mitlesen, laptopAb: T.mitlesen + 0.25 },
    { zeilen: ["Ich mich auch"], eigen: true, handyAb: T.normal - 0.2, laptopAb: T.normal + 0.05 },
  ];
  return (
    <Buehne zoom={lauf(s, 0, T.bekannter, 1.0, 1.04) + lauf(s, 0, 0.5, 0.08, 0)} ursprung="50% 45%" ueber={<>
      <AbsoluteFill style={{ background: "#000", opacity: dunkel }} />
      <Nachgestellt />
      <Reaktion bild="b-schockiert-mund" s={s} ab={T.und - 0.05} bis={99} groesse={800} style={{ left: 140, top: 470 }} />
    </>}>
      <Svg>
        <Kabel s={s} k={kabelK} dicke={1.3} d={KABEL} />
        <Laptop id="hook" x={LX} y={LY} g={LG} k={lap} an={an} flacker={Math.sin(s * 23) > 0.6 ? 1 : 0}><LaptopChat s={s} mehr={mehr} /></Laptop>
        <Funken x={LX} y={K3[1]} s={s} ab={T.mitlesen - 0.28} farbe={GEIST} g={1.6} />
        <Telefon id="hook-ich" x={HX} y={HY} g={HG}><DeinChat s={s} mehr={mehr} /></Telefon>
      </Svg>
      <DeinSchild />
      <FremdSchild k={an} />
    </Buehne>
  );
};

/* ───────────── 2. CHAT: Bitte eines Bekannten ───────────── */
export const ChatSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => (
  <Buehne zoom={lauf(s, ab, T.oft, 1.0, 1.05)}>
    <Nachgestellt />
    <Svg>
      <Telefon id="chat" x={540} y={830} g={1.5} k={Math.min(1, schwung(s, ab))}>
        <Kopf titel="Tom" unter="online" farbe="#3d7d6e" />
        <Blase y={-280} zeilen={["Hey! Kurze Frage :)"]} k={ausholen(s, ab + 0.05, 0.35)} schrift={32} />
        <Blase y={-190} zeilen={["Stimm bitte kurz für", "meine Nichte ab!"]} k={ausholen(s, T.stimm, 0.35)} schrift={32} />
        <LinkKarte k={ausholen(s, T.stimm + 0.7, 0.35)} />
        <Eingabe />
      </Telefon>
    </Svg>
  </Buehne>
);

const LinkKarte: React.FC<{ k: number }> = ({ k }) => (
  <g transform="translate(0 -60)" opacity={c01(k * 2)}>
    <rect x={-186} y={0} width={364} height={112} rx={16} fill="#202c33" />
    <rect x={-186} y={0} width={8} height={112} fill={WA} />
    <text x={-162} y={46} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={28} fill="#e9edef">Malwettbewerb 2026</text>
    <text x={-162} y={84} fontFamily={TEXT_SCHRIFT} fontSize={24} fill="#53bdeb">malwettbewerb-voting.info</text>
  </g>
);

/* ───────────── 7. FAKE-SEITE ───────────── */
const STIFT = { fill: "none", strokeWidth: 6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
/** Vier selbst gezeichnete Kinderbilder: Haus, Blume, Katze, Regenbogen (160 × 140) */
const Kinderbild: React.FC<{ i: number }> = ({ i }) => (
  <g>
    {i === 0 && <><path d="M-78 52 Q-30 42 10 52 T78 48" {...STIFT} stroke="#3f9b4a" /><path d="M-42 48 L-40 2 L22 0 L24 48 Z" {...STIFT} stroke="#c0392b" /><path d="M-52 4 L-10 -38 L34 2" {...STIFT} stroke="#8e4b1e" /><path d="M-14 48 L-14 20 L4 20 L4 48" {...STIFT} stroke="#2c5fa8" /><circle cx={54} cy={-26} r={13} fill="#f4b400" /></>}
    {i === 1 && <><path d="M0 62 Q-6 30 0 0" {...STIFT} stroke="#3f9b4a" /><path d="M0 40 Q24 34 34 18" {...STIFT} stroke="#3f9b4a" />{[0, 1, 2, 3, 4, 5].map((n) => <circle key={n} cx={Math.cos(n * 1.047) * 25} cy={-14 + Math.sin(n * 1.047) * 25} r={14} fill="#d9489a" />)}<circle cy={-14} r={13} fill="#f4b400" /></>}
    {i === 2 && <><circle cy={-10} r={36} {...STIFT} stroke="#e07b1a" /><path d="M-32 -28 L-32 -58 L-10 -46 M32 -28 L32 -58 L10 -46" {...STIFT} stroke="#e07b1a" /><circle cx={-13} cy={-16} r={5} fill="#222" /><circle cx={13} cy={-16} r={5} fill="#222" /><path d="M-10 4 Q0 14 10 4" {...STIFT} strokeWidth={5} stroke="#222" /><path d="M-60 -8 L-42 -4 M-60 10 L-42 6 M60 -8 L42 -4 M60 10 L42 6" {...STIFT} strokeWidth={4} stroke="#555" /></>}
    {i === 3 && <>{["#d63031", "#f39c12", "#27ae60", "#2980b9"].map((f, n) => <path key={f} d={`M${-62 + n * 11} 44 A${62 - n * 11} ${66 - n * 11} 0 0 1 ${62 - n * 11} 44`} {...STIFT} strokeWidth={9} stroke={f} />)}<path d="M-74 50 q10 -16 22 0 M52 50 q10 -16 22 0" {...STIFT} stroke="#7fa8d8" /></>}
  </g>
);
const FakeWebseite: React.FC<{ s: number; nummerAb: number; modalAb: number; bestaetigt?: number; glut?: number }> = ({ s, nummerAb, modalAb, bestaetigt = 0, glut = 0 }) => {
  const n = Math.floor(lauf(s, nummerAb, nummerAb + 1.0, 0, NUMMER.length, (x) => x));
  const modal = rein(s, modalAb, 0.3);
  return (
    <g>
      <rect x={-200} y={-410} width={400} height={820} fill="#f2efe8" />
      <rect x={-200} y={-410} width={400} height={80} fill="#dcd6ca" />
      <rect x={-184} y={-392} width={368} height={44} rx={22} fill={glut > 0.5 ? "#ffe3e3" : "#fff"} stroke={NOIR_ROT} strokeWidth={3 + 7 * glut} />
      <text x={-168} y={-361} fontFamily={TEXT_SCHRIFT} fontWeight={glut > 0.5 ? 800 : 500} fontSize={24} fill="#b32020">malwettbewerb-voting.info</text>
      <text x={0} y={-282} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={30} fill="#2a2a33">Kinder-Malwettbewerb</text>
      <text x={0} y={-246} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontSize={22} fill="#555">Stimme jetzt ab!</text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${i % 2 ? 92 : -92} ${-140 + Math.floor(i / 2) * 170})`}>
          <rect x={-80} y={-70} width={160} height={140} rx={12} fill="#fffdf6" stroke={i === 2 ? NOIR_ORANGE : "#d8cfbf"} strokeWidth={i === 2 ? 7 : 3} />
          <Kinderbild i={i} />
          <text x={62} y={-46} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={22} fill="#333">{i + 5}</text>
        </g>
      ))}
      <rect x={-160} y={200} width={320} height={64} rx={32} fill="#2f7d4f" />
      <text y={242} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={26} fill="#fff">Für Bild 7 abstimmen</text>
      {modal > 0 && (
        <g opacity={modal}>
          <rect x={-200} y={-410} width={400} height={820} fill="#000" opacity={0.45} />
          <g transform={`translate(0 ${30 * (1 - modal)})`}>
            <rect x={-180} y={-150} width={360} height={300} rx={22} fill="#fff" />
            <text y={-100} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={26} fill="#222">Bitte bestätige</text>
            <text y={-68} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={26} fill="#222">deine Nummer</text>
            <rect x={-150} y={-36} width={300} height={66} rx={12} fill="#f6f6f6" stroke={NOIR_ORANGE} strokeWidth={4} />
            <text x={-134} y={8} fontFamily={ZAHLEN_SCHRIFT} fontSize={28} fill="#111">{NUMMER.slice(0, n)}{Math.floor(s * 3) % 2 && n < NUMMER.length ? "|" : ""}</text>
            <rect x={-150} y={56} width={300} height={56} rx={28} fill={bestaetigt > 0 ? NOIR_ORANGE : "#2f7d4f"} />
            <text y={94} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={24} fill="#fff">{bestaetigt > 0 ? "Bestätigt" : "Weiter"}</text>
          </g>
        </g>
      )}
    </g>
  );
};

export const FakeSeiteSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const seite = s >= T.gefaelschte - 0.1;
  return (
    <Buehne zoom={lauf(s, ab, T.dieser, 1.0, 1.05)} ursprung="50% 50%">
      <Nachgestellt />
      <Svg>
        <Telefon id="fake" x={540} y={830} g={1.5}>
          {!seite ? (
            <g>
              <Kopf titel="Tom" unter="online" farbe="#3d7d6e" />
              <Blase y={-280} zeilen={["Hey! Kurze Frage :)"]} schrift={32} />
              <Blase y={-190} zeilen={["Stimm bitte kurz für", "meine Nichte ab!"]} schrift={32} />
              <LinkKarte k={1} />
              <Eingabe />
              <Tippen x={10} y={0} s={s} ab={T.link + 0.1} />
            </g>
          ) : (
            <g opacity={rein(s, T.gefaelschte - 0.1, 0.25)}><FakeWebseite s={s} nummerAb={T.telefonnummer - 0.2} modalAb={T.will - 0.1} glut={rein(s, T.gefaelschte + 0.1, 0.25) * (0.7 + 0.3 * Math.sin(s * 12))} /></g>
          )}
        </Telefon>
      </Svg>
    </Buehne>
  );
};

/* ───────────── 4. ANMELDEN: Nummer wandert zum fremden Laptop, aber die Freigabe fehlt ───────────── */
export const AnmeldenSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const kopie = lauf(s, T.nummer1, T.nummer1 + 0.7, 0, 1);
  const lapK = rein(s, ab, 0.4);
  const deins = rein(s, T.so + 0.35, 0.4) * (1 - weg(s, T.allein - 0.45, 0.3)); // Vergleich: dein eigener Laptop, normal verbunden
  // Das Kabel kommt vom fremden Laptop, stößt an und prallt ab
  const stoss = s < T.reicht ? lauf(s, T.allein - 0.1, T.reicht, 0, 0.93) : 0.93 - 0.6 * ausholen(s, T.reicht, 0.45);
  const zust = rein(s, T.zustimmung - 0.1, 0.3);
  const puls = zust * (0.5 + 0.5 * Math.sin((s - T.zustimmung) * 9));
  return (
    <Buehne zoom={lauf(s, ab, T.deshalb, 1.0, 1.04)} ueber={<Nachgestellt />}>
      <Svg>
        {deins < 0.5 && <Kabel s={s} k={stoss} d={KABEL_RUECK} farbe={s >= T.reicht ? NOIR_ROT : GEIST} dicke={1.3} />}
        <Kabel s={s} k={deins > 0.5 ? lauf(s, T.so + 0.6, T.so + 1.1, 0, 1) : 0} d={KABEL} farbe={WA} dicke={1.3} />
        <g transform={`translate(${520 * deins} 0)`} opacity={1 - deins}>
          <Laptop id="anm" x={LX} y={LY} g={LG} k={lapK} flacker={Math.sin(s * 19) > 0.7 ? 1 : 0}><LaptopVerknuepfen s={s} nummerAb={T.nummer1 + 0.6} weiterAb={17.2} wartetAb={T.reicht - 0.05} /></Laptop>
        </g>
        {deins > 0 && <g transform={`translate(${520 * (1 - deins)} 0)`} opacity={deins}><EigenerLaptop an={rein(s, T.so + 1.0, 0.3)} /></g>}
        <Funken x={K0[0]} y={K0[1] - 20} s={s} ab={T.reicht - 0.02} farbe={NOIR_ROT} g={1.5} />
        <Telefon id="anm-ich" x={HX} y={HY} g={HG} rand={zust > 0.3 ? NOIR_ORANGE : undefined}><FakeWebseite s={s} nummerAb={-10} modalAb={-10} />{s >= T.zustimmung - 0.25 && <g><rect x={-200} y={-410} width={400} height={820} fill="#0a0f12" opacity={lauf(s, T.zustimmung - 0.25, T.zustimmung - 0.1, 0, 1)} /><g opacity={zust}><text y={-20} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={900} fontSize={170} fill={NOIR_ORANGE} opacity={0.75 + 0.25 * puls}>?</text><text y={60} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={42} fill="#fff">Zustimmung</text></g></g>}</Telefon>
        {kopie > 0 && kopie < 1 && (
          <g transform={`translate(${mix(HX, LX + 30, kopie)} ${mix(HY - 8, LY - 20, kopie) - Math.sin(kopie * Math.PI) * 190})`}>
            <rect x={-205} y={-42} width={410} height={84} rx={16} fill={NOIR_ORANGE} />
            <text y={16} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={44} fill="#04070a">{NUMMER}</text>
          </g>
        )}
      </Svg>
      <DeinSchild />
      <FremdSchild k={lapK * (deins > 0.05 ? 0 : 1)} />
      <FremdSchild k={deins} text="Dein Laptop" farbe="#fff" />
    </Buehne>
  );
};

/** Dein eigener Laptop: durchgezogener Rand, grün, wenn verbunden */
const EigenerLaptop: React.FC<{ an: number }> = ({ an }) => (
  <Laptop id="eigenlap" x={LX} y={LY} g={LG} farbe={an > 0.5 ? WA : "#7b8590"} fremd={false}>
    <circle r={78} cy={-6} fill="none" stroke={WA} strokeWidth={12} opacity={an} />
    <path d="M-34 -6 L-10 20 L38 -34" stroke={WA} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={an} />
  </Laptop>
);

/* ───────────── 5. HÖHEPUNKT: Seite zeigt den Code → in WhatsApp eingegeben → Kabel steckt ───────────── */
const CodeZettel: React.FC<{ g?: number }> = ({ g = 1 }) => (
  <g transform={`scale(${g})`}>
    <rect x={-160} y={-46} width={320} height={92} rx={16} fill="#120b04" stroke={NOIR_ORANGE} strokeWidth={6} />
    <text y={19} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={54} fill="#fff" letterSpacing={3}>{CODE}</text>
  </g>
);

/** Ziffernblock im Handy, die gerade getippte Taste leuchtet */
const Tasten: React.FC<{ taste?: string }> = ({ taste }) => (
  <g>
    <rect x={-200} y={78} width={400} height={332} fill="#1a242b" />
    {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((z, i) => z && (
      <g key={z} transform={`translate(${-128 + (i % 3) * 128} ${122 + Math.floor(i / 3) * 76})`}>
        <rect x={-58} y={-32} width={116} height={64} rx={14} fill={z === taste ? NOIR_ORANGE : "#33424b"} />
        <text y={14} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={700} fontSize={40} fill={z === taste ? "#04070a" : "#e9edef"}>{z}</text>
      </g>
    ))}
  </g>
);

export const CodeSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const zurSeite = lauf(s, T.code1 - 0.5, T.code1, 0, 1); // vom fremden Laptop auf die falsche Seite
  const wechsel = lauf(s, T.whatsapp1 - 0.35, T.whatsapp1, 0, 1); // Seite schiebt sich weg, WhatsApp kommt
  const nah = lauf(s, T.whatsapp1 - 0.45, T.whatsapp1 + 0.15, 0, 1) * (1 - lauf(s, T.wahrheit + 0.15, T.damit, 0, 1));
  const tippAb = T.whatsapp1 + 0.2, takt = 0.16;
  const n = Math.max(0, Math.min(8, Math.floor((s - tippAb) / takt) + (s >= tippAb ? 1 : 0)));
  const ziffern = CODE.replace("-", "");
  const taste = n > 0 && s < tippAb + 8 * takt ? ziffern[n - 1] : undefined;
  const best = rein(s, T.wahrheit - 0.2, 0.15);
  const kabelK = lauf(s, T.damit - 0.05, T.fremdes, 0, 1);
  const frei = rein(s, T.fremdes - 0.05, 0.25);
  const ruck = s > T.fremdes && s < T.fremdes + 0.35 ? Math.sin(s * 80) * 8 : 0;
  return (
    <Buehne zoom={1 + 0.29 * nah + lauf(s, ab, T.gemeine + 0.8, 0, 0.02)} ursprung="-17% 45%" ueber={<Nachgestellt />}>
      <Svg>
        <Kabel s={s} k={kabelK} dicke={1.7} d={KABEL} />
        <g opacity={1 - 0.88 * nah}><Laptop id="code" x={LX} y={LY} g={LG} flacker={frei}>
          {frei < 0.5 ? <LaptopVerknuepfen s={s} nummerAb={-10} wartetAb={-10} codeAb={T.deshalb + 0.6} /> : <g opacity={frei}><LaptopChat s={s} mehr={[{ zeilen: ["Ich freu mich auf dich"], handyAb: 0, laptopAb: 0 }]} /></g>}
        </Laptop></g>
        <Funken x={LX} y={K3[1]} s={s} ab={T.fremdes - 0.05} farbe={GEIST} g={2} />
        <Telefon id="code-ich" x={HX + ruck} y={HY} g={HG} rand={frei > 0 ? GEIST : undefined}>
          <g transform={`translate(${-420 * wechsel} 0)`}>
            <rect x={-200} y={-410} width={400} height={820} fill="#f2efe8" />
            <rect x={-186} y={-388} width={372} height={50} rx={25} fill="#fff" stroke={NOIR_ROT} strokeWidth={3} />
            <text x={-168} y={-354} fontFamily={TEXT_SCHRIFT} fontSize={24} fill="#b32020">malwettbewerb-voting.info</text>
            <text y={-230} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={38} fill="#222">Dein Code:</text>
            <rect x={-172} y={-196} width={344} height={108} rx={18} fill="#fff" stroke="#c9b9a0" strokeWidth={4} />
            {zurSeite >= 1 && <text y={-124} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={56} fill="#111" letterSpacing={3}>{CODE}</text>}
            {zurSeite < 1 && [0, 1, 2].map((i) => <circle key={i} cx={-40 + i * 40} cy={-142 - 12 * Math.max(0, Math.sin(s * 8 - i * 0.9))} r={11} fill="#b9ab92" />)}
            <text y={-10} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={600} fontSize={32} fill="#333">Jetzt in WhatsApp</text>
            <text y={32} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={600} fontSize={32} fill="#333">eingeben, damit deine</text>
            <text y={74} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={600} fontSize={32} fill="#333">Stimme zählt</text>
            <g transform="translate(-92 210) scale(0.9)"><Kinderbild i={2} /></g><g transform="translate(92 210) scale(0.9)"><Kinderbild i={3} /></g>
          </g>
          <g transform={`translate(${420 * (1 - wechsel)} 0)`}>
            <rect x={-200} y={-410} width={400} height={820} fill="#0b141a" />
            <rect x={-200} y={-410} width={400} height={96} fill="#1f2c34" />
            <text x={-172} y={-346} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={38} fill={WA}>WhatsApp</text>
            <text y={-246} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={38} fill="#e9edef">Gerät verknüpfen</text>
            <rect x={-172} y={-212} width={344} height={108} rx={18} fill="#111d24" stroke={n > 0 ? NOIR_ORANGE : "#3b4a54"} strokeWidth={5} />
            <text x={-134} y={-140} fontFamily={ZAHLEN_SCHRIFT} fontSize={56} fill="#fff" letterSpacing={3}>{ziffern.slice(0, Math.min(4, n))}{n > 4 ? `-${ziffern.slice(4, n)}` : ""}{n < 8 && Math.floor(s * 4) % 2 ? "|" : ""}</text>
            <rect x={-160} y={-64} width={320} height={86} rx={43} fill={WA} opacity={n >= 8 ? 1 : 0.35} />
            <text y={-7} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill="#04070a">{best > 0 ? "Bestätigt" : "Bestätigen"}</text>
            <Tasten taste={taste} />
            <Tippen x={0} y={-21} s={s} ab={T.wahrheit - 0.25} />
          </g>
        </Telefon>
        {zurSeite > 0 && zurSeite < 1 && <g transform={`translate(${mix(LX + 30, HX, zurSeite)} ${mix(LY - 20, HY - 142 * HG, zurSeite) - Math.sin(zurSeite * Math.PI) * 170})`}><CodeZettel /></g>}
        <g transform="translate(806 1220)"><Stempel s={s} ab={T.frei - 0.35} text="FREIGEGEBEN" breite={470} dreh={-6} /></g>
      </Svg>
      <DeinSchild k={1 - nah} />
      <FremdSchild k={1 - nah} />
    </Buehne>
  );
};

/* ───────────── 6. DAS GEMEINE: gleicher Chat, aber der Laptop schreibt mit ───────────── */
export const GemeinSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const mehr: Nachricht[] = [
    { zeilen: ["Ich freu mich", "auf dich"], handyAb: -10, laptopAb: -10 },
    { zeilen: ["Mit Kuchen?"], handyAb: T.normal2 - 0.55, laptopAb: T.normal2 - 0.3 },
    { zeilen: ["Immer!"], eigen: true, handyAb: T.normal2 + 0.5, laptopAb: T.normal2 + 0.75 },
    // Die Täter schreiben am Laptop. Das Handy zeigt die Nachricht kurz danach auch, als wäre sie von dir.
    { zeilen: ["Kannst du mir", "Geld leihen?"], eigen: true, fremd: true, laptopAb: T.schreiben - 0.1, handyAb: T.schreiben + 0.4 },
  ];
  const aufLaptop = lauf(s, T.lesen - 0.5, T.lesen + 0.1, 0, 1);
  return (
    <Buehne zoom={1 + 0.02 * aufLaptop} ursprung="50% 50%" ueber={<Nachgestellt />}>
      <Svg>
        <Kabel s={s} k={1} dicke={1.3} d={KABEL} />
        <Laptop id="gem" x={LX} y={LY} g={LG} an={0.75 + 0.25 * aufLaptop} flacker={Math.sin(s * 17) > 0.6 ? 1 : 0}><LaptopChat s={s} mehr={mehr} /></Laptop>
        <Telefon id="gem-ich" x={HX} y={HY} g={HG}><DeinChat s={s} mehr={mehr} /></Telefon>
      </Svg>
      <DeinSchild k={rein(s, ab, 0.3)} />
      <FremdSchild k={rein(s, ab, 0.3)} />
    </Buehne>
  );
};

/* ───────────── 12. ROTENBURG: Zahlungsaufforderung an die Kontakte ───────────── */
const KONTAKTE: [number, number][] = [[235, 560], [845, 560], [235, 1180], [845, 1180]];
const Person: React.FC<{ farbe?: string; r?: number }> = ({ farbe = "#55636b", r = 70 }) => (
  <g>
    <circle r={r} fill="#1a2428" stroke={farbe} strokeWidth={6} />
    <circle cy={-r * 0.22} r={r * 0.32} fill={farbe} />
    <path d={`M${-r * 0.55} ${r * 0.62} C${-r * 0.5} ${r * 0.15} ${r * 0.5} ${r * 0.15} ${r * 0.55} ${r * 0.62}`} fill={farbe} />
  </g>
);

export const RotenburgSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const netz = rein(s, T.kontakte - 0.25, 0.4);
  if (s >= T.vierstelligen - 0.3)
    return (
      <PapierBeleg s={s} ab={T.vierstelligen - 0.3} bild={`${R}/beleg-polizei-rotenburg-320.png`} von={660} bis={1396} mitte={850} quelle="Presseportal · Polizei Heidekreis"
        ausgelassen={{ x: 70, y: 664, b: 246, h: 80 }}
        marken={[
          { ab: T.vierstelligen, x: 76, y: 996, b: 470, h: 66 },
          { ab: T.nach + 0.2, x: 286, y: 1158, b: 656, h: 66 }, { ab: T.nach + 0.55, x: 76, y: 1239, b: 822, h: 66 }, { ab: T.nach + 0.95, x: 76, y: 1320, b: 138, h: 66 },
        ]} />
    );
  return (
    <Buehne>
      <div style={{ position: "absolute", left: 45, top: 330, width: 990, height: 1080, borderRadius: 26, overflow: "hidden", boxShadow: "0 30px 90px rgba(0,0,0,0.85)", opacity: rein(s, ab, 0.3) }}>
        <Img src={staticFile(`${R}/rotenburg-rathaus.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + lauf(s, ab, ab + 5, 0, 0.07)})`, filter: `brightness(${1 - 0.72 * netz})` }} />
      </div>
      <div style={{ position: "absolute", left: 45, top: 246, display: "flex", alignItems: "center", gap: 16, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 44, color: "#f4f1ea", opacity: rein(s, ab, 0.3) }}>
        <div style={{ width: 12, height: 50, borderRadius: 4, background: NOIR_ORANGE }} />Rathaus Rotenburg (Wümme)
      </div>
      <Svg>
        {KONTAKTE.map(([x, y], i) => {
          const an = rein(s, T.kontakte + i * 0.1, 0.3);
          const alarm = rein(s, T.ploetzlich + i * 0.08, 0.2);
          return (
            <g key={i} opacity={an}>
              <line x1={540} y1={870} x2={mix(540, x, an)} y2={mix(870, y, an)} stroke={alarm > 0.5 ? NOIR_ROT : GEIST} strokeWidth={7} strokeDasharray="14 10" strokeDashoffset={-s * 60} />
              <g transform={`translate(${x} ${y}) scale(${Math.min(1.05, schwung(s, T.kontakte + i * 0.1))})`}><Person farbe={alarm > 0.5 ? NOIR_ROT : "#c4ced3"} r={92} /></g>
            </g>
          );
        })}
        <g transform={`translate(540 870) scale(${1.7 * Math.min(1.1, schwung(s, T.kontakte - 0.25))})`} opacity={netz}><Person farbe={GEIST} /></g>
      </Svg>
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

const TabZeichen: React.FC<{ i: number; farbe: string }> = ({ i, farbe }) => (
  <g stroke={farbe} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {i === 0 && <path d="M-18 -14 H18 V10 H-4 L-14 19 V10 H-18 Z" />}
    {i === 1 && <path d="M-14 -16 C-18 4 -2 20 16 15 L17 5 L7 1 L2 6 C-4 3 -7 -2 -8 -6 L-3 -10 L-6 -18 Z" />}
    {i === 2 && <><circle r={17} strokeDasharray="20 7" /><circle r={7} fill={farbe} stroke="none" /></>}
    {i === 3 && <><circle cy={-7} r={9} /><path d="M-17 18 C-15 3 15 3 17 18" /></>}
  </g>
);

export const PruefSzene: React.FC<{ s: number }> = ({ s }) => {
  const pfadK = rein(s, T.iphone - 0.05, 0.3);
  const tipp = T.iphone + 1.0; // „unten rechts“
  const android = s >= T.android - 0.05;
  const listAb = T.dort + 0.85; // Tipp auf „Verknüpfte Geräte“
  const liste = s >= listAb;
  const listK = rein(s, listAb, 0.4);
  const punkte = s > T.punkte - 0.3 && s < listAb ? 0.5 + 0.5 * Math.sin((s - T.punkte) * 12) : 0;
  const offen = lauf(s, T.oeffne + 0.75, T.oeffne + 1.1, 0, 1);
  const unbekannt = rein(s, T.kennst - 0.1, 0.3);
  const druck = T.sofort - 0.2;
  const aus = rein(s, T.sofort, 0.15); // Laptop wird schwarz
  const raus = lauf(s, T.sofort + 0.15, T.sofort + 0.6, 0, 1);
  const riss = lauf(s, T.sofort, T.sofort + 0.12, 0, 1);
  const fall = lauf(s, T.sofort + 0.05, T.sofort + 0.7, 0, 1, (x) => x * x);
  const ichX = mix(540, HX, listK);
  const lapX = mix(1500, LX, listK);
  const nahK = (lauf(s, T.iphone + 0.5, T.iphone + 0.95, 0, 1) - lauf(s, T.iphone + 1.5, T.iphone + 1.95, 0, 1)) + (lauf(s, T.punkte - 0.45, T.punkte, 0, 1) - lauf(s, T.dort - 0.1, T.dort + 0.4, 0, 1));
  return (
    <Buehne zoom={1 + 0.04 * nahK} ursprung={android ? "62% 20%" : "62% 72%"} ueber={<Nachgestellt />}>
      {!liste && <Schildchen text={android ? "Android" : "iPhone"} k={pfadK} links={240} breite={600} top={104} />}
      <Svg>
        {liste && (
          <g>
            <Laptop id="pruef-geist" x={lapX} y={LY} g={LG} an={1 - 0.8 * aus} flacker={Math.sin(s * 19) > 0.6 ? 1 : 0}>{aus < 1 && <g opacity={1 - aus}><LaptopChat s={s} mehr={[{ zeilen: ["Ich freu mich auf dich"], handyAb: 0, laptopAb: 0 }]} /></g>}</Laptop>
            <g opacity={listK}>
              {riss <= 0 ? <Kabel s={s} k={1} dicke={1.4} d={KABEL} /> : (
                <>
                  <path d={pfad(K0, A1, [A2[0], A2[1] + 120 * fall], [KM[0] - 30 - 150 * fall, KM[1] + 230 * fall])} fill="none" stroke={GEIST} strokeWidth={13} strokeLinecap="round" opacity={0.75 * c01((1 - fall) * 2.5)} />
                  <path d={pfad([KM[0] + 30 + 190 * fall, KM[1] + 300 * fall], [B1[0] + 60 * fall, B1[1] + 60 * fall], B2, K3)} fill="none" stroke="#4b6a72" strokeWidth={13} strokeLinecap="round" opacity={c01((1 - fall) * 2.5)} />
                </>
              )}
            </g>
            <Funken x={KM[0]} y={KM[1]} s={s} ab={T.sofort - 0.02} farbe={GEIST} g={1.5} />
          </g>
        )}
        <Telefon id="pruef" x={ichX} y={mix(830, HY, listK)} g={mix(1.45, HG, listK)} rand={android && !liste ? "#6b7078" : undefined}>
          {!liste ? (
            <g>
              <Kopf titel="WhatsApp" farbe="#2a3942" punkte={android ? punkte : 0} ohnePunkte={!android} />
              {s > tipp + 0.2 && !android ? (
                <g opacity={rein(s, tipp + 0.2, 0.2)}>
                  <Zeile y={-250} text="Konto" icon="K" />
                  <Zeile y={-150} text="Verknüpfte Geräte" icon="V" hervor={rein(s, T.einstellungen - 0.2, 0.3)} />
                  <Zeile y={-50} text="Datenschutz" icon="D" />
                  <Zeile y={50} text="Speicher" icon="S" />
                </g>
              ) : (
                ["Mama", "Tom", "Arbeit", "Fußballgruppe"].map((n, i) => <Zeile key={n} y={-250 + i * 100} text={n} icon={n[0]} />)
              )}
              <g opacity={1 - c01((s - (T.android - 0.05)) * 5)}>
                <rect x={-200} y={300} width={400} height={110} fill="#1f2c34" />
                {["Chats", "Anrufe", "Status", "Profil"].map((n, i) => {
                  const farbe = i === 3 && s > tipp - 0.35 ? NOIR_ORANGE : "#aebac1";
                  return <g key={n} transform={`translate(${-150 + i * 100} 342)`}>
                    <TabZeichen i={i} farbe={farbe} />
                    <text y={49} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={24} fill={farbe}>{n}</text>
                  </g>;
                })}
                <Tippen x={150} y={345} s={s} ab={tipp} />
              </g>
              {s > T.punkte + 0.35 && (
                <g opacity={rein(s, T.punkte + 0.35, 0.2)}>
                  <rect x={-122} y={-330} width={316} height={290} rx={14} fill="#233138" stroke="#3b4a54" strokeWidth={2} />
                  {["Neue Gruppe", "Verknüpfte Geräte", "Einstellungen"].map((n, i) => (
                    <g key={n} transform={`translate(-98 ${-270 + i * 88})`}>
                      {i === 1 && <rect x={-14} y={-44} width={296} height={68} rx={10} fill={NOIR_ORANGE} opacity={0.45 * rein(s, T.dort, 0.3)} />}
                      <text x={0} y={2} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={29} fill="#e9edef">{n}</text>
                    </g>
                  ))}
                </g>
              )}
              <Tippen x={176} y={-360} s={s} ab={T.punkte + 0.2} />
              <Tippen x={40} y={-190} s={s} ab={T.dort + 0.6} />
              {offen < 1 && (
                <g opacity={1 - offen}>
                  <rect x={-200} y={-410} width={400} height={820} fill="#141d2b" />
                  {new Array(12).fill(0).map((_, i) => i !== 4 && <rect key={i} x={-160 + (i % 3) * 115} y={-300 + Math.floor(i / 3) * 135} width={90} height={90} rx={22} fill="#2a3850" />)}
                  <g transform={`translate(0 -120) scale(${1 + 6 * offen})`}>
                    <rect x={-55} y={-55} width={110} height={110} rx={28} fill={WA} />
                    <path d="M-30 26 L-24 8 A28 28 0 1 1 -12 20 Z" fill="none" stroke="#fff" strokeWidth={8} strokeLinejoin="round" />
                  </g>
                  <text y={-34} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={700} fontSize={28} fill="#fff">WhatsApp</text>
                  <Tippen x={0} y={-120} s={s} ab={T.oeffne + 0.65} />
                </g>
              )}
            </g>
          ) : (
            <g opacity={listK}>
              <rect x={-200} y={-410} width={400} height={96} fill="#1f2c34" />
              <text x={-180} y={-346} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill="#e9edef">Verknüpfte Geräte</text>
              <g transform="translate(0 -220)">
                <rect x={-188} y={-62} width={376} height={124} rx={16} fill="#1a262d" />
                <text x={-164} y={-8} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill="#e9edef">Dein Laptop</text>
                <text x={-164} y={36} fontFamily={TEXT_SCHRIFT} fontSize={30} fill={WA}>Zuletzt aktiv: heute</text>
              </g>
              <g transform={`translate(${-420 * raus} -80)`} opacity={1 - raus}>
                <rect x={-188} y={-62} width={376} height={270} rx={16} fill={unbekannt > 0.5 ? "#3a1518" : "#1a262d"} stroke={NOIR_ROT} strokeWidth={6 * unbekannt} />
                <text x={-164} y={-8} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill="#e9edef">Chrome, Windows</text>
                <text x={-164} y={36} fontFamily={TEXT_SCHRIFT} fontSize={30} fill={unbekannt > 0.5 ? "#ff9a9a" : WA}>{unbekannt > 0.5 ? "Kennst du nicht?" : "Zuletzt aktiv: heute"}</text>
                <g opacity={rein(s, T.kennst + 0.1, 0.25)}>
                  <rect x={-160} y={86} width={320} height={86} rx={43} fill={NOIR_ROT} />
                  <text y={141} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={38} fill="#fff">Abmelden</text>
                </g>
              </g>
              <Tippen x={0} y={50} s={s} ab={druck} />
            </g>
          )}
        </Telefon>
      </Svg>
      {liste && <><DeinSchild k={listK} /><FremdSchild k={listK} text={aus > 0.5 ? "Abgemeldet" : "Fremdes Gerät"} farbe={aus > 0.5 ? "#8b989d" : GEIST} /></>}
    </Buehne>
  );
};

/* ───────────── 9. REGEL: eigener Laptop ja, fremde Seite nein ───────────── */
export const EigenSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const tipp = T.eigenen + 0.45;
  const kabelK = lauf(s, tipp + 0.15, tipp + 0.6, 0, 1);
  return (
    <Buehne zoom={lauf(s, ab, T.fremdeSeite, 1.0, 1.04)} ueber={<Nachgestellt />}>
      <Svg>
        <Kabel s={s} k={kabelK} farbe={WA} dicke={1.5} d={KABEL} />
        <EigenerLaptop an={rein(s, tipp + 0.55, 0.2)} />
        <Telefon id="eigen" x={HX} y={HY} g={HG} rand={kabelK >= 1 ? WA : undefined}>
          <rect x={-200} y={-410} width={400} height={96} fill="#1f2c34" />
          <text x={-180} y={-346} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill="#e9edef">Verknüpfte Geräte</text>
          <rect x={-170} y={-190} width={340} height={96} rx={48} fill={WA} />
          <text y={-130} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={35} fill="#04070a">Gerät hinzufügen</text>
          <g opacity={rein(s, tipp + 0.6, 0.25)}>
            <rect x={-188} y={-50} width={376} height={124} rx={16} fill="#1a262d" stroke={WA} strokeWidth={4} />
            <text x={-164} y={4} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill="#e9edef">Dein Laptop</text>
            <text x={-164} y={48} fontFamily={TEXT_SCHRIFT} fontSize={30} fill={WA}>Gerade verbunden</text>
          </g>
          <Tippen x={0} y={-142} s={s} ab={tipp} />
        </Telefon>
      </Svg>
      <DeinSchild />
      <FremdSchild text="Dein Laptop" farbe="#fff" />
    </Buehne>
  );
};

/** Die bekannte falsche Seite verlangt nacheinander Code, Scan und Bestätigung. Auf „Brich ab“ fliegt sie weg. */
export const RegelSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const wisch = lauf(s, T.brich - 0.05, T.brich + 0.45, 0, 1);
  const finger = rein(s, T.brich - 0.25, 0.2) * (1 - weg(s, T.brich + 0.35, 0.2));
  const da = [T.eingibst, T.scannst, T.bestaetigst].map((z) => ausholen(s, z - 0.3, 0.35));
  const feld = (i: number, y: number, h: number, inhalt: React.ReactNode) => (
    <g transform={`translate(0 ${y + 30 * (1 - da[i])})`} opacity={c01(da[i] * 2)}>
      <rect x={-180} y={0} width={360} height={h} rx={18} fill="#fff" stroke="#cfc5b2" strokeWidth={3} />
      {inhalt}
    </g>
  );
  return (
    <Buehne zoom={lauf(s, ab, T.keine, 1.0, 1.03)} ueber={<Nachgestellt />}>
      <Svg>
        <Telefon id="regel" x={540} y={830} g={1.5} k={rein(s, ab, 0.3)}>
          <g transform={`translate(0 ${-880 * wisch})`}>
            <rect x={-200} y={-410} width={400} height={820} fill="#f2efe8" />
            <rect x={-186} y={-388} width={372} height={50} rx={25} fill="#fff" stroke={NOIR_ROT} strokeWidth={4} />
            <text x={-168} y={-354} fontFamily={TEXT_SCHRIFT} fontSize={24} fill="#b32020">malwettbewerb-voting.info</text>
            <g opacity={1 - c01(da[0] * 3)}>
              <text y={-240} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={31} fill="#222">Kinder-Malwettbewerb</text>
              <g transform="translate(0 -40) scale(2)"><Kinderbild i={2} /></g>
              <text y={190} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={700} fontSize={29} fill="#222">Stimme jetzt bestätigen</text>
            </g>
            {feld(0, -310, 176, <><text y={48} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={700} fontSize={30} fill="#222">Dein Code:</text><text y={112} textAnchor="middle" fontFamily={ZAHLEN_SCHRIFT} fontSize={62} letterSpacing={3} fill="#111">{CODE}</text><text y={156} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={600} fontSize={28} fill="#333">in WhatsApp eingeben</text></>)}
            {feld(1, -112, 270, <><text y={52} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={700} fontSize={32} fill="#222">QR-Code scannen</text><g transform="translate(-84 74)" fill="#222">{new Array(81).fill(0).map((_, i) => { const x = i % 9, y = Math.floor(i / 9); const ecke = (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5); return ecke || random(`q${i}`) > 0.5 ? <rect key={i} x={x * 18.8} y={y * 19} width={18.8} height={19} fill={ecke && x % 6 === 1 && y % 6 === 1 ? "#fff" : "#222"} /> : null; })}</g></>)}
            <g transform={`translate(0 ${180 + 30 * (1 - da[2])})`} opacity={c01(da[2] * 2)}>
              <rect x={-180} width={360} height={116} rx={18} fill="#fff" stroke="#cfc5b2" strokeWidth={3} /><text y={50} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={700} fontSize={31} fill="#222">Anfrage in WhatsApp</text><text y={92} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={700} fontSize={31} fill="#222">bestätigen</text>
            </g>
          </g>
        </Telefon>
        {finger > 0 && <g transform={`translate(600 ${mix(1425, 520, wisch)})`} opacity={finger}><circle r={46} fill="#fff" opacity={0.85} /><path d={`M0 60 V${60 + 260 * wisch}`} stroke="#fff" strokeWidth={26} strokeLinecap="round" opacity={0.35} /></g>}
      </Svg>
    </Buehne>
  );
};

/* ───────────── 11. SCHLUSS: Figur, ruhig ───────────── */
export const SchlussSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `scale(${lauf(s, ab, ENDE, 1.0, 1.08, SANFT)})`, opacity: rein(s, ab, 0.3) }}>
      <Img src={staticFile("posen/a-10-stopp-geste.jpg")} style={{ position: "absolute", left: -180, top: 130, width: 1300, height: 1300, WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 14%, #000 82%, transparent 100%)" }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.9) 82%)" }} />
  </AbsoluteFill>
);

/* ───────────── GENAU EIN COVER ───────────── */
export const CoverGhost: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#04070a", overflow: "hidden" }}>
    <RauerGrund ton="#0a0f12" />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 45% at 50% 62%, rgba(126,232,250,0.16) 0%, rgba(0,0,0,0) 70%)" }} />
    <Img src={staticFile("posen/a-9-lupe-nah-am-bildschirm.jpg")} style={{ position: "absolute", left: 330, top: 1130, width: 860, height: 860, objectFit: "cover", WebkitMaskImage: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 60%, transparent 100%)" }} />
    <Svg>
      <path d="M 262 810 C 262 580, 735 570, 735 775" fill="none" stroke={GEIST} strokeWidth={46} opacity={0.2} />
      <path d="M 262 810 C 262 580, 735 570, 735 775" fill="none" stroke={GEIST} strokeWidth={17} strokeLinecap="round" />
      <Laptop id="cov" x={735} y={980} g={0.9}><LaptopChat mehr={[{ zeilen: ["Ich freu mich auf dich"], handyAb: -10, laptopAb: -10 }]} /></Laptop>
      <Telefon id="cov-ich" x={262} y={1290} g={1.1} rand="#f4f1ea"><DeinChat mehr={[{ zeilen: ["Ich freu mich", "auf dich"], handyAb: -10, laptopAb: -10 }]} /></Telefon>
    </Svg>
    <div style={{ position: "absolute", left: 30, right: 30, top: 90, textAlign: "center", fontFamily: ANTON_SCHRIFT, lineHeight: 1.0, letterSpacing: 2, color: "#fff" }}>
      <div style={{ fontSize: 172 }}>WER LIEST DEIN</div>
      <div style={{ fontSize: 158, whiteSpace: "nowrap" }}>WHATSAPP <span style={{ color: GEIST }}>MIT?</span></div>
      <div style={{ marginTop: 34, fontSize: 104, color: GEIST }}>DU HAST ES ERLAUBT</div>
    </div>
  </AbsoluteFill>
);
