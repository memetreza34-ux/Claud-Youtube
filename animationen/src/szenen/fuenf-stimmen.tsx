import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { klang } from "../noir-buehne";
import { ANTON_SCHRIFT } from "../stil";
import { Untertitel } from "../Untertitel";
import { Z } from "./fuenf-stimmen-zeiten";
import {
  AUSSCHNITT, BLAU, DOK, FAHRT, FUSS, GELB, Gruppe, HOCH, klemm, Kopf, Latte, LEER, PAPIER, Quelle, Raum, Schild, Stoss, von, ZB, Zettel, ZIEL,
} from "./phase10b-standbilder";
import ankerDaten from "./phase09-anker.json";

/**
 * „Fünf Stimmen“, vollständige Probe (skripte/probe-fuenf-stimmen-v2.md). Alles hängt an den gemessenen Wortzeiten Z.
 * Medien privat in public/fuenf-stimmen/: Bild 20–176 aus blender/szene2_geheim.py, 177–239 aus dem Phase-09-Film.
 */
export const FUENF_STIMMEN_SEK = Z.ende + 1.7;

type Ort = [number, number];
const ANKER = ankerDaten as unknown as Record<string, Ort>[];
const ZH = (ZB * ZIEL.h) / ZIEL.b;
const REIN = Easing.in(Easing.cubic);
const SCHILD: React.CSSProperties = { fontFamily: ANTON_SCHRIFT, color: "#fff", textShadow: "0 4px 14px rgba(0,0,0,0.85), 0 0 40px rgba(0,0,0,0.6)" };

/* Schnitte, alle vom Wort aus gedacht */
const T = {
  ort: Z.siegmund - 0.3, // Fenster wechselt vom Saal zum Landtag
  huerde: Z.ersten - 0.15,
  namen: Z.cdu - 0.5,
  zettel: Z.trotzdem - 0.1,
  fahrt: Z.stimme1 + 0.55, // erst wenn „Stimme“ ausgesprochen ist
  namenlos: Z.welchen - 0.3,
  dunkel: Z.denn - 0.3,
  schluss: Z.sicher - 0.45,
};
const AUF = T.fahrt + 0.65; // das leere Feld öffnet sich
const FILM_AB = AUF + 0.4; // der Zettel steht kurz still, dann fällt er
const HALT = FILM_AB + (175 - 20) / 30; // Bild 175: Die Linie markiert genau die Höhe der 39 Sitze
const filmbild = (s: number) => {
  if (s < HALT) return Math.round(20 + Math.max(0, s - FILM_AB) * 30);
  const t = Math.max(0, s - Math.max(HALT, Z.mindestens - 0.1));
  return Math.min(239, Math.round(175 + 30 * (t < 0.4 ? 0.6 * t + 0.5 * t * t : t - 0.08)));
};

/* ───────── 1, 2, 3a: ein Fenster bleibt stehen, darin wechselt der Ort ───────── */
const Fenster: React.FC<{ s: number }> = ({ s }) => {
  const zaehl = (ab: number, bis: number, n: number) => Math.round(interpolate(s, [ab, bis], [0, n], klemm));
  const oben = (n: number, max: number) => FUSS - Math.max(6, Math.min(max, n + 3)) * 12.6; // Zahl bleibt über der obersten Lage
  const voll44 = Z.vierundvierzig1 + 0.55, ab39 = Z.neununddreissig1 - 0.35, voll39 = Z.neununddreissig1 + 0.6;
  const a = zaehl(-0.3, voll44, 44), b = zaehl(ab39, voll39, 39);
  const weg = von(s, T.ort - 0.1, 0.42, 0, 1100, REIN);
  const ort = von(s, T.ort, 0.55, 0, 1, FAHRT);
  const h = von(s, T.huerde, 0.6, 0, 1, FAHRT);
  const hoehe = 600 + 40 * ort - 170 * h;
  const fort = von(s, T.namen, 0.55, 0, 1, FAHRT);
  const nah = von(s, voll39, T.ort - voll39, 1, 1.035, Easing.inOut(Easing.quad)); // ruhige Fahrt auf den Unterschied, während die Frage zu Ende geht
  const name = von(s, Z.siegmund - 0.05, 0.4) * (1 - von(s, T.huerde - 0.05, 0.25));
  return (
    <AbsoluteFill style={{ translate: `0px ${-1250 * fort}px` }}>
      <AbsoluteFill style={{ scale: String(s < T.ort ? nah : 1 + (nah - 1) * (1 - ort)), transformOrigin: "540px 620px" }}>
        <div style={{ position: "absolute", left: 40, top: 286 + 14 * ort, width: 1000, height: hoehe, overflow: "hidden", borderRadius: 6, boxShadow: "0 40px 90px rgba(0,0,0,0.8)" }}>
          {ort < 1 && (
            <div style={{ position: "absolute", inset: 0, translate: `${-1000 * ort}px 0px` }}>
              <Img src={staticFile("phase-08a/bild/saal-1825.jpg")} style={{ position: "absolute", left: -70, top: -40, width: 1140, scale: String(von(s, 0, 7, 1.07, 1, Easing.linear)), filter: "saturate(0.75) brightness(1.55) contrast(1.05)" }} />
              <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,11,17,0.12) 0%, rgba(8,11,17,0.45) 50%, rgba(8,11,17,0.90) 100%)" }} />
            </div>
          )}
          {ort > 0 && (
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", translate: `${1000 * (1 - ort)}px 0px` }}>
              <Img src={staticFile("phase-10a/landtag.jpg")} style={{ position: "absolute", left: von(s, T.ort, T.namen - T.ort, 0, -40, Easing.linear), top: -90 - 135 * h, width: 1040 + 40 * h }} />
            </div>
          )}
        </div>
        {weg < 1100 && (
          <div style={{ position: "absolute", inset: 0, translate: `0px ${weg}px`, opacity: 1 - weg / 1100 }}>
            <Stoss n={44} x={104} s={s} ab={-0.3} dauer={voll44 + 0.1} />
            <Stoss n={39} x={578} sitz s={s} ab={ab39} dauer={voll39 - ab39 - 0.15} />
            <div style={{ position: "absolute", left: 104, width: 398, top: oben(a, 44) - 350 }}><Kopf zahl={a} wort="STIMMEN" farbe={GELB} /></div>
            {b > 0 && <div style={{ position: "absolute", left: 578, width: 398, top: oben(b, 39) - 350 }}><Kopf zahl={b} wort="AFD-SITZE" farbe={BLAU} /></div>}
          </div>
        )}
      </AbsoluteFill>
      {s < T.ort + 0.2 ? (
        <><Quelle top={202}>Sitze: Landeswahlleiterin · Stimmen: Landtag Sachsen-Anhalt</Quelle><Quelle top={240}>Foto: Olaf Kosinsky, CC BY-SA 3.0 de (bearbeitet)</Quelle></>
      ) : s < T.huerde + 0.3 ? (
        <><Quelle top={202}>Landtag in Magdeburg, Archivfoto</Quelle><Quelle top={240}>Foto: Torsten Maue, CC BY-SA 2.0</Quelle></>
      ) : (
        <><Quelle top={202}>Sitze: Landeswahlleiterin · Mehrheit: Landtag Sachsen-Anhalt</Quelle><Quelle top={240}>Archivfoto: Torsten Maue, CC BY-SA 2.0 (Ausschnitt)</Quelle></>
      )}
      {name > 0 && (
        <div style={{ position: "absolute", left: 60, top: 985, opacity: name, translate: `${-30 * (1 - name)}px 0px` }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 124, lineHeight: 1.12, color: "#fff", textShadow: "0 10px 30px #000" }}>ULRICH SIEGMUND</div>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 50, lineHeight: 1.3, letterSpacing: 2, color: BLAU }}>AFD</div>
        </div>
      )}
      {h > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: h, translate: `0px ${60 * (1 - h)}px` }}>
          {/* Erst 42 leere Plätze, dann die Linie auf ihr Wort. Die Sitze laufen erst mit „die AfD allein“ ein und bleiben vor der Linie stehen */}
          <Latte n={42} top={960} platz={(i) => von(s, T.huerde + 0.25 + i * 0.03, 0.25)} luecke={von(s, Z.allein + 0.45, 0.3)} ziel={von(s, Z.zweiundvierzig - 0.05, 0.35)} zahl={zaehl(Z.allein - 0.5, Z.allein + 0.6, 39)} blau={(i) => (i < 39 ? von(s, Z.allein - 0.5 + i * 0.026, 0.2) : 0)} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ───────── 3b: Die Kamera fährt den Tisch hinunter zu den Namensschildern ───────── */
const Namen: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill style={{ translate: `0px ${1250 * (1 - von(s, T.namen, 0.55, 0, 1, FAHRT))}px` }}>
    <AbsoluteFill style={{ scale: String(von(s, T.namen, T.zettel - T.namen, 1, 1.02, Easing.linear)), transformOrigin: "540px 700px" }}>
      <Quelle>Ankündigungen vor der Wahl · Quellen: LTO, ZDFheute</Quelle>
      <Schild name="CDU" x={60} y={416} k={1} />
      <Schild name="SPD" x={552} y={416} k={von(s, Z.spd - 0.05, 0.3)} />
      <Schild name="GRÜNE" x={60} y={608} k={von(s, Z.gruene - 0.05, 0.3)} />
      <Schild name="LINKE" x={552} y={608} k={von(s, Z.linke - 0.05, 0.3)} />
      <Gruppe top={320} k={von(s, Z.angekuendigt, 0.3)}>WOLLEN SEINE WAHL VERHINDERN</Gruppe>
      <Schild name="BSW" x={60} y={960} k={von(s, Z.bsw - 0.05, 0.3)} />
      <Gruppe top={864} k={von(s, Z.enthalten - 0.1, 0.3)}>WILL SICH ENTHALTEN</Gruppe>
    </AbsoluteFill>
  </AbsoluteFill>
);

/* ───────── 4: 41 Stimmzettel, ein leeres Feld, die Fahrt hinein öffnet den Saal ───────── */
const FELD_X = 158, FELD_Y = 476, LX = 24, LY = 16;
const Wertung: React.FC<{ zahl: number; k: number }> = ({ zahl, k }) => (
  <div style={{ ...SCHILD, position: "absolute", left: FELD_X, right: 1080 - (LEER.x + ZB), top: 288, display: "flex", justifyContent: "space-between", alignItems: "flex-end", opacity: k }}>
    <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
      <div style={{ fontSize: 158, lineHeight: 1.05, color: GELB }}>{zahl}</div>
      <div style={{ fontSize: 54, lineHeight: 1.2, paddingBottom: 18, letterSpacing: 2 }}>STIMMEN</div>
    </div>
    <div style={{ fontSize: 54, lineHeight: 1.2, paddingBottom: 18, letterSpacing: 2 }}>42 NÖTIG</div>
  </div>
);
const EineFehlt: React.FC<{ s: number }> = ({ s }) => {
  const t = s - T.zettel;
  const fahrt = von(s, T.fahrt, 0.9, 0, 1, FAHRT), auf = von(s, AUF, 0.6, 0, 1, FAHRT);
  const zoom = 1 + (ZIEL.b / ZB - 1) * fahrt;
  const tx = (ZIEL.x - LEER.x) * fahrt, ty = (ZIEL.y - LEER.y) * fahrt;
  const leer = { l: LEER.x + tx, t: LEER.y + ty, b: ZB * zoom, h: ZH * zoom };
  const r = (a: number, b: number) => a + (b - a) * auf;
  const liegt = (i: number) => von(t, 0.02 + i * 0.03, 0.26);
  const glut = von(s, Z.einzige - 0.1, 0.35); // das leere Feld leuchtet erst, wenn es gemeint ist
  const text = 1 - von(s, T.fahrt, 0.35);
  return (
    <>
      <div style={{ opacity: text }}><Quelle>Erster Wahlgang · Stimmen: Landtag Sachsen-Anhalt</Quelle></div>
      <Wertung zahl={Array.from({ length: 41 }, (_, i) => i).filter((i) => liegt(i) > 0.3).length} k={text} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${LEER.x}px ${LEER.y}px`, translate: `${tx}px ${ty}px`, scale: String(zoom) }}>
        {Array.from({ length: 41 }, (_, i) => {
          const k = liegt(i);
          return k > 0 && (
            <div key={i} style={{ position: "absolute", left: FELD_X + (i % 7) * (ZB + LX), top: FELD_Y + Math.floor(i / 7) * (ZH + LY), width: ZB, height: ZH, opacity: Math.min(1, k * 2), translate: `0px ${(1 - k) * -40}px`, scale: String(1 + (1 - k) * 0.12), filter: `brightness(${(0.80 + 0.20 * Math.min(1, (i % 7) / 6 * 0.45 + Math.floor(i / 7) / 5 * 0.55)) * (1 - 0.28 * glut)})` }}>
              <Zettel i={i} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: LEER.x, top: LEER.y, width: ZB, height: ZH, borderRadius: 3, background: "rgba(0,0,0,0.62)", boxShadow: `inset 0 7px 14px rgba(0,0,0,0.95), inset 0 0 0 3px rgba(255,210,63,${0.35 + 0.65 * glut}), 0 0 46px rgba(255,210,63,${0.7 * glut})` }} />
      </div>
      {s >= AUF && (
        <>
          <AbsoluteFill style={{ clipPath: `inset(${r(leer.t, 0)}px ${r(1080 - leer.l - leer.b, 0)}px ${r(1920 - leer.t - leer.h, 0)}px ${r(leer.l, 0)}px)` }}><Saal s={s} /></AbsoluteFill>
          {auf < 1 && <div style={{ position: "absolute", left: r(leer.l, 0), top: r(leer.t, 0), width: r(leer.b, 1080), height: r(leer.h, 1920), boxSizing: "border-box", border: `${4 * zoom}px solid ${GELB}`, boxShadow: "0 0 60px rgba(255,210,63,0.45), 0 30px 80px rgba(0,0,0,0.7)", opacity: 1 - auf * 0.6 }} />}
        </>
      )}
    </>
  );
};

/* ───────── 5 und 6: ein durchgehender 3D-Vorgang von der Urne bis zu den fünf Zetteln ───────── */
const Saal: React.FC<{ s: number }> = ({ s }) => {
  const f = filmbild(s), a = ANKER[f];
  const src = staticFile(`fuenf-stimmen/film/${String(f).padStart(4, "0")}.jpg`);
  const zoom = von(s, HALT - 0.5, T.namenlos - HALT + 1, 1, 1.045, Easing.inOut(Easing.quad)); // die Kamera friert nie ein
  const zwei = von(s, Z.vierundvierzig2 - 0.05, 0.25) * (1 - von(s, Z.hoechstens - 0.3, 0.3));
  const sitze = von(s, Math.max(Z.neununddreissig2 + 0.1, FILM_AB + 146 / 30), 0.3), fuenf = von(s, Z.fuenf - 0.05, 0.3), andere = von(s, Z.anderen1 - 0.05, 0.3);
  return (
    <AbsoluteFill style={{ backgroundColor: "#111", overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(zoom), transformOrigin: "480px 900px" }}>
        <Img src={src} style={{ position: "absolute", top: 1920 - HOCH - 1, width: 1080, height: 1920, transform: "scaleY(-1)" }} />
        <Img src={src} style={{ position: "absolute", top: -HOCH, width: 1080, height: 1920 }} />
        {/* Nur der Stapel mit den 44 bekommt ein Schild, die beiden anderen spielen keine Rolle */}
        {f >= 118 && f < 165 && a?.marke44 && (
          <div style={{ position: "absolute", left: (a.marke44[0] + a.fuss44[0]) / 2 - 200, width: 400, top: (a.marke44[1] + a.fuss44[1]) / 2 - HOCH - 80, textAlign: "center", fontFamily: ANTON_SCHRIFT, color: "#17191d", opacity: Math.min(1, (f - 118) / 8, (165 - f) / 8) }}>
            <div style={{ fontSize: 112, lineHeight: 1.05 }}>44</div>
            <div style={{ fontSize: 38, lineHeight: 1.2, letterSpacing: 2 }}>STIMMEN</div>
          </div>
        )}
        {f >= 165 && a.marke39 && (
          <div style={{ ...SCHILD, position: "absolute", left: (a.marke39[0] + a.fuss39[0]) / 2 - 200, width: 400, top: a.marke39[1] - HOCH + 72, textAlign: "center", opacity: sitze, scale: String(0.9 + 0.1 * sitze) }}>
            <div style={{ fontSize: 190, lineHeight: 1.05 }}>39</div>
            <div style={{ fontSize: 54, lineHeight: 1.2, letterSpacing: 3 }}>AFD-SITZE</div>
          </div>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,8,12,0.70) 0%, rgba(6,8,12,0.55) 13%, rgba(6,8,12,0) 21%, rgba(6,8,12,0) 62%, rgba(6,8,12,0.5) 69%, rgba(6,8,12,0.88) 92%)" }} />
      <AbsoluteFill style={{ opacity: zwei, background: "linear-gradient(180deg, rgba(6,8,12,0.55) 0%, rgba(6,8,12,0.55) 22%, rgba(6,8,12,0) 31%)" }} />
      <AbsoluteFill style={{ opacity: fuenf, background: "radial-gradient(ellipse 48% 11% at 76% 21.5%, rgba(6,8,12,0.72) 0%, rgba(6,8,12,0.5) 55%, rgba(6,8,12,0) 100%)" }} />
      <div style={{ opacity: von(s, AUF + 0.4, 0.3) }}>
        <Quelle top={202}>{s < Z.hoechstens - 0.2 ? "Zweiter Wahlgang · Stimmen: Landtag Sachsen-Anhalt" : "Modell · Sitze: Landeswahlleiterin · Stimmen: Landtag Sachsen-Anhalt"}</Quelle>
        <Quelle top={240}>{s < Z.hoechstens - 0.2 ? "Modell · Saal: Olaf Kosinsky, CC BY-SA 3.0 de (bearbeitet)" : "Saal: Olaf Kosinsky, CC BY-SA 3.0 de (bearbeitet)"}</Quelle>
      </div>
      <Wertung zahl={44} k={zwei} />
      <div style={{ ...SCHILD, position: "absolute", left: 490, top: 318 }}>
        <div style={{ fontSize: 100, lineHeight: 1.12, color: GELB, opacity: fuenf, translate: `${-24 * (1 - fuenf)}px 0px` }}>MINDESTENS 5</div>
        <div style={{ fontSize: 48, lineHeight: 1.25, letterSpacing: 1, opacity: andere }}>AUS ANDEREN FRAKTIONEN</div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 7: Die fünf Zettel aus dem Saal werden umgedreht, auch hinten steht kein Name ───────── */
const POSE: React.CSSProperties = { position: "absolute", left: 170, top: 540, width: 740, height: 740, filter: "brightness(1.12)", maskImage: "linear-gradient(180deg, #000 72%, transparent 97%)" };
const Namenlos: React.FC<{ s: number }> = ({ s }) => {
  const figur = von(s, T.namenlos + 0.25, 0.5), ratlos = s >= Z.zeigt + 0.1;
  const ruck = ratlos ? von(s, Z.zeigt + 0.1, 0.35, 1.04, 1) : 1;
  return (
    <>
      <div style={{ opacity: figur, translate: `0px ${60 * (1 - figur)}px`, scale: String(ruck), transformOrigin: "540px 1200px" }}>
        <Img src={staticFile("fuenf-stimmen/a-2-nachdenklich-kinn-halten.png")} style={{ ...POSE, opacity: ratlos ? 0 : 1 }} />
        <Img src={staticFile("fuenf-stimmen/a-7-achselzucken-ratlos.png")} style={{ ...POSE, opacity: ratlos ? 1 : 0 }} />
      </div>
      {[0, 1, 2, 3, 4].map((i) => {
        const k = von(s, T.namenlos + i * 0.05, 0.6, 0, 1, FAHRT);
        const dreh = von(s, Z.fraktionen2 + i * 0.13, 0.5, 0, 180, Easing.inOut(Easing.cubic));
        const x = 262 + (67 + 85 + i * 194 - 262) * k, y = 505 - i * 14 + (405 - 505 + i * 14) * k;
        return (
          <div key={i} style={{ position: "absolute", left: x - 44, top: y - 54.5, width: 88, height: 109, opacity: von(s, T.namenlos, 0.1), scale: `${4.3 - 2.37 * k} ${0.12 + 1.81 * k}`, translate: `0px ${Math.sin(s * 1.6 + i) * 5 * k}px` }}>
            <div style={{ position: "absolute", inset: 0, transform: `perspective(500px) rotateY(${dreh > 90 ? dreh - 180 : dreh}deg)` }}>
              {dreh <= 90 ? <Zettel i={i + 3} /> : <div style={{ position: "absolute", inset: 0, borderRadius: 3, background: PAPIER, boxShadow: "0 1px 1px rgba(0,0,0,0.5), 0 9px 16px rgba(0,0,0,0.55), inset 0 -54px 0 -51px rgba(90,75,50,0.10)" }}><div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 5, background: "linear-gradient(180deg, rgba(90,75,50,0.20), rgba(255,255,255,0.55) 45%, rgba(255,255,255,0))" }} /></div>}
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ───────── 8: Das Licht geht aus und auf dem amtlichen Auszug wieder an ───────── */
const M = DOK / (AUSSCHNITT.rechts - AUSSCHNITT.links);
const MARKEN = [{ x: 388.2, b: 107.6, oben: 702, ab: 0 }, { x: 56.7, b: 31.2, oben: 684.5, ab: 0.28 }];
const Verfassung: React.FC<{ s: number }> = ({ s }) => {
  const fort = von(s, T.schluss, 0.6, 0, 1, FAHRT), wort = von(s, Z.geheim, 0.3);
  return (
    <AbsoluteFill style={{ translate: `${-1150 * fort}px 0px` }}>
      <div style={{ position: "absolute", left: 40, top: 420, width: DOK, padding: "50px 0 62px", borderRadius: 3, background: "linear-gradient(165deg, #ffffff 0%, #fbf9f4 60%, #ece7dc 100%)", boxShadow: "0 2px 2px rgba(0,0,0,0.5), 0 14px 26px rgba(0,0,0,0.5), 0 60px 110px rgba(0,0,0,0.75)", scale: String(von(s, T.dunkel, T.schluss - T.dunkel, 1, 1.025, Easing.linear)) }}>
        <div style={{ position: "relative", width: DOK, height: (AUSSCHNITT.oben - AUSSCHNITT.unten) * M }}>
          <Img src={staticFile("phase-10b/verfassung-art65.png")} style={{ width: "100%", height: "100%", mixBlendMode: "multiply" }} />
          {MARKEN.map((m) => (
            <div key={m.x} style={{ position: "absolute", left: (m.x - AUSSCHNITT.links) * M - 5, top: (AUSSCHNITT.oben - m.oben) * M - 1, width: (m.b * M + 10) * von(s, Z.geheim - 0.35 + m.ab, 0.3, 0, 1, Easing.inOut(Easing.quad)), height: 15 * M, borderRadius: "3px 8px 4px 7px", background: GELB, mixBlendMode: "multiply" }} />
          ))}
        </div>
      </div>
      <Quelle top={786}>Verfassung des Landes Sachsen-Anhalt, Art. 65 Abs. 1</Quelle>
      <div style={{ ...SCHILD, position: "absolute", left: 60, top: 880, fontSize: 124, lineHeight: 1.12, opacity: wort, translate: `0px ${24 * (1 - wort)}px` }}>
        <div>„IN <span style={{ color: GELB }}>GEHEIMER</span></div>
        <div>ABSTIMMUNG“</div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 9: Ohne die fünf enden die Sitze vor der Linie ───────── */
const Schluss: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill style={{ translate: `${1150 * (1 - von(s, T.schluss, 0.6, 0, 1, FAHRT))}px 0px` }}>
    <Quelle top={202}>Sitze: Landeswahlleiterin · Stimmen: Landtag Sachsen-Anhalt</Quelle>
    <Quelle top={240}>Archivfoto 2018: Olaf Kosinsky, CC BY-SA 3.0 de (Ausschnitt)</Quelle>
    <div style={{ position: "absolute", left: 40, top: 300, width: 1000, height: 470, overflow: "hidden", borderRadius: 6, boxShadow: "0 40px 90px rgba(0,0,0,0.8)" }}>
      <Img src={staticFile("phase-08a/bild/saal-1803.jpg")} style={{ position: "absolute", left: 0, top: -20, width: 1000, scale: String(von(s, T.schluss, FUENF_STIMMEN_SEK - T.schluss, 1.06, 1, Easing.linear)), filter: "brightness(1.35)" }} />
    </div>
    <Latte
      n={44} top={960} blau={(i) => (i < 39 ? 1 : 0)}
      platz={(i) => (i < 42 ? 1 : 1 - von(s, Z.haette - 0.2, 0.4))} // übrig bleibt nur die Lücke bis zur Linie
      glut={0.45 + 0.55 * von(s, Z.nicht3 - 0.1, 0.4)}
      stimme={(i) => (i < 39 ? 0 : 1 - von(s, Z.ohne + 0.15 + (43 - i) * 0.14, 0.4))} />
  </AbsoluteFill>
);

const Ton: React.FC<{ ab: number; src: string; v: number; dauer?: number }> = ({ ab, src, v, dauer = 2 }) => (
  <Sequence from={Math.max(0, Math.round(ab * 30))} durationInFrames={Math.round(dauer * 30)} layout="none">
    <Audio src={src} volume={v} />
  </Sequence>
);
const eigen = (n: string) => staticFile(`fuenf-stimmen/${n}.wav`);
/** Musik trägt bis zur Grenze bei 39, schweigt bei den fünf und kommt für die Antwort leise zurück. */
const pegel = (s: number) => interpolate(s, [Z.hoechstens + 1.2, Z.mindestens - 0.35, Z.sicher, Z.haette, Z.ende, FUENF_STIMMEN_SEK - 0.1], [1, 0, 0, 0.7, 0.7, 0], klemm);

export const FuenfStimmen: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = useCurrentFrame() / fps;
  const saal = s >= AUF + 0.6;
  const licht = s < T.dunkel ? 1 - von(s, T.dunkel - 0.2, 0.18, 0, 1, Easing.linear) : von(s, T.dunkel, 0.28);
  return (
    <AbsoluteFill style={{ backgroundColor: "#06080c" }}>
      {!(saal && s < T.namenlos) && (
        <Raum licht={s < T.zettel ? "38% 30%" : s < T.namenlos ? "70% 52%" : s < T.dunkel ? "40% 24%" : "50% 32%"}>
          {s < T.namen + 0.6 && <Fenster s={s} />}
          {s >= T.namen && s < T.zettel && <Namen s={s} />}
          {s >= T.zettel && s < T.namenlos && <EineFehlt s={s} />}
          {s >= T.dunkel && s < T.schluss + 0.6 && <Verfassung s={s} />}
          {s >= T.schluss && <Schluss s={s} />}
        </Raum>
      )}
      {saal && s < T.namenlos + 0.4 && <AbsoluteFill style={{ opacity: 1 - von(s, T.namenlos, 0.4, 0, 1, Easing.linear) }}><Saal s={s} /></AbsoluteFill>}
      {s >= T.namenlos && s < T.dunkel && <Namenlos s={s} />}
      {licht < 1 && <AbsoluteFill style={{ backgroundColor: "#04050a", opacity: 1 - licht }} />}
      <Untertitel datei="fuenf-stimmen/untertitel.json" ruhig groesse={62} top={1200} stille={[T.ort, T.namen, T.zettel, T.namenlos, T.dunkel - 0.2, T.schluss].map((x) => x * 1000)} />
      <Audio src={staticFile("fuenf-stimmen/audio.wav")} />
      <Audio src={staticFile("fuenf-stimmen/musik.wav")} volume={(f) => pegel(f / 30)} />
      <Ton ab={0} src={eigen("stapel44")} v={0.5} dauer={3} />
      <Ton ab={Z.neununddreissig1 - 0.35} src={eigen("stapel39")} v={0.5} />
      <Ton ab={T.ort} src={eigen("gleiten")} v={0.16} />
      <Ton ab={Z.allein + 0.62} src={klang("stempel-dumpf")} v={0.22} />
      <Ton ab={T.namen} src={eigen("gleiten")} v={0.14} />
      <Ton ab={T.zettel} src={eigen("zettel41")} v={0.34} />
      <Ton ab={FILM_AB + 0.2} src={klang("papier")} v={0.5} />
      <Ton ab={FILM_AB + 0.75} src={eigen("regen")} v={0.22} dauer={3} />
      <Ton ab={HALT - 1.1} src={eigen("stapel39")} v={0.35} />
      <Ton ab={Z.mindestens - 0.05} src={klang("papier")} v={0.6} />
      <Ton ab={Z.fraktionen2} src={eigen("wenden")} v={0.8} />
      <Ton ab={T.dunkel - 0.2} src={klang("klick")} v={0.3} />
      <Ton ab={Z.geheim - 0.35} src={eigen("marker")} v={0.35} />
      <Ton ab={T.schluss} src={eigen("gleiten")} v={0.14} />
      <Ton ab={Z.ohne + 0.15} src={eigen("wenden")} v={0.45} />
    </AbsoluteFill>
  );
};
