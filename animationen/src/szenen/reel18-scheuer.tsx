import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { RauerGrund } from "../doku-bausteine";
import { NoirBegruessung } from "../intro-noir";
import { ausholen, c01, EXPO, lauf, mix, NOIR_ORANGE, NOIR_ROT, rein, schwung, weg } from "../noir-buehne";
import { Stempel } from "../requisiten";
import { ANTON_SCHRIFT, TEXT_SCHRIFT } from "../stil";
import { Z } from "../reel18-zeiten";

// Reel 18 – Scheuer verurteilt: nicht für die Maut-Pleite, sondern für seine Aussage (LG Berlin, 17.12.2026).
// HELD: der Maut-Vertrag (unterschrieben → grau/Riss nach EuGH → Rechnung 243 Mio. → Angebots-Zettel „Erst nach dem Urteil?“
//       verschwimmt (Erinnerung) und kommt zurück → Schluss: Vertrag tritt zurück, die Aussage tritt vor).
// RAHMUNG: Vertrag vor unscharfer Mautbrücke → Polaroid Scheuer → Karte Scheuer + Kreis Mautbrücke → Vertrag groß + Polaroid EuGH →
//   breite Karte EuGH-Saal + Mini-Vertrag → Beleg 243 → Reichstag-Karte + Figur-Kreis → Vertrag mit Zettel + Sanduhr →
//   Kreis Scheuer + Zettel verschwimmt → Beleg SRF + Zeitleiste → Polaroid Moabit → Beleg SRF Erinnerung → Beleg ZDF + Stempel →
//   Beleg ZDF Anwalt + Polaroid → Split Vertrag ↔ Aussage → Figur.

export const R = "reel-scheuer";
export const T = Z;
export const ENDE = Math.round((Z.ende + 1.4) * 100) / 100;
const f = (s: number) => Math.round(s * 30);

/* ───────────── Grundbausteine ───────────── */
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

const Grund: React.FC<{ glut?: string; staerke?: number }> = ({ glut = "255,138,31", staerke = 0.16 }) => (
  <>
    <RauerGrund ton="#0a0b0f" />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 45% at 50% 40%, rgba(${glut},${staerke}) 0%, rgba(0,0,0,0) 72%)` }} />
  </>
);

const Raum: React.FC<{ bild: string; s: number; ab: number; bis: number; dunkel?: number; unschaerfe?: number; pos?: string }> = ({
  bild, s, ab, bis, dunkel = 0.72, unschaerfe = 14, pos = "50% 50%",
}) => (
  <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#050608" }}>
    <Img
      src={staticFile(`${R}/${bild}`)}
      style={{
        width: "100%", height: "100%", objectFit: "cover", objectPosition: pos,
        filter: `blur(${unschaerfe}px) brightness(${1 - dunkel})`,
        transform: `scale(${lauf(s, ab, bis, 1.12, 1.24)})`,
      }}
    />
  </AbsoluteFill>
);

const Gerahmt: React.FC<{
  bild: string; s: number; ab: number; bis: number; x: number; y: number; b: number; h: number;
  art?: "polaroid" | "karte" | "kreis"; dreh?: number; k?: number; pos?: string; grau?: number; glut?: string;
  zoom?: [number, number]; hell?: number; unterschrift?: string;
}> = ({ bild, s, ab, bis, x, y, b, h, art = "karte", dreh = 0, k = 1, pos = "50% 50%", grau = 0, glut, zoom = [1.02, 1.1], hell = 1, unterschrift }) => {
  if (k <= 0) return null;
  const kk = Math.min(1.04, k);
  const rand = art === "polaroid" ? 20 : 0;
  const unten = art === "polaroid" ? 86 : 0;
  const radius = art === "kreis" ? b : art === "polaroid" ? 8 : 26;
  return (
    <div
      style={{
        position: "absolute", left: x - b / 2 - rand, top: y - h / 2 - rand,
        width: b + 2 * rand, height: h + rand + unten + (art === "polaroid" ? 0 : rand),
        padding: rand, paddingBottom: art === "polaroid" ? unten : rand,
        background: art === "polaroid" ? "#f3efe6" : "transparent",
        borderRadius: art === "kreis" ? "50%" : radius,
        transform: `rotate(${dreh}deg) scale(${0.82 + 0.18 * kk})`,
        opacity: c01(k * 2.5),
        boxShadow: `0 38px 90px rgba(0,0,0,0.9)${glut ? `, 0 0 60px ${glut}77` : ""}`,
        border: art === "karte" ? `3px solid ${glut ?? "rgba(255,255,255,0.22)"}` : art === "kreis" ? `8px solid ${glut ?? NOIR_ORANGE}` : "none",
        boxSizing: "content-box", overflow: "hidden",
      }}
    >
      <div style={{ width: b, height: h, overflow: "hidden", borderRadius: art === "kreis" ? "50%" : art === "polaroid" ? 2 : radius - 3 }}>
        <Img
          src={staticFile(`${R}/${bild}`)}
          style={{
            width: "100%", height: "100%", objectFit: "cover", objectPosition: pos,
            transform: `scale(${lauf(s, ab, bis, zoom[0], zoom[1])})`,
            filter: `grayscale(${grau}) brightness(${hell - grau * 0.25})`,
          }}
        />
      </div>
      {unterschrift && art === "polaroid" && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 36, color: "#26262b" }}>
          {unterschrift}
        </div>
      )}
    </div>
  );
};

/** Schräge Beleg-Karte (Hochformat-Screenshot 1080×1920), Ausschnitt von..bisPx, optional Abdunkeln bis auf die markierte Zeile. */
const BelegKarte: React.FC<{
  s: number; ab: number; bis: number; bild: string; von: number; bisPx: number;
  y?: number; b?: number; extraZoom?: number; quelle: string; abdunkeln?: [number, number]; dunkelAb?: number;
  kippen?: number; stempel?: { ab: number; text: string; y: number };
}> = ({ s, ab, bis, bild, von, bisPx, y = 700, b = 960, extraZoom = 1.0, quelle, abdunkeln, dunkelAb, kippen = -2, stempel }) => {
  const faktor = (b / 1080) * extraZoom;
  const imgB = 1080 * faktor;
  const imgX = (b - imgB) / 2;
  const h = Math.min(1120, (bisPx - von) * faktor);
  const k = rein(s, ab, 0.45);
  const drehY = mix(kippen * 2.4, kippen, k) + lauf(s, ab + 0.45, bis, 0, -kippen * 0.6);
  const dunkel = abdunkeln ? rein(s, dunkelAb ?? ab + 0.6, 0.4) : 0;
  const stoss = stempel && s >= stempel.ab ? Math.exp(-10 * (s - stempel.ab)) * 14 : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${stoss * Math.sin(s * 95)}px, ${stoss * Math.cos(s * 75)}px)` }}>
      <div
        style={{
          position: "absolute", left: (1080 - b) / 2, top: y - h / 2, width: b, height: h,
          borderRadius: 24, overflow: "hidden", background: "#fff", opacity: c01(k * 2),
          transform: `perspective(1800px) translateY(${(1 - k) * 60}px) rotateY(${drehY}deg) scale(${lauf(s, ab, bis, 0.97, 1.03) + 0.03 * dunkel})`,
          transformOrigin: abdunkeln ? `50% ${((abdunkeln[0] + abdunkeln[1]) / 2 - von) * faktor}px` : "50% 50%",
          boxShadow: "0 48px 115px rgba(0,0,0,0.92), 0 0 0 3px rgba(255,138,31,0.4)",
        }}
      >
        <Img src={staticFile(`${R}/${bild}`)} style={{ position: "absolute", left: imgX, top: -von * faktor, width: imgB, height: 1920 * faktor }} />
        {abdunkeln && (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: Math.max(0, (abdunkeln[0] - von) * faktor), background: `rgba(5,6,8,${0.58 * dunkel})` }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: (abdunkeln[1] - von) * faktor, bottom: 0, background: `rgba(5,6,8,${0.58 * dunkel})` }} />
          </>
        )}
      </div>
      {stempel && s >= stempel.ab && (
        <Svg>
          <g transform={`translate(540 ${stempel.y})`}>
            <rect x={-390} y={-72} width={780} height={144} rx={18} fill="rgba(255,248,240,0.92)" opacity={rein(s, stempel.ab, 0.16)} transform="rotate(-8)" />
            <Stempel s={s} ab={stempel.ab} text={stempel.text} farbe="#dc2626" dreh={-8} breite={740} />
          </g>
        </Svg>
      )}
      <div
        style={{
          position: "absolute", left: (1080 - b) / 2 + 8, top: Math.min(1400, y + h / 2 + 22), opacity: c01(k * 2) * (stempel && s >= stempel.ab ? 0 : 1),
          fontFamily: TEXT_SCHRIFT, fontSize: 30, fontWeight: 700, color: "rgba(255,255,255,0.8)",
        }}
      >
        {quelle}
      </div>
    </AbsoluteFill>
  );
};

const Bauchbinde: React.FC<{ s: number; ab: number; bis: number; name: string; zeile?: string; top?: number; left?: number }> = ({
  s, ab, bis, name, zeile, top = 1260, left = 72,
}) => {
  if (s < ab - 0.05 || s > bis + 0.3) return null;
  const k = rein(s, ab, 0.3) * (1 - weg(s, bis, 0.25));
  return (
    <div
      style={{
        position: "absolute", left, top, opacity: k, transform: `translateX(${(1 - k) * -32}px)`,
        display: "inline-flex", gap: 18, padding: "14px 28px 14px 18px", borderRadius: 16,
        background: "rgba(5,6,8,0.86)", border: "2px solid rgba(255,255,255,0.16)",
        boxShadow: "0 14px 36px rgba(0,0,0,0.78)",
      }}
    >
      <div style={{ width: 8, borderRadius: 4, background: NOIR_ORANGE }} />
      <div style={{ fontFamily: TEXT_SCHRIFT, color: "#fff" }}>
        <div style={{ fontWeight: 800, fontSize: 48, lineHeight: 1.12 }}>{name}</div>
        {zeile && <div style={{ fontWeight: 600, fontSize: 34, lineHeight: 1.25, color: "rgba(255,255,255,0.88)" }}>{zeile}</div>}
      </div>
    </div>
  );
};

const FigurKreis: React.FC<{ s: number; ab: number; pose: string; x: number; y: number; d?: number; bis?: number }> = ({ s, ab, pose, x, y, d = 420, bis = 9999 }) => {
  if (s < ab - 0.02) return null;
  const k = ausholen(s, ab, 0.45) * (1 - weg(s, bis, 0.25));
  return (
    <div
      style={{
        position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2,
        overflow: "hidden", border: `8px solid ${NOIR_ORANGE}`,
        boxShadow: `0 28px 70px rgba(0,0,0,0.92), 0 0 50px ${NOIR_ORANGE}66`,
        transform: `scale(${0.6 + 0.4 * Math.min(1.06, k)}) rotate(${mix(-12, 0, Math.min(1, k))}deg)`, opacity: c01(k * 3),
      }}
    >
      <Img src={staticFile(`posen/${pose}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

/** Ranfahr-Stufen auf Wörter: jede Stufe zoomt kurz und weich ein Stück näher (neuer Zustand, kein Drift). */
const Kamera: React.FC<{ s: number; stufen: { ab: number; z: number; x?: number; y?: number }[]; children: React.ReactNode }> = ({ s, stufen, children }) => {
  let z = 1, x = 540, y = 760;
  for (const st of stufen) {
    const k = lauf(s, st.ab, st.ab + 0.45, 0, 1, EXPO);
    z = mix(z, st.z, k); x = mix(x, st.x ?? x, k); y = mix(y, st.y ?? y, k);
  }
  return <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${x}px ${y}px` }}>{children}</AbsoluteFill>;
};

/* ───────────── DER HELD: MAUT-VERTRAG (Nachbau) ───────────── */
type VertragZeiten = {
  unterschrift?: number; // Feder zieht die Unterschrift
  grau?: number; // EuGH: Vertrag wird grau, Riss
  rechnung?: number; // Band „243 Mio. €“ knallt drauf
  zettel?: number; // Angebots-Zettel wird angeheftet
  blass?: number; // Zettel verschwimmt (Erinnerung)
  scharf?: number; // Zettel wieder scharf
};
const NIE = 9999;
const Vertrag: React.FC<{ s: number; x: number; y: number; g?: number; dreh?: number; z: VertragZeiten; k?: number; fertig?: boolean }> = ({
  s, x, y, g = 1, dreh = -3, z, k = 1, fertig = false,
}) => {
  if (k <= 0) return null;
  const { unterschrift = NIE, grau = NIE, rechnung = NIE, zettel = NIE, blass = NIE, scharf = NIE } = z;
  const sig = fertig ? 1 : lauf(s, unterschrift, unterschrift + 0.9, 0, 1, EXPO);
  const gr = rein(s, grau, 0.5);
  const riss = lauf(s, grau, grau + 0.35, 0, 1, EXPO);
  const re = rein(s, rechnung, 0.22);
  const reS = schwung(s, rechnung);
  const B = 760, H = 980;
  return (
    <div
      style={{
        position: "absolute", left: x - B / 2, top: y - H / 2, width: B, height: H,
        transform: `rotate(${dreh}deg) scale(${g * (0.85 + 0.15 * Math.min(1, k))})`, opacity: c01(k * 2.5),
      }}
    >
      <div
        style={{
          position: "absolute", inset: 0, borderRadius: 18, background: "#f4efe3", overflow: "hidden",
          boxShadow: `0 50px 120px rgba(0,0,0,0.92), 0 0 0 4px ${gr > 0.3 ? "#6b7280" : NOIR_ORANGE}, 0 0 70px ${gr > 0.3 ? "rgba(0,0,0,0)" : "rgba(255,138,31,0.35)"}`,
          filter: `grayscale(${gr}) brightness(${1 - 0.35 * gr})`, fontFamily: TEXT_SCHRIFT, color: "#16171d",
        }}
      >
        <div style={{ background: "#161822", padding: "28px 36px", borderBottom: `6px solid ${NOIR_ORANGE}` }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: "#fff", lineHeight: 1.1 }}>Betreibervertrag</div>
          <div style={{ marginTop: 6, fontSize: 34, fontWeight: 700, color: NOIR_ORANGE }}>Pkw-Maut</div>
        </div>
        <div style={{ padding: "30px 36px" }}>
          {[0.92, 0.78, 0.86, 0.6, 0.83, 0.7].map((w, i) => (
            <div key={i} style={{ height: 18, width: `${w * 100}%`, borderRadius: 9, background: "#cfc8b8", marginTop: i ? 22 : 4 }} />
          ))}
          <div style={{ marginTop: 150, fontSize: 34, fontWeight: 700, color: "#4b4f5c", opacity: c01(sig * 3 - 1.6) }}>Berlin, 30.12.2018</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 110 }}>
            {["Bund", "Betreiber"].map((t) => (
              <div key={t} style={{ width: 300 }}>
                <div style={{ height: 4, background: "#16171d" }} />
                <div style={{ marginTop: 10, fontSize: 32, fontWeight: 800, color: "#4b4f5c" }}>{t}</div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", right: 30, top: 160, fontSize: 26, fontWeight: 700, color: "#7a7468", border: "2px solid #cfc8b8", borderRadius: 8, padding: "2px 10px" }}>
            Nachbau
          </div>
        </div>
        {/* Unterschrift „Bund“ (Feder) */}
        <svg width={B} height={H} style={{ position: "absolute", inset: 0 }}>
          <path
            d="M70 720 C 100 650, 130 640, 120 700 S 160 760, 190 690 S 230 640, 240 700 S 280 730, 300 680 C 315 650, 330 690, 355 700"
            stroke="#1c3fa8" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={`${700 * sig} 800`}
          />
          <path
            d="M430 715 C 450 660, 480 660, 470 705 S 520 740, 545 690 S 600 650, 620 705 S 660 720, 690 690"
            stroke="#1c3fa8" strokeWidth={9} fill="none" strokeLinecap="round"
            strokeDasharray={`${600 * c01(sig * 1.4 - 0.4)} 700`}
          />
          {riss > 0 && (
            <path
              d="M760 120 L 610 300 L 680 380 L 470 560 L 540 640 L 300 860 L 360 920 L 220 980"
              stroke="#0b0c10" strokeWidth={10} fill="none" strokeDasharray={`${1500 * riss} 1600`} strokeLinejoin="round"
            />
          )}
        </svg>
      </div>
      {/* Rechnung 243 Mio. € */}
      {re > 0 && (
        <div
          style={{
            position: "absolute", left: -40, right: -40, top: 360, padding: "24px 0", textAlign: "center",
            transform: `rotate(-6deg) scale(${1.5 - 0.5 * Math.min(1.05, reS)})`, opacity: c01(re * 2),
            fontFamily: ANTON_SCHRIFT, fontSize: 150, color: NOIR_ROT, letterSpacing: 2, lineHeight: 1,
            WebkitTextStroke: "8px #0b0c10", paintOrder: "stroke fill", textShadow: "0 20px 50px rgba(0,0,0,0.6)",
          }}
        >
          243 MIO. €
        </div>
      )}
      {/* Angebots-Zettel */}
      {zettel < NIE && <Zettel s={s} x={560} y={330} ab={zettel} blass={blass} scharf={scharf} />}
    </div>
  );
};

/** Angebots-Zettel der Betreiber: hängt am Vertrag oder steht allein; verschwimmt und wird grau (keine Erinnerung). */
const Zettel: React.FC<{ s: number; x: number; y: number; ab: number; blass?: number; scharf?: number; g?: number; grau?: number }> = ({
  s, x, y, ab, blass = NIE, scharf = NIE, g = 1, grau = NIE,
}) => {
  const ze = ausholen(s, ab, 0.5);
  if (ze <= 0) return null;
  const unscharf = lauf(s, blass, blass + 1.5, 0, 1) * (1 - lauf(s, scharf, scharf + 0.5, 0, 1, EXPO));
  const gr = Math.max(unscharf, rein(s, grau, 0.5));
  return (
    <div
      style={{
        position: "absolute", left: x - 260, top: y - 160, width: 520, padding: "30px 34px", borderRadius: 10,
        background: "#ffe27a", boxShadow: "0 26px 60px rgba(0,0,0,0.75)",
        transform: `rotate(${mix(25, 6, Math.min(1, ze))}deg) translateY(${(1 - Math.min(1, ze)) * -260}px) scale(${g})`,
        filter: `blur(${unscharf * 12}px) grayscale(${gr}) brightness(${1 - 0.3 * gr})`, opacity: c01(ze * 2) * (1 - 0.45 * unscharf),
        fontFamily: TEXT_SCHRIFT, color: "#1b1a14",
      }}
    >
      <div style={{ fontSize: 30, fontWeight: 800, color: "#7a5b00" }}>Angebot der Betreiber · 29.11.2018</div>
      <div style={{ marginTop: 10, fontSize: 48, fontWeight: 800, lineHeight: 1.12 }}>Erst nach dem EuGH-Urteil unterschreiben?</div>
      <div style={{ marginTop: 10, fontSize: 28, fontWeight: 700, color: "#7a5b00" }}>nachgestellt, sinngemäß</div>
      <div style={{ position: "absolute", left: "50%", top: -18, width: 34, height: 34, borderRadius: 17, background: NOIR_ROT, boxShadow: "0 4px 10px rgba(0,0,0,0.6)" }} />
    </div>
  );
};

/* ───────────── 1. HOOK ───────────── */
export const HookSzene: React.FC<{ s: number }> = ({ s }) => {
  const seitlich = lauf(s, T.verurteilt1 - 0.1, T.verurteilt1 + 0.45, 0, 1, EXPO);
  const nichtDas = rein(s, T.anderes - 0.05, 0.35);
  const start = EXPO(c01(s / 0.5));
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <Raum bild="autobahn.jpg" s={s} ab={0} bis={T.willkommen} dunkel={0.5} unschaerfe={2} pos="50% 40%" />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at 50% 45%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 75%)" }} />
      <Kamera s={s} stufen={[{ ab: T.mio1 + 0.5, z: 1.07, x: 540, y: 760 }, { ab: T.scheuer1 - 0.15, z: 1.12, x: 745, y: 560 }, { ab: T.anderes - 0.1, z: 1.0 }]}>
      <Gerahmt
        bild="scheuer-mikros.jpg" s={s} ab={0} bis={T.willkommen}
        x={mix(700, 745, seitlich)} y={mix(470, 540, seitlich)} b={400} h={470} art="polaroid" dreh={4} k={rein(s, 0.1, 0.4)} pos="50% 30%"
        unterschrift="Andreas Scheuer"
      />
      <AbsoluteFill style={{ opacity: 1 - 0.55 * nichtDas }}>
        <Vertrag
          s={s}
          x={mix(540, 330, seitlich)} y={mix(mix(860, 720, start), 640, seitlich)} g={mix(1.08, 0.7, seitlich)} dreh={mix(-3, -8, seitlich)}
          z={{ unterschrift: 0.05, rechnung: T.mio1 - 0.05, grau: T.pleite1 - 0.05 }}
        />
      </AbsoluteFill>
      </Kamera>
      {nichtDas > 0 && (
        <Svg>
          <path d="M90 420 L 470 860" stroke={NOIR_ORANGE} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${700 * nichtDas} 800`} style={{ filter: `drop-shadow(0 0 16px ${NOIR_ORANGE})` }} />
        </Svg>
      )}
      <AbsoluteFill style={{ background: "rgba(5,6,8,0.6)", opacity: rein(s, T.wofuer - 0.1, 0.3) }} />
      <FigurKreis s={s} ab={T.wofuer - 0.1} pose="a-7-achselzucken-ratlos.jpg" x={540} y={820} d={800} />
    </AbsoluteFill>
  );
};

/* ───────────── 2. BEGRÜSSUNG ───────────── */
export const Begruessung: React.FC = () => (
  <Sequence from={f(T.willkommen)} durationInFrames={f(T.andreas - 0.25) - f(T.willkommen)} layout="none">
    <NoirBegruessung nameAb={0.5} ende={T.andreas - 0.25 - T.willkommen} bild="figur/intro-noir.jpg" />
  </Sequence>
);

/* ───────────── 3. PERSON: Scheuer + Pkw-Maut ───────────── */
export const PersonSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const zurSeite = lauf(s, T.pkw - 0.15, T.pkw + 0.45, 0, 1, EXPO);
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <Grund />
      {zurSeite > 0 && (
        <Gerahmt
          bild="autobahn.jpg" s={s} ab={T.pkw} bis={bis}
          x={540} y={740} b={960} h={860} art="karte" k={rein(s, T.pkw - 0.05, 0.45)} pos="50% 40%"
          zoom={[1.02 + 0.12 * lauf(s, T.autobahnen - 0.1, T.autobahnen + 0.5, 0, 1, EXPO), 1.2]}
        />
      )}
      <Kamera s={s} stufen={[{ ab: T.csu - 0.1, z: 1.1, x: 540, y: 420 }, { ab: T.pkw - 0.15, z: 1.0 }]}>
        <Gerahmt
          bild="scheuer-buehne.jpg" s={s} ab={ab} bis={bis}
          x={mix(540, 230, zurSeite)} y={mix(620, 250, zurSeite)} b={mix(940, 300, zurSeite)} h={mix(1060, 340, zurSeite)}
          art="karte" k={rein(s, ab, 0.45)} pos="50% 20%" zoom={[1.0, 1.08]} dreh={mix(0, -4, zurSeite)}
        />
      </Kamera>
      <Bauchbinde s={s} ab={T.andreas} bis={T.pkw - 0.2} name="Andreas Scheuer (CSU)" zeile="Bundesverkehrsminister 2018–2021" top={1180} />
      <Bauchbinde s={s} ab={T.gebuehr} bis={bis} name="Pkw-Maut" zeile="Symbolbild: Mautbrücke" top={1210} />
    </AbsoluteFill>
  );
};

/* ───────────── 4. VERTRAG: Unterschrift vor dem EuGH ───────────── */
export const VertragSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const eu = lauf(s, T.europaeische - 0.2, T.europaeische + 0.5, 0, 1, EXPO);
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <Grund staerke={0.2} />
      <Kamera s={s} stufen={[{ ab: T.unterschrieb - 0.1, z: 1.1, x: 540, y: 1000 }, { ab: T.kassieren - 0.1, z: 1.0 }, { ab: T.erlaubt - 0.1, z: 1.05, x: 600, y: 760 }]}>
        <Vertrag s={s} x={mix(540, 330, eu)} y={mix(740, 1040, eu)} g={mix(1.05, 0.6, eu)} dreh={mix(-2, -6, eu)} k={rein(s, ab, 0.4)} z={{ unterschrift: T.unterschrieb }} />
        <Gerahmt
          bild="eugh-schild.jpg" s={s} ab={T.europaeische} bis={bis}
          x={610} y={440} b={680} h={480} art="polaroid" dreh={4} k={ausholen(s, T.europaeische, 0.5)} pos="25% 50%"
          unterschrift="EuGH, Luxemburg"
        />
        {s >= T.europaeische + 1.7 && (
          <div
            style={{
              position: "absolute", left: 640, top: 930, width: 190, height: 190, borderRadius: 95, background: "#facc15",
              display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON_SCHRIFT, fontSize: 140, color: "#111",
              transform: `scale(${Math.min(1.08, schwung(s, T.europaeische + 1.7)) * (1 + 0.18 * Math.exp(-6 * Math.max(0, s - T.erlaubt)) * (s > T.erlaubt ? 1 : 0))})`, boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
            }}
          >
            ?
          </div>
        )}
      </Kamera>
    </AbsoluteFill>
  );
};

/* ───────────── 5. EUGH-URTEIL → Schadenersatz ───────────── */
export const EughSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const vAb = T.rechtswidrig - 0.3;
  const belegAb = T.deshalb - 0.1;
  const vorBeleg = 1 - weg(s, belegAb, 0.3);
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <Grund staerke={0.14} />
      <AbsoluteFill style={{ opacity: vorBeleg }}>
        <AbsoluteFill style={{ opacity: 1 - 0.75 * rein(s, vAb, 0.4) }}>
          <Gerahmt bild="eugh-saal.jpg" s={s} ab={ab} bis={vAb + 0.5} x={540} y={620} b={960} h={980} art="karte" k={rein(s, ab, 0.45)} zoom={[1.05, 1.22]} />
          <Bauchbinde s={s} ab={T.halbes} bis={vAb} name="Europäischer Gerichtshof" zeile="Juni 2019" top={1140} />
        </AbsoluteFill>
        <Vertrag s={s} fertig x={540} y={760} g={1.0 + 0.05 * rein(s, T.doch - 0.1, 0.4) + 0.05 * rein(s, T.unterschrieben - 0.1, 0.4)} dreh={-4 + 3 * rein(s, T.doch - 0.1, 0.4)} k={ausholen(s, vAb, 0.45)} z={{ grau: T.rechtswidrig - 0.05 }} />
      </AbsoluteFill>
      {s >= belegAb && (
        <BelegKarte
          s={s} ab={belegAb} bis={bis} bild="beleg-zdf-243.png" von={900} bisPx={1900} y={720} b={950}
          quelle="Quelle: ZDFheute, 17.12.2026" abdunkeln={[1010, 1170]} dunkelAb={T.mio2 - 0.15} kippen={-2}
        />
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 6. WENDE: Bundestag fragt ───────────── */
export const WendeSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const wechsel = T.bundestag1 - 0.1;
  const k2 = rein(s, wechsel, 0.4);
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <Grund staerke={0.12} />
      <AbsoluteFill style={{ opacity: 1 - k2 }}>
        <Gerahmt bild="reichstag.jpg" s={s} ab={ab} bis={wechsel + 0.5} x={540} y={640} b={960} h={1000} art="karte" k={rein(s, ab, 0.5)} zoom={[1.0, 1.2]} glut={s > T.fall ? NOIR_ORANGE : undefined} />
        <Bauchbinde s={s} ab={ab + 0.4} bis={wechsel} name="Deutscher Bundestag" top={1170} />
      </AbsoluteFill>
      {k2 > 0 && (
        <>
          <Gerahmt bild="ausschuss-saal.jpg" s={s} ab={wechsel} bis={bis + 8} x={540} y={690} b={900} h={1160} art="karte" k={k2} zoom={[1.02, 1.2]} pos="40% 55%" />
          <Bauchbinde s={s} ab={wechsel + 0.2} bis={bis} name="Untersuchungsausschuss" zeile="Symbolbild: Sitzungssaal" top={1290} />
          <FigurKreis s={s} ab={T.verhindern - 0.15} pose="a-2-nachdenklich-kinn-halten.jpg" x={840} y={1090} d={340} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 7. DIE FRAGE: Angebot zu warten – Zettel auf dem Saal ───────────── */
export const FrageSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const st = T.ausschuss - 0.15;
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <Grund staerke={0.12} />
      <Kamera s={s} stufen={[{ ab: T.befragung - 0.1, z: 1.04, x: 540, y: 500 }, { ab: T.frage - 0.1, z: 1.08, x: 540, y: 560 }, { ab: T.angeboten1 - 0.2, z: 1.0 }, { ab: T.warten - 0.1, z: 1.07, x: 540, y: 1000 }]}>
        <Gerahmt bild="ausschuss-saal.jpg" s={s} ab={st - 5} bis={bis} x={540} y={690} b={900} h={1160} art="karte" k={1} zoom={[1.02, 1.2]} pos="40% 55%" hell={1 - 0.35 * rein(s, T.angeboten1 - 0.2, 0.4)} />
        <Zettel s={s} x={540} y={1000} ab={T.angeboten1 - 0.1} g={1.15} />
      </Kamera>
      <Bauchbinde s={s} ab={ab} bis={T.angeboten1 - 0.3} name="Untersuchungsausschuss" zeile="Symbolbild: Sitzungssaal" top={1290} />
      <Bauchbinde s={s} ab={T.eu - 0.1} bis={bis} name="EuGH-Urteil kam im Juni 2019" top={1290} />
    </AbsoluteFill>
  );
};

/** Sprechblase mit Zitat (sinngemäß). */
const Blase: React.FC<{ s: number; ab: number; x: number; y: number; b: number; text: string; klein?: string; gross?: number; dreh?: number; spitze?: "oben" | "unten" }> = ({
  s, ab, x, y, b, text, klein, gross = 52, dreh = 0, spitze = "oben",
}) => {
  if (s < ab - 0.02) return null;
  const k = schwung(s, ab);
  return (
    <div
      style={{
        position: "absolute", left: x - b / 2, top: y, width: b, padding: "26px 32px", borderRadius: 26, background: "#f8fafc",
        border: `5px solid ${NOIR_ORANGE}`, boxShadow: `0 30px 80px rgba(0,0,0,0.9)`, boxSizing: "border-box",
        transform: `scale(${0.7 + 0.3 * Math.min(1.05, k)}) rotate(${dreh}deg)`, opacity: c01(k * 3), fontFamily: TEXT_SCHRIFT, color: "#111318",
      }}
    >
      <div style={{ fontSize: gross, fontWeight: 800, lineHeight: 1.12 }}>{text}</div>
      {klein && <div style={{ marginTop: 8, fontSize: 30, fontWeight: 700, color: "#6b7280" }}>{klein}</div>}
      <div
        style={{
          position: "absolute", left: 80, [spitze === "oben" ? "top" : "bottom"]: -40, width: 0, height: 0,
          borderLeft: "26px solid transparent", borderRight: "26px solid transparent",
          [spitze === "oben" ? "borderBottom" : "borderTop"]: "40px solid #f8fafc",
        } as React.CSSProperties}
      />
    </div>
  );
};

/* ───────────── 8. SCHEUERS AUSSAGE: Erinnerung verschwimmt ───────────── */
export const AussageSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => (
  <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
    <Grund staerke={0.12} />
    <Gerahmt bild="scheuer-pult.jpg" s={s} ab={ab} bis={bis} x={540} y={470} b={960} h={720} art="karte" k={rein(s, ab, 0.45)} pos="45% 25%" zoom={[1.05, 1.18]} />
    <Blase s={s} ab={T.angebot2 - 0.3} x={560} y={760} b={880} text="„An so ein Angebot kann ich mich nicht erinnern.“" klein="Scheuer im Ausschuss, sinngemäß" gross={50} dreh={-1} />
    <div style={{ position: "absolute", left: 80, top: 130, padding: "6px 14px", borderRadius: 8, background: "rgba(5,6,8,0.8)", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,0.85)", opacity: rein(s, ab + 0.3, 0.3) }}>Archivbild 2016</div>
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${lauf(s, T.erinnern - 0.3, T.erinnern + 0.4, 0, 700, EXPO)}px) rotate(${lauf(s, T.erinnern - 0.3, T.erinnern + 0.4, 0, 25)}deg)`, transformOrigin: "600px 1210px" }}>
      <Zettel s={s} x={600} y={1210} ab={ab + 0.1} blass={T.angebot2 + 0.2} g={0.85} />
    </div>
  </AbsoluteFill>
);

/* ───────────── 9. DIE MANAGER: Aussage gegen Aussage + Zeitleiste ───────────── */
export const ManagerSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const phaseB = T.treffen - 0.15;
  const kA = rein(s, ab, 0.4) * (1 - weg(s, phaseB, 0.3));
  const kRechts = ausholen(s, T.manager - 0.05, 0.45);
  const zl = rein(s, T.treffen - 0.1, 0.4);
  const belegAb = T.angeboten2 - 0.25;
  const belegBis = T.abgelehnt - 0.3;
  const tlWeg = rein(s, belegAb, 0.3) * (1 - rein(s, belegBis, 0.3));
  const fall = lauf(s, T.abgelehnt - 0.05, T.abgelehnt + 0.7, 0, 1, EXPO);
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <Grund staerke={0.12} />
      {/* Phase A: Aussage gegen Aussage – oben Scheuer, unten die Betreiber */}
      {kA > 0 && (
        <AbsoluteFill style={{ opacity: kA }}>
          <Gerahmt bild="scheuer-mikros.jpg" s={s} ab={ab} bis={phaseB} x={540} y={330} b={960} h={540} art="karte" k={1} pos="50% 22%" zoom={[1.0, 1.08]} />
          <Blase s={s} ab={ab + 0.1} x={330} y={520} b={560} text="„Keine Erinnerung“" klein="Scheuer, sinngemäß" gross={54} spitze="oben" />
          <div
            style={{
              position: "absolute", left: 60, top: 820, width: 960, height: 520, borderRadius: 26, background: "#12141c",
              border: `3px solid ${NOIR_ORANGE}`, boxShadow: "0 30px 80px rgba(0,0,0,0.9)", padding: "44px 50px", boxSizing: "border-box",
              transform: `translateY(${(1 - Math.min(1, kRechts)) * 120}px)`, opacity: c01(kRechts * 3), fontFamily: TEXT_SCHRIFT, color: "#fff",
            }}
          >
            <Img src={staticFile(`${R}/ausschuss-saal.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% 40%", opacity: 0.3, borderRadius: 24 }} />
            <div style={{ position: "relative", fontSize: 40, fontWeight: 800, color: NOIR_ORANGE }}>Die Manager der Betreiberfirmen</div>
            <div style={{ position: "relative", marginTop: 26, fontSize: 76, fontWeight: 800, lineHeight: 1.1 }}>„Wir haben angeboten zu warten.“</div>
            <div style={{ position: "relative", marginTop: 18, fontSize: 32, fontWeight: 700, color: "rgba(255,255,255,0.72)" }}>sinngemäß, laut Gericht</div>
          </div>
          {s >= T.gegenteil - 0.1 && (
            <div style={{ position: "absolute", left: 830, top: 700, width: 190, height: 190, borderRadius: 95, background: NOIR_ROT, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON_SCHRIFT, fontSize: 150, color: "#fff", transform: `scale(${Math.min(1.08, schwung(s, T.gegenteil - 0.1))})`, boxShadow: "0 20px 50px rgba(0,0,0,0.85)", border: "6px solid #fff" }}>
              ≠
            </div>
          )}
          <FigurKreis s={s} ab={T.gegenteil + 0.15} pose="a-9-lupe-nah-am-bildschirm.jpg" x={660} y={770} d={250} />
        </AbsoluteFill>
      )}
      {/* Phase B: Zeitleiste mit angepinntem Zettel; Phase C: SRF-Beleg allein; Phase D: Zettel fällt */}
      {zl > 0 && (
        <AbsoluteFill style={{ opacity: zl * (1 - tlWeg) }}>
          <div style={{ position: "absolute", left: 30, right: 30, top: 760, height: 440 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 28, background: "rgba(5,6,8,0.92)", border: "2px solid rgba(255,255,255,0.18)" }} />
            <div style={{ position: "absolute", left: 200, right: 200, top: 210, height: 12, background: "rgba(255,255,255,0.3)", borderRadius: 6 }} />
            <div style={{ position: "absolute", left: 200, top: 210, height: 12, width: `${620 * lauf(s, T.monat - 0.1, T.unterschrift + 0.2, 0, 1)}px`, background: NOIR_ORANGE, borderRadius: 6 }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 48, color: NOIR_ORANGE, opacity: rein(s, T.monat, 0.3) }}>
              1 Monat
            </div>
            {[{ x: 200, t: "Treffen", d: "29.11.2018", ab: T.treffen }, { x: 820, t: "Unterschrift", d: "30.12.2018", ab: T.unterschrift - 0.1 }].map((p) => (
              <div key={p.t} style={{ position: "absolute", left: p.x - 170, top: 60, width: 340, textAlign: "center", opacity: rein(s, p.ab, 0.3), fontFamily: TEXT_SCHRIFT }}>
                <div style={{ fontSize: 50, fontWeight: 800, color: "#fff" }}>{p.t}</div>
                <div style={{ margin: "26px auto 0", width: 44, height: 44, borderRadius: 22, background: NOIR_ORANGE, boxShadow: `0 0 24px ${NOIR_ORANGE}` }} />
                <div style={{ marginTop: 70, fontSize: 50, fontWeight: 800, color: "rgba(255,255,255,0.92)" }}>{p.d}</div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${fall * 820}px) rotate(${fall * 30}deg)`, transformOrigin: "300px 560px", opacity: 1 - c01((fall - 0.55) * 2.5) }}>
            <Zettel s={s} x={300} y={560} ab={T.treffen + 0.2} g={0.62} />
          </div>
          {fall > 0.15 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 130, color: NOIR_ROT, letterSpacing: 3, opacity: rein(s, T.abgelehnt + 0.1, 0.25), transform: `scale(${Math.min(1.06, schwung(s, T.abgelehnt + 0.1))}) rotate(-4deg)`, textShadow: "0 10px 30px rgba(0,0,0,0.9)" }}>
              ABGELEHNT
            </div>
          )}
        </AbsoluteFill>
      )}
      {s >= belegAb && s < belegBis + 0.35 && (
        <AbsoluteFill style={{ opacity: 1 - weg(s, belegBis, 0.3) }}>
          <BelegKarte s={s} ab={belegAb} bis={belegBis} bild="beleg-srf-angebot.png" von={715} bisPx={1135} y={700} b={1000} quelle="Quelle: SRF, 17.12.2026" kippen={-1.5} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 10. URTEIL: Moabit → Unwahrheit → Vollbild sechs Monate ───────────── */
export const UrteilSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const b2 = T.bewusst - 0.15;
  const b3 = T.urteil2 - 0.15;
  const voll = rein(s, b3, 0.4);
  const sechs = schwung(s, T.sechs - 0.05);
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <Grund staerke={0.16} />
      {s < b2 + 0.3 && (
        <AbsoluteFill style={{ opacity: 1 - weg(s, b2, 0.3) }}>
          <Raum bild="moabit.jpg" s={s} ab={ab} bis={b2} dunkel={0.8} unschaerfe={20} />
          <Gerahmt bild="moabit.jpg" s={s} ab={ab} bis={b2} x={540} y={600} b={800} h={760} art="karte" dreh={-2} k={ausholen(s, ab, 0.5)} pos="50% 30%" zoom={[1.0, 1.12]} />
          <Bauchbinde s={s} ab={T.landgericht} bis={b2} name="Landgericht Berlin" zeile="Kriminalgericht Moabit · 17.12.2026" top={1050} />
        </AbsoluteFill>
      )}
      {s >= b2 && s < b3 + 0.4 && (
        <AbsoluteFill style={{ opacity: 1 - weg(s, b3, 0.4) }}>
          <BelegKarte s={s} ab={b2} bis={b3} bild="beleg-srf-unwahrheit.png" von={250} bisPx={1360} y={700} b={960} quelle="Quelle: SRF, 17.12.2026" abdunkeln={[995, 1075]} dunkelAb={T.unwahrheit - 0.1} kippen={2} />
        </AbsoluteFill>
      )}
      {voll > 0 && (
        <AbsoluteFill style={{ opacity: voll }}>
          <Img src={staticFile(`${R}/moabit.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 40%", filter: "brightness(0.42) saturate(0.7)", transform: `scale(${lauf(s, b3, bis, 1.04, 1.14)})` }} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 50% at 50% 42%, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.75) 100%)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 52, letterSpacing: 6, color: "rgba(255,255,255,0.88)", opacity: rein(s, b3 + 0.2, 0.4) }}>
            DAS URTEIL
          </div>
          {sechs > 0 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 480, textAlign: "center", transform: `scale(${1.25 - 0.25 * Math.min(1.04, sechs)})`, opacity: c01(sechs * 3) }}>
              <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 250, lineHeight: 1, color: "#fff", textShadow: `0 0 60px ${NOIR_ORANGE}88, 0 20px 50px rgba(0,0,0,0.9)` }}>6 MONATE</div>
              <div style={{ marginTop: 20, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 84, color: NOIR_ORANGE }}>auf Bewährung</div>
            </div>
          )}
          <Bauchbinde s={s} ab={T.bestreitet - 0.05} bis={bis} name="Scheuer bestreitet den Vorwurf" top={1120} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 11. STAND: Anwalt, nicht rechtskräftig ───────────── */
export const StandSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const foto = T.angreifen - 0.1;
  const kf = rein(s, foto, 0.4);
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <Grund staerke={0.1} />
      {s < foto + 0.45 && (
        <AbsoluteFill style={{ opacity: 1 - kf }}>
          <BelegKarte
            s={s} ab={ab} bis={foto} bild="beleg-zdf-anwalt.png" von={680} bisPx={1560} y={700} b={960}
            quelle="Quelle: ZDFheute, 17.12.2026" abdunkeln={[1010, 1110]} dunkelAb={T.falsch - 0.3} kippen={-2}
          />
        </AbsoluteFill>
      )}
      {kf > 0 && (
        <>
          <Gerahmt bild="scheuer-autobahn.jpg" s={s} ab={foto} bis={bis} x={540} y={560} b={880} h={880} art="karte" k={kf} pos="45% 30%" zoom={[1.0, 1.1]} />
          <div style={{ position: "absolute", left: 90, right: 90, top: 1070, padding: "18px 0", textAlign: "center", borderRadius: 18, background: "rgba(5,6,8,0.88)", borderBottom: `6px solid ${NOIR_ORANGE}`, opacity: rein(s, foto + 0.15, 0.35), fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 64, color: "#fff" }}>
            Noch nicht rechtskräftig
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 12. SCHLUSS: nicht die Pleite – die Aussage ───────────── */
export const SchlussSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const kipp = lauf(s, T.pleite2 + 0.5, T.pleite2 + 1.4, 0, 1, EXPO);
  const ichAb = T.ich - 0.2;
  const ik = rein(s, ichAb, 0.4);
  const raum = rein(s, T.denn - 0.1, 0.5);
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <Grund staerke={0.18} />
      {s < ichAb + 0.5 && (
        <AbsoluteFill style={{ opacity: 1 - ik }}>
          {raum > 0 && <AbsoluteFill style={{ opacity: raum }}><Raum bild="reichstag.jpg" s={s} ab={T.denn} bis={ichAb} dunkel={0.62} unschaerfe={6} /></AbsoluteFill>}
          {kipp < 1 && (
            <AbsoluteFill style={{ transform: `translate(${kipp * -700}px, ${kipp * 500}px) rotate(${kipp * -35}deg)`, transformOrigin: "300px 1200px", opacity: 1 - kipp }}>
              <Vertrag s={s} fertig x={540} y={740} g={0.95} dreh={-4} k={rein(s, ab, 0.4)} z={{ grau: T.pleite2 - 0.1 }} />
            </AbsoluteFill>
          )}
          <Gerahmt bild="scheuer-mikros.jpg" s={s} ab={T.auch - 0.15} bis={ichAb} x={540} y={1150} b={520} h={300} art="karte" k={ausholen(s, T.auch - 0.15, 0.4)} pos="50% 22%" glut={NOIR_ORANGE} />
          {s >= T.aussage - 0.15 && (
            <div
              style={{
                position: "absolute", left: 70, top: 370, width: 940, padding: "50px 56px", borderRadius: 34, background: "#f8fafc", boxSizing: "border-box",
                border: `7px solid ${NOIR_ORANGE}`, boxShadow: `0 40px 100px rgba(0,0,0,0.9), 0 0 ${40 + 50 * rein(s, T.wahrheit - 0.1, 0.4)}px ${NOIR_ORANGE}88`,
                transform: `scale(${(0.7 + 0.3 * Math.min(1.05, schwung(s, T.aussage - 0.15))) * (1 + 0.05 * rein(s, T.wahrheit - 0.1, 0.5))}) rotate(-2deg)`, fontFamily: TEXT_SCHRIFT, color: "#111318",
              }}
            >
              <div style={{ fontSize: 40, fontWeight: 800, color: "#6b7280" }}>Scheuer im Ausschuss</div>
              <div style={{ position: "relative", marginTop: 14, fontSize: 112, fontWeight: 800, lineHeight: 1.05 }}>
                „Keine Erinnerung“
                <svg width={840} height={260} style={{ position: "absolute", left: -10, top: -10, overflow: "visible", opacity: s > T.wahrheit - 0.05 ? 1 : 0 }}>
                  <path d="M10 150 L 820 70" stroke={NOIR_ROT} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${900 * lauf(s, T.wahrheit - 0.05, T.wahrheit + 0.3, 0, 1, EXPO)} 1000`} />
                </svg>
              </div>
              <div style={{ marginTop: 12, fontSize: 34, fontWeight: 700, color: "#6b7280" }}>sinngemäß</div>
              <div style={{ position: "absolute", left: 90, bottom: -54, width: 0, height: 0, borderLeft: "34px solid transparent", borderRight: "34px solid transparent", borderTop: "54px solid #f8fafc" }} />
            </div>
          )}
        </AbsoluteFill>
      )}
      {s >= ichAb && (
        <AbsoluteFill style={{ opacity: ik, backgroundColor: "#0b0b0d" }}>
          <Img
            src={staticFile("posen/a-9-lupe-nah-am-bildschirm.jpg")}
            style={{ position: "absolute", left: -360, top: 220, width: 1700, height: 1700, objectFit: "cover", transform: `scale(${lauf(s, ichAb, bis, 1.0, 1.05)})`, transformOrigin: "900px 900px" }}
          />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b0b0d 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.85) 86%)" }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── COVER ───────────── */
export const CoverScheuer: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
    <Raum bild="moabit.jpg" s={0} ab={0} bis={1} dunkel={0.74} unschaerfe={10} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 68% 72%, rgba(255,138,31,0.32) 0%, transparent 56%)" }} />
    <div style={{ position: "absolute", left: 70, top: 640, width: 640, height: 780, transform: "rotate(-5deg)", borderRadius: 18, overflow: "hidden", border: `8px solid ${NOIR_ORANGE}`, boxShadow: "0 40px 100px rgba(0,0,0,0.9)" }}>
      <Img src={staticFile(`${R}/scheuer-mikros.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "55% 18%", transform: "scale(1.25)", transformOrigin: "55% 20%", filter: "grayscale(1) brightness(0.85) contrast(1.1)" }} />
    </div>
    <Img
      src={staticFile(`${R}/frei-rotstift.png`)}
      style={{ position: "absolute", right: -90, top: 1060, width: 880, height: 880, objectFit: "contain", filter: "drop-shadow(-14px -8px 34px rgba(255,138,31,0.55))" }}
    />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #050608 0%, rgba(5,6,8,0.9) 22%, rgba(5,6,8,0) 36%)" }} />
    <div style={{ position: "absolute", left: 52, right: 52, top: 90 }}>
      <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 168, lineHeight: 0.92, color: "#f8fafc", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>
        SCHEUER <span style={{ color: NOIR_ORANGE }}>VERURTEILT</span>
      </div>
      <div style={{ marginTop: 20, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 80, lineHeight: 1.08, color: "#f8fafc", WebkitTextStroke: "7px #000", paintOrder: "stroke fill" }}>
        Nicht für die Maut – für eine <span style={{ color: NOIR_ORANGE }}>Falschaussage</span>
      </div>
    </div>
  </AbsoluteFill>
);
