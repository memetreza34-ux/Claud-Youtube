import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { Banknote, Check, CreditCard, Landmark, Lock, Phone, PhoneOff, Undo2, UserRound } from "lucide-react";
import { RauerGrund } from "../doku-bausteine";
import { ausholen, c01, lauf, mix, NOIR_GRUEN, NOIR_ORANGE, NOIR_ROT, rein, schwung, weg } from "../noir-buehne";
import { NEU } from "../plaene/short-03a";
import { ANTON_SCHRIFT, TEXT_SCHRIFT, ZAHLEN_SCHRIFT } from "../stil";
import type { Szene } from "../regie/typen";
import { Z } from "../video03-zeiten";
import { PapierBeleg } from "./papier-beleg";

// Szenen für Short 03a, Fassung 2. Video 03 und die Shorts b/c nutzen sie nicht.
// Ein Handy trägt alles: Anruf → Behauptung des Anrufers (Zettel, nie als echte Buchung) → Banking-App → Freigabe → Regel am selben Knopf.
const EUS = "Polizei Euskirchen, 27.11.2026";
const EIGENE_MEDIEN = "short-03a-v2";
const BLAU = "#24486e";
const TINTE = "#1b1d24";
const GRAU = "#5b6472";

const Hinweis: React.FC<{ text?: string }> = ({ text = "NACHGESTELLT" }) => (
  <div style={{ position: "absolute", left: 40, top: 40, fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: "rgba(255,255,255,0.85)", background: "rgba(10,10,14,0.85)", border: "2px solid rgba(255,255,255,0.4)", padding: "4px 12px", borderRadius: 6 }}>{text}</div>
);

const Grund: React.FC<{ rot?: number; children: React.ReactNode }> = ({ rot = 0, children }) => (
  <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0d0c10" }}>
    <RauerGrund ton="#0d0c10" />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 42%, rgba(80,140,255,${0.15 * (1 - rot)}), transparent 70%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 42%, rgba(239,68,68,${0.22 * rot}), transparent 70%)` }} />
    {children}
  </AbsoluteFill>
);

/** Handy 700 × 1370, steht immer ganz im Bild über den Untertiteln */
const HL = 190, HT = 120, HB = 700, HH = 1370;
const Handy: React.FC<{ grund: string; dy?: number; dreh?: number; rand?: string; children: React.ReactNode; ueber?: React.ReactNode }> = ({ grund, dy = 0, dreh = 0, rand = "#34343c", children, ueber }) => (
  <div style={{ position: "absolute", left: HL, top: HT, width: HB, height: HH, transform: `translateY(${dy}px) rotate(${dreh}deg)` }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 78, border: `10px solid ${rand}`, background: grund, overflow: "hidden", boxShadow: "0 50px 110px rgba(0,0,0,0.85)", fontFamily: TEXT_SCHRIFT }}>
      <div style={{ position: "absolute", left: "50%", top: 20, width: 150, height: 40, marginLeft: -75, borderRadius: 20, background: "#000", zIndex: 5 }} />
      {children}
    </div>
    {ueber}
  </div>
);

const Sprechblase: React.FC<{ s: number; ab: number; bis?: number; top: number; text: string; strichAb?: number }> = ({ s, ab, bis = 9999, top, text, strichAb = 9999 }) => {
  if (s < ab || s > bis + 0.3) return null;
  const strich = lauf(s, strichAb, strichAb + 0.35, 0, 1);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 22, background: "#f4f1ea", color: TINTE, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 46, lineHeight: 1.2, padding: "24px 36px", borderRadius: "38px 38px 38px 8px", boxShadow: "0 20px 50px rgba(0,0,0,0.6)", opacity: rein(s, ab, 0.1) * (1 - weg(s, bis, 0.25)), transform: `scale(${0.86 + 0.14 * Math.min(1.2, schwung(s, ab))})`, transformOrigin: "10% 100%" }}>
        <Phone size={50} strokeWidth={2.4} color={NOIR_ORANGE} style={{ flexShrink: 0 }} />
        <span>„{text}“</span>
        {strich > 0 && <div style={{ position: "absolute", left: 24, top: "48%", height: 10, width: `calc(${strich * 100}% - 48px)`, borderRadius: 5, background: NOIR_ROT }} />}
      </div>
    </div>
  );
};

/** Zeigende Hand, Spitze bei x/y. Kommt von rechts, damit sie nie über die Untertitel fährt. */
const Finger: React.FC<{ x: number; y: number; k: number; druck?: number }> = ({ x, y, k, druck = 0 }) =>
  k <= 0 ? null : (
    <svg width={230} height={230} viewBox="0 0 24 24" style={{ position: "absolute", left: x - 78 + (1 - k) * 330, top: y - 10 + (1 - k) * 40, transform: `scale(${1 - 0.1 * druck})`, transformOrigin: "35% 8%", opacity: c01(k * 3), filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.55))" }}>
      <path d="M6 14 V4 a2 2 0 0 1 4 0 V8.6 a2 2 0 0 1 4 0.4 a2 2 0 0 1 4 1 a2 2 0 0 1 4 1 v3 a8 8 0 0 1 -8 8 h-2 c-2.8 0-4.5-.86-5.99-2.34 l-3.6-3.6 a2 2 0 0 1 2.83-2.82 L6 14 Z" fill="#15151a" stroke={NOIR_ORANGE} strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M10 9 V12 M14 9.4 V12 M18 10.4 V12" stroke={NOIR_ORANGE} strokeWidth={1.1} strokeLinecap="round" fill="none" />
    </svg>
  );

/* ───────── Anruf ───────── */
const NUMMER = "0201 •••• ••• 0";
const uhr = (t: number) => `00:${String(Math.max(0, Math.floor(t))).padStart(2, "0")}`;
const Welle: React.FC<{ s: number; hoehe?: number }> = ({ s, hoehe = 110 }) => (
  <svg width={500} height={hoehe} style={{ display: "block", margin: "0 auto" }}>
    {new Array(22).fill(0).map((_, i) => {
      const h = (0.2 + 0.8 * Math.abs(Math.sin(s * 9 + i * 1.3) * Math.sin(s * 2.3 + i))) * hoehe;
      return <rect key={i} x={i * 22.7} y={(hoehe - h) / 2} width={12} height={h} rx={6} fill="#7fb0ff" />;
    })}
  </svg>
);
const Bank: React.FC<{ g?: number }> = ({ g = 170 }) => (
  <div style={{ width: g, height: g, borderRadius: g / 2, background: BLAU, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", margin: "0 auto" }}><Landmark size={g * 0.54} strokeWidth={1.6} /></div>
);
const RundKnopf: React.FC<{ farbe: string; k?: number; children: React.ReactNode }> = ({ farbe, k = 1, children }) => (
  <div style={{ width: 150, height: 150, borderRadius: 75, background: farbe, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>{children}</div>
);

const Anruf: React.FC<{ s: number; ab: number; annehmen: number; nummerAb?: number; auflegen?: number; still?: boolean; nah?: number }> = ({ s, ab, annehmen, nummerAb = 9999, auflegen = 9999, still = false, nah = 0 }) => {
  const an = s >= annehmen, aus = s >= auflegen;
  const da = still ? 1 : rein(s, ab, 0.4);
  const nr = rein(s, nummerAb, 0.35);
  const klingel = !an && !aus ? Math.sin(s * 40) * 1.6 : 0;
  return (
    <Handy grund={aus ? "#0a0708" : "linear-gradient(180deg,#22324b,#0d1320 75%)"} dy={(1 - da) * 700} dreh={klingel}>
      <div style={{ color: "#fff", textAlign: "center", opacity: aus ? 0.55 : 1 }}>
        <div style={{ marginTop: 130, fontSize: 38, color: "#b9c8de" }}>{aus ? "Anruf beendet" : an ? uhr(s - annehmen) : "Eingehender Anruf"}</div>
        <div style={{ marginTop: 40 }}><Bank /></div>
        <div style={{ transform: `scale(${1 + 0.36 * nah})`, transformOrigin: "50% 0" }}>
        <div style={{ marginTop: 30, fontSize: 78, fontWeight: 800 }}>Ihre Bank</div>
        <div style={{ display: "inline-block", marginTop: 14, padding: "8px 22px", borderRadius: 18, fontFamily: ZAHLEN_SCHRIFT, fontSize: 62, letterSpacing: 2, color: nr > 0.5 ? NOIR_ORANGE : "#dbe5f3", boxShadow: `inset 0 0 0 ${6 * nr}px ${NOIR_ORANGE}`, transform: `scale(${1 + 0.14 * nr})` }}>{NUMMER}</div>
        </div>
        {an && !aus && <div style={{ marginTop: 56 }}><Welle s={s} /></div>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, display: "flex", justifyContent: an ? "center" : "space-around", opacity: aus ? 0.25 : 1 }}>
        <RundKnopf farbe={NOIR_ROT} k={aus ? 0.9 : 1}><PhoneOff size={70} /></RundKnopf>
        {!an && <RundKnopf farbe={NOIR_GRUEN} k={1 + 0.06 * Math.sin(s * 9)}><Phone size={70} /></RundKnopf>}
      </div>
    </Handy>
  );
};

/* ───────── Gespräch: die Beträge sind nur Worte des Anrufers ───────── */
const Zettel: React.FC<{ s: number; ab: number; betragAb: number; betrag: string; y: number; dreh: number }> = ({ s, ab, betragAb, betrag, y, dreh }) => {
  const k = ausholen(s, ab, 0.4);
  if (k <= 0) return null;
  const schloss = rein(s, Z.zurueckgehalten + 0.12, 0.3);
  const zurueck = rein(s, Z.stornieren - 0.15, 0.3);
  return (
    <div style={{ position: "absolute", left: 100, width: 880, top: y, height: 250, background: "#f3efe6", borderRadius: 14, boxShadow: "0 30px 60px rgba(0,0,0,0.7)", color: TINTE, fontFamily: TEXT_SCHRIFT, transform: `translateX(${(1 - k) * 700}px) rotate(${dreh}deg)`, opacity: c01(k * 2) }}>
      <div style={{ position: "absolute", left: 46, top: 32, fontSize: 40, fontWeight: 700, color: NOIR_ROT }}>angebliche Überweisung</div>
      <div style={{ position: "absolute", left: 42, top: 88, fontFamily: ZAHLEN_SCHRIFT, fontSize: 124, lineHeight: 1, transformOrigin: "0 50%", transform: `scale(${s < betragAb ? 1 : Math.min(1.08, 0.7 + 0.3 * schwung(s, betragAb))})`, color: s < betragAb ? "#b9b2a4" : TINTE }}>{s < betragAb ? "••••• €" : betrag}</div>
      <div style={{ position: "absolute", right: 44, top: 62, width: 126, height: 126 }}>
        <div style={{ position: "absolute", inset: 0, opacity: schloss * (1 - zurueck), transform: `scale(${mix(1.6, 1, schloss)})` }}><Lock size={126} strokeWidth={1.9} color="#9a5b00" /></div>
        <div style={{ position: "absolute", inset: 0, opacity: zurueck, transform: `rotate(${(1 - zurueck) * 160}deg)` }}><Undo2 size={126} strokeWidth={1.9} color={BLAU} /></div>
      </div>
    </div>
  );
};
const Gespraech: React.FC<{ s: number }> = ({ s }) => {
  // Bei „die echte Telefonnummer“ nah an Name und Nummer
  const nah = lauf(s, Z.echte - 0.25, Z.echte + 0.2, 0, 1) - lauf(s, Z.akzentfrei - 0.75, Z.akzentfrei - 0.3, 0, 1);
  return (
    <Grund>
      <AbsoluteFill style={{ filter: `brightness(${1 - 0.25 * rein(s, Z.zwei, 0.4)})` }}>
        <Anruf s={s} ab={Z.anruf - 0.1} annehmen={Z.akzentfrei - 0.3} nummerAb={Z.echte - 0.1} nah={nah} />
      </AbsoluteFill>
      <Sprechblase s={s} ab={Z.akzentfrei + 0.4} bis={Z.erzaehlt + 0.3} top={1070} text="Sicherheitsabteilung, guten Tag." />
      <Zettel s={s} ab={Z.zwei - 0.05} betragAb={Z.zehntausend - 0.1} betrag="10.000 €" y={930} dreh={-2.5} />
      <Zettel s={s} ab={Z.zwei + 0.3} betragAb={Z.zweitausend - 0.1} betrag="2.800 €" y={1215} dreh={1.8} />
      <Hinweis />
    </Grund>
  );
};

/* ───────── Banking-App ───────── */
const KNOPF_Y = 1010; // Oberkante des Freigabe-Knopfs im Handy
const AppKopf: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 90, height: 100, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, color: BLAU, fontSize: 44, fontWeight: 900, letterSpacing: 1 }}>
    <Landmark size={56} strokeWidth={2} /> IHRE BANK
  </div>
);
const Freigabe: React.FC<{ s: number; druckAb?: number; rotAb?: number; empfaengerRot?: number; geldAb?: number; betruegerAb?: number; gesperrt?: number }> = ({ s, druckAb = 9999, rotAb = 9999, empfaengerRot = 0, geldAb = 9999, betruegerAb = 9999, gesperrt = 0 }) => {
  const frei = s >= druckAb, rot = rein(s, rotAb, 0.3), b = s >= betruegerAb;
  const druck = frei ? 1 - rein(s, druckAb + 0.05, 0.25) : 0;
  const treffer = s > geldAb + 0.6 && s < betruegerAb + 0.6 ? 0.5 + 0.5 * Math.sin(s * 16) : 0;
  return (
    <>
      <AppKopf />
      <div style={{ position: "absolute", left: 50, right: 50, top: 260, fontSize: 60, fontWeight: 900, color: TINTE }}>Überweisung</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 370, height: 250, borderRadius: 34, background: "#fff", boxShadow: `inset 0 0 0 ${6 * Math.max(empfaengerRot, b ? 1 : 0)}px ${NOIR_ROT}`, transform: `scale(${1 + 0.03 * treffer})` }}>
        <div style={{ position: "absolute", left: 34, top: 60, width: 130, height: 130, borderRadius: 65, background: empfaengerRot > 0.5 || b ? "#fde4e4" : "#e4e8ee", display: "flex", alignItems: "center", justifyContent: "center" }}><UserRound size={80} strokeWidth={1.8} color={empfaengerRot > 0.5 || b ? NOIR_ROT : GRAU} /></div>
        <div style={{ position: "absolute", left: 196, top: 56, fontSize: 38, color: GRAU }}>Empfänger</div>
        <div style={{ position: "absolute", left: 196, top: 106, fontSize: 68, fontWeight: 900, color: empfaengerRot > 0.5 || b ? NOIR_ROT : TINTE }}>{b ? "Betrüger" : "unbekannt"}</div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 670, display: "flex", justifyContent: "space-between", fontSize: 40, color: GRAU }}><span>IBAN</span><span style={{ color: TINTE }}>•••• •••• ••••</span></div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 750, display: "flex", justifyContent: "space-between", fontSize: 40, color: GRAU }}><span>Betrag</span><span style={{ color: TINTE }}>••••• €</span></div>
      <div style={{ position: "absolute", left: 40, right: 40, top: KNOPF_Y, height: 160, borderRadius: 80, background: rot > 0.5 ? NOIR_ROT : NOIR_GRUEN, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontSize: 66, fontWeight: 900, transform: `scale(${1 - 0.07 * druck})`, opacity: 1 - 0.65 * gesperrt, boxShadow: frei || gesperrt > 0 ? "none" : `0 0 ${26 + 14 * Math.sin(s * 6)}px rgba(34,197,94,0.7)` }}>
        {frei && <Check size={72} strokeWidth={3.4} />}
        {rot > 0.5 ? "Überwiesen" : frei ? "Freigegeben" : "Freigeben"}
      </div>
    </>
  );
};
const Schein: React.FC<{ i: number; k: number }> = ({ i, k }) => {
  if (k <= 0 || k >= 1) return null;
  const x = 640 + (random(`sx${i}`) * 300) * k;
  const y = mix(HT + KNOPF_Y - 60, -120, k);
  return (
    <div style={{ position: "absolute", left: x - 85, top: y - 46, width: 170, height: 92, borderRadius: 12, background: "linear-gradient(135deg,#5fbf6a,#2e7d3c)", border: "3px solid #bfe8c4", display: "flex", alignItems: "center", justifyContent: "center", color: "#e9fbe9", boxShadow: "0 12px 26px rgba(0,0,0,0.4)", transform: `rotate(${(random(`sr${i}`) - 0.5) * 70 + k * 80}deg) scale(${0.8 + 0.5 * k})`, opacity: c01(k * 8) }}><Banknote size={60} /></div>
  );
};

const App: React.FC<{ s: number }> = ({ s }) => {
  const punkte = Math.floor(lauf(s, Z.anmelden - 1.0, Z.anmelden + 0.1, 0, 5, (x) => x));
  const drin = rein(s, Z.erscheint - 0.15, 0.35);
  const druckAb = Z.tatsaechlich - 0.05;
  const finger = rein(s, druckAb - 0.55, 0.45) * (1 - weg(s, druckAb + 0.45, 0.35));
  const rot = rein(s, Z.gegenteil - 0.1, 0.4);
  const geldAb = Z.freigabe + 0.55;
  return (
    <Grund rot={rot}>
      <AbsoluteFill style={{ transform: `scale(${1 + lauf(s, Z.erscheint, Z.tatsaechlich, 0, 0.03)})`, transformOrigin: "50% 5%" }}>
        <Handy grund="#eef1f5" rand={rot > 0.5 ? "#7a2424" : "#34343c"}>
          <div style={{ position: "absolute", inset: 0, opacity: 1 - drin }}>
            <AppKopf />
            <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center", fontSize: 60, fontWeight: 900, color: TINTE }}>Anmelden</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 590, display: "flex", justifyContent: "center", gap: 40 }}>
              {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ width: 56, height: 56, borderRadius: 28, border: `6px solid ${BLAU}`, background: i < punkte ? BLAU : "transparent", boxSizing: "border-box" }} />)}
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - drin) * 700}px)`, background: "#eef1f5" }}>
            <Freigabe s={s} druckAb={druckAb} rotAb={Z.gegenteil - 0.1} empfaengerRot={rein(s, Z.kennt - 0.9, 0.3)} geldAb={geldAb} betruegerAb={Z.nichtgehackt - 0.95} />
          </div>
        </Handy>
        {new Array(8).fill(0).map((_, i) => <Schein key={i} i={i} k={lauf(s, geldAb + i * 0.16, geldAb + 0.9 + i * 0.16, 0, 1)} />)}
        <Finger x={790} y={HT + KNOPF_Y + 95} k={finger} druck={s >= druckAb && s < druckAb + 0.2 ? 1 : 0} />
      </AbsoluteFill>
      <Sprechblase s={s} ab={Z.sagt} bis={Z.gegenteil + 0.7} top={985} text="Das storniert die Zahlung." strichAb={Z.gegenteil - 0.05} />
      <Hinweis />
    </Grund>
  );
};

/* ───────── Regel am selben Knopf: Finger kommt, zieht zurück ───────── */
const Merksatz: React.FC<{ s: number }> = ({ s }) => {
  const finger = lauf(s, NEU.schluss - 0.2, NEU.schluss + 0.7, 0.45, 0.88) * (1 - weg(s, NEU.anrufer + 0.1, 0.4));
  const sperre = rein(s, NEU.anrufer + 0.1, 0.35);
  return (
    <Grund rot={0.6 * sperre}>
      <Handy grund="#eef1f5"><Freigabe s={s} empfaengerRot={1} gesperrt={sperre} /></Handy>
      <Sprechblase s={s} ab={NEU.schluss + 0.75} bis={NEU.auch - 0.25} top={985} text="Bitte jetzt freigeben." strichAb={NEU.anrufer + 0.5} />
      <Sprechblase s={s} ab={NEU.auch - 0.05} top={985} text="Nur zum Stornieren!" strichAb={NEU.storno + 0.05} />
      {finger > 0 && <Finger x={790} y={HT + KNOPF_Y + 95} k={finger} />}
      <Hinweis />
    </Grund>
  );
};

const Auflegen: React.FC<{ s: number }> = ({ s }) => {
  const t = NEU.auflegen + 0.35;
  return (
    <Grund>
      <Anruf s={s} ab={0} still annehmen={NEU.auflegen - 42} auflegen={t} />
      <Finger x={560} y={HT + HH - 170} k={rein(s, NEU.auflegen - 0.1, 0.4) * (1 - weg(s, t + 0.3, 0.3))} druck={s >= t && s < t + 0.2 ? 1 : 0} />
      <Hinweis />
    </Grund>
  );
};

const Karte: React.FC<{ s: number }> = ({ s }) => {
  const k = Math.min(1, schwung(s, NEU.karte));
  const nr = rein(s, NEU.nummer, 0.3);
  return (
    <Grund>
      <Img src={staticFile("video-03/frei-b-zeigt-auf-dich.png")} style={{ position: "absolute", left: 170, top: 835, height: 715, opacity: k, transform: `translateY(${(1 - k) * 260}px)`, WebkitMaskImage: "linear-gradient(180deg,#000 78%,transparent 98%)" }} />
      <div style={{ position: "absolute", left: 90, top: 210, width: 900, height: 568, borderRadius: 46, background: "linear-gradient(135deg,#3a5a86,#1b2c45)", border: "4px solid #8fb0d8", boxShadow: "0 50px 110px rgba(0,0,0,0.8)", overflow: "hidden", transform: `translateY(${(1 - k) * -500}px) rotate(${-3 * k}deg) scale(${1 + lauf(s, NEU.karte, NEU.ende, 0, 0.04)})` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 60, height: 110, background: "#0b0d12" }} />
        <div style={{ position: "absolute", left: 50, top: 215, width: 560, height: 78, background: "#f3efe6", borderRadius: 6 }} />
        <div style={{ position: "absolute", right: 50, top: 205, color: "#cfe0f5" }}><CreditCard size={96} strokeWidth={1.4} /></div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 44, padding: "20px 30px", borderRadius: 24, border: `6px solid rgba(255,138,31,${nr})`, background: `rgba(10,8,6,${0.25 + 0.55 * nr})`, display: "flex", alignItems: "center", gap: 28, color: "#fff", fontFamily: TEXT_SCHRIFT }}>
          <Phone size={84} strokeWidth={2} color={nr > 0.5 ? NOIR_ORANGE : "#cfe0f5"} />
          <div>
            <div style={{ fontSize: 40, fontWeight: 600, color: "#cfe0f5" }}>Kundenservice deiner Bank</div>
            <div style={{ fontSize: 60, fontWeight: 900, letterSpacing: 2 }}>0••• ••• •• ••</div>
          </div>
        </div>
      </div>
      <Hinweis text="BEISPIEL" />
    </Grund>
  );
};

const Warnung: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <Img src={staticFile("posen/a-3-warnung-fingerzeig.jpg")} style={{ position: "absolute", left: -100, top: 170, width: 1250, height: 1250, transform: `scale(${1 + lauf(s, NEU.achtung, NEU.achtung + 2.6, 0, 0.04) + 0.09 * rein(s, NEU.achtung + 1.95, 0.25)})`, transformOrigin: "55% 40%", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 12%, #000 84%, transparent 100%)" }} />
  </AbsoluteFill>
);

export const EIGENE_03A: Record<string, (s: number, sz: Szene) => React.ReactNode> = {
  hook: (s) => (
    <Grund>
      <Anruf s={s} ab={0} still annehmen={NEU.hook + 0.85} />
      <Sprechblase s={s} ab={NEU.hook + 1.2} top={1080} text="Ich helfe Ihnen, ganz ruhig." />
      <Hinweis />
    </Grund>
  ),
  warnung: (s) => <Warnung s={s} />,
  belegEus: (s) => (
    <>
      {/* oben der Absender, darunter die Stelle zum Anruf: Die Überschrift nennt nur den Brief davor, der steht in der Caption */}
      <PapierBeleg s={s} ab={89.0} mitte={mix(760, 420, lauf(s, 89.8, 90.3, 0, 1))} bild={`${EIGENE_MEDIEN}/beleg-eus-kopf.png`} von={185} bis={634} quelle={EUS} />
      {s >= 90.1 && <PapierBeleg ohneGrund s={s} ab={90.1} mitte={920} bild={`${EIGENE_MEDIEN}/beleg-eus-anruf.png`} von={1058} bis={1462} marken={[{ ab: 92.6, x: 716, y: 1134, b: 216, h: 56 }]} />}
    </>
  ),
  gespraech: (s) => <Gespraech s={s} />,
  app: (s) => <App s={s} />,
  belegSelbst: (s, sz) => <PapierBeleg s={s} ab={sz.ab} bild={`${EIGENE_MEDIEN}/beleg-eus-tat-gross.png`} von={440} bis={812} quelle={EUS} marken={[{ ab: Z.freigegeben, x: 72, y: 636, b: 722, h: 68 }, { ab: Z.freigegeben + 0.4, x: 72, y: 728, b: 736, h: 68 }]} />,
  merksatz: (s) => <Merksatz s={s} />,
  auflegen: (s) => <Auflegen s={s} />,
  karte: (s) => <Karte s={s} />,
};

/** Cover nur für Short 03a: dasselbe Handy wie im Video, der Finger kurz vor dem Knopf */
export const CoverShort03a: React.FC = () => (
  <Grund>
    <div style={{ position: "absolute", left: 30, right: 30, top: 80, textAlign: "center", fontFamily: ANTON_SCHRIFT, lineHeight: 1.04, letterSpacing: 2, color: "#fff", whiteSpace: "nowrap" }}>
      <div style={{ fontSize: 176 }}>DEINE BANK</div>
      <div style={{ fontSize: 176 }}>RUFT AN?</div>
      <div style={{ fontSize: 142, color: NOIR_ORANGE, marginTop: 14 }}>GIB DAS NIE FREI!</div>
    </div>
    <Img src={staticFile("video-03/frei-a-3-warnung-fingerzeig.png")} style={{ position: "absolute", left: 120, top: 1185, height: 900 }} />
    <div style={{ position: "absolute", left: 90, top: 690, width: 900, height: 480, borderRadius: 54, background: "#f4f6f9", boxShadow: "0 40px 100px rgba(0,0,0,0.9)", transform: "rotate(-3deg)", fontFamily: TEXT_SCHRIFT, color: TINTE }}>
      <div style={{ position: "absolute", left: 56, top: 44, width: 170, height: 170, borderRadius: 85, background: "#e4e8ee", display: "flex", alignItems: "center", justifyContent: "center" }}><UserRound size={104} strokeWidth={1.8} color={GRAU} /></div>
      <div style={{ position: "absolute", left: 262, top: 46, fontSize: 52, color: GRAU }}>Empfänger</div>
      <div style={{ position: "absolute", left: 262, top: 106, fontSize: 100, fontWeight: 900, color: TINTE }}>unbekannt</div>
      <div style={{ position: "absolute", left: 50, right: 50, bottom: 44, height: 170, borderRadius: 85, background: NOIR_GRUEN, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 88, fontWeight: 900 }}>Freigeben</div>
    </div>
  </Grund>
);
