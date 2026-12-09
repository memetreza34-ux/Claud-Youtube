import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { RauerGrund } from "../doku-bausteine";
import { NoirBegruessung } from "../intro-noir";
import { ausholen, c01, lauf, mix, nachziehen, NOIR_GRUEN, NOIR_ORANGE, NOIR_ROT, rein, SANFT, schwung, weg } from "../noir-buehne";
import { Handy, Requisit, Stempel } from "../requisiten";
import { ANTON_SCHRIFT, TEXT_SCHRIFT, ZAHLEN_SCHRIFT } from "../stil";
import { Z } from "../reel12-zeiten";

// Reel 12 – Gefälschte ELSTER-Mail: 689 Euro „Nachzahlung“, Frist heute (08.12.2026).
// HELD: das Kalenderblatt der Frist („8 DEZ“): rot in der Mail → tickt → Warnsignal → blättert einen Monat weiter → grüne Notiz im Schluss.
// Die Mail ist nachgestellt (Inhalt laut Verbraucherzentrale NRW), sie trägt den Hinweis „NACHGESTELLT“.

export const R = "reel-elster";
export const T = Z;
export const ENDE = Math.round((Z.ende + 1.4) * 100) / 100;
const f = (s: number) => Math.round(s * 30);

const PAPIER = "#f4f1ea";
const TINTE = "#1b1b22";
const FAKE_GRUEN = "#7cb342"; // Farbe der Fälschung (nachgeahmter Amts-Look), nicht unser Sicherheits-Grün

/* ───────────── Grund und kleine Teile ───────────── */
const Grund: React.FC<{ children: React.ReactNode; zoom?: number; ursprung?: string }> = ({ children, zoom = 1, ursprung = "50% 45%" }) => (
  <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
    <RauerGrund />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 40%, rgba(255,138,31,0.10) 0%, rgba(0,0,0,0) 70%)" }} />
    <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: ursprung }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

const Schild: React.FC<{ text: string; farbe?: string; schrift?: number; dunkel?: boolean; style?: React.CSSProperties }> = ({ text, farbe = NOIR_ORANGE, schrift = 50, dunkel = true, style }) => (
  <div style={{ padding: "12px 30px", borderRadius: 14, background: farbe, fontFamily: ANTON_SCHRIFT, fontSize: schrift, letterSpacing: 2, color: dunkel ? "#0a0a0c" : "#fff", boxShadow: "0 16px 40px rgba(0,0,0,0.8)", whiteSpace: "nowrap", ...style }}>
    {text}
  </div>
);

const Pose: React.FC<{ bild: string; s: number; ab: number; groesse?: number; style?: React.CSSProperties; rand?: string }> = ({ bild, s, ab, groesse = 300, style, rand = NOIR_ORANGE }) => {
  const k = ausholen(s, ab, 0.45);
  return (
    <div style={{ position: "absolute", width: groesse, height: groesse, borderRadius: 999, overflow: "hidden", border: `8px solid ${rand}`, boxShadow: "0 20px 60px rgba(0,0,0,0.9)", opacity: c01(k * 2), transform: `scale(${0.7 + 0.3 * k}) rotate(${-10 * (1 - k)}deg)`, ...style }}>
      <Img src={staticFile(`posen/${bild}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

/** Nachgeahmtes Amts-Logo der Fälschung: Stern + Schriftzug (bewusst „Look“, nicht das echte Logo) */
const FakeKopf: React.FC<{ s: number; glitchAb?: number }> = ({ s, glitchAb = 9999 }) => {
  const g = s >= glitchAb && s < glitchAb + 0.9;
  const dx = g ? Math.sin(s * 90) * 12 : 0;
  const maske = s >= glitchAb ? c01((s - glitchAb) / 0.4) : 0;
  return (
    <div style={{ position: "relative", height: 170, background: FAKE_GRUEN, display: "flex", alignItems: "center", padding: "0 40px", gap: 24, overflow: "hidden" }}>
      <svg width={100} height={100} viewBox="-50 -50 100 100" style={{ transform: `translateX(${dx}px)` }}>
        {[0, 60, 120].map((r) => (
          <rect key={r} x={-9} y={-46} width={18} height={92} rx={9} fill="#fff" transform={`rotate(${r})`} />
        ))}
      </svg>
      <div style={{ transform: `translateX(${-dx}px)` }}>
        <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 66, color: "#fff", letterSpacing: 2, lineHeight: 1 }}>ELSTER</div>
        <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 500, fontSize: 32, color: "#f1f8e9" }}>Ihr Online-Finanzamt</div>
      </div>
      <div style={{ position: "absolute", right: 26, top: 18, padding: "6px 14px", border: "3px solid rgba(255,255,255,0.85)", borderRadius: 8, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 28, color: "#fff", letterSpacing: 2, transform: "rotate(3deg)", opacity: 1 - maske }}>NACHGESTELLT</div>
      {g && <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(255,0,60,0.35), rgba(0,255,255,0.25))`, mixBlendMode: "screen", transform: `translateX(${dx * 2}px)` }} />}
      {maske > 0 && (
        <div style={{ position: "absolute", right: 30, bottom: 16, transform: `scale(${0.6 + 0.4 * maske}) rotate(-6deg)`, opacity: maske }}>
          <Schild text="NUR DER LOOK" farbe={NOIR_ROT} dunkel={false} schrift={48} />
        </div>
      )}
    </div>
  );
};

/** Die nachgestellte Phishing-Mail (Inhalt laut Verbraucherzentrale NRW), groß: 960 × ≈ 960 px */
type MailZeiten = {
  betragAb?: number;
  linkAb?: number;
  fristAb?: number;
  glitchAb?: number;
  rahmenBetrag?: number;
  durchBetrag?: number;
  falschAb?: number;
  kreuzAb?: number;
  dunkelAusser?: "betrag" | "link" | "text" | "kopf" | null;
};
export const MAIL_TOP = 190;
const BETREFF = "Steuerliche Festsetzung 2025 – Ergebnis der Prüfung";
const Mail: React.FC<{ s: number; z: MailZeiten }> = ({ s, z }) => {
  const betragK = z.betragAb !== undefined ? ausholen(s, z.betragAb, 0.45) : 1;
  const linkK = z.linkAb !== undefined ? rein(s, z.linkAb, 0.3) : 0;
  const puls = linkK > 0 ? 0.5 + 0.5 * Math.sin((s - (z.linkAb ?? 0)) * 7) : 0;
  const fristK = z.fristAb !== undefined ? ausholen(s, z.fristAb, 0.4) : 0;
  const rahmen = z.rahmenBetrag !== undefined ? lauf(s, z.rahmenBetrag, z.rahmenBetrag + 0.5, 0, 1) : 0;
  const durch = z.durchBetrag !== undefined ? lauf(s, z.durchBetrag, z.durchBetrag + 0.35, 0, 1) : 0;
  const hell = (bereich: string) => (z.dunkelAusser && z.dunkelAusser !== bereich ? 0.32 : 1);
  const dim = (bereich: string): React.CSSProperties => ({ filter: `brightness(${hell(bereich)})` });
  return (
    <div style={{ position: "relative", width: 960, borderRadius: 28, overflow: "hidden", background: PAPIER, boxShadow: "0 50px 140px rgba(0,0,0,0.95), 0 0 0 4px rgba(255,138,31,0.35)" }}>
      <div style={dim("kopf")}>
        <FakeKopf s={s} glitchAb={z.glitchAb} />
      </div>
      <div style={{ padding: "26px 44px 18px", fontFamily: TEXT_SCHRIFT, color: TINTE, ...dim("text") }}>
        <div style={{ fontSize: 32, color: "#55555f", fontWeight: 500 }}>Von: service@elster-postfach-<span style={{ color: NOIR_ROT, fontWeight: 800 }}>info24.com</span></div>
        <div style={{ marginTop: 12, fontSize: 44, fontWeight: 800, lineHeight: 1.22 }}>{BETREFF}</div>
      </div>
      <div style={{ height: 3, background: "#d8d2c4", margin: "0 44px", ...dim("text") }} />
      <div style={{ padding: "20px 44px 8px", fontFamily: TEXT_SCHRIFT, fontSize: 40, fontWeight: 500, color: TINTE, lineHeight: 1.38, ...dim("text") }}>
        Guten Tag, bei der Prüfung Ihrer Steuererklärung 2025 wurde eine <b>Abweichung</b> festgestellt.
      </div>
      <div style={{ position: "relative", margin: "18px 44px", padding: "22px 34px", borderRadius: 20, background: "#fff", border: `${rahmen > 0 ? 8 : 3}px solid ${rahmen > 0 ? NOIR_ORANGE : "#d8d2c4"}`, display: "flex", alignItems: "center", justifyContent: "space-between", ...dim("betrag") }}>
        <div style={{ fontFamily: TEXT_SCHRIFT, fontSize: 38, fontWeight: 800, color: "#55555f" }}>Nachzahlung</div>
        <div style={{ position: "relative", fontFamily: ZAHLEN_SCHRIFT, fontSize: 150, color: NOIR_ROT, lineHeight: 1, transform: `scale(${0.6 + 0.4 * betragK})`, opacity: c01(betragK * 2) }}>
          689,00 €
          {durch > 0 && <div style={{ position: "absolute", left: -10, top: "48%", height: 14, width: `${(durch * 105).toFixed(1)}%`, background: NOIR_ROT, borderRadius: 7, transform: "rotate(-6deg)" }} />}
        </div>
      </div>
      <div style={{ padding: "8px 44px 40px", display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ flex: 1, fontFamily: TEXT_SCHRIFT, fontSize: 38, fontWeight: 700, color: TINTE, ...dim("text") }}>
          Zahlbar bis{" "}
          <span style={{ display: "inline-block", padding: "2px 12px", borderRadius: 8, background: fristK > 0 ? NOIR_ROT : "transparent", color: fristK > 0 ? "#fff" : TINTE, transform: `scale(${1 + 0.12 * fristK})` }}>08.12.2026</span>
        </div>
        <div style={{ position: "relative", padding: "24px 34px", borderRadius: 16, background: FAKE_GRUEN, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 40, color: "#fff", boxShadow: linkK > 0 ? `0 0 ${24 + 40 * puls}px ${NOIR_ORANGE}` : "none", border: linkK > 0 ? `6px solid ${NOIR_ORANGE}` : "6px solid transparent", ...dim("link") }}>
          Zum Postfach ›
          {z.kreuzAb !== undefined && s >= z.kreuzAb && (
            <svg width={220} height={220} viewBox="-110 -110 220 220" style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * ausholen(s, z.kreuzAb, 0.35)})` }}>
              <circle r={96} fill="rgba(239,68,68,0.3)" stroke={NOIR_ROT} strokeWidth={14} />
              <line x1={-58} y1={-58} x2={58} y2={58} stroke={NOIR_ROT} strokeWidth={20} strokeLinecap="round" />
              <line x1={58} y1={-58} x2={-58} y2={58} stroke={NOIR_ROT} strokeWidth={20} strokeLinecap="round" />
            </svg>
          )}
        </div>
      </div>
      {z.falschAb !== undefined && s >= z.falschAb && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
          <svg width={960} height={320} viewBox="-480 -160 960 320">
            <Stempel s={s} ab={z.falschAb} text="FÄLSCHUNG" farbe={NOIR_ROT} dreh={-8} breite={860} />
          </svg>
        </div>
      )}
    </div>
  );
};

/** Mauszeiger */
const Zeiger: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(${x} ${y}) scale(1.5)`}>
      <path d="M0 0 L0 64 L16 50 L28 76 L40 70 L28 44 L48 44 Z" fill="#fff" stroke="#000" strokeWidth={4} />
    </g>
  </svg>
);

/** HELD: Kalenderblatt der Frist */
const Kalender: React.FC<{
  s: number;
  ab: number;
  tag?: number;
  monat?: string;
  farbe?: string;
  heuteAb?: number;
  tickAb?: number;
  tickBis?: number;
  groesse?: number;
  durchAb?: number;
  notiz?: string;
}> = ({ s, ab, tag = 8, monat = "DEZ", farbe = NOIR_ROT, heuteAb = 9999, tickAb = 9999, tickBis = 9999, groesse = 1, durchAb = 9999, notiz }) => {
  const k = Math.min(1.06, schwung(s, ab));
  const tick = s >= tickAb && s < tickBis;
  const wackel = tick ? Math.sin((s - tickAb) * 2 * Math.PI * 2) * 4 : 0;
  const heuteK = ausholen(s, heuteAb, 0.4);
  const durch = lauf(s, durchAb, durchAb + 0.4, 0, 1);
  return (
    <div style={{ position: "relative", width: 360 * groesse, transform: `scale(${0.6 + 0.4 * k}) rotate(${wackel}deg)`, opacity: c01(k * 2), transformOrigin: "50% 0%" }}>
      {/* Ringe */}
      <div style={{ position: "absolute", top: -22 * groesse, left: 0, right: 0, display: "flex", justifyContent: "space-around", zIndex: 2 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 22 * groesse, height: 52 * groesse, borderRadius: 12, background: "linear-gradient(#ddd, #777)", border: "3px solid #111" }} />
        ))}
      </div>
      <div style={{ borderRadius: 24 * groesse, overflow: "hidden", background: PAPIER, boxShadow: `0 30px 80px rgba(0,0,0,0.9), 0 0 0 4px ${farbe}55` }}>
        <div style={{ height: 100 * groesse, background: farbe, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON_SCHRIFT, fontSize: 64 * groesse, letterSpacing: 6, color: "#fff" }}>{monat}</div>
        <div style={{ position: "relative", height: 240 * groesse, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ZAHLEN_SCHRIFT, fontSize: 230 * groesse, color: TINTE, lineHeight: 1 }}>
          {tag}
          {durch > 0 && (
            <svg style={{ position: "absolute", inset: 0 }} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line x1={12} y1={82} x2={12 + 76 * durch} y2={82 - 64 * durch} stroke={NOIR_ROT} strokeWidth={7} strokeLinecap="round" />
            </svg>
          )}
        </div>
      </div>
      {s >= heuteAb && (
        <div style={{ position: "absolute", left: "50%", bottom: -36 * groesse, transform: `translateX(-50%) scale(${0.6 + 0.4 * heuteK}) rotate(-6deg)`, opacity: c01(heuteK * 2) }}>
          <Schild text={notiz ?? "HEUTE"} farbe={farbe === NOIR_GRUEN ? NOIR_GRUEN : NOIR_ROT} dunkel={farbe === NOIR_GRUEN} schrift={46 * groesse} />
        </div>
      )}
    </div>
  );
};

/* ───────────── 1. HOOK ───────────── */
export const HookSzene: React.FC<{ s: number }> = ({ s }) => {
  const mailK = 0.8 + 0.2 * Math.min(1.05, schwung(s, 0));
  const zoom = lauf(s, 0, T.welches, 1.0, 1.04, SANFT);
  const frage = s >= T.welches - 0.1;
  const frageK = ausholen(s, T.welches - 0.1, 0.45);
  const notiK = rein(s, 0.02, 0.25) * (1 - rein(s, T.betrag689 - 0.2, 0.3));
  return (
    <Grund zoom={zoom}>
      <div style={{ position: "absolute", left: 60, top: MAIL_TOP, transform: `translateY(${(1 - mailK) * 400}px)`, opacity: c01(mailK * 2), filter: `brightness(${frage ? mix(1, 0.8, frageK) : 1})` }}>
        <Mail s={s} z={{ betragAb: T.betrag689 - 0.05, fristAb: T.heute - 0.05, glitchAb: T.look - 0.15 }} />
      </div>
      {/* Benachrichtigung „Neue Mail“ über dem Kopf */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 150, display: "flex", alignItems: "center", gap: 22, padding: "22px 30px", borderRadius: 26, background: "rgba(24,24,32,0.96)", border: `3px solid ${NOIR_ORANGE}`, opacity: notiK, transform: `translateY(${(1 - rein(s, 0.02, 0.25)) * -50}px)` }}>
        <div style={{ width: 84, height: 84, borderRadius: 18, background: FAKE_GRUEN, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON_SCHRIFT, fontSize: 54, color: "#fff" }}>✱</div>
        <div style={{ fontFamily: TEXT_SCHRIFT, color: "#fff" }}>
          <div style={{ fontWeight: 800, fontSize: 40 }}>Ihr Finanzamt · ELSTER</div>
          <div style={{ fontWeight: 500, fontSize: 32, color: "#c9c9d2" }}>Neue Nachricht: Steuerliche Festsetzung …</div>
        </div>
      </div>
      {/* Held: Kalenderblatt HEUTE unten rechts */}
      <div style={{ position: "absolute", right: 64, top: 1150, opacity: frage ? 1 - frageK * 0.0 : 1 }}>
        <Kalender s={s} ab={T.heute - 0.1} heuteAb={T.heute + 0.15} tickAb={T.heute + 0.2} tickBis={T.willkommen} groesse={0.78} />
      </div>
      {/* Reaktion: große Figur mit Lupe */}
      {frage && (
        <div style={{ position: "absolute", left: 50, top: 1140, width: 340, height: 340, borderRadius: 999, overflow: "hidden", border: `10px solid ${NOIR_ORANGE}`, boxShadow: "0 30px 90px rgba(0,0,0,0.95)", opacity: c01(frageK * 2), transform: `scale(${0.5 + 0.5 * frageK})`, transformOrigin: "30% 70%" }}>
          <Img src={staticFile("posen/a-9-lupe-nah-am-bildschirm.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${mix(1.0, 1.15, lauf(s, T.welches, T.willkommen, 0, 1))})` }} />
        </div>
      )}
      {frage && (
        <div style={{ position: "absolute", left: 300, top: 1210, opacity: c01(frageK * 2), transform: `scale(${0.8 + 0.2 * frageK}) rotate(-3deg)`, transformOrigin: "0% 50%" }}>
          <Schild text="WELCHES DETAIL?" schrift={64} />
        </div>
      )}
    </Grund>
  );
};

/* ───────────── 2. BEGRÜSSUNG ───────────── */
export const Begruessung: React.FC = () => (
  <Sequence from={f(T.willkommen)} durationInFrames={f(T.betreff - 0.15) - f(T.willkommen)} layout="none">
    <NoirBegruessung nameAb={T.name - T.willkommen} ende={T.betreff - 0.15 - T.willkommen} bild="figur/intro-noir.jpg" />
  </Sequence>
);

/* ───────────── 3. BETREFF: groß getippt, dann der Satz mit der Abweichung ───────────── */
export const BetreffSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.35);
  const tipp = lauf(s, T.betreff + 0.35, T.pruefung + 0.4, 0, 1, SANFT);
  const text = BETREFF.slice(0, Math.round(BETREFF.length * tipp));
  const satz = s >= T.steuererklaerung - 0.15;
  const satzK = rein(s, T.steuererklaerung - 0.15, 0.35);
  const abw = lauf(s, T.abweichung - 0.05, T.abweichung + 0.45, 0, 1);
  const zoom = lauf(s, ab, T.verbraucherzentrale, 1.0, 1.05, SANFT);
  const kartTop = lauf(s, T.steuererklaerung - 0.4, T.steuererklaerung + 0.1, 560, 300, SANFT);
  return (
    <Grund zoom={zoom} ursprung="50% 40%">
      <div style={{ position: "absolute", left: 60, right: 60, top: kartTop, borderRadius: 28, overflow: "hidden", background: PAPIER, boxShadow: "0 40px 120px rgba(0,0,0,0.9)", opacity: k, filter: `brightness(${satz ? mix(1, 0.4, satzK) : 1})` }}>
        <div style={{ height: 90, background: FAKE_GRUEN, display: "flex", alignItems: "center", padding: "0 40px", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 40, color: "#fff" }}>✱ ELSTER · Betreff</div>
        <div style={{ padding: "34px 44px 44px", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 84, lineHeight: 1.15, color: TINTE, minHeight: 400 }}>
          {text}
          {tipp < 1 && <span style={{ color: NOIR_ORANGE }}>|</span>}
        </div>
      </div>
      {satz && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 950, borderRadius: 28, background: PAPIER, padding: "40px 44px", boxShadow: "0 40px 120px rgba(0,0,0,0.9)", opacity: satzK, transform: `translateY(${(1 - satzK) * 60}px)`, fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 64, lineHeight: 1.22, color: TINTE }}>
          „Bei der Prüfung Ihrer Steuererklärung 2025 wurde eine{" "}
          <span style={{ position: "relative", color: abw > 0 ? NOIR_ROT : TINTE, fontWeight: 800 }}>
            Abweichung
            <span style={{ position: "absolute", left: 0, bottom: -6, height: 10, width: `${abw * 100}%`, background: NOIR_ROT, borderRadius: 5 }} />
          </span>{" "}
          festgestellt.“
        </div>
      )}
      {s >= T.abweichung + 0.3 && (
        <div style={{ position: "absolute", right: 80, top: 1250, opacity: c01(ausholen(s, T.abweichung + 0.3, 0.4) * 2), transform: `rotate(-5deg) scale(${0.7 + 0.3 * ausholen(s, T.abweichung + 0.3, 0.4)})` }}>
          <Schild text="ANGEBLICH" farbe={NOIR_ROT} dunkel={false} schrift={64} />
        </div>
      )}
    </Grund>
  );
};

/* ───────────── 4. MAIL: BETRAG, POSTFACH-LINK, VERSPRECHEN ───────────── */
export const LinkVersprechenSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.3);
  const versprechenDa = s >= T.versprechen - 0.1;
  const dunkel = versprechenDa ? "text" : s >= T.postfach - 0.1 ? "link" : "betrag";
  const zp = lauf(s, T.link1 - 0.2, T.link1 + 0.5, 0, 1, SANFT);
  const urlK = rein(s, T.link1 + 0.4, 0.3);
  const siegel = [
    { text: "SICHER", ab: T.sichere - 0.05, x: 90, y: 560, dreh: -9 },
    { text: "VERSCHLÜSSELT", ab: T.verschluesselt - 0.05, x: 200, y: 800, dreh: 6 },
    { text: "KEINE WEITERGABE", ab: T.weitergabe - 0.05, x: 70, y: 1060, dreh: -4 },
  ];
  const zoomB = versprechenDa ? lauf(s, T.versprechen - 0.1, T.versprechen + 0.3, 1.05, 1.0, SANFT) : lauf(s, T.postfach - 0.1, T.link1 + 0.6, 1.0, 1.05, SANFT);
  return (
    <Grund zoom={zoomB} ursprung="55% 52%">
      <div style={{ position: "absolute", left: 60, top: MAIL_TOP, opacity: k, filter: `brightness(${versprechenDa ? 0.55 : 1})` }}>
        <Mail s={s} z={{ linkAb: T.postfach - 0.1, dunkelAusser: versprechenDa ? null : (dunkel as "text" | "link" | "betrag") }} />
      </div>
      {s >= T.link1 - 0.2 && !versprechenDa && <Zeiger x={mix(420, 820, zp)} y={mix(1380, 1060, zp)} />}
      {s >= T.link1 + 0.4 && !versprechenDa && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1220, display: "flex", justifyContent: "center", opacity: urlK, transform: `translateY(${(1 - urlK) * 20}px)` }}>
          <div style={{ padding: "18px 30px", borderRadius: 16, background: "#111118", border: `4px solid ${NOIR_ROT}`, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 40, color: "#fff" }}>
            ↗ elster-postfach-<span style={{ color: NOIR_ROT }}>info24.com</span>/zahlung
          </div>
        </div>
      )}
      {siegel.map((v) => {
        if (s < v.ab) return null;
        const vk = ausholen(s, v.ab, 0.35);
        return (
          <div key={v.text} style={{ position: "absolute", left: v.x, top: v.y, padding: "26px 52px", borderRadius: 999, background: "linear-gradient(135deg, #fde68a, #f59e0b 55%, #b45309)", boxShadow: "0 24px 50px rgba(0,0,0,0.85), inset 0 3px 0 rgba(255,255,255,0.6)", border: "6px dashed rgba(120,60,0,0.6)", transform: `rotate(${v.dreh}deg) scale(${mix(1.8, 1, vk)})`, opacity: c01(vk * 3), fontFamily: ANTON_SCHRIFT, fontSize: 84, letterSpacing: 3, color: "#2a1a05", whiteSpace: "nowrap" }}>
            ★ {v.text}
          </div>
        );
      })}
    </Grund>
  );
};

/* ───────────── 5. DRUCK: Kalenderblatt tickt ───────────── */
export const DruckSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const zoom = lauf(s, ab, T.frist, 1.0, 1.05, SANFT);
  const kostenK = ausholen(s, T.kosten - 0.1, 0.4);
  const zeiger = (s - ab) * 360 * 1.5;
  const uhrK = rein(s, T.zahlt - 0.2, 0.4);
  return (
    <Grund zoom={zoom}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 210, display: "flex", justifyContent: "center" }}>
        <Kalender s={s} ab={ab} heuteAb={T.achten - 0.05} tickAb={T.achten} tickBis={T.frist + 2} groesse={2.0} notiz="ZAHLEN BIS 8.12." />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(790 1170) scale(${0.6 + 0.4 * uhrK})`} opacity={uhrK}>
          <circle r={170} fill="#15151c" stroke={NOIR_ORANGE} strokeWidth={14} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={0} y1={-148} x2={0} y2={-124} stroke="#ddd" strokeWidth={8} transform={`rotate(${i * 30})`} />
          ))}
          <line x1={0} y1={0} x2={0} y2={-128} stroke="#fff" strokeWidth={10} strokeLinecap="round" transform={`rotate(${zeiger})`} />
          <line x1={0} y1={0} x2={0} y2={-84} stroke={NOIR_ORANGE} strokeWidth={14} strokeLinecap="round" transform={`rotate(${zeiger / 12})`} />
          <circle r={16} fill={NOIR_ORANGE} />
        </g>
      </svg>
      <Pose bild="a-16-auf-uhr-zeigen" s={s} ab={T.zahlt - 0.1} groesse={400} style={{ left: 60, top: 980 }} />
      {s >= T.kosten - 0.1 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1320, display: "flex", justifyContent: "center", opacity: c01(kostenK * 2), transform: `scale(${0.7 + 0.3 * kostenK}) rotate(${Math.sin(s * 30) * 2}deg)` }}>
          <Schild text="SONST MEHR KOSTEN?" farbe={NOIR_ROT} dunkel={false} schrift={56} />
        </div>
      )}
    </Grund>
  );
};

/* ───────────── 6. MONAT: Gesetz (grün, lang) gegen Mail (rot, kurz) ───────────── */
export const MonatSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.35);
  const gruen = lauf(s, T.monat, T.faellig, 0, 1, SANFT);
  const rotK = lauf(s, T.tage - 0.2, T.tage + 0.3, 0, 1, SANFT);
  const warnK = ausholen(s, T.pruefergebnis, 0.4);
  const tag = Math.round(gruen * 31);
  const fertig = gruen >= 0.999;
  const blattTag = ((7 + tag) % 31) + 1;
  const B0 = 90, B1 = 990;
  return (
    <Grund>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 66, color: "#fff", letterSpacing: 2, opacity: k }}>WANN IST ZAHLEN FÄLLIG?</div>
      {/* Gesetz */}
      <div style={{ position: "absolute", left: B0, top: 290, fontFamily: ANTON_SCHRIFT, fontSize: 52, color: NOIR_GRUEN, letterSpacing: 2, opacity: k }}>GESETZ</div>
      <div style={{ position: "absolute", left: B0, top: 360, width: B1 - B0, height: 130, borderRadius: 20, background: "#1c1c24", opacity: k }} />
      <div style={{ position: "absolute", left: B0, top: 360, width: (B1 - B0) * gruen, height: 130, borderRadius: 20, background: NOIR_GRUEN, boxShadow: `0 0 40px ${NOIR_GRUEN}66`, overflow: "hidden", display: "flex", alignItems: "center", paddingLeft: 30, fontFamily: ANTON_SCHRIFT, fontSize: 58, color: "#06210f", whiteSpace: "nowrap" }}>
        {gruen > 0.55 ? "1 MONAT NACH BEKANNTGABE" : ""}
      </div>
      {/* Mail */}
      <div style={{ position: "absolute", left: B0, top: 540, fontFamily: ANTON_SCHRIFT, fontSize: 52, color: NOIR_ROT, letterSpacing: 2, opacity: k }}>MAIL</div>
      <div style={{ position: "absolute", left: B0, top: 610, width: B1 - B0, height: 130, borderRadius: 20, background: "#1c1c24", opacity: k }} />
      <div style={{ position: "absolute", left: B0, top: 610, width: 150 * rotK, height: 130, borderRadius: 20, background: NOIR_ROT }} />
      {rotK > 0 && (
        <div style={{ position: "absolute", left: B0 + 180, top: 640, fontFamily: ANTON_SCHRIFT, fontSize: 62, color: NOIR_ROT, letterSpacing: 2, opacity: rotK }}>WENIGE TAGE</div>
      )}
      {s >= T.pruefergebnis && (
        <div style={{ position: "absolute", right: 90, top: 600, opacity: c01(warnK * 2), transform: `rotate(-6deg) scale(${0.6 + 0.4 * warnK})` }}>
          <Schild text="WARNSIGNAL" farbe={NOIR_ROT} dunkel={false} schrift={56} />
        </div>
      )}
      {/* Held: Kalenderblatt blättert einen Monat weiter */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", opacity: k }}>
        <Kalender s={s} ab={-10} tag={fertig ? 8 : blattTag} monat={fertig || tag > 23 ? "JAN" : "DEZ"} farbe={fertig ? NOIR_GRUEN : "#4b5563"} heuteAb={fertig ? T.faellig : 9999} notiz="+ 1 MONAT" groesse={1.3} />
      </div>
      {!fertig && s >= T.monat &&
        [0, 1, 2].map((i) => {
          const p = ((s - T.monat) * 3 + i / 3) % 1;
          return <div key={i} style={{ position: "absolute", left: mix(310, 560, p), top: mix(990, 820, p), width: 460, height: 312, borderRadius: 24, background: PAPIER, opacity: 0.6 * (1 - p) * (1 - p), transform: `rotate(${p * 40}deg)` }} />;
        })}
    </Grund>
  );
};

/* ───────────── 7. WENDEPUNKT „Das Detail“ ───────────── */
export const DetailSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const zoom = lauf(s, ab, ab + 3, 1.0, 1.12, SANFT);
  const k = ausholen(s, T.detail2 - 0.05, 0.45);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom * mix(1, 2.2, lauf(s, T.sicherheitshinweise - 0.65, T.sicherheitshinweise - 0.3, 0, 1))})`, transformOrigin: "50% 62%", opacity: rein(s, ab, 0.3) }}>
        <Img src={staticFile("posen/a-13-dokument-mit-rotstift.jpg")} style={{ position: "absolute", left: -420, top: 140, width: 1920, height: 1920, objectFit: "cover", filter: "brightness(0.9)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.92) 78%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 190, display: "flex", justifyContent: "center", opacity: c01(k * 2), transform: `scale(${0.75 + 0.25 * k})` }}>
        <Schild text="DAS DETAIL" schrift={110} style={{ padding: "16px 60px" }} />
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 7b. HÖHEPUNKT: elster.de-Regel → Fake-Mail ───────────── */
export const ElsterRegelSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.25);
  const Z = 1.1;
  const fahrt = lauf(s, ab, T.niemals - 0.1, 0, 1, SANFT);
  const zeile = mix(780, 960, fahrt); // Bildzeile in Kartenmitte-oben
  const zielY = 420;
  const fokusK = rein(s, T.steuerverwaltung - 0.2, 0.4);
  const punch = s >= T.niemals && s < T.niemals + 0.35 ? 1 + 0.05 * (1 - (s - T.niemals) / 0.35) : 1;
  const mailK = ausholen(s, T.text1 - 0.15, 0.5);
  const kartH = mix(1290, 760, lauf(s, T.text1 - 0.2, T.text1 + 0.3, 0, 1, SANFT));
  const linie = lauf(s, T.text1 + 0.3, T.text1 + 0.9, 0, 1, SANFT);
  const hl: [number, number] = [935, 1000];
  const hy0 = 70 + zielY + (hl[0] - zeile) * Z, hy1 = 70 + zielY + (hl[1] - zeile) * Z;
  return (
    <Grund zoom={punch}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 160, height: kartH, borderRadius: 26, overflow: "hidden", background: "#fff", boxShadow: "0 40px 120px rgba(0,0,0,0.9)", opacity: k }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70, background: "#1f2937", display: "flex", alignItems: "center", padding: "0 30px", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, color: "#fff", zIndex: 2 }}>
          <span style={{ color: NOIR_ORANGE, marginRight: 14 }}>●</span>elster.de · offizielle Sicherheitshinweise
        </div>
        <Img src={staticFile(`${R}/beleg-elster-sicherheit.png`)} style={{ position: "absolute", left: (1000 - 1080 * Z) / 2 - 78, top: 70 + zielY - zeile * Z, width: 1080 * Z, height: 1920 * Z }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, height: Math.max(0, hy0 - 70 - 10), background: "rgba(8,8,10,0.55)", opacity: fokusK }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: hy1 + 10, bottom: 0, background: "rgba(8,8,10,0.55)", opacity: fokusK }} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g transform={`translate(760 ${160 + hy0 - 70})`}><Stempel s={s} ab={T.niemals} text="NIEMALS" breite={400} dreh={-7} /></g>
        {linie > 0 && (
          <path d={`M 560 ${160 + hy1 + 12} C 560 ${160 + hy1 + 200}, 470 1010, 470 1150`} stroke={NOIR_ORANGE} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="1200" strokeDashoffset={1200 * (1 - linie)} />
        )}
      </svg>
      {s >= T.text1 - 0.15 && (
        <div style={{ position: "absolute", left: 190, top: 900, transform: `translateY(${(1 - mailK) * 520}px) rotate(-3deg) scale(1.08)`, transformOrigin: "50% 0%", opacity: c01(mailK * 2) }}>
          <MiniMail s={s} betrag="689,00 €" datum="IM MAILTEXT" trick={0} druckK={0} linkK={0} />
          <div style={{ position: "absolute", left: 14, right: 14, top: 128, height: 150, borderRadius: 18, boxShadow: `0 0 ${30 + 30 * Math.abs(Math.sin(s * 6))}px ${NOIR_ROT}`, border: `6px solid ${NOIR_ROT}`, opacity: linie }} />
        </div>
      )}
    </Grund>
  );
};

/* ───────────── 8. MAIL ENTLARVT: Betrag steht drin → FÄLSCHUNG ───────────── */
export const FalschSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const zoom = lauf(s, ab, T.link2, 1.0, 1.05, SANFT);
  return (
    <Grund zoom={zoom} ursprung="50% 45%">
      <div style={{ position: "absolute", left: 60, top: MAIL_TOP, opacity: rein(s, ab, 0.3) }}>
        <Mail s={s} z={{ dunkelAusser: s < T.falsch - 0.1 ? "betrag" : null, rahmenBetrag: T.betrag2 - 0.2, durchBetrag: T.falsch - 0.05 }} />
      </div>
    </Grund>
  );
};

/* ───────────── 9. LINK → ANGELHAKEN (nicht zum Finanzamt, zu Betrügern) ───────────── */
export const HakenSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.35);
  const amtK = rein(s, T.finanzamt2 - 0.3, 0.35);
  const durch = lauf(s, T.finanzamt2 + 0.2, T.finanzamt2 + 0.6, 0, 1);
  const schwenk = lauf(s, T.betruegern - 0.4, T.betruegern + 0.2, 0, 1, SANFT);
  const hakenK = ausholen(s, T.betruegern - 0.45, 0.5);
  const ziel: [number, number] = [mix(290, 610, schwenk), mix(880, 760, schwenk)];
  const kabel = `M540 1250 C 540 1080, ${ziel[0]} ${ziel[1] + 260}, ${ziel[0]} ${ziel[1]}`;
  return (
    <Grund>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} opacity={k}>
        {/* Finanzamt */}
        <g transform={`translate(290 560) scale(${0.9 + 0.2 * amtK})`} opacity={c01(amtK * 2) * (1 - 0.55 * durch)}>
          <polygon points="-220,-80 0,-190 220,-80" fill="#e5e7eb" stroke="#111" strokeWidth={6} />
          <rect x={-210} y={-80} width={420} height={30} fill="#d1d5db" stroke="#111" strokeWidth={6} />
          {[-160, -80, 0, 80, 160].map((x) => (
            <rect key={x} x={x - 20} y={-50} width={40} height={200} fill="#f3f4f6" stroke="#111" strokeWidth={5} />
          ))}
          <rect x={-230} y={150} width={460} height={36} fill="#d1d5db" stroke="#111" strokeWidth={6} />
          <text x={0} y={270} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={64} fill="#e5e7eb" letterSpacing={3}>FINANZAMT</text>
          {durch > 0 && (
            <g>
              <line x1={-250} y1={-210} x2={mix(-250, 250, durch)} y2={mix(-210, 290, durch)} stroke={NOIR_ROT} strokeWidth={26} strokeLinecap="round" />
              <line x1={250} y1={-210} x2={mix(250, -250, durch)} y2={mix(-210, 290, durch)} stroke={NOIR_ROT} strokeWidth={26} strokeLinecap="round" />
            </g>
          )}
        </g>
        {/* Kabel vom Link */}
        <path d={kabel} fill="none" stroke={schwenk > 0.5 ? NOIR_ROT : NOIR_ORANGE} strokeWidth={12} strokeDasharray="24 14" strokeDashoffset={-(s - ab) * 120} />
        {/* Angelhaken der Betrüger: Spitze trifft das Kabelende */}
        {s >= T.betruegern - 0.45 && (
          <g transform={`translate(810 ${mix(180, 480, hakenK)})`} opacity={c01(hakenK * 2)}>
            <line x1={0} y1={-500} x2={0} y2={-60} stroke="#9ca3af" strokeWidth={5} />
            <path d="M0 -60 L0 150 C0 300, -200 300, -200 150 L-200 100" fill="none" stroke="#e5e7eb" strokeWidth={28} strokeLinecap="round" />
            <path d="M-200 100 L-250 165 M-200 100 L-150 165" stroke="#e5e7eb" strokeWidth={20} strokeLinecap="round" />
          </g>
        )}
      </svg>
      {s >= T.betruegern - 0.1 && (
        <div style={{ position: "absolute", right: 60, top: 1000, opacity: c01(ausholen(s, T.betruegern - 0.1, 0.4) * 2), transform: `rotate(-4deg)` }}>
          <Schild text="BETRÜGER" farbe={NOIR_ROT} dunkel={false} schrift={76} />
        </div>
      )}
      <div style={{ position: "absolute", left: 230, top: 1250, width: 620, padding: "30px 0", borderRadius: 22, textAlign: "center", background: FAKE_GRUEN, border: `8px solid ${schwenk > 0.5 ? NOIR_ROT : NOIR_ORANGE}`, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 58, color: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,0.8)", opacity: k }}>
        Zum Postfach ›
      </div>
    </Grund>
  );
};

/* ───────────── 10. BETRAG UND DATUM WECHSELN, DER TRICK BLEIBT ───────────── */
const MiniMail: React.FC<{ s: number; betrag: string; datum: string; trick: number; druckK: number; linkK: number }> = ({ betrag, datum, trick, druckK, linkK }) => (
  <div style={{ width: 600, borderRadius: 24, overflow: "hidden", background: PAPIER, boxShadow: "0 30px 90px rgba(0,0,0,0.9)" }}>
    <div style={{ height: 96, background: FAKE_GRUEN, display: "flex", alignItems: "center", padding: "0 30px", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 44, color: "#fff" }}>✱ ELSTER?</div>
    <div style={{ padding: "26px 30px", filter: `brightness(${mix(1, 0.4, trick)})` }}>
      <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 30, color: "#55555f" }}>NACHZAHLUNG</div>
      <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 130, color: TINTE, lineHeight: 1.05 }}>{betrag}</div>
      <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 48, color: "#55555f", letterSpacing: 2 }}>{datum}</div>
    </div>
    <div style={{ padding: "0 30px 30px", display: "flex", gap: 16 }}>
      <div style={{ flex: 1, padding: "16px 0", textAlign: "center", borderRadius: 14, background: druckK > 0 ? NOIR_ROT : "#d4d0c6", color: "#fff", fontFamily: ANTON_SCHRIFT, fontSize: 40, transform: `scale(${1 + 0.1 * druckK})` }}>FRIST!</div>
      <div style={{ flex: 1, padding: "16px 0", textAlign: "center", borderRadius: 14, background: linkK > 0 ? NOIR_ORANGE : "#d4d0c6", color: "#111", fontFamily: ANTON_SCHRIFT, fontSize: 40, transform: `scale(${1 + 0.1 * linkK})` }}>LINK ›</div>
    </div>
  </div>
);

export const TrickSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const trick = lauf(s, T.trick - 0.1, T.trick + 0.3, 0, 1);
  const druckK = ausholen(s, T.druck2 - 0.05, 0.4);
  const linkK = ausholen(s, T.link3 - 0.05, 0.4);
  const facher = lauf(s, T.wechseln - 0.15, T.wechseln + 0.45, 0, 1, SANFT);
  const karten = [
    { betrag: "729,00 €", datum: "SEPTEMBER 2026", x: mix(240, 60, facher), y: mix(260, 220, facher), dreh: mix(0, -8, facher), ab: ab },
    { betrag: "689,00 €", datum: "FRIST 08.12.2026", x: 240, y: mix(260, 320, facher), dreh: mix(0, 2, facher), ab: T.wechseln - 0.15 },
    { betrag: "???,00 €", datum: "NÄCHSTE WELLE?", x: mix(240, 420, facher), y: mix(260, 420, facher), dreh: mix(0, 9, facher), ab: T.wechseln + 0.15 },
  ];
  return (
    <Grund>
      {karten.map((c, i) => {
        if (s < c.ab) return null;
        const ck = Math.min(1.05, schwung(s, c.ab));
        return (
          <div key={i} style={{ position: "absolute", left: c.x, top: c.y, transform: `rotate(${c.dreh}deg) scale(${(0.7 + 0.3 * ck) * (i === 0 ? mix(1.45, 1, facher) : 1)})`, transformOrigin: "50% 0%", opacity: c01(ck * 2) }}>
            <MiniMail s={s} betrag={c.betrag} datum={c.datum} trick={trick} druckK={druckK} linkK={linkK} />
          </div>
        );
      })}
      {s >= T.trick - 0.1 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center", opacity: c01(ausholen(s, T.trick - 0.1, 0.4) * 2), transform: `rotate(-3deg) scale(${0.7 + 0.3 * ausholen(s, T.trick - 0.1, 0.4)})` }}>
          <Schild text="DER TRICK BLEIBT" farbe="#fff" schrift={78} />
        </div>
      )}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1310, display: "flex", gap: 30, justifyContent: "center" }}>
        {s >= T.druck2 - 0.05 && <Schild text="DRUCK" farbe={NOIR_ROT} dunkel={false} schrift={80} style={{ transform: `scale(${0.6 + 0.4 * druckK})` }} />}
        {s >= T.link3 - 0.05 && <Schild text="+ LINK" schrift={80} style={{ transform: `scale(${0.6 + 0.4 * linkK})` }} />}
      </div>
    </Grund>
  );
};

/* ───────────── 11. NICHT KLICKEN, AB IN DEN SPAM ───────────── */
export const SpamSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const flug = lauf(s, T.spam - 0.3, T.spam + 0.3, 0, 1, SANFT);
  const ordnerK = rein(s, ab + 0.2, 0.35);
  const zu = lauf(s, T.spam + 0.25, T.spam + 0.5, 0, 1);
  const wackel = s > T.spam + 0.25 && s < T.spam + 0.8 ? Math.sin((s - T.spam) * 40) * 3 : 0;
  return (
    <Grund>
      {/* Spam-Ordner groß unten */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} opacity={ordnerK}>
        <g transform={`translate(540 1180) rotate(${wackel}) scale(${0.85 + 0.15 * ordnerK})`}>
          <path d="M-380 -200 L-150 -200 L-110 -250 L380 -250 L380 270 L-380 270 Z" fill="#3f3f46" stroke="#111" strokeWidth={10} />
          <path d={`M-380 ${mix(-120, -100, zu)} L380 ${mix(-120, -100, zu)} L350 270 L-350 270 Z`} fill="#52525b" stroke="#111" strokeWidth={10} />
          <text x={0} y={140} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={170} fill={NOIR_ORANGE} letterSpacing={10}>SPAM</text>
        </g>
      </svg>
      {/* Mail fliegt hinein */}
      <div style={{ position: "absolute", left: 60, top: 150, transform: `translate(0px, ${flug * 900}px) scale(${0.72 - 0.5 * flug}) rotate(${flug * 14}deg)`, transformOrigin: "50% 0%", opacity: 1 - c01((flug - 0.8) * 5) }}>
        <Mail s={s} z={{ linkAb: T.bekommst, kreuzAb: T.klicken - 0.1 }} />
      </div>
    </Grund>
  );
};

/* ───────────── 12. ELSTER SELBST ÖFFNEN + FINANZAMT ANRUFEN ───────────── */
export const SelbstSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.35);
  const url = "elster.de";
  const tipp = lauf(s, ab + 0.15, T.browser + 0.1, 0, 1);
  const seiteK = rein(s, T.browser + 0.25, 0.4);
  const rufK = ausholen(s, T.ruf - 0.05, 0.4);
  const getippt = url.slice(0, Math.round(url.length * tipp));
  return (
    <Grund>
      <div style={{ position: "absolute", left: 50, right: 50, top: 160, height: 1130, borderRadius: 28, overflow: "hidden", background: "#e5e7eb", boxShadow: "0 40px 120px rgba(0,0,0,0.9)", opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
        <div style={{ height: 120, background: "#d4d4d8", display: "flex", alignItems: "center", gap: 18, padding: "0 26px" }}>
          {["#ef4444", "#f59e0b", "#22c55e"].map((c) => (
            <div key={c} style={{ width: 24, height: 24, borderRadius: 99, background: c }} />
          ))}
          <div style={{ flex: 1, height: 78, borderRadius: 39, background: "#fff", display: "flex", alignItems: "center", padding: "0 30px", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 44, color: TINTE }}>
            🔒&nbsp;{seiteK > 0 ? "www.elster.de" : getippt}
          </div>
        </div>
        <div style={{ position: "relative", height: 1010, overflow: "hidden", background: "#18181f" }}>
          {/* große Adresszeile, in die getippt wird */}
          <div style={{ position: "absolute", left: 50, right: 50, top: 330, height: 200, borderRadius: 100, background: "#fff", display: "flex", alignItems: "center", padding: "0 60px", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 110, color: TINTE, border: `8px solid ${NOIR_ORANGE}`, opacity: 1 - seiteK }}>
            {getippt}
            <span style={{ color: NOIR_ORANGE, opacity: Math.sin(s * 12) > 0 ? 1 : 0.2 }}>|</span>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 44, color: "#9ca3af", opacity: 1 - seiteK }}>Adresse selbst eintippen – nie über den Link</div>
          <Img src={staticFile(`${R}/elster-startseite.png`)} style={{ position: "absolute", left: 0, top: -10 - 60 * lauf(s, T.browser, T.ruf, 0, 1), width: 980, height: 1742, opacity: seiteK }} />
        </div>
      </div>
      {s >= T.ruf - 0.05 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1330, display: "flex", justifyContent: "center", opacity: c01(rufK * 2), transform: `scale(${0.7 + 0.3 * rufK})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "20px 44px", borderRadius: 999, background: NOIR_GRUEN, boxShadow: "0 18px 46px rgba(0,0,0,0.8)" }}>
            <span style={{ fontSize: 64, transform: `rotate(${Math.sin(s * 25) * 12}deg)`, display: "inline-block" }}>📞</span>
            <span style={{ fontFamily: ANTON_SCHRIFT, fontSize: 62, letterSpacing: 2, color: "#06210f" }}>ODER FINANZAMT ANRUFEN</span>
          </div>
        </div>
      )}
    </Grund>
  );
};

/* ───────────── 13. SCHON GEKLICKT? Passwort neu setzen, Bank anrufen ───────────── */
export const NotfallSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const alt = "Sommer2025!";
  const tipp = lauf(s, ab + 0.3, T.eingegeben + 0.5, 0, 1);
  const pw = lauf(s, T.zugangsdaten - 0.1, T.zugangsdaten + 0.9, 0, 1);
  const punkte = Math.round(12 * pw);
  const neu = pw >= 0.999;
  const kartK = ausholen(s, ab - 0.15, 0.35);
  const warnK = ausholen(s, T.eingegeben + 0.3, 0.4);
  return (
    <Grund>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", justifyContent: "center", opacity: rein(s, ab, 0.3) }}>
        <Schild text="SCHON DATEN EINGEGEBEN?" farbe={NOIR_ROT} dunkel={false} schrift={66} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 380, borderRadius: 30, background: PAPIER, padding: "40px 46px", boxShadow: "0 30px 90px rgba(0,0,0,0.9)", opacity: c01(kartK * 2), transform: `scale(${0.8 + 0.2 * kartK})` }}>
        <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 46, color: "#55555f" }}>{pw > 0 ? "ZUGANGSDATEN ÄNDERN" : "ELSTER-LOGIN (FALSCHE SEITE)"}</div>
        <div style={{ marginTop: 22, height: 160, borderRadius: 20, border: `7px solid ${neu ? NOIR_GRUEN : pw > 0 ? NOIR_ORANGE : NOIR_ROT}`, background: "#fff", display: "flex", alignItems: "center", padding: "0 34px", fontFamily: ZAHLEN_SCHRIFT, fontSize: 96, color: TINTE, justifyContent: "space-between" }}>
          <span style={{ textDecoration: pw > 0 && pw < 0.3 ? "line-through" : "none" }}>{pw < 0.3 ? alt.slice(0, Math.round(alt.length * tipp)) : "●".repeat(punkte)}</span>
          {neu && <span style={{ fontFamily: ANTON_SCHRIFT, fontSize: 70, color: NOIR_GRUEN }}>NEU ✓</span>}
        </div>
        {pw === 0 && s >= T.eingegeben + 0.3 && (
          <div style={{ marginTop: 22, fontFamily: ANTON_SCHRIFT, fontSize: 58, color: NOIR_ROT, opacity: c01(warnK * 2) }}>⚠ JETZT BEI BETRÜGERN</div>
        )}
      </div>
      {s >= T.bank - 0.3 && (
        <Requisit x={540} y={1120} g={0.85}>
          <Handy s={s} z={{ auf: T.bank - 0.3, annehmen: T.bank - 0.1 }} anrufer="Deine Bank" nummer="Anruf läuft" />
        </Requisit>
      )}
    </Grund>
  );
};

/* ───────────── 14. SCHLUSS „Ich bleibe dran.“ ───────────── */
export const SchlussSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const zoom = lauf(s, ab, ENDE, 1.0, 1.1, SANFT);
  const k = rein(s, ab, 0.4);
  const notizK = ausholen(s, ab + 0.4, 0.45);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, opacity: k * (1 - weg(s, ENDE - 0.35, 0.35) * 0) }}>
        <Img src={staticFile("posen/a-22-taschenlampe-im-dunkeln.jpg")} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.9) 80%)" }} />
      {/* Held kehrt zurück: grüne Notiz */}
      <div style={{ position: "absolute", right: 70, top: 190, transform: `rotate(${6 * (1 - notizK) + 4}deg)` }}>
        <Kalender s={s} ab={ab + 0.4} tag={8} monat="MERKEN" farbe={NOIR_GRUEN} heuteAb={ab + 0.7} notiz="ELSTER SELBST ÖFFNEN" groesse={0.85} />
      </div>
    </AbsoluteFill>
  );
};

// nachziehen wird für leichte Versatz-Bewegungen bereitgehalten
void nachziehen;

/* ───────────── GENAU EIN COVER ───────────── */
export const CoverElster: React.FC = () => {
  const s = 99;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <Img src={staticFile("posen/a-9-lupe-nah-am-bildschirm.jpg")} style={{ position: "absolute", left: -330, top: 700, width: 1260, height: 1260, objectFit: "cover", WebkitMaskImage: "radial-gradient(ellipse 50% 50% at 50% 55%, #000 60%, transparent 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,6,8,0) 30%, rgba(6,6,8,0.6) 60%)" }} />
      <div style={{ position: "absolute", right: 40, top: 840, transform: "rotate(6deg) scale(0.95)", transformOrigin: "100% 0%" }}>
        <MiniMail s={s} betrag="689,00 €" datum="FRIST 08.12." trick={0} druckK={1} linkK={1} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 170, textAlign: "center", fontFamily: ANTON_SCHRIFT, lineHeight: 1.0, letterSpacing: 2 }}>
        <div style={{ fontSize: 150, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke" }}>FAKE-ELSTER</div>
        <div style={{ fontSize: 150, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke" }}>WILL 689 €</div>
        <div style={{ marginTop: 28, display: "inline-block", padding: "10px 36px", borderRadius: 16, background: NOIR_ROT, fontSize: 96, color: "#fff" }}>NICHT ZAHLEN!</div>
      </div>
    </AbsoluteFill>
  );
};
