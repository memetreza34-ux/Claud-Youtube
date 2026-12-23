import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Globe, Skull, Smartphone, User, CalendarDays, House, Phone } from "lucide-react";
import { Regie } from "./regie/Regie";
import { ShortAusVideo, shortDauer, type Stueck } from "./regie/ShortAusVideo";
import type { Szene } from "./regie/typen";
import { PLAN, INFO } from "./plaene/video-03-qrbrief";
import { PLAN as PLAN_03A } from "./plaene/short-03a";
import { Z } from "./video03-zeiten";
import { AkteurKette, ZitatStapel } from "./doku-bausteine3";
import { NOIR_ROT } from "./noir-buehne";
import { useFlaeche } from "./format";
import { RegelHeldSzene, WaageSzene } from "./szenen/video03-extra";
import { AnrufSzene, AppSzene, Begruessung, BriefSzene, DreiFallen, KontoSzene, PseudoQr, RegelSzene, TuerSzene, UrlSzene } from "./szenen/video03-qrbrief";
import { EIGENE_03A } from "./szenen/short03a";
import { ANTON_SCHRIFT as ANTON, TEXT_SCHRIFT } from "./stil";

// Video 03 – Wie kann ein BRIEF dich ein Vermögen kosten? (QR-Bankbrief, 16:9)
export const V3 = "video-03";
export const VIDEO03_SEK = INFO.ende;

const ic = (I: typeof Skull, g = 92) => <I size={g} strokeWidth={1.4} />;

const RegelWahl: React.FC<{ s: number }> = ({ s }) => {
  const { hoch } = useFlaeche();
  const z = { r: [Z.erstens, Z.zweitens, Z.drittens, Z.viertens] };
  return hoch ? <RegelSzene s={s} z={z} /> : <RegelHeldSzene s={s} z={z} />;
};

const DatenKette: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const { W, H, hoch } = useFlaeche();
  const st = hoch
    ? [
        { name: "FALSCHE SEITE", icon: ic(Globe), x: W / 2, y: H * 0.2, ab: ab + 0.1 },
        { name: "BETRÜGER", icon: ic(Skull), x: W / 2, y: H * 0.48, ab: ab + 0.4 },
        { name: "DEIN HANDY", icon: ic(Smartphone), x: W / 2, y: H * 0.76, ab: ab + 0.7 },
      ]
    : [
        { name: "FALSCHE SEITE", icon: ic(Globe), x: W * 0.18, y: H * 0.5, ab: ab + 0.1 },
        { name: "BETRÜGER", icon: ic(Skull), x: W * 0.5, y: H * 0.5, ab: ab + 0.4 },
        { name: "DEIN HANDY", icon: ic(Smartphone), x: W * 0.82, y: H * 0.5, ab: ab + 0.7 },
      ];
  return (
    <AkteurKette
      s={s}
      ab={ab}
      titel="FALLE 3 // DATEN"
      stationen={st}
      gegenstaende={[
        { icon: ic(User, 48), von: 0, nach: 1, ab: Z.name },
        { icon: ic(CalendarDays, 48), von: 0, nach: 1, ab: Z.geburtsdatum },
        { icon: ic(House, 48), von: 0, nach: 1, ab: Z.adresse2 },
        { icon: ic(Phone, 48), von: 0, nach: 1, ab: Z.telefonnummer },
        { icon: ic(Phone, 48), von: 1, nach: 2, ab: Z.anruf2, farbe: NOIR_ROT },
      ]}
    />
  );
};

const EIGENE: Record<string, (s: number, sz: Szene) => React.ReactNode> = {
      briefHook: (s, sz) => <BriefSzene s={s} ab={sz.ab} z={{ chip: [0.3, Z.scannt - 0.2, "Mülheim an der Ruhr", "16.11.2026"], qr: Z.scannt - 0.5, scan: Z.scannt, seite: Z.scannt + 1.2 }} />,
      tuerHook: (s, sz) => <TuerSzene s={s} ab={sz.ab} z={{ tuer: Z.fremder - 0.3, karte: Z.kreditkarte }} />,
      kontoHook: (s, sz) => <KontoSzene s={s} ab={sz.ab} z={{ sturz: Z.sechsstellig, verdeckt: true }} />,
      begruessung: (s, sz) => <Begruessung s={s} ab={sz.ab} />,
      briefAblauf: (s, sz) => <BriefSzene s={s} ab={sz.ab} z={{ arbeit: Z.arbeitsstelle, sperre: Z.gesperrt, qr: Z.aufgedruckt, scan: Z.scannt2, seite: Z.scannt2 + 1.0, daten: Z.daten }} />,
      anrufMuelheim: (s, sz) => (
        <AnrufSzene
          s={s}
          ab={sz.ab}
          z={{
            klingel: Z.klingelt,
            annehmen: Z.apparat,
            blasen: [
              { ab: Z.illegale, text: "Auf Ihrem Konto gibt es illegale Abbuchungen!" },
              { ab: Z.verwickelt, text: "Bleiben Sie bitte dran, wir klären das sofort." },
              { ab: Z.neue, text: "Beantragen Sie eine neue Kreditkarte." },
              { ab: Z.alte, text: "Die alte holt ein Kurier bei Ihnen ab." },
            ],
          }}
        />
      ),
      tuerKurier: (s, sz) => <TuerSzene s={s} ab={sz.ab} z={{ tuer: Z.haustuer - 0.5, karte: Z.uebergibt, pin: Z.pin }} />,
      anrufWeitere: (s, sz) => (
        <AnrufSzene s={s} ab={sz.ab} z={{ klingel: sz.ab - 5, annehmen: sz.ab - 5, auflegen: Z.ruft, blasen: [{ ab: Z.weitere, text: "Wir brauchen auch Ihre anderen Karten. Und die PINs." }] }} />
      ),
      kontoMindestens: (s, sz) => <KontoSzene s={s} ab={sz.ab} z={{ sturz: sz.ab - 0.6, mindestens: sz.ab + 0.3 }} />,
      anrufEuskirchen: (s, sz) => (
        <AnrufSzene s={s} ab={sz.ab} z={{ klingel: Z.anruf, nummerEcht: Z.echte, annehmen: Z.akzentfrei, blasen: [{ ab: Z.akzentfrei + 0.4, text: "Guten Tag, hier ist die Sicherheitsabteilung Ihrer Bank." }] }} />
      ),
      appFalle: (s, sz) => (
        <AppSzene
          s={s}
          ab={sz.ab}
          z={{
            zehn: Z.zehntausend,
            zweiacht: Z.zweitausend,
            zurueck: Z.zurueckgehalten,
            unbekannt: Z.erscheint,
            freigeben: Z.freigeben,
            tippen: Z.tatsaechlich,
            gegenteil: Z.gegenteil,
            blasen: [
              { ab: Z.erzaehlt + 0.3, text: "Wir haben zwei verdächtige Überweisungen gestoppt." },
              { ab: Z.stornieren - 0.6, text: "Die stornieren wir jetzt gemeinsam." },
              { ab: Z.sagt, text: "Bitte freigeben – damit das System storniert.", durchgestrichen: Z.gegenteil, ersatz: "= GELD AN DIE BETRÜGER" },
            ],
          }}
        />
      ),
      dreiFallen: (s) => <DreiFallen s={s} z={{ karten: [Z.drei, Z.drei + 0.35, Z.drei + 0.7], falle: Z.falle }} />,
      briefEinschreiben: (s, sz) => <BriefSzene s={s} ab={sz.ab} z={{ einschreiben: Z.einschreiben }} />,
      briefMuenchen: (s, sz) => <BriefSzene s={s} ab={sz.ab} z={{ absender: "Commerzbank", ort: "80••• München", chip: [sz.ab + 0.2, Z.absurde, "München", "Ende August 2024"], keinKunde: Z.keinkonto }} />,
      url: (s) => <UrlSzene s={s} z={{ link: Z.link, nicht: Z.nicht, muster: Z.muster, qr: Z.zweite, kwisching: Z.kwisching, sofort: Z.sofort }} />,
      url2: (s, sz) => <UrlSzene s={s} z={{ qr: sz.ab - 5, adresse: sz.ab + 0.4, begann: Z.begann, bindestrich: Z.bindestrich, andere: Z.andere }} />,
      waage: (s, sz) => <WaageSzene s={s} ab={sz.ab} z={{ handy: Z.problem, stempel: Z.fahrlaessig, gericht: Z.gericht }} />,
      regelnHeld: (s) => <RegelWahl s={s} />,
      datenKette: (s, sz) => <DatenKette s={s} ab={sz.ab} />,
      spoof: (s, sz) => <AnrufSzene s={s} ab={sz.ab} z={{ klingel: sz.ab, spoof: Z.faelschen }} />,
      spoofEcht: (s, sz) => <AnrufSzene s={s} ab={sz.ab} z={{ klingel: sz.ab, nummerEcht: Z.trotzdem + 0.4 }} />,
      appHaftung: (s, sz) => <AppSzene s={s} ab={sz.ab} z={{ vorher: true, stempel: { ab: Z.fahrlaessig, text: "GROB FAHRLÄSSIG?" } }} />,
      zitate: (s, sz) => (
        <ZitatStapel
          s={s}
          ab={sz.ab}
          zitate={[
            { text: "Banken und Zahlungsdiensteanbieter werfen Betroffenen mitunter pauschal grobe Fahrlässigkeit vor", markiere: "pauschal grobe Fahrlässigkeit", quelle: "Verbraucherzentrale Bundesverband, 21.04.2026", ab: Z.pauschal - 2.0, markAb: Z.pauschal },
            { text: "Betrug ist für Verbraucherinnen und Verbraucher nicht zuverlässig zu erkennen", markiere: "nicht zuverlässig zu erkennen", quelle: "Ramona Pop, vzbv, 21.04.2026", ab: Z.erkennen - 1.0, markAb: Z.erkennen },
          ]}
        />
      ),
      regeln: (s) => <RegelSzene s={s} z={{ r: [Z.erstens, Z.zweitens, Z.drittens, Z.viertens], notfall: Z.falls, schritte: [Z.falls + 1.3, Z.sperren, Z.zurueckrufen, Z.polizei2, Z.aufheben] }} />,
};

export const Video03: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${V3}/audio.wav`}
    musik={`${V3}/musik.wav`}
    eigeneSzenen={EIGENE}
  />
);

/* ───────── Cover (genau eines): Figur schockiert, Brief mit QR, Geld fliegt, eine Signalfarbe Orange ───────── */
export const CoverVideo03: React.FC = () => <CoverInhalt />;

const CoverInhalt: React.FC = () => {
  const { W, H } = useFlaeche();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 80% at 30% 50%, #2a1a0c 0%, #0a0806 70%)", overflow: "hidden" }}>
      {/* Brief mit QR */}
      <div style={{ position: "absolute", left: 150, top: 250, width: 470, height: 620, background: "#f3efe6", transform: "rotate(-8deg)", boxShadow: "0 40px 80px rgba(0,0,0,0.8), 0 0 80px rgba(255,138,31,0.35)", padding: 40, boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 22, background: "#24486e" }} />
          <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 28, color: "#24486e" }}>IHRE BANK</div>
        </div>
        {[92, 80, 86, 60].map((b, i) => <div key={i} style={{ height: 12, width: `${b}%`, background: "#c9ccd2", borderRadius: 6, marginTop: i === 0 ? 40 : 16 }} />)}
        <div style={{ position: "absolute", left: 95, bottom: 50, padding: 12, background: "#fff", border: "6px solid #ff8a1f", boxShadow: "0 0 60px #ff8a1f" }}>
          <PseudoQr groesse={250} seed="bankbrief" />
        </div>
      </div>
      {/* Geldscheine werden aus dem Code nach links gesaugt */}
      {[[60, 700, -28, 1], [-10, 560, 20, 0.9], [20, 860, -50, 0.85], [-60, 420, 35, 0.75]].map(([x, y, r, sc], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: 150, height: 80, borderRadius: 8, background: "linear-gradient(135deg,#ffb14d,#e06b00)", border: "3px solid #ffd9a8", transform: `rotate(${r}deg) scale(${sc})`, boxShadow: "0 12px 24px rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 40, color: "#5a2a00" }}>€</div>
      ))}
      {/* Schlagzeile */}
      <div style={{ position: "absolute", left: 640, top: 90, width: 760, fontFamily: ANTON, fontSize: 150, lineHeight: 0.95, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 10px 30px rgba(0,0,0,0.8)" }}>
        EIN BRIEF.
        <br />
        <span style={{ color: "#ff8a1f" }}>100.000 €</span>
        <br />
        WEG.
      </div>
      <div style={{ position: "absolute", left: 650, top: 640, width: 600, fontFamily: TEXT_SCHRIFT, fontWeight: 900, fontSize: 50, lineHeight: 1.15, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>
        <span style={{ whiteSpace: "nowrap" }}>QR-Code im Brief</span>
        <br />
        <span style={{ whiteSpace: "nowrap" }}>+ Anruf deiner „Bank“</span>
      </div>
      {/* Figur */}
      <Img src={staticFile("video-03/figur-schock.png")} style={{ position: "absolute", right: -30, bottom: -40, height: H * 0.98, filter: "drop-shadow(0 0 30px rgba(255,138,31,0.55))" }} />
      <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 ${W * 0.08}px rgba(0,0,0,0.9)` }} />
    </AbsoluteFill>
  );
};

/* ───────── Shorts aus Video 03 (9:16), geschnitten mit tools/short_aus_video.py ───────── */
// a: Fassung 2 aus der Quelle short-03a-quelle (neuer Einstieg ab 400 s, neuer Schluss ab 410 s), Plan plaene/short-03a.ts
const S03A: Stueck[] = [[400, 405.78, 0.0], [89.02, 94.1, 5.78], [103.05, 140.45, 10.86], [410, 420, 48.26]];
const S03B: Stueck[] = [[7.0, 17.2, 0.0], [17.3, 18.85, 10.2], [24.6, 85.75, 11.75], [334.4, 339.1, 72.9], [355.3, 356.3, 77.6]];
const S03C: Stueck[] = [[179.15, 183.45, 0.0], [17.3, 18.85, 4.3], [183.8, 207.35, 5.85], [315.05, 322.3, 29.4], [355.3, 356.3, 36.65]];
export const SHORTS_03 = { a: S03A, b: S03B, c: S03C };
export const SHORT03_SEK = { a: shortDauer(S03A), b: shortDauer(S03B), c: shortDauer(S03C) };

export const Short03: React.FC<{ teil: "a" | "b" | "c" }> = ({ teil }) =>
  teil === "a" ? (
    <ShortAusVideo plan={PLAN_03A} eigeneSzenen={EIGENE_03A} stuecke={S03A} ordner="short-03a-v2" />
  ) : (
    <ShortAusVideo plan={PLAN} eigeneSzenen={EIGENE} stuecke={SHORTS_03[teil]} ordner={`short-03${teil}`} begruessungStueck={1} />
  );

/* ───────── Cover der Shorts (9:16): Schlagzeile oben, Themen-Objekt Mitte, Figur unten ───────── */
export type ShortCoverProps = { oben: string; akzent: string; unten: string; objekt: "freigabe" | "tuer" | "url"; pose: string };

export const CoverShort03: React.FC<ShortCoverProps> = ({ oben, akzent, unten, objekt, pose }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #2a1a0c 0%, #0a0806 75%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 50, right: 50, top: 110, textAlign: "center", fontFamily: ANTON, fontSize: 130, lineHeight: 0.98, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 10px 30px rgba(0,0,0,0.8)" }}>
      {oben}
      <br />
      <span style={{ color: "#ff8a1f" }}>{akzent}</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center" }}>
      {objekt === "freigabe" ? (
        <div style={{ width: 640, padding: 40, borderRadius: 40, background: "#fff", boxShadow: "0 0 80px rgba(255,138,31,0.5)", fontFamily: TEXT_SCHRIFT, transform: "rotate(-4deg)" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: "#1b1d24" }}>Auftrag freigeben</div>
          <div style={{ marginTop: 14, fontSize: 32, color: "#6b7280" }}>Empfänger: <b style={{ color: "#ef4444" }}>unbekannt</b></div>
          <div style={{ marginTop: 30, height: 120, borderRadius: 60, background: "#22c55e", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52, fontWeight: 900 }}>Freigeben</div>
        </div>
      ) : objekt === "tuer" ? (
        <div style={{ width: 420, height: 600, background: "radial-gradient(ellipse 70% 60% at 50% 40%, #ffd6a0, #ff9646 50%, #140e0a)", border: "26px solid #241a12", position: "relative" }}>
          <div style={{ position: "absolute", left: "50%", top: 120, width: 120, height: 140, borderRadius: "50%", background: "#050507", transform: "translateX(-50%)" }} />
          <div style={{ position: "absolute", left: "50%", top: 240, width: 300, height: 400, borderRadius: "120px 120px 0 0", background: "#050507", transform: "translateX(-50%)" }} />
          <div style={{ position: "absolute", right: -60, top: 300, width: 220, height: 138, borderRadius: 14, background: "linear-gradient(135deg,#3a5a86,#1b2c45)", border: "3px solid #8fb0d8", transform: "rotate(-12deg)", boxShadow: "0 20px 40px rgba(0,0,0,0.7)" }} />
        </div>
      ) : (
        <div style={{ fontFamily: "monospace", fontSize: 64, color: "#e7e7ee", background: "#16161b", border: "5px solid #ef4444", borderRadius: 26, padding: "26px 34px", boxShadow: "0 0 60px rgba(239,68,68,0.45)" }}>
          commerzbank.de<span style={{ color: "#ef4444", fontWeight: 900, fontSize: 110, lineHeight: 0.5 }}>-</span>id…
        </div>
      )}
    </div>
    <div style={{ position: "absolute", left: 60, right: 60, top: objekt === "url" ? 780 : objekt === "tuer" ? 1225 : 1000, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 900, fontSize: 58, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill", zIndex: 2 }}>{unten}</div>
    <Img src={staticFile(`video-03/${pose}`)} style={{ position: "absolute", left: "50%", bottom: -30, height: objekt === "url" ? 820 : 600, transform: "translateX(-50%)", filter: "drop-shadow(0 0 30px rgba(255,138,31,0.5))" }} />
  </AbsoluteFill>
);
