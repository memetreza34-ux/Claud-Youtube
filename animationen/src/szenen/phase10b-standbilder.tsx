import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ANTON_SCHRIFT, TEXT_SCHRIFT } from "../stil";
import { Buehne, FARBE, Frage, Halbrund, Svg } from "./reel14-siegmund";

/**
 * Phase 10b: Standbildproben zu Szene 1, 4 und 8 von „Fünf Stimmen“ (skripte/probe-fuenf-stimmen-v2.md).
 * „4-anschluss“ ist das erste 3D-Bild danach: Der Zettel liegt in beiden Bildern an derselben Stelle.
 * Gelb = abgegebene Stimme, Blau = AfD-Sitz, Weiß = nötige Mehrheit und Zettel in der Urne.
 */
export type Phase10bProps = { szene: "1" | "4" | "4-anschluss" | "8" };

const GELB = "#ffd23f";
const ZETTEL = { x: 600, y: 740, b: 150, h: 200 }; // über dem Schlitz der Urne in Filmbild 20
const ABSTAND = 24;
const FILM_BILD = "0020";
const HOCH = 200; // Filmversatz wie in phase10a-probe.tsx

const Quelle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 60, top: 236, whiteSpace: "nowrap", fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 28, color: "#d5dae0", textShadow: "0 2px 10px #000" }}>{children}</div>
);

/** Fester Untertitel, damit das Standbild so voll ist wie später das Video. */
const Zeile: React.FC<{ vor: string; wort: string; nach?: string }> = ({ vor, wort, nach = "" }) => (
  <div style={{ position: "absolute", left: 90, right: 150, top: 1260, textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 62, lineHeight: 1.2, color: "#fff", textShadow: "0 3px 8px #000, 0 0 26px rgba(0,0,0,0.8)" }}>
    {vor} <span style={{ color: GELB }}>{wort}</span>{nach}
  </div>
);

const Zahl: React.FC<{ zahl: string; wort: string; farbe: string }> = ({ zahl, wort, farbe }) => (
  <div style={{ textAlign: "center", fontFamily: ANTON_SCHRIFT, color: "#fff", textShadow: "0 10px 30px #000" }}>
    <div style={{ fontSize: 200, lineHeight: 1.05, color: farbe }}>{zahl}</div>
    <div style={{ fontSize: 54, lineHeight: 1.2, letterSpacing: 3 }}>{wort}</div>
  </div>
);

const Einstieg: React.FC = () => (
  <Buehne>
    <Quelle>Sitze: Landeswahlleiterin · Stimmen: Landtag Sachsen-Anhalt</Quelle>
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", gap: 90 }}>
      <Zahl zahl="44" wort="STIMMEN" farbe={GELB} />
      <Zahl zahl="39" wort="AFD-SITZE" farbe={FARBE.afd} />
    </div>
    <Svg>
      <Halbrund g={1.04} dy={375} farbe={(z) => (z.partei === "afd" ? FARBE.afd : null)} />
      {[0, 1, 2, 3, 4].map((i) => <Frage key={i} s={0} i={i} x={380 + i * 80} y={622} r={24} />)}
    </Svg>
    <Zeile vor="nur" wort="neununddreißig" nach=" Sitze" />
  </Buehne>
);

const EineFehlt: React.FC = () => (
  <Buehne>
    <Quelle>Erster Wahlgang · Landtag Sachsen-Anhalt</Quelle>
    <div style={{ position: "absolute", left: 0, width: ZETTEL.x - ABSTAND, top: 380 }}><Zahl zahl="41" wort="STIMMEN" farbe={GELB} /></div>
    {[1, 2, 3, 4].map((i) => (
      <div key={i} style={{ position: "absolute", left: ZETTEL.x - i * (ZETTEL.b + ABSTAND), top: ZETTEL.y, width: ZETTEL.b, height: ZETTEL.h, borderRadius: 6, background: GELB, boxShadow: "0 18px 40px rgba(0,0,0,0.7)" }} />
    ))}
    <div style={{ position: "absolute", left: ZETTEL.x, top: ZETTEL.y, width: ZETTEL.b, height: ZETTEL.h, boxSizing: "border-box", borderRadius: 6, border: "6px dashed #fff", background: "rgba(255,255,255,0.06)" }} />
    <div style={{ position: "absolute", left: ZETTEL.x + ZETTEL.b + ABSTAND / 2 - 4, top: 640, width: 8, height: 360, background: "#fff" }} />
    <div style={{ position: "absolute", left: ZETTEL.x + ZETTEL.b + ABSTAND + 12, top: 640, fontFamily: ANTON_SCHRIFT, color: "#fff", textShadow: "0 8px 24px #000" }}>
      <div style={{ fontSize: 120, lineHeight: 1.05 }}>42</div>
      <div style={{ fontSize: 54, lineHeight: 1.2, letterSpacing: 3 }}>NÖTIG</div>
    </div>
    <Zeile vor="nur eine einzige" wort="Stimme" />
  </Buehne>
);

const Anschluss: React.FC = () => {
  const src = staticFile(`phase-09/film/${FILM_BILD}.png`);
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      {/* ohne Farbe, damit der Zettel vor keiner Partei liegt; im Video kommt die Farbe erst nach dem Einwurf */}
      <AbsoluteFill style={{ filter: "grayscale(1) brightness(0.42) contrast(1.1)" }}>
        <Img src={src} style={{ position: "absolute", top: 1920 - HOCH - 1, width: 1080, height: 1920, transform: "scaleY(-1)" }} />
        <Img src={src} style={{ position: "absolute", top: -HOCH, width: 1080, height: 1920 }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: ZETTEL.x, top: ZETTEL.y, width: ZETTEL.b, height: ZETTEL.h, borderRadius: 6, background: "#f4f1ea", boxShadow: "0 20px 34px rgba(0,0,0,0.45)" }} />
      <Quelle>Modell · Saal: Olaf Kosinsky, CC BY-SA 3.0 de</Quelle>
      <Zeile vor="Im" wort="zweiten" />
    </AbsoluteFill>
  );
};

/** Ausschnitt aus Seite 28 des amtlichen PDFs, unverändert. Maße in PDF-Punkten, Ursprung unten links. */
const AUSSCHNITT = { links: 43, rechts: 510, unten: 667.5, oben: 765 };
const BREITE = 1000;
const M = BREITE / (AUSSCHNITT.rechts - AUSSCHNITT.links);
const MARKEN = [{ x: 388.2, b: 107.6, oben: 702 }, { x: 56.7, b: 31.2, oben: 684.5 }]; // „in geheimer Abstim-“ und „mung“

const Verfassung: React.FC = () => (
  <Buehne>
    <div style={{ position: "absolute", left: 40, top: 400, padding: "14px 0 26px", background: "#fff", boxShadow: "0 40px 90px rgba(0,0,0,0.85)" }}>
      <div style={{ position: "relative", width: BREITE, height: (AUSSCHNITT.oben - AUSSCHNITT.unten) * M }}>
        <Img src={staticFile("phase-10b/verfassung-art65.png")} style={{ width: "100%", height: "100%" }} />
        {MARKEN.map((m) => (
          <div key={m.x} style={{ position: "absolute", left: (m.x - AUSSCHNITT.links) * M - 3, top: (AUSSCHNITT.oben - m.oben) * M, width: m.b * M + 6, height: 14 * M, background: GELB, mixBlendMode: "multiply" }} />
        ))}
      </div>
    </div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 740, fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 66, lineHeight: 1.25, color: "#fff" }}>
      „… vom Landtag ohne Aussprache <span style={{ color: GELB }}>in geheimer Abstimmung</span> gewählt.“
    </div>
    <div style={{ position: "absolute", left: 60, top: 1020, fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 30, color: "#d5dae0" }}>Verfassung des Landes Sachsen-Anhalt, Art. 65 Abs. 1</div>
    <Zeile vor="Denn die Wahl war" wort="geheim" nach="." />
  </Buehne>
);

const SZENEN = { "1": Einstieg, "4": EineFehlt, "4-anschluss": Anschluss, "8": Verfassung };

export const Phase10bStandbild: React.FC<Phase10bProps> = ({ szene }) => {
  const Szene = SZENEN[szene];
  return <Szene />;
};
