import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { RauerGrund } from "../doku-bausteine";
import { NoirBegruessung } from "../intro-noir";
import { ausholen, c01, lauf, mix, NOIR_ORANGE, NOIR_ROT, rein, SANFT, weg } from "../noir-buehne";
import { Stempel } from "../requisiten";
import { ANTON_SCHRIFT, TEXT_SCHRIFT } from "../stil";
import { Z } from "../reel15-zeiten";

// Reel 15 – Nvidia-Chef Jensen Huang: Rücktritt nach Affäre (Spionageverdacht), elf Tage später zurück.
// BILDWELT: echte Fotos (Huang, Nvidia-Zentrale, Grafikkarte, Singapur, Trump, Kapitol) + zwei Euronews-Belege.
// WENIG SCHRIFT (Arman 12.12.): Die Untertitel tragen den Text. Im Bild nur schlichte Bauchbinden
// (Name/Rolle/Ort, Inter, Satzschreibung), EINE Zahl (+31 %), EIN Stempel (NICHT BEWIESEN), Quelle am Beleg.
// HELD: die Nvidia-Karte (echtes Foto) – nur in 4 Momenten: China-Verbot, Weg über Singapur, Schmuggel, Schluss.
// Neutral: Die frühere Megaspeed-Chefin wird weder genannt noch gezeigt; jeder Vorwurf mit Gegenrede.

export const R = "reel-huang";
export const T = Z;
export const ENDE = Math.round((Z.ende + 1.4) * 100) / 100;
const f = (s: number) => Math.round(s * 30);

const GRUEN = "#22c55e";

/* ───────────── Bausteine ───────────── */
/** Ranfahr-Stufen: auf jedes Wort ein kleiner, weicher Schritt näher ran (statt Text). */
const stufen = (s: number, worte: number[], schritt = 0.07) => worte.reduce((z, w) => z + schritt * c01(rein(s, w - 0.12, 0.35)), 0);
/** Vollbild-Foto mit langsamer Fahrt. */
const Foto: React.FC<{
  bild: string; s: number; ab: number; bis: number; zoom?: [number, number]; x?: [number, number]; y?: [number, number];
  pos?: string; dunkel?: number; grau?: number;
}> = ({ bild, s, ab, bis, zoom = [1.04, 1.14], x = [0, 0], y = [0, 0], pos = "50% 50%", dunkel = 0.3, grau = 0 }) => {
  const z = lauf(s, ab, bis, zoom[0], zoom[1], SANFT);
  const tx = lauf(s, ab, bis, x[0], x[1], SANFT);
  const ty = lauf(s, ab, bis, y[0], y[1], SANFT);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <Img src={staticFile(`${R}/${bild}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `translate(${tx}px, ${ty}px) scale(${z})`, filter: `grayscale(${grau}) brightness(${1 - grau * 0.25})` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${dunkel + 0.15}) 0%, rgba(0,0,0,${dunkel * 0.3}) 28%, rgba(0,0,0,${dunkel * 0.3}) 58%, rgba(0,0,0,${dunkel + 0.45}) 100%)` }} />
    </AbsoluteFill>
  );
};

/** Schlichte Bauchbinde wie in den Nachrichten: Name fett, Rolle/Ort darunter, schmaler Balken links. */
const Bauchbinde: React.FC<{ s: number; ab: number; bis: number; name: string; zeile?: string; top?: number }> = ({ s, ab, bis, name, zeile, top = 1250 }) => {
  if (s < ab - 0.05 || s > bis + 0.3) return null;
  const k = rein(s, ab, 0.35) * (1 - weg(s, bis, 0.25));
  return (
    <div style={{ position: "absolute", left: 70, top, opacity: k, transform: `translateX(${(1 - k) * -40}px)`, display: "flex", gap: 22 }}>
      <div style={{ width: 8, borderRadius: 4, background: NOIR_ORANGE }} />
      <div style={{ fontFamily: TEXT_SCHRIFT, color: "#fff", textShadow: "0 2px 14px rgba(0,0,0,0.9)" }}>
        <div style={{ fontWeight: 800, fontSize: 58, lineHeight: 1.1 }}>{name}</div>
        {zeile && <div style={{ fontWeight: 500, fontSize: 40, lineHeight: 1.25, color: "rgba(255,255,255,0.85)" }}>{zeile}</div>}
      </div>
    </div>
  );
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>
);
/** HELD: die Nvidia-Karte – echtes Foto als leuchtende Karte. */
const Chip: React.FC<{ k: number; x?: number; y?: number; g?: number; dreh?: number; glut?: string }> = ({ k, x = 540, y = 820, g = 1, dreh = 0, glut = NOIR_ORANGE }) => {
  const B = 960 * g, H = (B * 1080) / 1920;
  return (
    <div style={{ position: "absolute", left: x - B / 2, top: y - H / 2, width: B, height: H, borderRadius: 26 * g, overflow: "hidden", border: `${Math.max(4, 7 * g)}px solid ${glut}`, boxShadow: `0 0 ${90 * g}px ${glut}66, 0 40px 100px rgba(0,0,0,0.9)`, opacity: c01(k * 2), transform: `rotate(${dreh}deg) scale(${0.7 + 0.3 * Math.min(1.1, k)})`, background: "#eef0f2" }}>
      <Img src={staticFile(`${R}/foto-platine.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.06)" }} />
    </div>
  );
};
/** Kleines Ortsschild (Inter, Satzschreibung). */
const Ort: React.FC<{ text: string; x: number; y: number; k: number; farbe?: string; mitte?: boolean }> = ({ text, x, y, k, farbe = "#fff", mitte }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translateX(${mitte ? "-50%" : "0"}) translateY(${(1 - k) * 20}px)`, opacity: c01(k * 2), fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 54, color: farbe, textShadow: "0 3px 16px rgba(0,0,0,0.95)" }}>{text}</div>
);

/* ───────────── 1. HOOK: Foto erzählt – grau und gekippt beim Sturz, Farbe kehrt zurück ───────────── */
export const HookSzene: React.FC<{ s: number }> = ({ s }) => {
  const sturz = rein(s, T.stuerzt, 0.5);
  const zurueck = rein(s, T.zurueck1 - 0.15, 0.5);
  const grau = sturz * (1 - zurueck);
  const kipp = (1 - zurueck) * sturz;
  const warum = rein(s, T.warum1 - 0.1, 0.4);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `translateX(${lauf(s, 0, T.zurueck1, 80, -90)}px) rotate(${-3 * kipp}deg) translateY(${40 * kipp}px) scale(${1 + 0.22 * (1 - c01(ausholen(s, 0, 0.8))) + 0.08 * warum + stufen(s, [T.affaere1, T.spionage], 0.1) * (1 - zurueck)})`, transformOrigin: "50% 35%" }}>
        <Foto bild="foto-huang.jpg" s={s} ab={0} bis={T.willkommen} zoom={[1.04, 1.24]} pos="50% 30%" dunkel={0.2} grau={grau} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(120,0,0,${0.22 * grau})` }} />
      <Bauchbinde s={s} ab={0.1} bis={T.stuerzt - 0.1} name="Jensen Huang" zeile="Chef von Nvidia" />
    </AbsoluteFill>
  );
};

export const Begruessung: React.FC = () => (
  <Sequence from={f(T.willkommen)} durationInFrames={f(T.jensen - 0.15) - f(T.willkommen)} layout="none">
    <NoirBegruessung nameAb={0.55} ende={T.jensen - 0.15 - T.willkommen} bild="figur/intro-noir.jpg" />
  </Sequence>
);

/* ───────────── 2. WER IST HUANG – die Karte und das China-Verbot ───────────── */
export const GruenderSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const chipAb = T.chips1 - 0.15;
  const chipK = ausholen(s, chipAb, 0.5);
  const fotoWeg = rein(s, chipAb, 0.4);
  const verbot = rein(s, T.china1 - 0.1, 0.4);
  return (
    <AbsoluteFill style={{ backgroundColor: "#06070a", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 1 - fotoWeg }}>
        <Foto bild="foto-zentrale.jpg" s={s} ab={ab} bis={chipAb + 0.4} zoom={[1.12, 1.24]} x={[60, -60]} pos="70% 60%" />
      </AbsoluteFill>
      <Bauchbinde s={s} ab={ab + 0.15} bis={chipAb - 0.1} name="Nvidia-Zentrale" zeile="Santa Clara, Kalifornien" />
      {s >= chipAb - 0.05 && (
        <>
          <RauerGrund ton="#0b0d12" />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% 44%, rgba(255,138,31,${0.16 * (1 - verbot)}) 0%, rgba(0,0,0,0) 70%)` }} />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% 44%, rgba(239,68,68,${0.18 * verbot}) 0%, rgba(0,0,0,0) 70%)` }} />
          <Chip k={chipK} y={920 - 70 * rein(s, T.angst - 0.1, 0.5) - 40 * Math.sin(Math.PI * c01((s - T.china1 + 0.05) / 0.35)) * verbot} g={1.0 + lauf(s, T.besten - 0.2, T.besten + 0.5, 0, 0.06, SANFT) - 0.2 * rein(s, T.angst - 0.1, 0.5) + lauf(s, chipAb, T.fall, 0, 0.04)} dreh={-4 * rein(s, T.angst - 0.1, 0.5)} glut={verbot > 0.5 ? NOIR_ROT : NOIR_ORANGE} />
          <AbsoluteFill style={{ background: `rgba(160,0,0,${0.12 * rein(s, T.angst - 0.1, 0.4) * (0.6 + 0.4 * Math.sin((s - T.angst) * 5))})` }} />
          {/* China-Verbot: ein Schlagbaum schlägt vor der Karte zu */}
          {s >= T.china1 - 0.6 && (
            <>
              <div style={{ position: "absolute", left: 40, top: 1150, width: 70, height: 230, borderRadius: 10, background: "linear-gradient(90deg, #3a3f4a, #1c2027)", boxShadow: "0 20px 50px rgba(0,0,0,0.9)" }} />
              <div style={{ position: "absolute", left: 75, top: 1160, width: 990, height: 66, borderRadius: 14, transformOrigin: "0 50%", transform: `rotate(${mix(-82, 0, ausholen(s, T.china1 - 0.25, 0.35))}deg)`, background: `repeating-linear-gradient(90deg, ${NOIR_ROT} 0 110px, #f4f1ea 110px 220px)`, boxShadow: "0 24px 60px rgba(0,0,0,0.9), inset 0 -10px 18px rgba(0,0,0,0.35), inset 0 8px 12px rgba(255,255,255,0.25)" }} />
              <div style={{ position: "absolute", left: 52, top: 1162, width: 46, height: 46, borderRadius: 23, background: "#5a606b", boxShadow: "inset 0 -6px 10px rgba(0,0,0,0.5)" }} />
            </>
          )}
          <Ort text="China" x={540} y={1270} k={verbot} farbe="#ff8080" mitte />
        </>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 3. MEGASPEED – Singapur, dann die Route nach Norden auf der Karte ───────────── */
// Karte (Globus, 2500 px) so gelegt, dass Singapur unten, Südchina oben liegt
const KS = 3.6 * 800 / 2500; // Pixel im Bild → Bildschirm
const K_LINKS = -130 * 3.6, K_OBEN = -60 * 3.6;
const SG: [number, number] = [414, 1350], CN: [number, number] = [735, 640], KP: [number, number] = [640, 1060];
const bez = (u: number): [number, number] => [
  (1 - u) * (1 - u) * SG[0] + 2 * (1 - u) * u * KP[0] + u * u * CN[0],
  (1 - u) * (1 - u) * SG[1] + 2 * (1 - u) * u * KP[1] + u * u * CN[1],
];
export const MegaspeedSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const kauf = ausholen(s, T.kaufte - 0.1, 0.5);
  const karteAb = T.ermittler - 0.25;
  const karte = rein(s, karteAb, 0.45);
  const weg1 = lauf(s, T.heimlich - 0.15, T.china2 + 0.45, 0, 1, SANFT);
  const stopp = rein(s, T.bestreitet1 - 0.1, 0.35);
  const [cx, cy] = bez(weg1 * 0.92);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {karte < 1 && (
        <AbsoluteFill style={{ opacity: 1 - karte }}>
          <Foto bild="foto-singapur.jpg" s={s} ab={ab} bis={karteAb + 0.5} zoom={[1.08, 1.2]} x={[80, -40]} pos="55% 50%" dunkel={0.35} />
          <Chip k={kauf} x={540} y={760} g={0.78} dreh={-3} />
        </AbsoluteFill>
      )}
      <Bauchbinde s={s} ab={T.megaspeed1 - 0.1} bis={T.kaufte - 0.2} name="Megaspeed" zeile="Cloud-Anbieter aus Singapur" />
      {karte > 0 && (
        <AbsoluteFill style={{ opacity: karte, transform: `scale(${lauf(s, karteAb, bis, 1.06, 1.0, SANFT)})`, transformOrigin: "50% 60%" }}>
          <Img src={staticFile(`${R}/karte-globus.jpg`)} style={{ position: "absolute", left: K_LINKS, top: K_OBEN, width: 2500 * KS, height: 2500 * KS, filter: "brightness(0.72) saturate(0.85) contrast(1.05)" }} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.65) 100%)" }} />
          <Svg>
            <path d={`M ${SG[0]} ${SG[1]} Q ${KP[0]} ${KP[1]} ${CN[0]} ${CN[1]}`} fill="none" stroke={stopp > 0.5 ? "rgba(255,255,255,0.75)" : NOIR_ORANGE} strokeWidth={16} strokeLinecap="round"
              pathLength={1} strokeDasharray={stopp > 0.5 ? "0.03 0.025" : `${weg1} 1`} style={{ filter: `drop-shadow(0 0 14px ${NOIR_ORANGE})` }} />
            <circle cx={SG[0]} cy={SG[1]} r={18} fill={NOIR_ORANGE} />
            <circle cx={SG[0]} cy={SG[1]} r={18 + 30 * ((s * 1.2) % 1)} fill="none" stroke={NOIR_ORANGE} strokeWidth={4} opacity={1 - ((s * 1.2) % 1)} />
          </Svg>
          {/* kleiner Rückgriff: der Schlagbaum an der Grenze */}
          <div style={{ position: "absolute", left: 600, top: 735, width: 230, height: 24, borderRadius: 6, transformOrigin: "0 50%", transform: `rotate(${mix(-75, -12, ausholen(s, T.china2 - 0.2, 0.35))}deg)`, background: `repeating-linear-gradient(90deg, ${NOIR_ROT} 0 38px, #f4f1ea 38px 76px)`, boxShadow: "0 8px 20px rgba(0,0,0,0.8)", opacity: c01(rein(s, T.heimlich, 0.3) * 2) }} />
          <Ort text="Singapur" x={SG[0] - 110} y={SG[1] + 34} k={rein(s, karteAb + 0.2, 0.3)} />
          <Ort text="China" x={760} y={470} k={rein(s, T.china2 - 0.3, 0.3)} farbe="#ff8080" />
          <Chip k={karte} x={cx} y={cy - 70} g={0.34} dreh={mix(-3, 6, weg1)} />
          {stopp > 0 && <div style={{ position: "absolute", left: CN[0] - 340, top: CN[1] - 340, fontFamily: ANTON_SCHRIFT, fontSize: 200, color: "#fff", textShadow: "0 8px 30px #000", opacity: c01(stopp * 2), transform: `scale(${0.6 + 0.4 * ausholen(s, T.bestreitet1 - 0.1, 0.4)})` }}>?</div>}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 4. VERDACHT → AFFÄRE → RÜCKTRITT ───────────── */
/** Die Unbekannte: echtes Gegenlicht-Foto (CC0), gesichtslos, hinter geriffeltem Glas; Fahrt auf die Figur zu. */
const Silhouette: React.FC<{ s: number; glut: number; zoom: number }> = ({ s, glut, zoom }) => (
  <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#06070a" }}>
    <Img src={staticFile(`${R}/foto-silhouette2.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "54% 50%", transformOrigin: "40% 40%", transform: `scale(${1.05 * zoom})`, filter: "blur(1px) saturate(0.5) contrast(1.15) brightness(1.0)" }} />
    <AbsoluteFill style={{ background: `rgba(140,10,10,${0.22 * glut})`, mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.045) 0 4px, rgba(0,0,0,0.07) 4px 14px)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 45% at 60% 55%, rgba(0,0,0,0) 30%, rgba(0,0,0,${0.4 + 0.05 * Math.sin(s * 2)}) 100%)` }} />
  </AbsoluteFill>
);
export const VerdachtSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const fotoAb = T.affaere2 - 1.82; // bei „Huang soll …“
  const karteK = rein(s, ab, 0.4) * (1 - weg(s, fotoAb - 0.3, 0.25));
  return (
    <AbsoluteFill style={{ backgroundColor: "#06070a", overflow: "hidden" }}>
      {s < fotoAb + 0.3 && (
        <AbsoluteFill style={{ opacity: karteK }}>
          <Silhouette s={s} glut={rein(s, T.quelle - 0.1, 0.35) * (1 - rein(s, T.bewiesen - 0.1, 0.3))} zoom={1 + lauf(s, ab, fotoAb, 0, 0.06) + stufen(s, [T.geheimdienste, T.quelle], 0.05) - 0.08 * rein(s, T.weist - 0.1, 0.4)} />
          <Bauchbinde s={s} ab={T.chefin - 0.2} bis={fotoAb - 0.45} name="Frühere Chefin von Megaspeed" zeile="Symbolbild – sie wird nicht gezeigt" />
        </AbsoluteFill>
      )}
      {s < fotoAb && s >= T.bewiesen - 0.1 && <Svg><g transform="translate(720 860)"><Stempel s={s} ab={T.bewiesen - 0.05} text="NICHT BEWIESEN" breite={600} /></g></Svg>}
      {s >= fotoAb - 0.05 && (() => {
        // „mit genau dieser Frau“: Bild teilt sich – Huang links, die Unbekannte rechts, oranger Strich verbindet
        const teil = ausholen(s, T.affaere2 - 0.9, 0.45) * (1 - rein(s, T.untreue - 0.1, 0.4));
        const breite = mix(1080, 600, c01(teil));
        return (
          <>
            <div style={{ position: "absolute", left: 0, top: 0, width: breite, height: 1920, overflow: "hidden", opacity: rein(s, fotoAb, 0.35) }}>
              <div style={{ position: "absolute", left: (breite - 1080) / 2, top: 0, width: 1080, height: 1920 }}>
                <Foto bild="foto-huang-hoch.jpg" s={s} ab={fotoAb} bis={bis} zoom={[1.05, 1.18]} pos="45% 30%" grau={rein(s, T.tritt - 0.1, 0.5) * 0.9} />
              </div>
            </div>
            {teil > 0.01 && (
              <>
                <div style={{ position: "absolute", left: 600, top: 0, width: 480, height: 1920, overflow: "hidden", background: "#06070a" }}>
                  <div style={{ position: "absolute", left: -190, top: 0, width: 1080, height: 1920, transform: "scale(0.8)", transformOrigin: "50% 45%" }}>
                    <Silhouette s={s} glut={0.5} zoom={1} />
                  </div>
                </div>
                <div style={{ position: "absolute", left: 594, top: 0, width: 12, height: 1920 * c01(teil * 1.4), background: NOIR_ORANGE, boxShadow: `0 0 30px ${NOIR_ORANGE}` }} />
              </>
            )}
          </>
        );
      })()}
    </AbsoluteFill>
  );
};

/* ───────────── 5. RÜCKKEHR: Verwaltungsrat sagt nein → Trump → wieder Chef → Aktie ───────────── */
export const RueckkehrSzene: React.FC<{ s: number; ab: number; bis: number; teil: "rat" | "chef" }> = ({ s, ab, bis, teil }) => {
  if (teil === "rat") {
    const trumpAb = T.trump - 0.15;
    const tk = rein(s, trumpAb, 0.35);
    return (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <Foto bild="foto-zentrale.jpg" s={s} ab={ab} bis={trumpAb + 0.4} zoom={[1.4, 1.55]} x={[-40, -90]} pos="95% 70%" dunkel={0.4} grau={0.5} />
        {/* „schließt eine Rückkehr aus“: zwei Türflügel schließen sich */}
        {s >= T.aus - 0.4 && (
          <>
            <div style={{ position: "absolute", left: 0, top: 0, width: 540 * ausholen(s, T.aus - 0.35, 0.5) - 70, height: 1920, background: "linear-gradient(90deg, #0b0c10, #1d2028)", boxShadow: "10px 0 40px rgba(0,0,0,0.9)" }} />
            <div style={{ position: "absolute", right: 0, top: 0, width: 540 * ausholen(s, T.aus - 0.35, 0.5) - 70, height: 1920, background: "linear-gradient(270deg, #0b0c10, #1d2028)", boxShadow: "-10px 0 40px rgba(0,0,0,0.9)" }} />
          </>
        )}
        <Bauchbinde s={s} ab={T.verwaltungsrat1 - 0.1} bis={T.aus - 0.4} name="Verwaltungsrat" zeile="entscheidet über den Nvidia-Chef" />
        {s >= trumpAb - 0.05 && (
          <AbsoluteFill style={{ opacity: tk, transform: `translateX(${(1 - tk) * 200}px)` }}>
            <Foto bild="foto-trump.jpg" s={s} ab={trumpAb} bis={bis} zoom={[1.02, 1.12]} pos="50% 20%" />
          </AbsoluteFill>
        )}
        <Bauchbinde s={s} ab={trumpAb + 0.15} bis={bis} name="Donald Trump" zeile="US-Präsident" />
        {s >= T.seltsam - 0.1 && s < T.verwaltungsrat1 - 0.1 && (
          <AbsoluteFill style={{ backgroundColor: "#000" }}>
            <Img src={staticFile("posen/b-schockiert-mund.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.0 + 0.18 * ausholen(s, T.seltsam - 0.1, 0.35)})` }} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  }
  // teil "chef": Huang wieder Chef (Farbe, ruhiger Zoom), Aktie – die EINE Zahl
  const aktieAb = T.aktie - 0.15;
  const ak = ausholen(s, aktieAb, 0.5);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Foto bild="foto-huang.jpg" s={s} ab={ab} bis={bis} zoom={[1.12, 1.02]} pos="50% 28%" />
      {s >= aktieAb - 0.05 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1235, textAlign: "center", opacity: c01(ak * 2) }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 160, lineHeight: 1, color: GRUEN, textShadow: "0 10px 40px #000", transform: `scale(${0.8 + 0.2 * Math.min(1, ak)})` }}>+31 %</div>
          <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 38, color: "#fff", textShadow: "0 4px 16px #000" }}>Nvidia-Aktie am 23. November</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 6. SENAT ───────────── */
export const SenatSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Foto bild="foto-kapitol.jpg" s={s} ab={ab} bis={bis} zoom={[1.1, 1.24]} x={[50, -50]} pos="50% 50%" />
    <Bauchbinde s={s} ab={T.senat - 0.15} bis={bis} name="US-Senat" zeile="Anhörung am 3. Dezember" />
  </AbsoluteFill>
);

/** Held-Moment 3: Huangs Gegenrede „nicht wissentlich“ – die Karte, ruhig, ohne Text. */
export const AussageSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => (
  <AbsoluteFill style={{ backgroundColor: "#06070a", overflow: "hidden" }}>
    <RauerGrund ton="#0b0d12" />
    <Chip k={ausholen(s, ab, 0.5)} y={860} g={0.98 + lauf(s, ab, bis, 0, 0.08)} dreh={lauf(s, ab, bis, -2, 1)} />
    {/* „nicht wissentlich“: alles im Dunkeln, ein Lichtkegel sucht über die Karte */}
    <AbsoluteFill style={{ background: `radial-gradient(circle 300px at ${lauf(s, ab, bis, 160, 920, SANFT)}px ${860 + 80 * Math.sin((s - ab) * 2.2)}px, rgba(0,0,0,0) 0%, rgba(0,0,0,0.25) 45%, rgba(0,0,0,0.86) 100%)` }} />
  </AbsoluteFill>
);

/* ───────────── 7. SCHLUSS ───────────── */
export const SchlussSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const kampfAb = T.privatleben - 0.2;
  const lampeAb = T.bleibe - 0.15;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {s < kampfAb + 0.3 && (
        <AbsoluteFill style={{ opacity: 1 - rein(s, kampfAb, 0.3) }}>
          {s < T.regierung + 0.2 && <Foto bild="foto-huang-hoch.jpg" s={s} ab={ab} bis={T.regierung} zoom={[1.15, 1.28]} pos="45% 25%" dunkel={0.35} />}
          {s >= T.regierung - 0.2 && s < T.belegt + 0.2 && (
            <AbsoluteFill style={{ opacity: rein(s, T.regierung - 0.2, 0.3), transform: `scale(${1 + stufen(s, [T.risiko], 0.07)})` }}>
              <Foto bild="foto-weisses-haus.jpg" s={s} ab={T.regierung - 0.2} bis={T.belegt} zoom={[1.15, 1.3]} x={[-40, 40]} pos="50% 55%" />
              <Bauchbinde s={s} ab={T.regierung} bis={T.belegt - 0.3} name="Weißes Haus" zeile="US-Regierung" />
            </AbsoluteFill>
          )}
          {s >= T.belegt - 0.2 && (
            <AbsoluteFill style={{ opacity: rein(s, T.belegt - 0.2, 0.3) }}>
              {/* offenes Ende als Bild: das Hook-Porträt, eine Hälfte grau, eine farbig */}
              <Foto bild="foto-huang.jpg" s={s} ab={T.belegt - 0.2} bis={kampfAb} zoom={[1.06, 1.14]} pos="50% 30%" dunkel={0.2} />
              <div style={{ position: "absolute", left: 0, top: 0, width: 540 * rein(s, T.belegt, 0.5), height: 1920, backdropFilter: "grayscale(1) brightness(0.75)", WebkitBackdropFilter: "grayscale(1) brightness(0.75)" }} />
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      )}
      {s >= kampfAb - 0.05 && s < lampeAb + 0.3 && (
        <AbsoluteFill style={{ opacity: rein(s, kampfAb, 0.3) * (1 - rein(s, lampeAb, 0.3)) }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: 1920, overflow: "hidden" }}>
            <Img src={staticFile(`${R}/foto-kapitol.jpg`)} style={{ position: "absolute", left: -560, top: 0, width: 1660, height: 1920, objectFit: "cover", transform: `scale(${lauf(s, kampfAb, lampeAb, 1.05, 1.15)})` }} />
          </div>
          <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: 1920, overflow: "hidden" }}>
            <Img src={staticFile(`${R}/foto-peking.jpg`)} style={{ position: "absolute", left: -560, top: 0, width: 1660, height: 1920, objectFit: "cover", transform: `scale(${lauf(s, kampfAb, lampeAb, 1.05, 1.15)})` }} />
          </div>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0.75) 100%)" }} />
          <div style={{ position: "absolute", left: 536, top: 0, width: 8, height: 1920, background: "rgba(0,0,0,0.8)" }} />
          <Chip k={ausholen(s, kampfAb, 0.5)} x={540 + Math.sin((s - T.kaempfen) * 7) * 45 * rein(s, T.kaempfen - 0.2, 0.3)} y={820} g={0.78} dreh={Math.sin((s - kampfAb) * 3) * 2.5} />
          <Ort text="USA" x={70} y={1240} k={rein(s, T.amerika - 0.1, 0.3)} farbe="#7fb0ff" />
          <Ort text="China" x={830} y={1240} k={rein(s, T.amerika + 0.25, 0.3)} farbe="#ff8080" />
        </AbsoluteFill>
      )}
      {s >= lampeAb - 0.05 && (
        <AbsoluteFill style={{ opacity: rein(s, lampeAb, 0.3), transform: `scale(${lauf(s, lampeAb, ENDE, 1.0, 1.05) + stufen(s, [T.du, T.du + 0.55, T.kommentare - 0.45], 0.06)})`, transformOrigin: "50% 40%" }}>
          <Img src={staticFile("posen/a-22-taschenlampe-im-dunkeln.jpg")} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover" }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.85) 82%)" }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── GENAU EIN COVER ───────────── */
export const CoverHuang: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    <Img src={staticFile(`${R}/foto-huang.jpg`)} style={{ position: "absolute", left: 0, top: 260, width: 1080, height: 1440, objectFit: "cover", objectPosition: "50% 25%" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 22%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.95) 85%)" }} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 90, textAlign: "center", fontFamily: ANTON_SCHRIFT, lineHeight: 1.18 }}>
      <div style={{ fontSize: 96, color: "#fff" }}>NVIDIA-CHEF</div>
      <div style={{ fontSize: 132, color: NOIR_ROT }}>RÜCKTRITT</div>
    </div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 1470, textAlign: "center", fontFamily: ANTON_SCHRIFT, lineHeight: 1.0 }}>
      <div style={{ fontSize: 120, color: "#fff" }}>11 TAGE SPÄTER</div>
      <div style={{ fontSize: 120, color: GRUEN }}>WIEDER DA</div>
    </div>
  </AbsoluteFill>
);
