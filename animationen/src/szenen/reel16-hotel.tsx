import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { RauerGrund } from "../doku-bausteine";
import { NoirBegruessung } from "../intro-noir";
import { ausholen, c01, EXPO, lauf, mix, NOIR_GRUEN, NOIR_ORANGE, NOIR_ROT, rein, SANFT, schwung, weg } from "../noir-buehne";
import { Karte } from "../requisiten";
import { ANTON_SCHRIFT, TEXT_SCHRIFT } from "../stil";
import { Z } from "../reel16-zeiten";

// Reel 16 – Gefälschte Hotel-Nachrichten auf WhatsApp mit echten Buchungsdaten (Warnung VZ NRW, 09./10.12.2026).
// HELD: die Nachricht mit der Buchung (Name · Hotel · Datum) – kommt an, Daten werden gestohlen, Link will Zahlungsdaten,
// am Ende durchgestrichen. Bildwelt: echte Hotel-/Serverfotos + VZ-NRW-Belege + nachgestelltes Handy.
// RAHMUNG (Arman 12.12.): Bilder NICHT immer Vollbild und nicht winzig – jede Szene eigene Rahmung, keine zwei gleichen
// hintereinander: freigestelltes Handy · schräge Beleg-Karte · Polaroid · Split mit Linie · Karte dreht sich um ·
// Kreis-Maske · Lupe. Motion Graphics (Linien, Kopien, Uhr) verbinden die Bilder. Vollbild nur Begrüßung und Figur am Schluss.
// WENIG SCHRIFT: Bauchbinden, eine Zahl (24 Std.), ein Stempel (GESPERRT).

export const R = "reel-hotel";
export const T = Z;
export const ENDE = Math.round((Z.ende + 1.4) * 100) / 100;
const f = (s: number) => Math.round(s * 30);
const BLAU = "#53bdeb";

/* ───────────── Bausteine ───────────── */
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>
);

/** Unscharfes, dunkles Foto als Raum (nie als Hauptbild). */
const Raum: React.FC<{ bild: string; s: number; ab: number; bis: number; dunkel?: number; unschaerfe?: number; pos?: string }> = ({ bild, s, ab, bis, dunkel = 0.62, unschaerfe = 18, pos = "50% 50%" }) => (
  <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
    <Img src={staticFile(`${R}/${bild}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: `blur(${unschaerfe}px) brightness(${1 - dunkel})`, transform: `scale(${lauf(s, ab, bis, 1.15, 1.25)})` }} />
  </AbsoluteFill>
);

/** Gerahmtes Foto: polaroid (weißer Rand), karte (abgerundet, dünne Kante) oder kreis (Maske mit Leuchtring). */
const Gerahmt: React.FC<{
  bild: string; s: number; ab: number; bis: number; x: number; y: number; b: number; h: number;
  art?: "polaroid" | "karte" | "kreis"; dreh?: number; k?: number; pos?: string; grau?: number; glut?: string; drehY?: number; zoom?: [number, number];
  hell?: number; unterschrift?: string;
}> = ({ bild, s, ab, bis, x, y, b, h, art = "karte", dreh = 0, k = 1, pos = "50% 50%", grau = 0, glut, drehY = 0, zoom = [1.04, 1.14], hell = 1, unterschrift }) => {
  if (k <= 0) return null;
  const rand = art === "polaroid" ? 22 : 0;
  const unten = art === "polaroid" ? 84 : 0;
  const radius = art === "kreis" ? b : art === "polaroid" ? 6 : 28;
  return (
    <div style={{
      position: "absolute", left: x - b / 2 - rand, top: y - h / 2 - rand, width: b + 2 * rand, height: h + rand + unten + rand * (art === "polaroid" ? 0 : 1),
      padding: rand, paddingBottom: art === "polaroid" ? unten : rand, background: art === "polaroid" ? "#f3efe6" : "transparent", borderRadius: art === "kreis" ? "50%" : radius,
      transform: `perspective(1600px) rotateY(${drehY}deg) rotate(${dreh}deg) scale(${0.75 + 0.25 * Math.min(1.05, k)})`, opacity: c01(k * 2),
      boxShadow: `0 40px 90px rgba(0,0,0,0.85)${glut ? `, 0 0 70px ${glut}88` : ""}`,
      border: art === "karte" ? `3px solid ${glut ?? "rgba(255,255,255,0.18)"}` : art === "kreis" ? `8px solid ${glut ?? NOIR_ORANGE}` : "none",
      boxSizing: "content-box", overflow: "hidden",
    }}>
      <div style={{ width: b, height: h, overflow: "hidden", borderRadius: art === "kreis" ? "50%" : art === "polaroid" ? 2 : radius - 3 }}>
        <Img src={staticFile(`${R}/${bild}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${lauf(s, ab, bis, zoom[0], zoom[1])})`, filter: `grayscale(${grau}) brightness(${hell - grau * 0.3})` }} />
      </div>
      {unterschrift && art === "polaroid" && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 34, color: "#333" }}>{unterschrift}</div>
      )}
    </div>
  );
};

/** Beleg als schräge Karte: zeigt die Zeilen von…bis (Pixel im 1080er-Screenshot), Quelle klein darunter. */
const BelegKarte: React.FC<{ s: number; ab: number; bis: number; bild: string; von: number; bisPx: number; y?: number; b?: number; quelle: string; abdunkeln?: [number, number]; dunkelAb?: number; nach?: [number, number]; nachAb?: number }> = ({ s, ab, bis, bild, von, bisPx, y = 760, b = 900, quelle, abdunkeln, dunkelAb, nach, nachAb }) => {
  const k = ausholen(s, ab, 0.55);
  const faktor = b / 1080;
  const h = (bisPx - von) * faktor;
  const drehY = mix(-28, -5, EXPO(c01((s - ab) / 0.8))) + lauf(s, ab + 0.8, bis, 0, 4);
  const dunkel = abdunkeln ? rein(s, dunkelAb ?? ab + 0.9, 0.5) : 0;
  const sp = nach && nachAb !== undefined ? EXPO(rein(s, nachAb, 0.45)) : 0;
  const fenster: [number, number] | undefined = abdunkeln && (nach ? [mix(abdunkeln[0], nach[0], sp), mix(abdunkeln[1], nach[1], sp)] : abdunkeln);
  return (
    <>
      <div style={{ position: "absolute", left: (1080 - b) / 2, top: y - h / 2, width: b, height: h, borderRadius: 22, overflow: "hidden", background: "#fff",
        transform: `perspective(1800px) rotateY(${drehY}deg) translateX(${(1 - Math.min(1, k)) * 520}px) scale(${lauf(s, ab, bis, 1, 1.03) + 0.06 * dunkel})`, transformOrigin: fenster ? `50% ${((fenster[0] + fenster[1]) / 2 - von) * faktor}px` : "50% 50%", opacity: c01(k * 2.2),
        boxShadow: "0 50px 120px rgba(0,0,0,0.9), 0 0 0 2px rgba(255,255,255,0.12)" }}>
        <Img src={staticFile(`${R}/${bild}`)} style={{ position: "absolute", left: 0, top: -von * faktor, width: b, height: 1920 * faktor }} />
        {abdunkeln && (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: (fenster![0] - von) * faktor, background: `rgba(0,0,0,${0.62 * dunkel})` }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: (fenster![1] - von) * faktor, bottom: 0, background: `rgba(0,0,0,${0.62 * dunkel})` }} />
          </>
        )}
      </div>
      <div style={{ position: "absolute", left: (1080 - b) / 2 + 6, top: y + h / 2 + 22 + h * 0.06, fontFamily: TEXT_SCHRIFT, fontSize: 30, fontWeight: 700, color: "rgba(255,255,255,0.7)", opacity: c01(k * 2) }}>{quelle}</div>
    </>
  );
};

/** Schlichte Bauchbinde. */
const Bauchbinde: React.FC<{ s: number; ab: number; bis: number; name: string; zeile?: string; top?: number }> = ({ s, ab, bis, name, zeile, top = 1290 }) => {
  if (s < ab - 0.05 || s > bis + 0.3) return null;
  const k = rein(s, ab, 0.35) * (1 - weg(s, bis, 0.25));
  return (
    <div style={{ position: "absolute", left: 70, top, opacity: k, transform: `translateX(${(1 - k) * -40}px)`, display: "flex", gap: 22 }}>
      <div style={{ width: 8, borderRadius: 4, background: NOIR_ORANGE }} />
      <div style={{ fontFamily: TEXT_SCHRIFT, color: "#fff", textShadow: "0 2px 14px rgba(0,0,0,0.9)" }}>
        <div style={{ fontWeight: 800, fontSize: 54, lineHeight: 1.1 }}>{name}</div>
        {zeile && <div style={{ fontWeight: 500, fontSize: 38, lineHeight: 1.25, color: "rgba(255,255,255,0.85)" }}>{zeile}</div>}
      </div>
    </div>
  );
};

/* ───────────── HELD: das Handy mit der Nachricht ───────────── */
type Feld = "name" | "hotel" | "datum" | "link";
type HandyProps = {
  s: number; x: number; y: number; g: number; drehY?: number; dreh?: number; k?: number;
  /** Nachricht erscheint ab */ nachricht?: number;
  /** leuchtende Felder: Feld → ab (bis optional) */ felder?: Partial<Record<Feld, [number, number?]>>;
  /** Uhr (24 Std.) läuft ab */ uhr?: number;
  /** Seite hinter dem Link (statt Chat) ab */ seite?: number;
  /** Seite: Knopf wird zu „Bezahlen“, Kartenfelder füllen sich */ bezahlen?: number; kartendaten?: number;
  /** blauer Haken ab, Preisschild ab */ haken?: number; preis?: number;
  /** Link durchgestrichen ab */ durch?: number;
  tipp?: number; dunkel?: number;
};
const Handy: React.FC<HandyProps> = ({ s, x, y, g, drehY = 0, dreh = 0, k = 1, nachricht = -1, felder = {}, uhr, seite, bezahlen, kartendaten, haken, preis, durch, tipp, dunkel = 0 }) => {
  if (k <= 0) return null;
  const B = 600, H = 1240;
  const an = (f: Feld) => {
    const z = felder[f];
    if (!z) return 0;
    return rein(s, z[0], 0.3) * (z[1] !== undefined ? 1 - weg(s, z[1], 0.3) : 1);
  };
  const markiert = (f: Feld, text: string, farbe = NOIR_ORANGE) => {
    const a = an(f);
    return (
      <span style={{ position: "relative", padding: "0 6px", borderRadius: 8, background: `rgba(255,138,31,${0.32 * a})`, boxShadow: a > 0 ? `0 0 0 ${3 * a}px ${farbe}` : "none", color: a > 0.5 ? "#fff" : undefined }}>{text}</span>
    );
  };
  const blase = nachricht >= 0 ? ausholen(s, nachricht, 0.5) : 0;
  const seiteK = seite !== undefined ? rein(s, seite, 0.45) : 0;
  const hakenK = haken !== undefined ? schwung(s, haken) : 0;
  const preisK = preis !== undefined ? ausholen(s, preis, 0.5) : 0;
  const durchK = durch !== undefined ? rein(s, durch, 0.35) : 0;
  const uhrK = uhr !== undefined ? c01((s - uhr) / 6) : 0;
  const zahl = kartendaten !== undefined ? Math.floor(c01((s - kartendaten) / 1.0) * 16) : 0;
  const kartenText = "4921 7735 0062 4821".replace(/ /g, "").slice(0, zahl).replace(/(.{4})/g, "$1 ").trim();
  return (
    <div style={{ position: "absolute", left: x - (B * g) / 2, top: y - (H * g) / 2, width: B * g, height: H * g, transform: `perspective(2000px) rotateY(${drehY}deg) rotate(${dreh}deg) scale(${0.7 + 0.3 * Math.min(1.05, k)})`, opacity: c01(k * 2) }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: B, height: H, transform: `scale(${g})`, transformOrigin: "0 0", borderRadius: 86, background: "linear-gradient(145deg, #2a2d33, #0b0c0f)", boxShadow: `0 60px 140px rgba(0,0,0,0.95), -4px -3px 0 ${NOIR_ORANGE}66`, padding: 18, boxSizing: "border-box" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 70, overflow: "hidden", background: "#0b141a", fontFamily: TEXT_SCHRIFT }}>
          {/* Kopf */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 190, background: "#1f2c34", display: "flex", alignItems: "flex-end", padding: "0 30px 26px", boxSizing: "border-box", gap: 20 }}>
            <div style={{ width: 84, height: 84, borderRadius: 42, background: "linear-gradient(135deg,#5b6b75,#2d3940)", flexShrink: 0 }} />
            <div style={{ color: "#e9edef", minWidth: 0 }}>
              <div style={{ fontSize: 40, fontWeight: 700, display: "flex", alignItems: "center", gap: 12, whiteSpace: "nowrap" }}>
                MyMoneyMantra
                {hakenK > 0 && (
                  <span style={{ position: "relative", display: "inline-flex", width: 44, height: 44, borderRadius: 22, background: "#1d9bf0", alignItems: "center", justifyContent: "center", transform: `scale(${hakenK})`, fontSize: 30, color: "#fff" }}>
                    ✓
                    {preisK > 0 && (
                      <span style={{ position: "absolute", left: 18, top: 40, transformOrigin: "50% 0", transform: `rotate(${mix(-70, 8, preisK) + Math.sin((s - (preis ?? 0)) * 5) * 6 * (1 - c01((s - (preis ?? 0)) / 1.5))}deg)` }}>
                        <span style={{ display: "block", width: 2, height: 40, background: "#ddd", margin: "0 auto" }} />
                        <span style={{ display: "block", padding: "6px 16px", borderRadius: 10, background: "#f3efe6", color: "#111", fontWeight: 800, fontSize: 40, whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,0.6)", border: `3px solid ${NOIR_ORANGE}` }}>Abo €</span>
                      </span>
                    )}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 30, color: "#8696a0" }}>+91 98•• ••• 412</div>
            </div>
          </div>
          {/* Chat */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 190, bottom: 0, opacity: 1 - seiteK, background: "radial-gradient(circle at 30% 20%, #102028 0%, #0b141a 70%)" }}>
            {blase > 0 && (
              <div style={{ position: "absolute", left: 26, right: 60, top: 60, padding: "26px 28px 20px", borderRadius: "0 26px 26px 26px", background: "#202c33", color: "#e9edef", fontSize: 37, lineHeight: 1.42, transform: `translateY(${(1 - Math.min(1, blase)) * 60}px) scale(${0.85 + 0.15 * Math.min(1, blase)})`, transformOrigin: "0 0", opacity: c01(blase * 2), boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
                <div>Hallo {markiert("name", "Anna K.")},</div>
                <div>Ihre Buchung im {markiert("hotel", "Hotel am Fluss")}</div>
                <div>{markiert("datum", "14.–16. Dezember")}</div>
                <div style={{ marginTop: 14, color: "#d1d7db" }}>Bitte bestätigen Sie innerhalb von 24 Stunden, sonst wird das Zimmer vergeben.</div>
                <div style={{ marginTop: 16, position: "relative", display: "inline-block", color: BLAU, fontWeight: 700, textDecoration: "underline", padding: "0 4px", borderRadius: 8, background: `rgba(83,189,235,${0.25 * an("link")})`, boxShadow: an("link") > 0 ? `0 0 ${30 * an("link")}px ${BLAU}` : "none" }}>
                  zimmer-bestaetigen.top/a81
                  {durchK > 0 && <span style={{ position: "absolute", left: -10, top: "50%", height: 9, width: `${108 * durchK}%`, background: NOIR_ROT, borderRadius: 5, transform: "rotate(-4deg)" }} />}
                </div>
                <div style={{ textAlign: "right", fontSize: 26, color: "#8696a0", marginTop: 6 }}>20:41</div>
              </div>
            )}
            {uhr !== undefined && s >= uhr - 0.1 && (
              <div style={{ position: "absolute", left: "50%", top: 760, transform: `translateX(-50%) scale(${ausholen(s, uhr - 0.1, 0.45)})` }}>
                <svg width={300} height={300} viewBox="-150 -150 300 300">
                  <circle r={120} fill="rgba(0,0,0,0.55)" stroke="#2b3940" strokeWidth={22} />
                  <circle r={120} fill="none" stroke={uhrK > 0.75 ? NOIR_ROT : NOIR_ORANGE} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 120 * (1 - uhrK)} 2000`} transform="rotate(-90)" />
                  <text y={18} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={64} fill="#fff">24 Std.</text>
                </svg>
              </div>
            )}
            {tipp !== undefined && s >= tipp && s < tipp + 0.7 && (
              <div style={{ position: "absolute", left: 210, top: 520, width: 120, height: 120, borderRadius: 60, border: `6px solid ${BLAU}`, transform: `scale(${0.3 + 1.4 * c01((s - tipp) / 0.7)})`, opacity: 1 - c01((s - tipp) / 0.7) }} />
            )}
          </div>
          {/* Seite hinter dem Link (nachgestellt) */}
          {seiteK > 0 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 190, bottom: 0, background: "#f4f5f7", opacity: seiteK, transform: `translateX(${(1 - seiteK) * 200}px)`, padding: "40px 34px", boxSizing: "border-box", color: "#1b1f24" }}>
              <div style={{ fontSize: 28, color: "#7a828c", marginBottom: 18 }}>🔒 zimmer-bestaetigen.top</div>
              <div style={{ fontSize: 50, fontWeight: 800, marginBottom: 30 }}>Buchung bestätigen</div>
              {[["Gast", "Anna K."], ["Aufenthalt", "14.–16. Dezember"]].map(([a, b]) => (
                <div key={a} style={{ marginBottom: 22 }}>
                  <div style={{ fontSize: 26, color: "#7a828c" }}>{a}</div>
                  <div style={{ fontSize: 36, fontWeight: 700, borderBottom: "2px solid #d5d9de", paddingBottom: 8 }}>{b}</div>
                </div>
              ))}
              <div style={{ marginTop: 10, fontSize: 26, color: "#7a828c" }}>Kartennummer</div>
              <div style={{ height: 74, borderRadius: 14, border: `3px solid ${kartendaten !== undefined && s > kartendaten ? NOIR_ROT : "#c9ced4"}`, background: "#fff", fontSize: 38, fontWeight: 700, letterSpacing: 2, padding: "12px 18px", boxSizing: "border-box" }}>{kartenText}<span style={{ opacity: Math.floor(s * 2) % 2 ? 1 : 0 }}>|</span></div>
              <div style={{ display: "flex", gap: 18, marginTop: 18 }}>
                <div style={{ flex: 1, height: 70, borderRadius: 14, border: "3px solid #c9ced4", background: "#fff" }} />
                <div style={{ flex: 1, height: 70, borderRadius: 14, border: "3px solid #c9ced4", background: "#fff" }} />
              </div>
              <div style={{ marginTop: 40, height: 100, borderRadius: 20, background: bezahlen !== undefined && s > bezahlen ? "#16a34a" : "#1d72e8", color: "#fff", fontSize: 40, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${bezahlen !== undefined ? 1 + 0.06 * Math.sin(c01((s - bezahlen) / 0.4) * Math.PI) : 1})` }}>
                {bezahlen !== undefined && s > bezahlen ? "Jetzt bezahlen" : "Bestätigen"}
              </div>
            </div>
          )}
          <AbsoluteFill style={{ background: `rgba(0,0,0,${dunkel})` }} />
        </div>
      </div>
    </div>
  );
};

/** Gestrichelte Verbindungslinie, die sich auf ein Wort zeichnet. */
const Linie: React.FC<{ s: number; ab: number; von: [number, number]; nach: [number, number]; bogen?: number; farbe?: string; dauer?: number; strich?: number; gestrichelt?: boolean }> = ({ s, ab, von, nach, bogen = 0, farbe = NOIR_ORANGE, dauer = 0.6, strich = 8, gestrichelt = true }) => {
  const k = c01((s - ab) / dauer);
  if (k <= 0) return null;
  const mx = (von[0] + nach[0]) / 2 + bogen, my = (von[1] + nach[1]) / 2;
  const d = `M${von[0]} ${von[1]} Q${mx} ${my} ${nach[0]} ${nach[1]}`;
  return (
    <Svg>
      <defs><mask id={`m${ab}`}><path d={d} stroke="#fff" strokeWidth={strich + 10} fill="none" strokeDasharray={`${2400 * EXPO(k)} 3000`} /></mask></defs>
      <path d={d} stroke={farbe} strokeWidth={strich} fill="none" strokeLinecap="round" strokeDasharray={gestrichelt ? "18 16" : undefined} strokeDashoffset={-(s - ab) * 60} mask={`url(#m${ab})`} style={{ filter: `drop-shadow(0 0 10px ${farbe})` }} />
      <circle cx={nach[0]} cy={nach[1]} r={14 * c01((k - 0.8) * 5)} fill={farbe} />
    </Svg>
  );
};

/** Kleine Buchungskarte (Kopie der Daten), fliegt als Datenpaket. */
const Paket: React.FC<{ x: number; y: number; k: number; rot?: boolean; text?: string; g?: number; dreh?: number }> = ({ x, y, k, rot, text, g = 1, dreh = 0 }) => (
  <div style={{ position: "absolute", left: x - 120 * g, top: y - 52 * g, width: 240 * g, height: 104 * g, borderRadius: 16 * g, background: "#f3efe6", border: `${4 * g}px solid ${rot ? NOIR_ROT : NOIR_ORANGE}`, boxShadow: `0 16px 40px rgba(0,0,0,0.8), 0 0 30px ${rot ? NOIR_ROT : NOIR_ORANGE}66`, opacity: c01(k * 3), transform: `rotate(${dreh}deg) scale(${0.6 + 0.4 * Math.min(1, k)})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 36 * g, color: "#1b1f24" }}>
    {text ?? (
      <div style={{ width: "78%" }}>
        {[0.9, 0.6, 0.75].map((w, i) => <div key={i} style={{ height: 12 * g, width: `${w * 100}%`, borderRadius: 6, background: i === 0 ? "#555" : "#aaa", marginBottom: 9 * g }} />)}
      </div>
    )}
  </div>
);

const Grund: React.FC<{ glut?: string; staerke?: number }> = ({ glut = "255,138,31", staerke = 0.16 }) => (
  <>
    <RauerGrund ton="#0a0b0f" />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 45% at 50% 42%, rgba(${glut},${staerke}) 0%, rgba(0,0,0,0) 70%)` }} />
  </>
);

/* ───────────── 1. HOOK – das Handy, freigestellt vor Hotel-Neon ───────────── */
export const HookSzene: React.FC<{ s: number }> = ({ s }) => {
  const polK = ausholen(s, T.echte - 0.1, 0.55);
  const frage = rein(s, T.woher - 0.1, 0.4);
  const ran = lauf(s, T.woher - 0.1, T.willkommen, 0, 1, SANFT);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Raum bild="neon.jpg" s={s} ab={0} bis={T.willkommen} dunkel={0.45} unschaerfe={14} pos="50% 40%" />
      <AbsoluteFill style={{ transform: `scale(${lauf(s, 0, T.woher, 0.94, 1.04) + 0.08 * ran}) rotate(${lauf(s, 0, T.woher, -2.5, 0)}deg) translate(${-20 * ran}px, ${-40 * ran}px)`, transformOrigin: "50% 35%" }}>
        <Handy s={s} x={560} y={860} g={1.15} k={ausholen(s, 0, 0.5)} drehY={lauf(s, 0, T.willkommen, -16, -4)} dreh={lauf(s, 0, T.willkommen, 3, 0)}
          nachricht={0.25} felder={{ link: [T.gefaelscht - 0.1, T.echte - 0.2], name: [T.echte - 0.05], hotel: [T.echte + 0.2], datum: [T.buchung1] }} />
        {/* „auf WhatsApp“: grünes Abzeichen springt an den Handy-Rand */}
        {s >= T.whatsapp1 - 0.15 && (
          <div style={{ position: "absolute", left: 150, top: 150, width: 150, height: 150, borderRadius: 75, background: "#25d366", border: "6px solid #0b141a", boxShadow: "0 16px 40px rgba(0,0,0,0.8), 0 0 40px rgba(37,211,102,0.5)", transform: `scale(${schwung(s, T.whatsapp1 - 0.15)}) rotate(-8deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={86} height={86} viewBox="0 0 24 24"><path fill="#fff" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.1 14.9l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 0 1 12 4z" /></svg>
          </div>
        )}
        {/* Die echte Buchung: Hotel als Polaroid, Linie vom Datum zum Hotel */}
        <Gerahmt bild="hotel-de.jpg" s={s} ab={T.echte} bis={T.willkommen} x={610} y={1205} b={460} h={250} art="polaroid" dreh={5} k={polK} pos="45% 60%" />
        <Linie s={s} ab={T.buchung1} von={[440, 640]} nach={[560, 1090]} bogen={-200} strich={11} />
        <div style={{ position: "absolute", left: 700, top: 118, padding: "6px 16px", borderRadius: 10, background: "rgba(0,0,0,0.7)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.9)", opacity: rein(s, 0.4, 0.4) }}>Nachbau</div>
      </AbsoluteFill>
      {/* Woher? Ein Lichtkegel sucht – der Rest wird dunkel */}
      <AbsoluteFill style={{ background: `radial-gradient(circle 360px at 540px 560px, rgba(0,0,0,0) 0%, rgba(0,0,0,${0.75 * frage}) 100%)` }} />
    </AbsoluteFill>
  );
};

export const Begruessung: React.FC = () => (
  <Sequence from={f(T.willkommen)} durationInFrames={f(T.warnung - 0.15) - f(T.willkommen)} layout="none">
    <NoirBegruessung nameAb={0.55} ende={T.warnung - 0.15 - T.willkommen} bild="figur/intro-noir.jpg" />
  </Sequence>
);

/* ───────────── 2. WARNUNG – schräge Beleg-Karte, dann Handy ganz nah ───────────── */
export const WarnungSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const handyAb = T.name - 0.3;
  const hk = rein(s, handyAb, 0.35);
  // Kamera wandert im Handy vom Namen zum Link und zur Uhr
  const camY = mix(0, -260, rein(s, T.link1 - 0.2, 0.5)) + mix(0, -190, rein(s, T.stunden - 0.5, 0.5));
  const zimmerWeg = rein(s, T.weg1 - 0.2, 0.4);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Grund />
      {s < handyAb + 0.4 && (
        <AbsoluteFill style={{ opacity: 1 - hk }}>
          <BelegKarte s={s} ab={ab} bis={handyAb} bild="beleg-vz-kopf.png" von={0} bisPx={1420} y={760} b={900} quelle="verbraucherzentrale.nrw · 10.12.2026" />
        </AbsoluteFill>
      )}
      {s >= handyAb - 0.05 && (
        <AbsoluteFill style={{ opacity: hk }}>
          <Raum bild="flur.jpg" s={s} ab={handyAb} bis={bis} dunkel={0.7} unschaerfe={20} />
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${camY}px)` }}>
            <Handy s={s} x={540} y={980} g={1.32} k={1} drehY={lauf(s, handyAb, bis, 6, -3)} nachricht={0}
              felder={{ name: [T.name - 0.05, T.link1 - 0.3], hotel: [T.hotel1 - 0.05, T.link1 - 0.3], datum: [T.uebernachtest - 0.15, T.link1 - 0.3], link: [T.link1 - 0.05] }}
              uhr={T.stunden - 0.35} />
          </div>
          {/* „sonst ist das Zimmer weg“: das Hotel-Polaroid fällt grau aus dem Bild */}
          {s >= T.zimmer - 0.3 && (
            <Gerahmt bild="hotel-de.jpg" s={s} ab={T.zimmer} bis={bis} x={800 + 140 * zimmerWeg} y={330 + 1300 * zimmerWeg * zimmerWeg} b={300} h={225} art="polaroid" dreh={8 + 40 * zimmerWeg} k={ausholen(s, T.zimmer - 0.3, 0.45)} grau={zimmerWeg} pos="45% 60%" />
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 3. ECHT? – Beleg-Ausschnitt, Split Hotel ↔ Handy, Polaroid dreht sich um ───────────── */
export const EchtSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const splitAb = T.geschickt - 0.3;
  const sk = rein(s, splitAb, 0.4);
  const bruch = rein(s, T.hotel2 - 0.1, 0.25);
  const flipAb = T.stammen1 - 0.2;
  const flip = lauf(s, flipAb, flipAb + 0.9, 0, 180, EXPO);
  const vorne = flip < 90;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Grund />
      {s < splitAb + 0.4 && (
        <AbsoluteFill style={{ opacity: 1 - sk }}>
          <BelegKarte s={s} ab={ab - 0.3} bis={splitAb} bild="beleg-vz-warnung.png" von={600} bisPx={1500} y={760} b={880} abdunkeln={[1090, 1290]} dunkelAb={ab + 0.35} quelle="verbraucherzentrale.nrw · 10.12.2026" />
        </AbsoluteFill>
      )}
      {s >= splitAb - 0.05 && (
        <AbsoluteFill style={{ opacity: sk }}>
          {/* Hotel oben links, groß; dreht sich auf „vermutlich aus Angriffen“ um – hinten die Technik */}
          <div style={{ position: "absolute", inset: 0, transform: `perspective(2200px) rotateY(${flip}deg)`, transformOrigin: "370px 470px" }}>
            {vorne ? (
              <Gerahmt bild="hotel-de.jpg" s={s} ab={splitAb} bis={bis} x={370} y={470} b={620} h={440} art="polaroid" dreh={-4} k={ausholen(s, splitAb, 0.5)} pos="45% 60%" unterschrift="Dein Hotel (Symbolbild)" />
            ) : (
              <div style={{ position: "absolute", inset: 0, transform: "rotateY(180deg)", transformOrigin: "370px 470px" }}>
                <Gerahmt bild="server.jpg" s={s} ab={flipAb} bis={bis} x={370} y={470} b={620} h={440} art="karte" dreh={4} k={s > T.angriffen1 - 0.1 ? schwung(s, T.angriffen1 - 0.1) : 1} glut={s > T.angriffen1 - 0.1 ? NOIR_ROT : NOIR_ORANGE} />
              </div>
            )}
          </div>
          <Handy s={s} x={770} y={1110} g={0.8} k={ausholen(s, splitAb + 0.15, 0.5)} dreh={5} nachricht={0} />
          {/* Linie Hotel → Handy, bricht auf „nicht dein Hotel“ */}
          {s < flipAb && (
            <>
              <Linie s={s} ab={splitAb + 0.3} von={[250, 960]} nach={[520, 1180]} bogen={-90} farbe={bruch > 0 ? NOIR_ROT : NOIR_ORANGE} dauer={0.4} strich={11} />
              {bruch > 0 && (
                <Svg>
                  <g transform={`translate(340 1110) scale(${1.6 * schwung(s, T.hotel2 - 0.1)})`}>
                    <path d="M-40 -40 L40 40 M40 -40 L-40 40" stroke={NOIR_ROT} strokeWidth={16} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${NOIR_ROT})` }} />
                  </g>
                </Svg>
              )}
            </>
          )}
          {!vorne && <Linie s={s} ab={T.firmen - 0.1} von={[560, 640]} nach={[700, 850]} bogen={60} farbe={NOIR_ROT} />}
          {!vorne && [0, 1, 2].map((i) => {
            const u = c01((s - T.firmen - i * 0.35) / 0.9);
            if (u <= 0 || u >= 1) return null;
            return <Paket key={i} x={mix(470, 760, EXPO(u))} y={mix(560, 980, EXPO(u))} k={Math.sin(u * Math.PI) * 1.4} rot g={0.75} dreh={(u - 0.5) * 16} />;
          })}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 4. TECHNIK – Rezeption oben, Server im Kreis, Daten fließen; Cendyn-Beleg; Lücke ───────────── */
export const TechnikSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const belegAb = T.sendin - 0.6, belegBis = T.rosewood - 0.25;
  const roseAb = T.rosewood - 0.25, roseBis = T.namen - 0.35;
  const rk = rein(s, roseAb, 0.35) * (1 - rein(s, roseBis, 0.35));
  const bk = rein(s, belegAb, 0.35) * (1 - rein(s, belegBis, 0.35));
  const nah = rein(s, roseBis, 0.6); // Server wird groß
  const unsichtbar = rein(s, T.siehst - 0.1, 0.3) * (1 - rein(s, T.sendin - 0.6, 0.3));
  const riss = rein(s, roseBis, 0.5);
  const vermutet = rein(s, T.vermutet - 0.2, 0.4);
  // Kreis: erst unten klein, dann mittig groß
  const kx = 540, ky = mix(mix(1050, 700, nah), 520, vermutet), kd = mix(mix(600, 760, nah), 560, vermutet);
  const datenFluss = (t0: number, i: number) => {
    const u = c01((s - t0) / 1.0);
    if (u <= 0 || u >= 1) return null;
    return <Paket key={i} x={mix(540, kx, u) + Math.sin(u * Math.PI) * (i % 2 ? 110 : -110)} y={mix(560, ky, u)} k={Math.sin(u * Math.PI) * 1.4} g={0.95} dreh={(u - 0.5) * 20} />;
  };
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Grund staerke={0.12} />
      {/* Rezeption oben, breit und abgerundet */}
      <div style={{ opacity: (1 - nah) * (1 - bk) }}>
        <Gerahmt bild="rezeption.jpg" s={s} ab={ab} bis={bis} x={540} y={420} b={920} h={480} art="karte" k={ausholen(s, ab, 0.5)} pos="50% 55%" />
        <Bauchbinde s={s} ab={ab + 0.2} bis={T.siehst - 0.3} name="Hotel-Rezeption" zeile="Symbolbild" top={170} />
        <Linie s={s} ab={T.verwalten - 0.3} von={[540, 670]} nach={[540, 745]} dauer={0.3} />
        {datenFluss(T.verwalten - 0.2, 0)}{datenFluss(T.verwalten + 0.25, 1)}{datenFluss(T.verwalten + 0.7, 2)}
      </div>
      {/* Server im Kreis – „du siehst sie nie“: wird zum Schatten */}
      <Gerahmt bild="server.jpg" s={s} ab={ab} bis={bis} x={kx} y={ky} b={kd} h={kd} art="kreis" k={ausholen(s, T.technik - 0.1, 0.5) * (s > belegAb + 0.4 && s < roseBis ? 0 : 1)} hell={1 - 0.5 * unsichtbar} glut={riss > 0 ? NOIR_ROT : NOIR_ORANGE} zoom={[1.1, 1.3]} />
      {/* Sicherheitslücke: ein Riss im Kreis */}
      {riss > 0 && (
        <Svg>
          <path d={`M${kx - 40} ${ky - kd / 2 + 30} L${kx + 25} ${ky - 120} L${kx - 30} ${ky - 30} L${kx + 40} ${ky + 60} L${kx - 10} ${ky + 150} L${kx + 30} ${ky + kd / 2 - 40}`}
            stroke={NOIR_ROT} strokeWidth={18} fill="none" strokeLinejoin="miter" strokeDasharray={`${1400 * riss} 2000`} style={{ filter: `drop-shadow(0 0 18px ${NOIR_ROT})` }} />
        </Svg>
      )}
      {/* Gestohlene Daten springen aus dem Riss */}
      {/* „in diesen Nachrichten“: eine WhatsApp-Blase, die Daten fliegen hinein */}
      {s >= T.angriffen2 - 0.15 && (
        <div style={{ position: "absolute", left: 80, top: 1215, width: 920, borderRadius: "30px 30px 30px 6px", background: "#005c4b", padding: "26px 34px", boxSizing: "border-box", fontFamily: TEXT_SCHRIFT, fontSize: 46, fontWeight: 500, lineHeight: 1.35, color: "#e9edef", boxShadow: "0 30px 90px rgba(0,0,0,0.9)", transform: `scale(${ausholen(s, T.angriffen2 - 0.15, 0.5)})`, transformOrigin: "50% 100%" }}>
          {(() => {
            const hl = (i: number): React.CSSProperties => { const h = rein(s, T.angriffen2 + 0.75 + i * 0.15, 0.3); return { background: `rgba(255,138,31,${0.45 * h})`, borderRadius: 8, padding: "0 6px", boxShadow: h > 0 ? `0 0 0 ${3 * h}px ${NOIR_ORANGE}` : "none" }; };
            return <>Hallo <span style={hl(0)}>Anna K.</span>, Ihre Buchung im <span style={hl(1)}>Hotel am Fluss</span>, <span style={hl(2)}>14.–16. Dezember</span> …</>;
          })()}
        </div>
      )}
      {/* Gestohlene Reservierung: eine Datensatz-Zeile springt aus dem Riss, Felder leuchten auf ihr Wort */}
      {s >= T.namen - 0.45 && (() => {
        const zk = ausholen(s, T.namen - 0.45, 0.5);
        const ez = EXPO(c01((s - T.namen + 0.45) / 0.6));
        const hinein = EXPO(rein(s, T.angriffen2 + 0.25, 0.6));
        if (hinein >= 1) return null;
        const zy = mix(mix(ky, 1170, ez), 950, vermutet);
        const felder: [string, string, number][] = [["Name", "Anna K.", T.namen], ["Telefon", "+49 171 •••", T.telefon], ["Reise", "14.–16. Dez.", T.reisedaten]];
        return (
          <div style={{ position: "absolute", left: 70, top: mix(zy, 1330, hinein) - 75, width: 940, height: 150, borderRadius: 18, background: "#f3efe6", border: `5px solid ${NOIR_ROT}`, boxShadow: `0 24px 60px rgba(0,0,0,0.85), 0 0 40px ${NOIR_ROT}66`, display: "flex", fontFamily: TEXT_SCHRIFT, color: "#1b1f24", opacity: c01(zk * 2) * (1 - hinein), transform: `scale(${(0.6 + 0.4 * Math.min(1.04, zk)) * mix(1, 0.6, hinein)}) rotate(${mix(-2, 0, ez)}deg)`, boxSizing: "border-box", overflow: "hidden" }}>
            {felder.map(([kopf, wert, t0], i) => {
              const an = rein(s, t0 - 0.12, 0.3);
              return (
                <div key={kopf} style={{ flex: i === 1 ? 1.15 : 1, borderLeft: i ? "2px solid #c9c3b6" : "none", padding: "16px 20px", background: `rgba(255,138,31,${0.28 * an})` }}>
                  <div style={{ fontSize: 26, fontWeight: 700, color: "#7a7468" }}>{kopf}</div>
                  <div style={{ fontSize: 40, fontWeight: 800, whiteSpace: "nowrap", opacity: 0.15 + 0.85 * an }}>{wert}</div>
                </div>
              );
            })}
          </div>
        );
      })()}
      {/* Beleg: die VZ nennt Cendyn */}
      {bk > 0 && (
        <AbsoluteFill style={{ opacity: bk }}>
          <AbsoluteFill style={{ background: "rgba(0,0,0,0.85)" }} />
          <BelegKarte s={s} ab={belegAb} bis={belegBis} bild="beleg-vz-cendyn.png" von={790} bisPx={1590} y={760} b={900} abdunkeln={[1150, 1225]} quelle="verbraucherzentrale.nrw · 10.12.2026" />
        </AbsoluteFill>
      )}
      {/* Beleg: Hotelkette Rosewood bestätigt den Cendyn-Vorfall, Markierung auf „reservations“ */}
      {rk > 0 && (
        <AbsoluteFill style={{ opacity: rk }}>
          <AbsoluteFill style={{ background: "rgba(0,0,0,0.85)" }} />
          <BelegKarte s={s} ab={roseAb} bis={roseBis} bild="beleg-rosewood.png" von={400} bisPx={1420} y={760} b={900} abdunkeln={[1240, 1372]} dunkelAb={T.reservierungen - 0.45} quelle="rosewoodhotels.com · Hotelkette Rosewood" />
        </AbsoluteFill>
      )}
      {/* „vermutet“: ein Fragezeichen neben dem Kreis */}
      {vermutet > 0 && (
        <>
          <Linie s={s} ab={T.vermutet - 0.1} von={[540, 1040]} nach={[540, 1200]} farbe={NOIR_ORANGE} dauer={0.5} />
          <div style={{ position: "absolute", left: 585, top: 1050, fontFamily: ANTON_SCHRIFT, fontSize: 130, lineHeight: 1, color: NOIR_ORANGE, opacity: vermutet, transform: `scale(${schwung(s, T.vermutet)})`, textShadow: "0 0 30px rgba(255,138,31,0.7)" }}>?</div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 5. MASCHE – Handy schräg, Tipp auf den Link, Seite will die Karte ───────────── */
export const MascheSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const karteAb = T.kreditkarte - 0.25;
  const kk = rein(s, karteAb, 0.4);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Grund glut="83,189,235" staerke={0.1} />
      <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 1000px", transform: `scale(${1 + (0.08 * rein(s, T.bezahlen - 0.2, 0.5) + 0.08 * rein(s, T.zahlungsdaten - 0.2, 0.5)) * (1 - kk)})` }}>
      <Handy s={s} x={mix(540, 380, kk)} y={780} g={mix(0.98, 0.85, kk)} k={ausholen(s, ab, 0.5)} drehY={mix(14, 22, kk)} dreh={-2}
        nachricht={ab - 1} felder={{ link: [T.direkt - 0.1] }} tipp={T.seite - 0.2} seite={T.seite + 0.15} bezahlen={T.bezahlen - 0.05} kartendaten={T.zahlungsdaten - 0.1} />
      </div>
      {/* Die Karte rutscht aus dem Handy – ihr Doppel wird rot kopiert */}
      {s >= karteAb && (
        <Svg>
          <g transform={`translate(${mix(420, 690, kk)} ${mix(960, 1030, kk)}) rotate(${mix(0, -8, kk)}) scale(0.9)`}>
            <Karte s={s} z={{ auf: karteAb, glanz: karteAb + 0.3, klon: karteAb + 0.6 }} bank="DEINE BANK" />
          </g>
        </Svg>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 6. ABSENDER – Lupe auf den Kopf der Nachricht, Beleg, gekaufter Haken ───────────── */
export const AbsenderSzene: React.FC<{ s: number; ab: number; bis: number }> = ({ s, ab, bis }) => {
  const belegAb = T.deutsches - 0.35, belegBis = T.haken - 0.35;
  const bk = rein(s, belegAb, 0.35) * (1 - rein(s, belegBis, 0.35));
  const lupe = ausholen(s, ab, 0.55);
  const D = 900;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Grund />
      {/* Kleines Handy im Hintergrund, die Lupe vergrößert seinen Kopf */}
      <Handy s={s} x={540} y={1050} g={0.62} k={1} dunkel={0.55} nachricht={0} />
      <div style={{ position: "absolute", left: 540 - D / 2, top: 620 - D / 2, width: D, height: D, borderRadius: "50%", overflow: "hidden", border: `14px solid ${NOIR_ORANGE}`, boxShadow: "0 40px 120px rgba(0,0,0,0.95), 0 0 80px rgba(255,138,31,0.35)", transform: `scale(${0.4 + 0.6 * Math.min(1.04, lupe)})`, opacity: c01(lupe * 2), background: "#0b141a" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: D, height: D, transform: `translate(${lauf(s, ab, bis, 20, -40)}px, 0)` }}>
          <Handy s={s} x={470} y={1180} g={1.75} k={1} nachricht={0} haken={T.haken - 0.1} preis={T.kaufen - 0.15} />
        </div>
      </div>
      {/* Griff der Lupe */}
      <div style={{ position: "absolute", left: 840, top: 990, width: 60, height: 330, borderRadius: 30, background: "linear-gradient(90deg,#3a2a1a,#1a120a)", transform: `rotate(-38deg) scale(${Math.min(1, lupe)})`, transformOrigin: "50% 0", opacity: c01(lupe * 2) }} />
      {bk > 0 && (
        <AbsoluteFill style={{ opacity: bk }}>
          <AbsoluteFill style={{ background: "rgba(0,0,0,0.92)" }} />
          <BelegKarte s={s} ab={belegAb} bis={belegBis} bild="beleg-vz-absender.png" von={690} bisPx={1545} y={760} b={880} abdunkeln={[1110, 1222]} dunkelAb={T.mantra - 0.35} nach={[1236, 1360]} nachAb={T.indischer - 0.2} quelle="verbraucherzentrale.nrw · 10.12.2026" />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 7. SCHLUSS – Link durch, Hotel anrufen, Karte sperren, Figur ───────────── */
export const SchlussSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const rufAb = T.ruf1 - 0.25;
  const bankAb = T.kartendaten - 0.3;
  const lampeAb = T.bleibe - 0.15;
  const r = rein(s, rufAb, 0.4) * (1 - rein(s, bankAb, 0.35));
  const gruen = rein(s, T.bestaetigung - 0.1, 0.4);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Grund />
      {/* A: Link durchgestrichen */}
      {s < rufAb + 0.4 && (
        <AbsoluteFill style={{ opacity: 1 - rein(s, rufAb, 0.4) }}>
          {(() => {
            const ck = ausholen(s, ab - 0.3, 0.5);
            const strich = rein(s, T.klick + 0.05, 0.35);
            const bruch = EXPO(rein(s, T.link4 - 0.05, 0.6));
            const haelfte = (links: boolean) => (
              <div style={{ position: "absolute", left: 90, top: 660, width: 900, height: 210, clipPath: links ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)",
                transform: `translate(${(links ? -1 : 1) * 70 * bruch}px, ${200 * bruch * bruch}px) rotate(${(links ? -1 : 1) * 14 * bruch}deg) scale(${0.7 + 0.3 * Math.min(1.05, ck)})`, opacity: c01(ck * 2) * (1 - 0.4 * bruch) }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 105, background: "#1f2c34", border: `4px solid ${BLAU}`, boxShadow: `0 40px 100px rgba(0,0,0,0.9), 0 0 50px ${BLAU}55`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 56, color: BLAU, textDecoration: "underline", whiteSpace: "nowrap" }}>
                  zimmer-bestaetigen.top/a81
                </div>
                <div style={{ position: "absolute", left: 40, top: 98, height: 14, width: 820 * strich, borderRadius: 6, background: NOIR_ROT, transform: "rotate(-3deg)", boxShadow: `0 0 18px ${NOIR_ROT}` }} />
              </div>
            );
            return <>{haelfte(true)}{haelfte(false)}</>;
          })()}
        </AbsoluteFill>
      )}
      {/* B: Hotel-Polaroid + Buchungsbestätigung, grüne Linie */}
      {r > 0 && (
        <AbsoluteFill style={{ opacity: r }}>
          <Gerahmt bild="hotel-de.jpg" s={s} ab={rufAb} bis={bankAb} x={640} y={460} b={620} h={450} art="polaroid" dreh={5} k={ausholen(s, rufAb, 0.5)} pos="45% 60%" unterschrift="Dein Hotel (Symbolbild)" />
          {/* Buchungsbestätigung (nachgestellt) */}
          <div style={{ position: "absolute", left: 90, top: 900, width: 520, height: 470, borderRadius: 10, background: "#f6f3ec", transform: `rotate(-5deg) scale(${Math.min(1, ausholen(s, T.hotel4 - 0.1, 0.5))})`, boxShadow: "0 30px 80px rgba(0,0,0,0.9)", padding: 34, boxSizing: "border-box", fontFamily: TEXT_SCHRIFT, color: "#222" }}>
            <div style={{ fontWeight: 800, fontSize: 40 }}>Buchungsbestätigung</div>
            <div style={{ fontWeight: 700, fontSize: 28, color: "#6b6557", marginBottom: 14 }}>nachgestellt</div>
            {[0.9, 0.7, 0.8, 0.5].map((w, i) => <div key={i} style={{ height: 16, width: `${w * 100}%`, borderRadius: 8, background: "#c9c3b6", marginBottom: 18 }} />)}
            <div style={{ marginTop: 16, fontSize: 38, fontWeight: 700, padding: "6px 10px", borderRadius: 10, display: "inline-block", background: `rgba(34,197,94,${0.3 * gruen})`, boxShadow: gruen > 0 ? `0 0 0 ${4 * gruen}px ${NOIR_GRUEN}` : "none" }}>☎ Tel. +49 ••• ••••</div>
          </div>
          <Linie s={s} ab={T.bestaetigung} von={[480, 1290]} nach={[860, 600]} bogen={270} farbe={NOIR_GRUEN} gestrichelt={false} />
        </AbsoluteFill>
      )}
      {/* C: Karte sperren – der eine Stempel */}
      {s >= bankAb - 0.05 && s < lampeAb + 0.3 && (
        <AbsoluteFill style={{ opacity: rein(s, bankAb, 0.35) * (1 - rein(s, lampeAb, 0.3)) }}>
          <Svg>
            <g transform={`translate(540 690) scale(${1.45 + lauf(s, bankAb, lampeAb, 0, 0.06)})`}>
              <Karte s={s} z={{ auf: bankAb, glanz: T.bank - 0.1, sperre: T.sperren - 0.05 }} bank="DEINE BANK" />
            </g>
          </Svg>
          {s >= bankAb + 0.3 && (() => {
            const pk = ausholen(s, bankAb + 0.3, 0.45);
            const welle = ((s - T.bank) % 0.8) / 0.8;
            return (
              <div style={{ position: "absolute", left: 540 - 130, top: 1240 - 130, width: 260, height: 260 }}>
                {s > T.bank && <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `6px solid ${NOIR_GRUEN}`, transform: `scale(${1 + welle * 0.9})`, opacity: 1 - welle }} />}
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: NOIR_GRUEN, transform: `scale(${pk}) rotate(${Math.sin(s * 40) * 8 * c01((T.sperren - s) / 0.3)}deg)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 140, color: "#fff", boxShadow: "0 20px 60px rgba(0,0,0,0.8), 0 0 50px rgba(34,197,94,0.5)" }}>☎</div>
              </div>
            );
          })()}
        </AbsoluteFill>
      )}
      {/* D: Figur – Ich bleibe dran / und du? */}
      {s >= lampeAb - 0.05 && (
        <AbsoluteFill style={{ opacity: rein(s, lampeAb, 0.3) }}>
          {s < T.du - 0.1 ? (
            <Img src={staticFile("posen/a-22-taschenlampe-im-dunkeln.jpg")} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover", transform: `scale(${lauf(s, lampeAb, T.du, 1.0, 1.06)})` }} />
          ) : (
            <Img src={staticFile("posen/b-zeigt-auf-dich.jpg")} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover", transform: `scale(${lauf(s, T.du - 0.1, ENDE, 1.04, 1.12)})` }} />
          )}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.85) 82%)" }} />
          {s >= T.kommentare - 0.2 && (
            <div style={{ position: "absolute", left: 690, top: 1150, width: 250, height: 170, borderRadius: 40, background: "#fff", boxShadow: "0 24px 70px rgba(0,0,0,0.85)", transform: `scale(${ausholen(s, T.kommentare - 0.2, 0.45)}) rotate(-4deg)`, transformOrigin: "20% 100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
              {[0, 1, 2].map((i) => <div key={i} style={{ width: 30, height: 30, borderRadius: 15, background: NOIR_ORANGE, opacity: 0.4 + 0.6 * Math.abs(Math.sin(s * 5 - i * 0.7)) }} />)}
              <div style={{ position: "absolute", left: 30, bottom: -34, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: "40px solid #fff", transform: "rotate(18deg)" }} />
            </div>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── GENAU EIN COVER ───────────── */
export const CoverHotel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    <Raum bild="neon.jpg" s={0} ab={0} bis={1} dunkel={0.55} unschaerfe={12} />
    <Handy s={9} x={560} y={1060} g={0.95} drehY={-12} dreh={3} nachricht={0} felder={{ name: [0], datum: [0] }} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 80, textAlign: "center", fontFamily: ANTON_SCHRIFT, lineHeight: 1.08, textShadow: "0 0 0 #000, 0 6px 30px rgba(0,0,0,0.9)", WebkitTextStroke: "4px #000" }}>
      <div style={{ fontSize: 118, color: "#fff" }}>HOTEL GEBUCHT?</div>
      <div style={{ fontSize: 118, color: NOIR_ORANGE }}>FAKE-WHATSAPP</div>
      <div style={{ fontSize: 76, color: "#fff" }}>KENNT DEINE DATEN</div>
    </div>
  </AbsoluteFill>
);
