import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { NOIR_ORANGE } from "../noir-buehne";
import { TEXT_SCHRIFT } from "../stil";

/**
 * Phase 09: stumme Bewegungsprobe „39 Sitze, 44 Stimmen“ (8 s). Blender liefert die Bilder und je Bild die
 * Bildschirmkoordinaten der Stapel (blender/szene2_film.py), Remotion setzt die Schrift an diese Punkte.
 * Bilder liegen privat in public/phase-09/film/. Kein Reel, keine Stimme.
 */
export type Phase09Props = { zonen: boolean };
export const PHASE09_BILDER = 240;

/** Frei von Knöpfen, Titelzeile und Beschreibung in TikTok, Reels und Shorts. */
const FREI = { links: 60, rechts: 900, oben: 250, unten: 1440 };
const MITTE = (FREI.links + FREI.rechts) / 2;
const SCHATTEN = "0 2px 5px rgba(0,0,0,0.6), 0 4px 28px rgba(0,0,0,0.75)";

type Anker = Record<string, [number, number]>;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const weich = (x: number) => 1 - Math.pow(1 - c01(x), 3);
/** 0 → 1 → 0 zwischen ab und bis (Sekunden). */
const blende = (s: number, ab: number, bis = 99) => weich((s - ab) / 0.3) * (1 - c01((s - bis) / 0.2));

const Titel: React.FC<{ s: number; ab: number; bis?: number; gross: string; klein: string; hinweis?: string }> = ({ s, ab, bis, gross, klein, hinweis }) => {
  const k = blende(s, ab, bis);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: FREI.links, width: FREI.rechts - FREI.links, top: FREI.oben + 14 + (1 - weich((s - ab) / 0.3)) * 22, opacity: k, textAlign: "center", fontFamily: TEXT_SCHRIFT, color: "#fff", textShadow: SCHATTEN }}>
      <div style={{ fontWeight: 800, fontSize: 78, lineHeight: 1.08, letterSpacing: -1.5 }}>{gross}</div>
      <div style={{ fontWeight: 700, fontSize: 46, lineHeight: 1.28 }}>{klein}</div>
      {hinweis && <div style={{ fontWeight: 600, fontSize: 30, lineHeight: 1.35, marginTop: 12, opacity: 0.92 }}>{hinweis}</div>}
    </div>
  );
};

/** Zahl mit Wort, Unterkante am Ankerpunkt (über einem Stapel) oder mittig darauf (auf der Vorderseite). */
const Marke: React.FC<{ s: number; ab: number; bis?: number; ort: [number, number]; zahl: string; wort: string; g?: number; dunkel?: boolean; auf?: boolean }> = ({ s, ab, bis, ort, zahl, wort, g = 92, dunkel, auf }) => {
  const k = blende(s, ab, bis);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: ort[0], top: ort[1], transform: `translate(-50%, ${auf ? "-50%" : "-100%"}) scale(${0.86 + 0.14 * weich((s - ab) / 0.3)})`, opacity: k, textAlign: "center", whiteSpace: "nowrap", fontFamily: TEXT_SCHRIFT, color: dunkel ? "#15161a" : "#fff", textShadow: dunkel ? "0 0 18px rgba(255,255,255,0.9), 0 0 6px rgba(255,255,255,0.9)" : SCHATTEN }}>
      <div style={{ fontWeight: 800, fontSize: g, lineHeight: 0.98, letterSpacing: -2 }}>{zahl}</div>
      <div style={{ fontWeight: 700, fontSize: 38, lineHeight: 1.15 }}>{wort}</div>
    </div>
  );
};

const mitte = (a: [number, number], b: [number, number], k = 0.5): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const hoeher = (a: [number, number], y: number): [number, number] => [a[0], a[1] - y];

export const Phase09Probe: React.FC<Phase09Props> = ({ zonen }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = f / fps;
  const [anker, setAnker] = useState<Anker[] | null>(null);
  const [warten] = useState(() => delayRender("Ankerpunkte laden"));
  useEffect(() => {
    fetch(staticFile("phase-09/film/anker.json"))
      .then((r) => r.json())
      .then((d: Anker[]) => {
        setAnker(d);
        continueRender(warten);
      });
  }, [warten]);
  const a = anker?.[f];
  const dunkel = Math.max(blende(s, 0.1, 1.75), blende(s, 1.95, 3.25), blende(s, 5.95));
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <Img src={staticFile(`phase-09/film/${String(f).padStart(4, "0")}.png`)} style={{ width: 1080, height: 1920 }} />
      <AbsoluteFill style={{ opacity: dunkel, background: "linear-gradient(180deg, rgba(10,12,18,0.62) 0%, rgba(10,12,18,0.60) 22%, rgba(10,12,18,0) 38%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.28) 100%)" }} />
      <Titel s={s} ab={0.1} bis={1.75} gross="83 Sitze" klein="Jede Farbe ist eine Fraktion" hinweis="Modell im Foto des Landtags (2018), Plätze vereinfacht" />
      <Titel s={s} ab={1.95} bis={3.25} gross="Geheime Wahl" klein="Die Stimmen haben keine Farbe" />
      {a && (
        <>
          <Marke s={s} ab={3.8} bis={4.75} ort={hoeher(a["34"], 34)} zahl="34" wort="Andere" />
          <Marke s={s} ab={3.95} bis={4.75} ort={hoeher(a["5"], 34)} zahl="5" wort="enthalten" />
          <Marke s={s} ab={4.1} bis={4.95} ort={hoeher(a["44"], 34)} zahl="44" wort="Siegmund" />
          <Marke s={s} ab={5.2} ort={mitte(a.marke44, a.fuss44, 0.45)} zahl="44" wort="Stimmen" g={132} dunkel auf />
          <Marke s={s} ab={5.4} ort={mitte(a.marke39, a.fuss39, 0.45)} zahl="39" wort="AfD-Sitze" g={132} auf />
          {blende(s, 6.1) > 0 && (
            <div style={{ position: "absolute", left: a.fuenfrand[0] + 26, top: a.fuenfrand[1], transform: `translateY(-50%) translateX(${(1 - weich((s - 6.1) / 0.3)) * -24}px)`, opacity: blende(s, 6.1), fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 60, letterSpacing: -1, whiteSpace: "nowrap", color: NOIR_ORANGE, textShadow: SCHATTEN }}>mindestens 5</div>
          )}
        </>
      )}
      <Titel s={s} ab={5.95} gross="Mindestens fünf" klein="Stimmen kamen nicht von der AfD" hinweis="Von wem, ist unbekannt. Die Wahl war geheim." />
      {zonen && <div style={{ position: "absolute", left: FREI.links, top: FREI.oben, width: FREI.rechts - FREI.links, height: FREI.unten - FREI.oben, border: "4px dashed #0f0", boxSizing: "border-box" }}><div style={{ position: "absolute", left: MITTE - FREI.links, top: 0, bottom: 0, borderLeft: "2px dashed #0f0" }} /></div>}
    </AbsoluteFill>
  );
};
