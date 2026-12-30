import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { klang, NOIR_ORANGE } from "../noir-buehne";
import { TEXT_SCHRIFT } from "../stil";
import { Untertitel } from "../Untertitel";
import ankerDaten from "./phase09-anker.json";
import { FILM, PHASE10A_SEK, STILLE, Z } from "./phase10a-zeiten";

/**
 * Phase 10a: Vergleichsprobe „Fünf Stimmen“ mit Ton. Nutzt die angenommenen Bilder aus Phase 09 unverändert,
 * neu sind Schnitt, Schrift, Stimme und die Einfärbung der 39 Zettel (Annahme im Sprechtext). Alle Medien liegen
 * privat in public/phase-10a/ und public/phase-09/film/. Zeiten: phase10a-zeiten.ts.
 */
export type Phase10aProps = { app: boolean };
export { PHASE10A_SEK };

type Ort = [number, number];
const ANKER = ankerDaten as unknown as Record<string, Ort>[];
const HOCH = 200; // Film nach oben: Stapel und Untertitel bleiben über y 1440, unten verlängert gespiegeltes Holz den Tisch
const SCHATTEN = "0 2px 5px rgba(0,0,0,0.55), 0 4px 26px rgba(0,0,0,0.7)";
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const aus = (x: number) => 1 - Math.pow(1 - c01(x), 3);
const einaus = (x: number) => c01(x) * c01(x) * (3 - 2 * c01(x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mitte = (a: Ort, b: Ort, k = 0.45): Ort => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

const Zahl: React.FC<{ s: number; ab: number; bis?: number; ort: Ort; zahl: string; wort?: string; g?: number; farbe?: string; dunkel?: boolean; auf?: boolean }> = ({ s, ab, bis = 99, ort, zahl, wort, g = 132, farbe = "#fff", dunkel, auf }) => {
  const k = aus((s - ab) / 0.22) * (1 - c01((s - bis) / 0.12));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: ort[0], top: ort[1], transform: `translate(-50%, ${auf ? "-50%" : "-100%"}) scale(${mix(0.88, 1, aus((s - ab) / 0.22))})`, opacity: k, textAlign: "center", whiteSpace: "nowrap", fontFamily: TEXT_SCHRIFT, color: dunkel ? "#15161a" : farbe, textShadow: dunkel ? "0 0 16px rgba(255,255,255,0.95), 0 0 5px rgba(255,255,255,0.95)" : SCHATTEN }}>
      <div style={{ fontWeight: 800, fontSize: g, lineHeight: 0.98, letterSpacing: -3 }}>{zahl}</div>
      {wort && <div style={{ fontWeight: 700, fontSize: 40, lineHeight: 1.15 }}>{wort}</div>}
    </div>
  );
};

const Quelle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 60, top: 256, fontFamily: TEXT_SCHRIFT, fontWeight: 600, fontSize: 31, lineHeight: 1.3, color: "#fff", textShadow: SCHATTEN }}>{children}</div>
);

/** Ein Filmbild, dazu alles, was fest an den Gegenständen hängt. zoom gleicht die Standphasen aus. */
const Film: React.FC<{ bild: number; zoom?: number; blau?: number; opacity?: number; children?: React.ReactNode }> = ({ bild, zoom = 1, blau = 0, opacity = 1, children }) => {
  const f = Math.min(239, Math.max(0, Math.round(bild)));
  const src = staticFile(`phase-09/film/${String(f).padStart(4, "0")}.png`);
  const a = ANKER[f];
  const oben = a ? a.marke44[1] - 12 : 0;
  const unten = a ? a.fuss44[1] + 14 : 0;
  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${zoom})`, transformOrigin: "480px 900px" }}>
      <Img src={src} style={{ position: "absolute", top: 1920 - HOCH - 1, width: 1080, height: 1920, transform: "scaleY(-1)" }} />
      <Img src={src} style={{ position: "absolute", top: -HOCH, width: 1080, height: 1920 }} />
      {blau > 0 && f >= 177 && (
        <Img src={staticFile(`phase-10a/blau/${String(f).padStart(4, "0")}.png`)} style={{ position: "absolute", top: -HOCH, width: 1080, height: 1920, clipPath: `inset(${blau >= 1 ? 0 : mix(unten, oben, blau)}px 0 0 0)` }} />
      )}
      <div style={{ position: "absolute", top: -HOCH, left: 0, width: 1080, height: 1920 }}>{children}</div>
    </AbsoluteFill>
  );
};

/** Leichter Verlauf unter den Untertiteln, überall gleich, damit der Text auf hellem Grund lesbar bleibt. */
const Grund: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,10,14,0.34) 0%, rgba(8,10,14,0.22) 15%, rgba(8,10,14,0) 22%, rgba(8,10,14,0) 61%, rgba(8,10,14,0.42) 68%, rgba(8,10,14,0.42) 73%, rgba(8,10,14,0.22) 84%, rgba(8,10,14,0.30) 100%)" }} />
);

/** Die Kamera rollt beim Anhalten aus, statt einzufrieren. v = Zoom je Sekunde im letzten Filmbild. */
const ausrollen = (t: number, v: number, tau = 0.35) => (t <= 0 ? 1 : 1 + v * tau * (1 - Math.exp(-t / tau)) + 0.004 * t);

// ───────── Einstieg: 39 blaue Sitze wachsen neben 44 Stimmen, der weiße Stapel bleibt höher ─────────
const Einstieg: React.FC<{ s: number }> = ({ s }) => {
  const f = FILM.einstieg + s * 30;
  const a = ANKER[Math.min(177, Math.round(f))];
  const spitze: Ort = [a["44"][0] + 4, a["44"][1] - 26];
  const frage = einaus((s - Z.anderen + 0.15) / 1.1); // Fahrt auf die Lücke, nur mit der Frage
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + 0.13 * frage})`, transformOrigin: "330px 440px" }}>
    <Film bild={Math.min(177, f)} zoom={ausrollen(s - (177 - FILM.einstieg) / 30, 0.14)}>
      <Zahl s={s} ab={Z.neununddreissig} ort={mitte(a.marke39, a.fuss39)} zahl="39" wort="AfD-Sitze" auf />
      <Zahl s={s} ab={Z.vierundvierzig} ort={mitte(a.marke44, a.fuss44)} zahl="44" wort="Stimmen" dunkel auf />
      <Zahl s={s} ab={Z.anderen} ort={spitze} zahl="?" g={150} farbe={NOIR_ORANGE} />
    </Film>
    </AbsoluteFill>
  );
};

const Landtag: React.FC<{ s: number }> = ({ s }) => {
  const t = s - Z.landtag;
  const z = mix(1.14, 1.03, t / (Z.pult - Z.landtag));
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#222" }}>
      <Img src={staticFile("phase-10a/landtag.jpg")} style={{ position: "absolute", height: 1920, left: mix(-900, -840, t / 4), top: 0, transform: `scale(${z})`, transformOrigin: "1380px 1250px", filter: "contrast(1.06) saturate(1.05)" }} />
      <Grund />
      <Quelle>Landtag von Sachsen-Anhalt, Magdeburg<br /><span style={{ fontWeight: 600, fontSize: 27 }}>Archivfoto: Torsten Maue, CC BY-SA 2.0</span></Quelle>
    </AbsoluteFill>
  );
};

const Saal: React.FC<{ s: number }> = ({ s }) => {
  const t = s - Z.pult;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#222" }}>
      <Img src={staticFile("phase-10a/saal.jpg")} style={{ position: "absolute", height: 2760, left: -1555 - 18 * t, top: mix(-560, -500, t / (Z.wahl - Z.pult)), filter: "brightness(1.55) contrast(1.04)" }} />
      <Grund />
      <Quelle>Plenarsaal, Magdeburg<br /><span style={{ fontWeight: 600, fontSize: 27 }}>Archivfoto 2018: Olaf Kosinsky, CC BY-SA 3.0 de</span></Quelle>
    </AbsoluteFill>
  );
};

// ───────── Geheime Wahl: Farben verschwinden in der Urne, übrig bleiben drei Stapel ─────────
const Wahl: React.FC<{ s: number }> = ({ s }) => {
  const t = s - Z.wahl;
  const f = t * 30;
  const a = ANKER[Math.min(FILM.stapel, Math.round(f))];
  const halt = FILM.stapel / 30;
  return (
    <Film bild={Math.min(FILM.stapel, f)} zoom={ausrollen(t - halt, 0.03)}>
      {a && (
        <>
          <Zahl s={s} ab={Z.stapel} ort={[a["34"][0], a["34"][1] - 30]} zahl="34" wort="andere" g={84} />
          <Zahl s={s} ab={Z.stapel + 0.1} ort={[a["5"][0], a["5"][1] - 26]} zahl="5" wort="enthalten" g={84} />
          <Zahl s={s} ab={Z.stapel + 0.2} ort={mitte(a.marke44, a.fuss44)} zahl="44" dunkel auf />
        </>
      )}
    </Film>
  );
};

// ───────── Beleg: Die 44 vom Stapel landet auf der 44 im amtlichen Text ─────────
const BELEG_Y = -70;
const BELEG_G = 1.03;
const Beleg: React.FC<{ s: number }> = ({ s }) => {
  const t = s - Z.beleg;
  const a = ANKER[FILM.stapel];
  const von = mitte(a.marke44, a.fuss44);
  const k = einaus(t / 0.4);
  const zoom = BELEG_G + 0.004 * t;
  const nach: Ort = [540 + (884 - 540) * zoom, 860 + (937 + BELEG_Y - 860) * zoom];
  return (
    <AbsoluteFill style={{ backgroundColor: "#a5a6a8" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "540px 860px" }}>
        <Img src={staticFile("phase-10a/beleg.png")} style={{ position: "absolute", top: BELEG_Y, width: 1080, height: 1920, clipPath: "inset(0 0 600px 0)" }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 906 + BELEG_Y, background: "rgba(16,17,21,0.38)" }} />
        <div style={{ position: "absolute", top: 1130 + BELEG_Y, left: 0, width: 1080, height: 1200, background: "linear-gradient(180deg, rgba(16,17,21,0.38) 0, rgba(16,17,21,0.38) 176px, #a5a6a8 178px)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(30,31,35,0.96) 0, rgba(30,31,35,0.96) 320px, rgba(30,31,35,0) 400px)" }} />
      {k < 1 && (
        <div style={{ position: "absolute", left: mix(von[0], nach[0], k), top: mix(von[1] - HOCH, nach[1], k), transform: `translate(-50%,-50%) scale(${mix(1, 0.24, k)})`, opacity: 1 - c01((t - 0.12) / 0.1), fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 132, letterSpacing: -3, color: "#15161a", textShadow: "0 0 26px #fff, 0 0 12px #fff, 0 0 8px #fff" }}>44</div>
      )}
      <Grund />
      <Quelle>Quelle: Landtag Sachsen-Anhalt, 8. Dezember 2026</Quelle>
    </AbsoluteFill>
  );
};

// ───────── Kernmoment: 39 werden zugeordnet, dann Stille, dann heben sich fünf ─────────
const Kern: React.FC<{ s: number }> = ({ s }) => {
  const t = s - Z.kern;
  const f = 177 + Math.max(0, s - Z.heben) * 30 * mix(0.6, 1, c01((s - Z.heben) / 0.4));
  const a = ANKER[Math.min(239, Math.round(f))];
  const blau = einaus((s - Z.faerben) / (Z.gefaerbt - Z.faerben));
  // Schlussbild: Die Kamera geht an die fünf unbeschriebenen Zettel heran, der linke Bildrand bleibt stehen
  const nah = einaus((s - Z.nah) / 1.7);
  // „Annahme“ bleibt bis zum letzten Bild lesbar und wandert dafür über den Untertitel
  const hoch = (oben: Ort, unten: Ort, dx: number): Ort => {
    const m = mitte(oben, unten);
    return [m[0] + dx * nah, mix(m[1], oben[1] + 118, nah)];
  };
  return (
    <AbsoluteFill style={{ transform: `translateY(${mix(0, 330, nah)}px) scale(${mix(1, 1.36, nah)})`, transformOrigin: "0 590px" }}>
      <Film bild={f} zoom={mix(1.03, 1.055, c01(t / 9))} blau={blau}>
        <Zahl s={s} ab={Z.kern - 1} bis={PHASE10A_SEK + 1} ort={hoch(a.marke39, a.fuss39, -35)} zahl="39" wort="AfD-Sitze" auf />
        <Zahl s={s} ab={Z.kern - 1} bis={Z.faerben + 0.15} ort={mitte(a.marke44, a.fuss44)} zahl="44" wort="Stimmen" dunkel auf />
        <Zahl s={s} ab={Z.gefaerbt - 0.35} bis={PHASE10A_SEK + 1} ort={hoch(a.marke44, a.fuss44, 0)} zahl="39" wort="Annahme" auf />
        <Zahl s={s} ab={Z.fuenf} bis={PHASE10A_SEK + 1} ort={[a.fuenfrand[0] + 150, a.fuenfrand[1] + 64]} zahl="5" g={150} farbe={NOIR_ORANGE} />
        <Zahl s={s} ab={Z.mindestens} bis={PHASE10A_SEK + 1} ort={[a.fuenfrand[0] + 150, a.fuenfrand[1] - 78]} zahl="mindestens" g={46} farbe={NOIR_ORANGE} />
      </Film>
    </AbsoluteFill>
  );
};

/** Nur zur Kontrolle: ungefähre Bedienflächen der Apps (Beschreibung unten, Knöpfe rechts). */
const AppRahmen: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: TEXT_SCHRIFT, color: "#fff", fontSize: 34 }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 250, background: "rgba(255,0,80,0.25)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1440, bottom: 0, background: "rgba(255,0,80,0.25)", padding: 40 }}>@Strichermittler<br />Beschreibung und Ton</div>
    <div style={{ position: "absolute", right: 0, width: 180, top: 900, height: 540, background: "rgba(255,0,80,0.25)" }} />
  </AbsoluteFill>
);

const Ton: React.FC<{ ab: number; name: string; v: number; dauer?: number }> = ({ ab, name, v, dauer = 2 }) => (
  <Sequence from={Math.max(0, Math.round(ab * 30))} durationInFrames={Math.round(dauer * 30)} layout="none">
    <Audio src={klang(name)} volume={v} />
  </Sequence>
);

/** Musik klingt vor der Pause aus und kommt erst nach der Kernaussage leiser zurück. */
const musikPegel = (s: number) => (s < 23 ? 1 - einaus((s - 20.5) / 0.8) : 0.7 * einaus((s - 24) / 1.2));

export const Phase10aProbe: React.FC<Phase10aProps> = ({ app }) => {
  const { fps } = useVideoConfig();
  const s = useCurrentFrame() / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      {s < Z.landtag ? <Einstieg s={s} /> : s < Z.pult ? <Landtag s={s} /> : s < Z.wahl ? <Saal s={s} /> : s < Z.beleg ? <Wahl s={s} /> : s < Z.kern ? <Beleg s={s} /> : <Kern s={s} />}
      {(s < Z.landtag || s >= Z.wahl) && !(s >= Z.beleg && s < Z.kern) && <Grund />}
      {(s < Z.anderen || (s >= Z.kern && s < Z.mindestens)) && <Quelle>Modell · Sitze: Landeswahlleiterin · Stimmen: Landtag</Quelle>}
      {s >= Z.mindestens && <Quelle>Modell</Quelle>}
      {s >= Z.wahl && s < Z.beleg && <Quelle>Modell, Saal: Olaf Kosinsky, CC BY-SA 3.0 de</Quelle>}
      <Untertitel datei="phase-10a/untertitel.json" ruhig groesse={62} top={1200} stille={STILLE} />
      {app && <AppRahmen />}
      <Audio src={staticFile("phase-10a/audio.wav")} />
      <Audio src={staticFile("phase-10a/musik.wav")} volume={(f) => musikPegel(f / 30)} />
      <Ton ab={0} name="papier" v={0.22} />
      <Ton ab={Z.wahl + 0.75} name="papier" v={0.26} />
      <Ton ab={Z.wahl + 3.35} name="papier" v={0.22} />
      <Ton ab={Z.heben} name="papier" v={0.3} />
    </AbsoluteFill>
  );
};
