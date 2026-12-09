import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile } from "remotion";
import { BauplanGrund, RauerGrund } from "../doku-bausteine";
import { NoirBegruessung } from "../intro-noir";
import { ausholen, c01, klemm, lauf, mix, nachziehen, NOIR_GRUEN, NOIR_ORANGE, NOIR_ROT, rein, SANFT, schwung } from "../noir-buehne";
import { Brief, Stempel } from "../requisiten";
import { ANTON_SCHRIFT, TEXT_SCHRIFT, ZAHLEN_SCHRIFT } from "../stil";
import { Z } from "../reel11-zeiten";

// Reel 11 – Verivox-Datenleck: IBANs gestohlen – Gefahr durch falsche Lastschriften.
// HELD: der Kontoauszug mit IBAN (DE89 3704 •••• 4821) und fremder Lastschrift.

export const R = "reel-verivox";
export const T = Z;
export const ENDE = Math.round((Z.ende + 1.4) * 100) / 100;
const f = (s: number) => Math.round(s * 30);

const K = { stroke: "#09090c", strokeWidth: 6, strokeLinejoin: "round" as const };
const PAPIER = "#f3efe6";
const SILBER_SCHUTZ = "#e2e8f0";

/** Echtes Verivox-Logo auf sauberem weißem Schild */
const VerivoxLogo: React.FC<{ breite?: number; rand?: string }> = ({ breite = 360, rand = NOIR_ORANGE }) => {
  const h = (breite * 160) / 570;
  return (
    <div style={{ display: "inline-flex", padding: "14px 26px", borderRadius: 18, background: "#fff", border: `4px solid ${rand}`, boxShadow: `0 18px 50px rgba(0,0,0,0.7), 0 0 36px ${rand}44` }}>
      <Img src={staticFile(`${R}/verivox-logo.png`)} style={{ width: breite, height: h, objectFit: "contain" }} />
    </div>
  );
};

/** Der Held: Kontoauszug als SVG-Requisit */
export const Kontoauszug: React.FC<{
  s: number;
  ab: number;
  lastschriftAb?: number;
  betrag?: string;
  lupeAb?: number;
  stempelAb?: number;
  stempelText?: string;
  stempelFarbe?: string;
  gerettet?: boolean;
  signalfarbe?: string;
  hellKopf?: boolean;
}> = ({
  s,
  ab,
  lastschriftAb = 9999,
  betrag = "−349,00 €",
  lupeAb = 9999,
  stempelAb = 9999,
  stempelText = "ZURÜCKGEHOLT",
  stempelFarbe = NOIR_GRUEN,
  gerettet = false,
  signalfarbe = NOIR_ROT,
  hellKopf = false,
}) => {
  const ein = Math.min(1.06, schwung(s, ab));
  const buch = ausholen(s, lastschriftAb, 0.45);
  const lupeK = lauf(s, lupeAb, lupeAb + 1.3, 0, 1, SANFT);
  const rett = rein(s, stempelAb, 0.35);
  const alarmZeile = s >= lastschriftAb;
  const zeilen = [
    { titel: "Miete Wohnung", betrag: "−890,00 €" },
    { titel: "Stromanbieter", betrag: "−84,50 €" },
    { titel: "Supermarkt", betrag: "−42,18 €" },
  ];
  return (
    <g transform={`scale(${0.75 + 0.25 * ein})`} opacity={c01(ein * 2)}>
      <rect x={-440} y={-340} width={880} height={680} rx={24} fill={PAPIER} {...K} />
      {/* Kopfzeile Bank + IBAN */}
      <rect x={-440} y={-340} width={880} height={135} rx={24} fill="#18181f" {...K} />
      <rect x={-440} y={-235} width={880} height={30} fill="#18181f" />
      <text x={-395} y={-280} fontFamily={ANTON_SCHRIFT} fontSize={48} fill="#fff" letterSpacing={3}>KONTOAUSZUG</text>
      <text x={-395} y={-230} fontFamily={ZAHLEN_SCHRIFT} fontSize={36} fill={NOIR_ORANGE} letterSpacing={3}>IBAN DE89 3704 •••• 4821</text>
      <text x={395} y={-258} textAnchor="end" fontFamily={ZAHLEN_SCHRIFT} fontSize={54} fill={hellKopf ? "#ffffff" : gerettet && rett > 0.5 ? NOIR_GRUEN : alarmZeile ? signalfarbe : "#e5e7eb"}>
        {gerettet && rett > 0.5 ? "1.473,32 €" : alarmZeile ? "1.124,32 €" : "1.473,32 €"}
      </text>

      {/* Normale Buchungen (dimmen ab Stempel, damit Stempel 100% lesbar bleibt) */}
      <g opacity={s >= stempelAb ? 0.24 : 1}>
        {zeilen.map((z, i) => {
          const y = -155 + i * 102;
          return (
            <g key={z.titel} transform={`translate(0 ${y})`}>
              <rect x={-395} y={-34} width={790} height={82} rx={12} fill="#e6e1d6" />
              <text x={-360} y={18} fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={34} fill="#23232a">{z.titel}</text>
              <text x={360} y={20} textAnchor="end" fontFamily={ZAHLEN_SCHRIFT} fontSize={40} fill="#23232a">{z.betrag}</text>
            </g>
          );
        })}
      </g>

      {/* Die fremde Lastschrift */}
      {alarmZeile && (
        <g transform={`translate(0 ${185 + (1 - buch) * 40}) scale(${0.88 + 0.12 * buch})`} opacity={c01(buch * 2)}>
          <rect
            x={-400}
            y={-52}
            width={800}
            height={118}
            rx={16}
            fill={gerettet && rett > 0.5 ? "#143522" : "#2b0d10"}
            stroke={gerettet && rett > 0.5 ? NOIR_GRUEN : signalfarbe}
            strokeWidth={7}
          />
          <text x={-365} y={14} fontFamily={ANTON_SCHRIFT} fontSize={44} fill={gerettet && rett > 0.5 ? "#86efac" : "#f8fafc"} letterSpacing={2}>
            SEPA-LASTSCHRIFT
          </text>
          <text x={365} y={18} textAnchor="end" fontFamily={ZAHLEN_SCHRIFT} fontSize={58} fill={gerettet && rett > 0.5 ? NOIR_GRUEN : signalfarbe}>
            {gerettet && rett > 0.5 ? "+349,00 €" : betrag}
          </text>
        </g>
      )}

      {/* Lupe fährt über den Auszug */}
      {s >= lupeAb && s < stempelAb && (
        <g transform={`translate(${mix(-250, 140, lupeK)} ${mix(-120, 175, lupeK)}) rotate(${mix(-18, -6, lupeK)})`}>
          <circle cx={0} cy={0} r={96} fill="rgba(255,138,31,0.14)" stroke="#111" strokeWidth={18} />
          <circle cx={0} cy={0} r={88} fill="none" stroke={NOIR_ORANGE} strokeWidth={6} />
          <line x1={68} y1={68} x2={175} y2={175} stroke="#111" strokeWidth={24} strokeLinecap="round" />
          <line x1={68} y1={68} x2={175} y2={175} stroke="#555562" strokeWidth={10} strokeLinecap="round" />
        </g>
      )}

      {/* Stempel kollisionsfrei ÜBER der Lastschrift-Zeile */}
      {s >= stempelAb && (
        <g transform="translate(0 -40)">
          <Stempel s={s} ab={stempelAb} text={stempelText} farbe={stempelFarbe} dreh={-6} breite={660} />
        </g>
      )}
    </g>
  );
};

/* ───────────── 1. HOOK (0 – 6.16 s): Klare Kontrast-Chips + Kontoauszug + echte Figur-Zoom-Reaktion ───────────── */
export const HookSzene: React.FC<{ s: number }> = ({ s }) => {
  const logoK = Math.min(1.05, schwung(s, 0));
  const camZoom = lauf(s, 0, T.willkommen, 1.0, 1.07, SANFT);
  const ibanAlarm = s >= T.iban1 - 0.25;
  const ibanK = ausholen(s, T.iban1 - 0.25, 0.45);
  const frageDa = s >= T.buchen - 0.1;
  const frageK = ausholen(s, T.buchen - 0.1, 0.45);
  const chips = [
    { label: "NAME", ab: T.fuenf - 0.1 },
    { label: "ADRESSE", ab: T.datenarten - 0.05 },
    { label: "E-MAIL", ab: T.datenarten + 0.4 },
    { label: "TELEFON", ab: T.datenarten + 0.85 },
    { label: "IBAN", ab: T.iban1 - 0.25, rot: true },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <AbsoluteFill style={{ transform: `scale(${camZoom})`, transformOrigin: "50% 48%" }}>
        <div style={{ position: "absolute", left: 55, right: 55, top: 145, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${0.86 + 0.14 * logoK})` }}>
          <VerivoxLogo breite={340} rand={ibanAlarm ? NOIR_ROT : NOIR_ORANGE} />
          {!ibanAlarm ? (
            <div style={{ padding: "10px 30px", borderRadius: 14, background: "#181822", border: `4px solid ${NOIR_ORANGE}`, fontFamily: ANTON_SCHRIFT, fontSize: 52, letterSpacing: 3, color: "#fff" }}>
              DATENLECK · <span style={{ color: NOIR_ORANGE }}>5 DATENARTEN</span>
            </div>
          ) : (
            <div style={{ padding: "10px 32px", borderRadius: 14, background: NOIR_ROT, fontFamily: ANTON_SCHRIFT, fontSize: 52, letterSpacing: 2, color: "#fff", transform: `scale(${0.85 + 0.15 * ibanK})`, boxShadow: `0 0 40px ${NOIR_ROT}88` }}>
              TEILS AUCH DIE IBAN ABGEFLOSSEN!
            </div>
          )}
        </div>

        {/* 5 abfließende Daten-Chips in einer klaren Zeile ohne Überschneidung mit dem Kontoauszug */}
        <div style={{ position: "absolute", left: 35, right: 35, top: 385, display: "flex", flexWrap: "nowrap", justifyContent: "center", gap: 12 }}>
          {chips.map((c) => {
            const k = Math.min(1.06, schwung(s, c.ab));
            const da = s >= c.ab;
            const dr = c.rot && ibanAlarm;
            return (
              <div
                key={c.label}
                style={{
                  padding: "12px 20px",
                  borderRadius: 14,
                  background: dr ? "#7f1d1d" : da ? "#272736" : "#1c1c26",
                  border: `4px solid ${dr ? NOIR_ROT : NOIR_ORANGE}`,
                  fontFamily: ANTON_SCHRIFT,
                  fontSize: 38,
                  letterSpacing: 1.5,
                  color: "#ffffff",
                  opacity: da ? c01(k * 2) : 0.72,
                  transform: `scale(${da ? (dr ? 1.08 : 0.86 + 0.14 * k) : 0.94})`,
                  boxShadow: dr ? `0 0 36px ${NOIR_ROT}88` : "0 12px 30px rgba(0,0,0,0.6)",
                }}
              >
                {c.label}
              </div>
            );
          })}
        </div>

        {/* Kontoauszug groß auf die untere Fläche (bei Frage sauber ohne Überschneidung mit Chips oder Reaktions-Badges) */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${frageDa ? 465 : 540} ${frageDa ? 830 : 955}) scale(${frageDa ? 0.8 : 1.02})`}>
            <Kontoauszug s={s} ab={0.05} lastschriftAb={T.betrueger1 - 0.25} />
          </g>
        </svg>
      </AbsoluteFill>

      {/* Figur-Reaktion & Frage komplett UNTERHALB der roten −349,00 € Zeile (y >= 1110) */}
      {frageDa && (
        <>
          <div style={{ position: "absolute", left: 50, right: 385, top: 1120, display: "flex", flexDirection: "column", gap: 16, opacity: c01(frageK * 2), transform: `scale(${0.86 + 0.14 * frageK})` }}>
            <div style={{ alignSelf: "flex-start", padding: "10px 26px", borderRadius: 12, background: NOIR_ORANGE, fontFamily: ANTON_SCHRIFT, fontSize: 44, letterSpacing: 2, color: "#09090c", boxShadow: "0 12px 34px rgba(0,0,0,0.8)" }}>
              OHNE TAN?!
            </div>
            <div style={{ alignSelf: "flex-start", padding: "12px 28px", borderRadius: 14, background: NOIR_ROT, fontFamily: ANTON_SCHRIFT, fontSize: 46, letterSpacing: 2, color: "#fff", boxShadow: "0 14px 40px rgba(0,0,0,0.8)" }}>
              ABBUCHUNG PER IBAN?!
            </div>
          </div>
          <div style={{ position: "absolute", right: 50, top: 1095, width: 290, height: 290, borderRadius: 999, overflow: "hidden", border: `8px solid ${NOIR_ORANGE}`, boxShadow: "0 20px 60px rgba(0,0,0,0.9)", opacity: c01(frageK * 2), transform: `scale(${0.8 + 0.2 * frageK}) rotate(${-8 * (1 - frageK)}deg)` }}>
            <Img src={staticFile("posen/b-panik.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 2. BEGRÜSSUNG ───────────── */
export const Begruessung: React.FC = () => (
  <Sequence from={f(T.willkommen)} durationInFrames={f(T.zwischen - 0.15) - f(T.willkommen)} layout="none">
    <NoirBegruessung nameAb={T.name - T.willkommen} ende={T.zwischen - 0.15 - T.willkommen} bild="figur/intro-noir.jpg" />
  </Sequence>
);

/* ───────────── 3. ANGRIFF (7.69 – 15.44 s): Noir-Bauplan mit ≥ 3 klaren Zustandswechseln (0 STEHT) ───────────── */
export const AngriffSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.35);
  const okt31 = ausholen(s, T.oktober - 0.5, 0.45);
  const schnittDa = s >= T.oktober - 0.5;
  const angriffDa = s >= T.unbekannte - 0.1;
  const angriff = ausholen(s, T.unbekannte - 0.1, 0.45);
  const luecke = ausholen(s, T.luecke1 - 0.1, 0.45);
  const schnitt = ausholen(s, T.schnittstelle - 0.1, 0.45);
  const paket = lauf(s, ab + 0.2, T.knapp - 0.1, 0, 1, (x) => x);
  const tagText = !schnittDa ? "29. OKT 2026" : "29. – 31. OKT 2026";
  const apiOffen = s >= T.luecke1 - 0.1;
  const abfluss = s >= T.schnittstelle - 0.1;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden", opacity: k }}>
      <BauplanGrund s={s} ab={ab} />
      {apiOffen && <AbsoluteFill style={{ background: abfluss ? "radial-gradient(circle at 50% 62%, rgba(239,68,68,0.22) 0%, transparent 65%)" : "radial-gradient(circle at 50% 44%, rgba(239,68,68,0.14) 0%, transparent 60%)", pointerEvents: "none" }} />}
      {/* Titel innerhalb Safe-Area >= 140 px */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 140, fontFamily: TEXT_SCHRIFT, fontWeight: 900, fontSize: 34, letterSpacing: 4, color: apiOffen ? NOIR_ROT : NOIR_ORANGE }}>
        ZUGRIFF ÜBER WEBSITE-SCHNITTSTELLE
      </div>

      {/* Großer Datumszähler */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 205, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "24px 36px", borderRadius: 20, background: schnittDa ? "rgba(239,68,68,0.18)" : "rgba(255,138,31,0.1)", border: `4px solid ${schnittDa ? NOIR_ROT : NOIR_ORANGE}`, transform: `scale(${0.92 + 0.08 * okt31})` }}>
        <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 64, color: "#fff", letterSpacing: 2 }}>{tagText}</div>
        <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 44, color: NOIR_ROT, background: "rgba(0,0,0,0.6)", padding: "10px 20px", borderRadius: 12, border: `3px solid ${NOIR_ROT}` }}>
          19:35 → 03:23
        </div>
      </div>

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {schnittDa && (
          <>
            <line x1={540} y1={590} x2={540} y2={730} stroke={apiOffen ? NOIR_ROT : NOIR_ORANGE} strokeWidth={10} strokeDasharray="18 12" opacity={0.85} />
            <line x1={540} y1={910} x2={540} y2={1055} stroke={apiOffen ? NOIR_ROT : NOIR_ORANGE} strokeWidth={10} strokeDasharray="18 12" opacity={0.85} />
          </>
        )}

        {/* Unbekannte (erscheint bei T.unbekannte groß & hell → klarer Zustandswechsel >5%) */}
        {angriffDa && (
          <g transform={`translate(540 500) scale(${0.75 + 0.25 * angriff})`} opacity={c01(angriff * 2)}>
            <rect x={-290} y={-85} width={580} height={170} rx={26} fill="#7f1d1d" stroke={NOIR_ROT} strokeWidth={7} />
            <text y={18} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={58} fill="#fff" letterSpacing={3}>UNBEKANNTE</text>
          </g>
        )}

        {/* Schnittstelle (deutlicher Farbwechsel auf Vollrot bei T.luecke1) */}
        {schnittDa && (
          <g transform={`translate(540 820) scale(${0.88 + 0.12 * luecke})`} opacity={c01(okt31 * 2)}>
            <rect x={-390} y={-85} width={780} height={170} rx={22} fill={apiOffen ? "#991b1b" : "#121218"} stroke={apiOffen ? "#fca5a5" : NOIR_ORANGE} strokeWidth={7} />
            <text y={-10} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={48} fill="#fff" letterSpacing={2}>WEBSITE-SCHNITTSTELLE</text>
            <text y={48} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill={apiOffen ? "#fef08a" : NOIR_ORANGE}>
              {apiOffen ? "LÜCKE OFFEN!" : "API-VERBINDUNG"}
            </text>
          </g>
        )}

        {/* Kundendatenbank unten gestreckt bis y = 1345 (springt bei T.schnittstelle voll auf Rot) */}
        <g transform={`translate(540 1200) scale(${abfluss ? 0.94 + 0.06 * schnitt : 1})`}>
          <rect x={-430} y={-145} width={860} height={290} rx={26} fill={abfluss ? "#7f1d1d" : "#121218"} stroke={abfluss ? NOIR_ROT : NOIR_ORANGE} strokeWidth={8} />
          <text y={52} textAnchor="middle" fontFamily={ANTON_SCHRIFT} fontSize={60} fill="#fff" letterSpacing={3}>VERIVOX KUNDENDATEN</text>
          <text y={110} textAnchor="middle" fontFamily={TEXT_SCHRIFT} fontWeight={800} fontSize={36} fill={abfluss ? "#fef08a" : "#9ca3af"}>
            {abfluss ? "DATEN FLIESSEN AB!" : "KUNDENDATENBANK"}
          </text>
        </g>

        {schnittDa && [0, 1, 2, 3].map((i) => {
          const p = (paket * 3.5 + i * 0.25) % 1;
          const istUnten = i % 2 === 1;
          const y = apiOffen
            ? (istUnten ? mix(1050, 915, p) : mix(725, 595, p))
            : mix(595, 725, p);
          return <circle key={i} cx={540} cy={y} r={abfluss ? 22 : 16} fill={apiOffen ? NOIR_ROT : NOIR_ORANGE} />;
        })}
      </svg>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1085, display: "flex", justifyContent: "center" }}>
        <VerivoxLogo breite={240} rand={abfluss ? NOIR_ROT : NOIR_ORANGE} />
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 4. VERIVOX WIKI + WARN-E-MAIL (18.45 – 21.76 s): Kein Abschneiden, kein Weißblitz ───────────── */
export const VerivoxWikiSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.35);
  const mailAb = T.email1 - 0.65;
  const mailDa = s >= mailAb;
  const mailK = ausholen(s, mailAb, 0.45);
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 45, right: 45, top: 120, display: "flex", alignItems: "center", gap: 16, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 38, color: "#f4f1ea", opacity: k }}>
        <div style={{ width: 14, height: 48, borderRadius: 4, background: NOIR_ORANGE }} />
        de.wikipedia.org · Verivox (Heidelberg)
      </div>
      {/* Vollständige Seitenbreite 990px (kein rechter Anschnitt) + leichte Abblendung gegen Weißblitz */}
      <div style={{ position: "absolute", left: 45, top: 205, width: 990, height: 1110, borderRadius: 24, overflow: "hidden", background: "#e8eaed", opacity: mailDa ? 0.3 : k, boxShadow: `0 30px 100px rgba(0,0,0,0.9), 0 0 0 4px ${NOIR_ORANGE}66` }}>
        <Img src={staticFile(`${R}/verivox-wiki.png`)} style={{ position: "absolute", left: 0, top: -430, width: 990, height: 1760, filter: "brightness(0.92) contrast(1.04)" }} />
        <div style={{ position: "absolute", left: 60, top: 585, width: 690, height: 72, border: `6px solid ${NOIR_ORANGE}`, borderRadius: 12, background: "rgba(255,138,31,0.16)" }} />
      </div>

      {/* Große zentrale Warn-E-Mail (> 1,2 s klar lesbar) */}
      {mailDa && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(540 730) scale(${0.78 + 0.28 * c01(mailK)})`} opacity={c01(mailK * 2)}>
            <Brief
              s={s}
              absender="VERIVOX · WARN-E-MAIL"
              z={{ auf: mailAb, oeffnen: mailAb + 0.25 }}
              zeilen={[
                { text: "SICHERHEITSHINWEIS", farbe: NOIR_ROT },
                { text: "Unbefugter Datenzugriff", markieren: mailAb + 0.45 },
              ]}
            />
          </g>
        </svg>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 5. DATENABFLUSS (21.76 – 24.85 s): Hell & kontrastreich ───────────── */
export const DatenListeSzene: React.FC<{ s: number; ab: number }> = ({ s }) => {
  const felder = [
    { titel: "KLARNAMEN", wert: "Max Mustermann", ab: T.namen - 0.1 },
    { titel: "ANSCHRIFTEN", wert: "Hauptstraße 14, Heidelberg", ab: T.anschriften - 0.1 },
    { titel: "E-MAIL-ADRESSEN", wert: "max.muster@beispiel.de", ab: T.emails - 0.1 },
    { titel: "TELEFONNUMMERN", wert: "+49 170 •••• ••89", ab: T.telefon - 0.1 },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 55, right: 55, top: 125, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <VerivoxLogo breite={250} rand={NOIR_ROT} />
        <div style={{ padding: "12px 24px", borderRadius: 12, background: NOIR_ROT, fontFamily: ANTON_SCHRIFT, fontSize: 40, color: "#fff", letterSpacing: 2 }}>
          ABGEFLOSSEN
        </div>
      </div>
      <div style={{ position: "absolute", left: 55, right: 55, top: 280, display: "flex", flexDirection: "column", gap: 32 }}>
        {felder.map((feld) => {
          const da = s >= feld.ab;
          const k = Math.min(1.04, schwung(s, feld.ab));
          return (
            <div
              key={feld.titel}
              style={{
                padding: "48px 40px",
                borderRadius: 24,
                background: da ? "#1c1c29" : "#111118",
                border: `5px solid ${da ? NOIR_ORANGE : "#2b2b3a"}`,
                opacity: da ? c01(k * 2) : 0.42,
                transform: `translateX(${da ? (1 - k) * 40 : 0}px) scale(${da ? 1 : 0.98})`,
                boxShadow: da ? "0 20px 50px rgba(0,0,0,0.7)" : "none",
              }}
            >
              <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 48, color: da ? NOIR_ORANGE : "#9ca3af", letterSpacing: 2 }}>{feld.titel}</div>
              <div style={{ marginTop: 12, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 46, color: da ? "#ffffff" : "#6b7280" }}>
                {da ? feld.wert : "betroffener Datensatz …"}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 6. PASSWÖRTER NICHT BETROFFEN (27.65 – 30.70 s): Klarer Statuswechsel + volle Höhe bis y ~ 1320 ───────────── */
export const PasswortSchutzSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = Math.min(1.06, schwung(s, ab));
  const sicherDa = s >= T.nichtBetroffen - 0.15;
  const sicher = ausholen(s, T.nichtBetroffen - 0.15, 0.45);
  const glanz = lauf(s, ab, T.undHier, -300, 950, SANFT);
  const schlossPuls = 1 + 0.04 * Math.sin(s * 6);
  const akzent = sicherDa ? NOIR_GRUEN : NOIR_ORANGE;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 55, right: 55, top: 155, display: "flex", flexDirection: "column", alignItems: "center", gap: 44, transform: `scale(${0.88 + 0.12 * k})` }}>
        <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 70, color: "#fff", letterSpacing: 2, textAlign: "center" }}>
          ZUGANGSDATEN &amp; PASSWÖRTER
        </div>
        <div style={{ position: "relative", width: 920, padding: "110px 46px", borderRadius: 34, background: sicherDa ? "linear-gradient(160deg, #0e2418 0%, #07130c 100%)" : "linear-gradient(160deg, #1d1710 0%, #0d0b08 100%)", border: `6px solid ${akzent}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 46, overflow: "hidden", boxShadow: `0 0 90px ${akzent}33` }}>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: glanz, width: 140, background: "rgba(255,255,255,0.08)", transform: "skewX(-20deg)" }} />
          <svg width={280} height={280} viewBox="0 0 120 120" style={{ transform: `scale(${schlossPuls})` }}>
            <path d="M34 52 V36 a26 26 0 0 1 52 0 V52" fill="none" stroke={akzent} strokeWidth={12} strokeLinecap="round" />
            <rect x={20} y={52} width={80} height={58} rx={14} fill={sicherDa ? "#14532d" : "#431407"} stroke={akzent} strokeWidth={7} />
            <circle cx={60} cy={80} r={11} fill={akzent} />
          </svg>
          <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 68, letterSpacing: 14, color: sicherDa ? "#86efac" : "#fed7aa" }}>••••••••••••</div>
          <div style={{ padding: "22px 50px", borderRadius: 18, background: akzent, fontFamily: ANTON_SCHRIFT, fontSize: 64, color: "#09090c", letterSpacing: 3, transform: `scale(${sicherDa ? 0.84 + 0.16 * sicher : 0.96})`, boxShadow: `0 12px 36px ${akzent}55` }}>
            {sicherDa ? "NICHT BETROFFEN ✓" : "TRESOR VERSCHLÜSSELT …"}
          </div>
          <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, color: "#d1d5db" }}>
            {sicherDa ? "Login-Daten blieben beim Anbieter geschützt" : "Prüfung der Benutzerkonten"}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 6B. WENDEPUNKT HEIKEL (30.70 – 32.32 s): Kein abgeschnittener Hut! ───────────── */
export const HeikelSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const z = lauf(s, ab, T.iban3 - 0.2, 1.0, 1.1, SANFT);
  const tK = ausholen(s, ab + 0.15, 0.45);
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 42%" }}>
        <Img src={staticFile("posen/a-2-nachdenklich-kinn-halten.jpg")} style={{ width: 1080, height: 1080, objectFit: "cover", position: "absolute", top: 240, left: 0 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, transparent 35%, rgba(0,0,0,0.75) 85%)" }} />
      <div style={{ position: "absolute", left: 55, right: 55, top: 155, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 84, color: NOIR_ORANGE, letterSpacing: 3, WebkitTextStroke: "8px #000", paintOrder: "stroke fill", transform: `scale(${0.84 + 0.16 * tK})` }}>
        JETZT WIRD ES HEIKEL
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 7A. ÜBERWEISUNG BLOCKIERT (32.32 – 36.36 s): Im Noir-Farbsystem (Orange/Grün/Silber) ───────────── */
export const UeberweisungBlockiertSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = Math.min(1.05, schwung(s, ab));
  const blockK = ausholen(s, T.ueberweisen - 0.15, 0.45);
  const tanK = ausholen(s, T.bankzugang - 0.1, 0.45);
  const schloss = s >= T.ueberweisen - 0.15;
  const tanDa = s >= T.bankzugang - 0.1;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 55, right: 55, top: 140, display: "flex", flexDirection: "column", gap: 36, transform: `scale(${0.88 + 0.12 * k})` }}>
        {/* Obere Hälfte: Bank-Überweisungsmaske (klare Farbumkehr bei BLOCKIERT) */}
        <div style={{ position: "relative", padding: "46px 40px", borderRadius: 28, background: schloss ? "#0d1f16" : "#1a1410", border: `6px solid ${schloss ? NOIR_GRUEN : NOIR_ORANGE}`, boxShadow: schloss ? `0 30px 90px ${NOIR_GRUEN}33` : "0 30px 90px rgba(0,0,0,0.8)" }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 60, color: "#fff", letterSpacing: 2 }}>ONLINE-ÜBERWEISUNG</div>
          <div style={{ marginTop: 24, padding: "22px 26px", borderRadius: 16, background: "#090c14", border: "3px solid #2b3448" }}>
            <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 28, color: "#94a3b8" }}>EMPFÄNGER-IBAN</div>
            <div style={{ marginTop: 8, fontFamily: ZAHLEN_SCHRIFT, fontSize: 44, color: NOIR_ORANGE, letterSpacing: 3 }}>DE89 3704 •••• 4821</div>
          </div>
          <div style={{ marginTop: 20, padding: "22px 26px", borderRadius: 16, background: "#090c14", border: "3px solid #2b3448", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 30, color: "#94a3b8" }}>BETRAG</div>
            <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 52, color: "#fff" }}>349,00 €</div>
          </div>
          <div style={{ marginTop: 26, padding: "26px", borderRadius: 18, background: schloss ? NOIR_GRUEN : NOIR_ORANGE, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 56, color: "#052e16", transform: `scale(${schloss ? 0.86 + 0.14 * blockK : 1})` }}>
            {schloss ? "ÜBERWEISUNG BLOCKIERT 🔒" : "ÜBERWEISEN →"}
          </div>
        </div>

        {/* Untere Hälfte (springt bei T.bankzugang hell & deutlich in Noir-Grün auf) */}
        <div style={{ padding: "54px 40px", borderRadius: 28, background: tanDa ? "#112b1d" : "#0d1014", border: `6px solid ${tanDa ? NOIR_GRUEN : "#262a33"}`, display: "flex", alignItems: "center", gap: 34, opacity: tanDa ? 1 : 0.35, transform: `scale(${tanDa ? 0.88 + 0.12 * tanK : 0.94})`, boxShadow: tanDa ? `0 0 80px ${NOIR_GRUEN}44` : "none" }}>
          <svg width={185} height={210} viewBox="0 0 120 140">
            <path d="M60 12 L106 30 V68 C106 98 84 120 60 130 C36 120 14 98 14 68 V30 Z" fill={tanDa ? "#14532d" : "#1f2937"} stroke={tanDa ? NOIR_GRUEN : SILBER_SCHUTZ} strokeWidth={7} />
            <path d="M44 64 V52 a16 16 0 0 1 32 0 V64" fill="none" stroke={tanDa ? NOIR_GRUEN : SILBER_SCHUTZ} strokeWidth={8} strokeLinecap="round" />
            <rect x={36} y={64} width={48} height={36} rx={8} fill={tanDa ? NOIR_GRUEN : SILBER_SCHUTZ} />
          </svg>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 52, color: tanDa ? NOIR_GRUEN : SILBER_SCHUTZ, letterSpacing: 2 }}>
              {tanDa ? "BANK-ZUGANG + TAN FEHLEN!" : "TAN-SCHUTZWALL"}
            </div>
            <div style={{ marginTop: 10, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, color: "#e2e8f0" }}>
              Mit IBAN allein geht nichts raus
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 7B-1. 3 DATEN REICHEN (36.36 – 39.80 s): Schlüssel füllen unteres Lastschrift-Formular ───────────── */
export const DreiDatenSchluesselSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = rein(s, ab, 0.35);
  const daten = [
    { label: "NAME", sub: "Max Mustermann", ab: T.name2 - 0.1 },
    { label: "ADRESSE", sub: "Hauptstraße 14", ab: T.adresse - 0.1 },
    { label: "IBAN", sub: "DE89 3704 •••• 4821", ab: T.iban4 - 0.1 },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden", opacity: k }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 55, right: 55, top: 145, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 60, color: NOIR_ROT, letterSpacing: 2, textAlign: "center" }}>
          DIESE 3 DATEN REICHEN!
        </div>
        {daten.map((d) => {
          const da = s >= d.ab;
          const dk = Math.min(1.06, schwung(s, d.ab));
          return (
            <div key={d.label} style={{ padding: "26px 34px", borderRadius: 20, background: da ? "#290e13" : "#14141b", border: `4px solid ${da ? NOIR_ORANGE : "#282834"}`, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: da ? 1 : 0.25, transform: `scale(${da ? 0.86 + 0.14 * dk : 0.95})` }}>
              <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 48, color: "#fff" }}>{d.label}</div>
              <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, color: NOIR_ORANGE }}>{da ? d.sub : "•••"}</div>
            </div>
          );
        })}

        {/* Unteres Bestell-/Lastschriftformular füllt sich live bis y ~ 1320 */}
        <div style={{ marginTop: 10, padding: "36px 38px", borderRadius: 26, background: PAPIER, border: `6px solid ${NOIR_ROT}`, boxShadow: "0 30px 90px rgba(0,0,0,0.8)" }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 46, color: "#18181f", letterSpacing: 2 }}>
            BESTELL- &amp; SEPA-FORMULAR
          </div>
          <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 14, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, color: "#18181f" }}>
            <div>Kunde: <span style={{ color: s >= T.name2 - 0.1 ? "#b91c1c" : "#9ca3af" }}>{s >= T.name2 - 0.1 ? "Max Mustermann ✓" : "…"}</span></div>
            <div>Adresse: <span style={{ color: s >= T.adresse - 0.1 ? "#b91c1c" : "#9ca3af" }}>{s >= T.adresse - 0.1 ? "Hauptstraße 14 ✓" : "…"}</span></div>
            <div>IBAN: <span style={{ color: s >= T.iban4 - 0.1 ? "#b91c1c" : "#9ca3af" }}>{s >= T.iban4 - 0.1 ? "DE89 3704 •••• 4821 ✓" : "…"}</span></div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 7B-2. LASTSCHRIFT & RECHNUNG (39.80 – 42.80 s): Zwei volle Motive bis y ~ 1320 ───────────── */
export const LastschriftUndRechnungSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const schleuseK = ausholen(s, ab, 0.45);
  const rechnungK = ausholen(s, T.rechnung - 0.25, 0.45);
  const rechnungDa = s >= T.rechnung - 0.25;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 55, right: 55, top: 145, display: "flex", flexDirection: "column", gap: 40 }}>
        {/* Oberes Motiv: Falsche SEPA-Lastschrift */}
        <div style={{ padding: "64px 44px", borderRadius: 28, background: "#260b0f", border: `6px solid ${NOIR_ROT}`, boxShadow: `0 0 80px ${NOIR_ROT}33`, transform: `scale(${0.86 + 0.14 * schleuseK})` }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 66, color: NOIR_ROT, letterSpacing: 2 }}>1. FALSCHE LASTSCHRIFT</div>
          <div style={{ marginTop: 14, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 40, color: "#f8fafc" }}>
            Geld direkt vom Konto eingezogen
          </div>
          <div style={{ marginTop: 32, padding: "26px 32px", borderRadius: 16, background: "#120709", fontFamily: ZAHLEN_SCHRIFT, fontSize: 54, color: NOIR_ROT, border: `4px solid ${NOIR_ROT}`, display: "flex", justifyContent: "space-between" }}>
            <span>SEPA-EINZUG</span>
            <span>−349,00 €</span>
          </div>
        </div>

        {/* Unteres Motiv: Paket / Kauf auf Rechnung */}
        <div style={{ padding: "76px 44px", borderRadius: 28, background: rechnungDa ? "#261608" : "#111116", border: `6px solid ${rechnungDa ? NOIR_ORANGE : "#282832"}`, opacity: rechnungDa ? 1 : 0.35, transform: `scale(${rechnungDa ? 0.86 + 0.14 * rechnungK : 0.96})`, display: "flex", alignItems: "center", gap: 32 }}>
          <svg width={190} height={190} viewBox="0 0 120 120">
            <rect x={16} y={32} width={88} height={72} rx={10} fill="#b45309" stroke="#f59e0b" strokeWidth={5} />
            <path d="M16 54 H104 M60 32 V104" stroke="#fde68a" strokeWidth={6} />
            <rect x={30} y={14} width={60} height={24} rx={4} fill="#f3efe6" />
          </svg>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 60, color: NOIR_ORANGE, letterSpacing: 2 }}>2. KAUF AUF RECHNUNG</div>
            <div style={{ marginTop: 12, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 36, color: "#f8fafc" }}>
              Bestellung im Shop auf deinen Namen
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 8. ABBUCHUNG (47.45 – 49.38 s) ───────────── */
export const AbbuchungSzene: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
    <RauerGrund />
    <div style={{ position: "absolute", left: 60, right: 60, top: 155, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 76, color: NOIR_ROT, letterSpacing: 2 }}>
      GELD WIRD ABGEBUCHT
    </div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(540 870) scale(1.1)">
        <Kontoauszug s={s} ab={0} lastschriftAb={T.geldAb - 0.2} stempelAb={T.abgebucht} stempelText="ABGEBUCHT" stempelFarbe={NOIR_ROT} />
      </g>
    </svg>
  </AbsoluteFill>
);

/* ───────────── 9. ERMITTLUNGSSTAND (49.38 – 59.36 s): 4 vollflächige Szenen ohne angeschnittene Boxen ───────────── */
export const ErmittlungsStandSzene: React.FC<{ s: number; ab: number }> = ({ s }) => {
  const phase =
    s < T.missbrauch - 0.1 ? 0 : s < T.geschlossen - 0.2 ? 1 : s < T.anzeige - 0.1 ? 2 : 3;

  if (phase === 0) {
    const k = Math.min(1.06, schwung(s, T.wieViele));
    const offenDa = s >= T.offen - 0.25;
    const oK = ausholen(s, T.offen - 0.25, 0.45);
    return (
      <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
        <RauerGrund />
        <div style={{ position: "absolute", left: 60, right: 60, top: 165, display: "flex", flexDirection: "column", alignItems: "center", gap: 52, transform: `scale(${0.86 + 0.14 * k})` }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 68, color: "#fff", letterSpacing: 2 }}>WIE VIELE BETROFFENE?</div>
          <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 440, lineHeight: 0.85, color: NOIR_ORANGE, textShadow: `0 0 90px ${NOIR_ORANGE}66` }}>?</div>
          <div style={{ width: "100%", padding: "50px 38px", borderRadius: 26, background: offenDa ? NOIR_ORANGE : "#191512", border: `5px solid ${NOIR_ORANGE}`, textAlign: "center", opacity: offenDa ? c01(oK * 2) : 0.65, transform: `scale(${offenDa ? 0.86 + 0.14 * oK : 0.96})`, boxShadow: offenDa ? `0 20px 60px ${NOIR_ORANGE}44` : "none" }}>
            <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 68, color: offenDa ? "#09090c" : NOIR_ORANGE }}>
              {offenDa ? "ZAHL OFFEN" : "KEINE KONKRETE ZAHL …"}
            </div>
            <div style={{ marginTop: 10, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 36, color: offenDa ? "#18181f" : "#d1d5db" }}>
              Verivox nennt keine genaue Kundenzahl
            </div>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (phase === 1) {
    const k = Math.min(1.06, schwung(s, T.missbrauch - 0.1));
    const bestaetigt = s >= T.bislangNicht - 0.25;
    const gK = ausholen(s, T.bislangNicht - 0.25, 0.45);
    const scanPos = lauf(s, T.missbrauch - 0.1, T.geschlossen - 0.2, 0, 100, SANFT);
    const akzent = bestaetigt ? NOIR_GRUEN : NOIR_ORANGE;
    return (
      <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
        <RauerGrund />
        <div style={{ position: "absolute", left: 60, right: 60, top: 160, display: "flex", flexDirection: "column", alignItems: "center", gap: 46, transform: `scale(${0.86 + 0.14 * k})` }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 64, color: "#fff", letterSpacing: 2 }}>HINWEISE AUF MISSBRAUCH?</div>
          <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 410, lineHeight: 0.85, color: akzent, textShadow: `0 0 90px ${akzent}55` }}>
            {bestaetigt ? "0" : "…"}
          </div>
          <div style={{ width: "100%", padding: "48px 38px", borderRadius: 26, background: bestaetigt ? "#0d1f16" : "#1c140d", border: `5px solid ${akzent}`, textAlign: "center", transform: `scale(${bestaetigt ? 0.86 + 0.14 * gK : 0.96})` }}>
            <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 58, color: akzent }}>
              {bestaetigt ? "BISLANG KEINE HINWEISE ✓" : "SUCHE IN DATENBANKEN …"}
            </div>
            <div style={{ marginTop: 10, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 34, color: bestaetigt ? "#d1fae5" : "#fed7aa" }}>
              {bestaetigt ? "Stand laut Verivox · laufende Prüfung" : "Abgleich bekannter Handels- & Leak-Plattformen"}
            </div>
            <div style={{ marginTop: 26, height: 18, borderRadius: 9, background: "#090a0d", overflow: "hidden", border: `2px solid ${akzent}66` }}>
              <div style={{ width: `${bestaetigt ? 100 : Math.max(18, scanPos)}%`, height: "100%", background: akzent }} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (phase === 2) {
    const k = ausholen(s, T.geschlossen - 0.2, 0.45);
    return (
      <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
        <BauplanGrund s={s} ab={T.geschlossen - 0.2} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 180, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 900, fontSize: 40, letterSpacing: 4, color: NOIR_GRUEN }}>
          WEBSITE-SCHNITTSTELLE
        </div>
        <div style={{ position: "absolute", left: 60, right: 60, top: 340, display: "flex", flexDirection: "column", alignItems: "center", gap: 48, transform: `scale(${0.82 + 0.18 * k})` }}>
          <svg width={320} height={320} viewBox="0 0 120 120">
            <path d="M34 52 V36 a26 26 0 0 1 52 0 V52" fill="none" stroke={NOIR_GRUEN} strokeWidth={12} strokeLinecap="round" />
            <rect x={20} y={52} width={80} height={58} rx={14} fill="#14532d" stroke={NOIR_GRUEN} strokeWidth={7} />
            <path d="M44 82 l12 12 l22 -24" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ padding: "28px 54px", borderRadius: 20, background: NOIR_GRUEN, fontFamily: ANTON_SCHRIFT, fontSize: 74, color: "#052e16", letterSpacing: 3 }}>
            LÜCKE GESCHLOSSEN ✓
          </div>
          <div style={{ padding: "26px 40px", borderRadius: 20, background: "#0d1f16", border: `4px solid ${NOIR_GRUEN}`, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 36, color: "#d1fae5" }}>
            Sicherheitslücke am 31. Oktober gestopft
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Phase 3: Hohes 9:16 Dossier ohne schmale 16:9-Pappmappe (keine schwarzen Lücken)
  const dossK = Math.min(1.04, schwung(s, T.anzeige - 0.1));
  const schwK = rein(s, T.staatsanwaltschaft, 0.35);
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 60, right: 60, top: 155, height: 1165, borderRadius: 26, background: PAPIER, border: `8px solid #c9a86a`, padding: "48px 46px", display: "flex", flexDirection: "column", justifyContent: "space-between", boxShadow: "0 40px 120px rgba(0,0,0,0.9)", transform: `scale(${0.9 + 0.1 * dossK})` }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: ZAHLEN_SCHRIFT, fontSize: 30, color: "#78350f", borderBottom: "3px solid #d6cbb5", paddingBottom: 16 }}>
            <span>AKTE ST.A. HEIDELBERG</span>
            <span>STRAFVERFAHREN</span>
          </div>
          <div style={{ marginTop: 28, fontFamily: ANTON_SCHRIFT, fontSize: 64, lineHeight: 1.04, color: "#111827", letterSpacing: 1 }}>
            STRAFANZEIGE WEGEN DATENDIEBSTAHL
          </div>
          <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 22 }}>
            {[
              { label: "TATZEIT", wert: "29. – 31. Oktober 2026" },
              { label: "TATORT", wert: "Verivox-Schnittstelle · Heidelberg" },
              { label: "BESCHULDIGTE", wert: "Unbekannt", schwaerzen: true },
              { label: "BEHÖRDE", wert: "Datenschutzbeauftragter informiert" },
            ].map((z) => (
              <div key={z.label} style={{ padding: "20px 24px", borderRadius: 14, background: "#e7e0cf", borderLeft: `8px solid ${NOIR_ORANGE}` }}>
                <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 26, color: "#6b5d43" }}>{z.label}</div>
                <div style={{ position: "relative", marginTop: 6, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 38, color: "#111827", display: "inline-block" }}>
                  {z.wert}
                  {z.schwaerzen && schwK > 0 && (
                    <div style={{ position: "absolute", left: -4, top: 4, bottom: 4, width: `${schwK * 105}%`, background: "#09090c", borderRadius: 4 }} />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "relative", height: 170, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {s >= T.staatsanwaltschaft && (
            <svg width={760} height={220} viewBox="-380 -110 760 220" style={{ overflow: "visible" }}>
              <Stempel s={s} ab={T.staatsanwaltschaft} text="ERSTATTET" farbe={NOIR_ROT} dreh={-8} breite={620} />
            </svg>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 10. PHISHING-HANDY (61.85 – 64.20 s): Groß, hell & kontrastreich lesbar ───────────── */
export const PhishingHandySzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const k = Math.min(1.05, schwung(s, ab));
  const warn = s >= T.phishing - 0.1;
  const warnK = ausholen(s, T.phishing - 0.1, 0.45);
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 60, top: 105, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 32, letterSpacing: 4, color: "rgba(255,255,255,0.7)", border: "1.5px solid rgba(255,255,255,0.35)", padding: "4px 12px", borderRadius: 4 }}>
        NACHGESTELLT
      </div>
      {/* Klare Smartphone-Karte mit großem, weißem Text >= 38 px */}
      <div style={{ position: "absolute", left: 130, right: 130, top: 195, height: 1110, borderRadius: 56, background: "#111827", border: `10px solid ${warn ? NOIR_ROT : "#374151"}`, padding: "46px 42px", display: "flex", flexDirection: "column", gap: 28, boxShadow: `0 40px 120px rgba(0,0,0,0.9), 0 0 80px ${warn ? NOIR_ROT : NOIR_ORANGE}33`, transform: `scale(${0.88 + 0.12 * k})` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "3px solid #374151", paddingBottom: 20 }}>
          <div>
            <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 52, color: "#fff" }}>BANK-SICHERHEIT</div>
            <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 30, color: NOIR_ORANGE }}>Echte Kundendaten im Text!</div>
          </div>
          {warn && (
            <div style={{ padding: "12px 24px", borderRadius: 14, background: NOIR_ROT, fontFamily: ANTON_SCHRIFT, fontSize: 44, color: "#fff", transform: `scale(${0.84 + 0.16 * warnK})` }}>
              PHISHING!
            </div>
          )}
        </div>

        <div style={{ padding: "30px 32px", borderRadius: 22, background: "#1f2937", border: "3px solid #4b5563", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 38, color: "#ffffff", lineHeight: 1.35 }}>
          „Hallo <span style={{ color: NOIR_ORANGE }}>Max Mustermann</span>, Ihre IBAN DE89… war vom Verivox-Leck betroffen.“
        </div>

        <div style={{ padding: "30px 32px", borderRadius: 22, background: warn ? "#450a0a" : "#1f2937", border: `4px solid ${warn ? NOIR_ROT : "#4b5563"}`, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 38, color: "#ffffff", lineHeight: 1.35 }}>
          „Bestätigen Sie Ihr Konto jetzt per <span style={{ color: warn ? "#fecaca" : NOIR_ORANGE, textDecoration: warn ? "line-through" : "none" }}>TAN-Link</span>!“
        </div>

        {warn && (
          <div style={{ marginTop: "auto", padding: "24px", borderRadius: 18, background: NOIR_ROT, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 54, color: "#fff", letterSpacing: 2, transform: `scale(${0.86 + 0.14 * warnK})` }}>
            GEFÄLSCHTE BANK-MAIL!
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 11. KONTO PRÜFEN (64.20 – 69.10 s): Vollfokus Makro-Kontoauszug + Lupe (kein FigurStill) ───────────── */
export const KontoPruefenSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const treffer = s >= T.lastschrift2 - 0.1;
  const zoom = treffer ? 1.12 : 1.06;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 55, right: 55, top: 155, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 66, color: "#fff", letterSpacing: 2 }}>
        {treffer ? <span style={{ color: NOIR_ROT }}>UNBEKANNTE LASTSCHRIFT!</span> : <>KONTOAUSZÜGE <span style={{ color: NOIR_ORANGE }}>PRÜFEN</span></>}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 810) scale(${zoom})`}>
          <Kontoauszug
            s={s}
            ab={ab - 0.1}
            lastschriftAb={T.pruefe}
            lupeAb={T.kontoauszuege - 0.2}
            stempelAb={T.lastschrift2}
            stempelText="FREMD!"
            stempelFarbe={NOIR_ROT}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ───────────── 12. RETTUNG (75.70 – 79.24 s) ───────────── */
export const RettungSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const zahlK = ausholen(s, T.dreizehnMonate - 0.15, 0.5);
  const subK = nachziehen(schwung, s, T.dreizehnMonate - 0.15, 0.1);
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 60, right: 60, top: 145, textAlign: "center", transform: `scale(${0.82 + 0.18 * zahlK})` }}>
        <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 160, lineHeight: 0.9, color: NOIR_GRUEN, textShadow: `0 0 50px ${NOIR_GRUEN}66` }}>
          13 MONATE
        </div>
        <div style={{ marginTop: 10, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 38, color: "#e5e7eb", transform: `translateY(${(1 - Math.min(1, subK)) * 18}px)`, opacity: c01(subK * 2) }}>
          Ohne Erlaubnis · sofort der Bank melden
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(540 945) scale(1.06)">
          <Kontoauszug
            s={s}
            ab={ab - 0.1}
            lastschriftAb={ab - 0.1}
            stempelAb={T.zurueck2 - 0.2}
            stempelText="ZURÜCKGEHOLT"
            stempelFarbe={NOIR_GRUEN}
            gerettet
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ───────────── 13. SCHLUSSREGEL (79.24 – 82.52 s): Phishing-Mail mit durchgestrichenem Link + TAN-Schild ───────────── */
export const SchlussRegelSzene: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const figK = Math.min(1.05, schwung(s, ab));
  const linkK = ausholen(s, T.links - 0.1, 0.45);
  const tanK = ausholen(s, T.niemalsTan - 0.15, 0.45);
  const tanDa = s >= T.niemalsTan - 0.15;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 26% 65%, rgba(255,138,31,0.22) 0%, transparent 55%)" }} />
      {/* Figur links unten */}
      <Img
        src={staticFile(`${R}/frei-zeigt.png`)}
        style={{ position: "absolute", left: -40, top: 650, height: 730, opacity: c01(figK * 2), transform: `scale(${0.9 + 0.1 * figK})`, filter: "drop-shadow(12px -4px 26px rgba(255,138,31,0.35))" }}
      />
      {/* Phishing-Mail mit durchgestrichenem Link oben/rechts (sofort ab Szenenstart gefüllt) */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 145, display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ padding: "34px 38px", borderRadius: 24, background: "#2b0d10", border: `5px solid ${NOIR_ROT}`, transform: `scale(${0.86 + 0.14 * linkK})`, boxShadow: "0 20px 60px rgba(0,0,0,0.8)" }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 56, color: "#fff", letterSpacing: 2 }}>
            LINKS IN MAILS? <span style={{ color: NOIR_ROT }}>NIE KLICKEN!</span>
          </div>
          <div style={{ marginTop: 14, padding: "14px 22px", borderRadius: 12, background: "#140709", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 32, color: "#fca5a5", textDecoration: "line-through" }}>
            https://verivox-konto-pruefen.fake/login
          </div>
        </div>
        <div style={{ marginLeft: 320, padding: "36px 36px", borderRadius: 24, background: tanDa ? "#0d1f16" : "#12151c", border: `5px solid ${tanDa ? NOIR_GRUEN : "#2c3442"}`, transform: `scale(${tanDa ? 0.86 + 0.14 * tanK : 0.96})`, opacity: tanDa ? 1 : 0.55, boxShadow: "0 20px 60px rgba(0,0,0,0.8)" }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 56, color: tanDa ? NOIR_GRUEN : "#cbd5e1", letterSpacing: 2 }}>
            NIEMALS TAN HERGEBEN!
          </div>
          <div style={{ marginTop: 8, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 32, color: "#d1fae5" }}>
            Auch bei echten Daten in der Mail
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── BELEGE (Finanztip & BGB §§ 675x / 676b) ───────────── */
export const BelegAusschnitt: React.FC<{
  s: number;
  ab: number;
  bild: string;
  oben: number;
  von?: number;
  bis?: number;
  quelle: string;
  kopf?: number;
  xVersatz?: number;
  zoomFaktor?: number;
  fokus?: [y0: number, y1: number];
  fokusAb?: number;
  badge?: { ab: number; text: string; farbe?: string };
}> = ({ s, ab, bild, oben, von, bis = 1765, quelle, kopf, xVersatz = 0, zoomFaktor = 0.92, fokus, fokusAb, badge }) => {
  const k = rein(s, ab, 0.35);
  const KOPF = kopf ? Math.round(kopf * 0.85) : 0;
  const RAND_O = 24;
  const maxCard = badge ? 860 : 1100;
  const hoehe = Math.min(maxCard - (kopf ? KOPF + 16 : 0), (bis - oben) * zoomFaktor + RAND_O);
  const BLOCK = Math.max(205, 730 - ((kopf ? KOPF + 16 : 0) + hoehe) / 2);
  const TOP = BLOCK + (kopf ? KOPF + 16 : 0);
  const y0 = von ?? oben;
  const zeile = mix(y0, oben, lauf(s, ab + 0.25, ab + 1.4, 0, 1, SANFT));
  const zoom = 1.0 + lauf(s, ab, ab + 4.5, 0, 0.03, SANFT);
  const badgeK = badge ? ausholen(s, badge.ab, 0.4) : 0;
  const fAb = fokusAb ?? ab + 0.65;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060608", overflow: "hidden" }}>
      <RauerGrund />
      <div style={{ position: "absolute", left: 45, right: 45, top: BLOCK - 82 - (1 - k) * 16, display: "flex", alignItems: "center", gap: 16, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 36, color: "#f4f1ea", opacity: k }}>
        <div style={{ width: 12, height: 46, borderRadius: 4, background: NOIR_ORANGE }} />
        {quelle}
      </div>
      <div style={{ position: "absolute", left: 45, top: TOP + (1 - k) * 35, width: 990, height: hoehe, overflow: "hidden", borderRadius: 20, boxShadow: `0 40px 120px rgba(0,0,0,0.9), 0 0 0 3px rgba(255,138,31,0.45)`, transform: `scale(${zoom})`, transformOrigin: "50% 50%", opacity: k, background: "#fff" }}>
        <Img src={staticFile(bild)} style={{ position: "absolute", left: (990 - 1080 * zoomFaktor) / 2 + xVersatz, top: RAND_O - zeile * zoomFaktor, width: 1080 * zoomFaktor, height: 1920 * zoomFaktor }} />
        {fokus && (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: Math.max(0, RAND_O + (fokus[0] - zeile) * zoomFaktor - 12), background: "rgba(5,5,6,0.44)", opacity: rein(s, fAb, 0.35) }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: RAND_O + (fokus[1] - zeile) * zoomFaktor + 12, bottom: 0, background: "rgba(5,5,6,0.44)", opacity: rein(s, fAb, 0.35) }} />
          </>
        )}
      </div>
      {kopf && (
        <div style={{ position: "absolute", left: 45, top: BLOCK + (1 - k) * 35, width: 990, height: KOPF, overflow: "hidden", borderRadius: 20, opacity: k, background: "#fff", boxShadow: "0 20px 60px rgba(0,0,0,0.8)" }}>
          <Img src={staticFile(bild)} style={{ position: "absolute", left: 45, top: -70, width: 900, height: 1600 }} />
        </div>
      )}
      {badge && s >= badge.ab && (
        <div style={{ position: "absolute", left: 55, right: 55, top: TOP + hoehe + 46, display: "flex", justifyContent: "center", opacity: c01(badgeK * 2), transform: `scale(${0.82 + 0.18 * badgeK})` }}>
          <div style={{ padding: "16px 38px", borderRadius: 16, background: badge.farbe ?? NOIR_ORANGE, fontFamily: ANTON_SCHRIFT, fontSize: 48, letterSpacing: 2, color: "#0a0a0c", boxShadow: "0 16px 40px rgba(0,0,0,0.8)" }}>
            {badge.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── GENAU EIN COVER (100% freie −349,00 € Zeile, heller Kopf, 1 Signalfarbe Orange) ───────────── */
export const CoverVerivox: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#050507", overflow: "hidden" }}>
    <RauerGrund />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 72% 66%, rgba(255,138,31,0.28) 0%, transparent 56%)" }} />
    {/* Kontoauszug oben-links, Lastschrift-Zeile und −349,00 € vollständig unbedeckt */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(445 875) rotate(-3) scale(0.84)">
        <Kontoauszug s={5} ab={0} lastschriftAb={0} signalfarbe={NOIR_ORANGE} hellKopf />
      </g>
    </svg>
    {/* Figur rechts unten bündig bis über den unteren Rand ohne angeschnittene Hand */}
    <Img
      src={staticFile(`${R}/frei-zeigt.png`)}
      style={{ position: "absolute", right: 0, top: 1185, height: 745, filter: "drop-shadow(-10px -6px 26px rgba(255,138,31,0.45))" }}
    />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #050507 0%, rgba(5,5,7,0.88) 24%, rgba(5,5,7,0) 36%)" }} />
    <div style={{ position: "absolute", left: 65, right: 65, top: 115 }}>
      <VerivoxLogo breite={310} rand={NOIR_ORANGE} />
      <div style={{ marginTop: 30, fontFamily: ANTON_SCHRIFT, fontSize: 150, lineHeight: 0.94, color: "#f8fafc", letterSpacing: 1, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>
        IBAN <span style={{ color: NOIR_ORANGE }}>GEKLAUT!</span>
      </div>
      <div style={{ marginTop: 20, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 66, lineHeight: 1.12, color: "#f8fafc", letterSpacing: -0.5, WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>
        So holen Betrüger Geld per <span style={{ color: NOIR_ORANGE }}>Lastschrift</span>
      </div>
    </div>
  </AbsoluteFill>
);

export { interpolate, klemm };
