import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { BAUPLAN, BauplanBox, BauplanGrund, GluehLinie, RauerGrund } from "./doku-bausteine";
import { EXPO, klemm, mix, NOIR_ORANGE, rein, SANFT, schwung } from "./noir-buehne";
import { TEXT_SCHRIFT } from "./stil";
import { useFlaeche } from "./format";

// Doku-Bausteine Teil 3 (16:9 und 9:16) aus der zweiten Vorbild-Analyse vom 01.12.2026
// (planung/visuelle-techniken.md, „Nachtrag 01.12.2026“):
// AkteurKette (Hood) · PersonenKette (Simplicissimus) · ZitatStapel (Fern) · OrtZeitChip (Simplicissimus/Barely Sociable)
// Alle Zeiten in Sekunden (s = aktuelle Zeit, ab = Startzeit).


/* ───────── 11. AkteurKette: Wer gibt wem was? ───────── */
// Stationen (Firma, Täter, Bank …) im Bauplan-Stil. Gegenstände wandern auf ein Wort in einem Bogen
// von Station zu Station und bleiben dort liegen. So wird ein Ablauf (Daten raus → Lösegeld rein) ohne Text erzählt.
export type Station = { name: string; icon: React.ReactNode; x: number; y: number; ab: number; alarmAb?: number };
export type Gegenstand = { icon: React.ReactNode; von: number; nach: number; ab: number; dauer?: number; farbe?: string; anzahl?: number };

// Bogen zwischen zwei Punkten, immer seitlich zur Verbindung (funktioniert waagerecht und senkrecht)
const bogenPunkt = (ax: number, ay: number, bx: number, by: number, staerke: number) => {
  const dx = bx - ax;
  const dy = by - ay;
  const l = Math.hypot(dx, dy) || 1;
  return { mx: (ax + bx) / 2 + (-dy / l) * staerke, my: (ay + by) / 2 + (dx / l) * staerke };
};

export const AkteurKette: React.FC<{ s: number; ab: number; titel?: string; stationen: Station[]; gegenstaende: Gegenstand[]; boxB?: number; boxH?: number }> = ({
  s,
  ab,
  titel,
  stationen,
  gegenstaende,
  boxB,
  boxH,
}) => {
  const { W, H } = useFlaeche();
  // Groß genug, dass die Bühne die Fläche füllt (Regel „ganze Fläche nutzen“)
  const b = boxB ?? Math.round(Math.min(W, H) * 0.44);
  const h = boxH ?? Math.round(b * 0.78);
  const mass = b / 300; // Icons werden für eine 300er-Box geliefert und hier mitskaliert
  const teil = Math.round(b * 0.3);
  // Wie viele Gegenstände liegen schon an jeder Station? (für den Stapel-Versatz)
  const ankunft = new Map<number, number>();
  return (
    <AbsoluteFill>
      <BauplanGrund s={s} ab={ab} titel={titel} />
      {/* Spuren zwischen den Stationen, sobald dort etwas wandert */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {gegenstaende.map((g, i) => {
          const a = stationen[g.von];
          const z = stationen[g.nach];
          const { mx, my } = bogenPunkt(a.x, a.y, z.x, z.y, b * 0.4);
          return <GluehLinie key={i} s={s} ab={g.ab - 0.3} d={`M${a.x} ${a.y} Q${mx} ${my} ${z.x} ${z.y}`} dauer={0.5} gestrichelt breite={4} farbe={g.farbe ?? BAUPLAN} />;
        })}
      </svg>
      {stationen.map((st, i) => (
        <BauplanBox
          key={i}
          s={s}
          ab={st.ab}
          x={st.x}
          y={st.y}
          b={b}
          h={h}
          labelGroesse={Math.round(30 * mass)}
          label={st.name}
          icon={<div style={{ transform: `scale(${mass * 1.25})`, display: "flex" }}>{st.icon}</div>}
          alarm={st.alarmAb !== undefined && s >= st.alarmAb}
        />
      ))}
      {gegenstaende.map((g, i) => {
        const n = g.anzahl ?? 1;
        const dauer = g.dauer ?? 1.1;
        const a = stationen[g.von];
        const z = stationen[g.nach];
        const platz = ankunft.get(g.nach) ?? 0;
        ankunft.set(g.nach, platz + 1);
        if (s < g.ab - 0.2) return null;
        const farbe = g.farbe ?? BAUPLAN;
        // Start und Ziel: neben der Box (rechts oben), damit nichts das Icon verdeckt
        const ablage = (st: Station, p: number) => ({ x: st.x + b / 2 + teil * 0.15 - p * teil * 0.25, y: st.y - h / 2 - teil * 0.2 + p * teil * 0.2 });
        const p0 = ablage(a, 0);
        return (
          <React.Fragment key={i}>
            {new Array(n).fill(0).map((_, j) => {
              const t0 = g.ab + j * 0.12;
              const k = interpolate(s, [t0, t0 + dauer], [0, 1], { ...klemm, easing: SANFT });
              const p1 = ablage(z, platz + j * 0.4);
              const { mx, my } = bogenPunkt(p0.x, p0.y, p1.x, p1.y, b * 0.4);
              const x = (1 - k) * (1 - k) * p0.x + 2 * (1 - k) * k * mx + k * k * p1.x;
              const y = (1 - k) * (1 - k) * p0.y + 2 * (1 - k) * k * my + k * k * p1.y;
              const auf = Math.min(1.1, schwung(s, t0 - 0.2));
              return (
                <div
                  key={j}
                  style={{
                    position: "absolute",
                    left: x - teil / 2,
                    top: y - teil / 2,
                    width: teil,
                    height: teil,
                    borderRadius: teil * 0.2,
                    border: `${Math.max(3, Math.round(4 * mass))}px solid ${farbe}`,
                    background: "rgba(10,8,6,0.92)",
                    color: farbe,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${auf}) rotate(${mix(-6, 6, k) * (j % 2 ? -1 : 1)}deg)`,
                    boxShadow: `0 0 ${24 * mass}px ${farbe}88, 0 12px 20px rgba(0,0,0,0.7)`,
                  }}
                >
                  <div style={{ transform: `scale(${mass * 1.2})`, display: "flex" }}>{g.icon}</div>
                </div>
              );
            })}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};


/* ───────── 12. PersonenKette: Wer hängt mit wem zusammen? ───────── */
// Porträts erscheinen nacheinander, Kettenglieder schließen sich zwischen ihnen.
// Ab `hervorAb` wird eine Person farbig und groß, alle anderen grau und dunkler (Simplicissimus-Trick).
export type Person = { bild: string; name: string; rolle?: string; ab: number };

const Kettenglieder: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; dicke: number }> = ({ x1, y1, x2, y2, k, dicke }) => {
  const laenge = Math.hypot(x2 - x1, y2 - y1);
  const winkel = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const glied = dicke * 7;
  const anzahl = Math.max(3, Math.floor(laenge / (glied * 0.8)));
  const glieder: React.ReactNode[] = [];
  for (let i = 0; i < anzahl; i++) {
    const kk = interpolate(k * anzahl, [i, i + 1], [0, 1], klemm);
    if (kk <= 0) continue;
    const t = (i + 0.5) / anzahl;
    const cx = x1 + t * (x2 - x1);
    const cy = y1 + t * (y2 - y1);
    glieder.push(
      <ellipse
        key={i}
        cx={0}
        cy={0}
        rx={glied * 0.55}
        ry={i % 2 ? dicke * 0.9 : glied * 0.28}
        fill="none"
        stroke="url(#kettenStahl)"
        strokeWidth={dicke}
        opacity={kk}
        transform={`translate(${cx} ${cy - (1 - kk) * 30}) rotate(${winkel})`}
        style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.7))" }}
      />,
    );
  }
  return <>{glieder}</>;
};

export const PersonenKette: React.FC<{ s: number; ab: number; personen: Person[]; ketten?: [a: number, b: number, ab: number][]; hervor?: { index: number; ab: number } }> = ({ s, ab, personen, ketten, hervor }) => {
  const { W, H, hoch } = useFlaeche();
  const n = personen.length;
  // Querformat: nebeneinander über die ganze Breite. Hochformat: im Zickzack von oben nach unten.
  const breite = hoch ? Math.min(420, (H * 0.78) / n / 1.25) : Math.min(520, (W - 240) / n - 70);
  const bildH = breite * 1.18;
  const pos = personen.map((_, i) =>
    hoch
      ? { x: W / 2 + (i % 2 ? 1 : -1) * W * 0.2 * (n > 1 ? 1 : 0), y: H * 0.13 + ((i + 0.5) / n) * H * 0.74 }
      : { x: 120 + ((i + 0.5) / n) * (W - 240), y: H * 0.47 },
  );
  const autoKetten = ketten ?? personen.slice(1).map((p, i) => [i, i + 1, p.ab + 0.5] as [number, number, number]);
  const hk = hervor ? interpolate(s, [hervor.ab, hervor.ab + 0.6], [0, 1], { ...klemm, easing: SANFT }) : 0;
  const drift = Math.sin((s - ab) * 0.35) * 8;
  // Kette von Rahmenrand zu Rahmenrand
  const randPunkt = (a: { x: number; y: number }, z: { x: number; y: number }) => {
    const dx = z.x - a.x;
    const dy = z.y - a.y;
    const l = Math.hypot(dx, dy) || 1;
    const r = Math.min(breite / 2 / Math.abs(dx / l || 1e-6), bildH / 2 / Math.abs(dy / l || 1e-6)) - 12;
    return { x: a.x + (dx / l) * r, y: a.y + (dy / l) * r };
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton="#0e0d0f" />
      {/* Lichtkegel von oben */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 75% at 50% 25%, rgba(255,200,150,0.12) 0%, transparent 70%)" }} />
      <AbsoluteFill style={{ transform: `translateX(${drift}px)` }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="kettenStahl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f1f1f5" />
              <stop offset="50%" stopColor="#9a9aa4" />
              <stop offset="100%" stopColor="#45454c" />
            </linearGradient>
          </defs>
          {autoKetten.map(([a, z, t], i) => {
            const k = interpolate(s, [t, t + 0.7], [0, 1], klemm);
            if (k <= 0) return null;
            const p1 = randPunkt(pos[a], pos[z]);
            const p2 = randPunkt(pos[z], pos[a]);
            return <Kettenglieder key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} k={k} dicke={Math.round(breite / 30)} />;
          })}
        </svg>
        {personen.map((p, i) => {
          if (s < p.ab) return null;
          const k = Math.min(1.06, schwung(s, p.ab));
          const istHervor = hervor?.index === i;
          const grau = hervor ? (istHervor ? 1 - hk : hk) : 1;
          const gross = istHervor ? 1 + 0.12 * hk : 1 - 0.06 * hk;
          const hell = istHervor ? 1 : 1 - 0.45 * hk;
          const namenSeite = hoch ? (i % 2 ? "links" : "rechts") : "unten";
          return (
            <div key={i} style={{ position: "absolute", left: pos[i].x - breite / 2, top: pos[i].y - bildH / 2, width: breite, height: bildH, transform: `scale(${k * gross})`, opacity: Math.min(1, k * 1.4), zIndex: istHervor ? 2 : 1 }}>
              <div
                style={{
                  width: breite,
                  height: bildH,
                  borderRadius: `${breite / 2}px ${breite / 2}px 18px 18px`,
                  overflow: "hidden",
                  border: `6px solid ${istHervor && hk > 0.5 ? NOIR_ORANGE : "#cfc8bd"}`,
                  boxSizing: "border-box",
                  boxShadow: istHervor && hk > 0 ? `0 0 ${60 * hk}px ${NOIR_ORANGE}99, 0 30px 50px rgba(0,0,0,0.7)` : "0 30px 50px rgba(0,0,0,0.7)",
                  filter: `grayscale(${grau}) brightness(${hell})`,
                }}
              >
                <Img src={staticFile(p.bild)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%" }} />
              </div>
              <div
                style={{
                  position: "absolute",
                  ...(namenSeite === "unten" ? { left: -60, right: -60, top: bildH + 20, textAlign: "center" as const } : namenSeite === "rechts" ? { left: breite + 36, top: bildH * 0.38, width: W * 0.4 } : { right: breite + 36, top: bildH * 0.38, width: W * 0.4, textAlign: "right" as const }),
                }}
              >
                <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: hoch ? 50 : 54, letterSpacing: 2, color: istHervor && hk > 0.5 ? NOIR_ORANGE : "#f1ede6", textTransform: "uppercase", opacity: hell, textShadow: "0 3px 10px #000" }}>{p.name}</div>
                {p.rolle ? <div style={{ marginTop: 4, fontFamily: TEXT_SCHRIFT, fontWeight: 500, fontSize: hoch ? 34 : 34, color: "#a8a29a", opacity: hell * rein(s, p.ab + 0.3) }}>{p.rolle}</div> : null}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};


/* ───────── 13. ZitatStapel: echte Sätze aus Artikeln und Akten ───────── */
// Jedes Zitat ist ein schräger Papierstreifen. Sie stapeln sich, das Schlüsselwort wird orange markiert
// (Markierung wächst von links). Ältere Streifen werden etwas dunkler. Quelle klein unten links am Streifen.
export type Zitat = { text: string; markiere?: string; markAb?: number; quelle: string; ab: number };

const MarkierterText: React.FC<{ text: string; markiere?: string; k: number }> = ({ text, markiere, k }) => {
  if (!markiere || !text.includes(markiere)) return <>{text}</>;
  const i = text.indexOf(markiere);
  return (
    <>
      {text.slice(0, i)}
      <span style={{ position: "relative", whiteSpace: "nowrap" }}>
        <span style={{ position: "absolute", left: -6, right: -6, top: "8%", bottom: "4%", background: NOIR_ORANGE, transformOrigin: "0 50%", transform: `scaleX(${k}) skewX(-6deg)`, borderRadius: 4, zIndex: 0 }} />
        <span style={{ position: "relative", zIndex: 1 }}>{markiere}</span>
      </span>
      {text.slice(i + markiere.length)}
    </>
  );
};

export const ZitatStapel: React.FC<{ s: number; ab: number; zitate: Zitat[] }> = ({ s, ab, zitate }) => {
  const { W, H, hoch } = useFlaeche();
  const sichtbar = zitate.filter((z) => s >= z.ab - 0.05);
  const breite = hoch ? W - 120 : Math.min(1560, W - 300);
  const abstand = hoch ? 380 : 250;
  // Der Stapel rutscht hoch, damit der neueste Streifen immer gut im Bild sitzt
  const camY = sichtbar.reduce((acc, z, i) => acc + (i === 0 ? 0 : interpolate(s, [z.ab, z.ab + 0.5], [0, abstand / 2], { ...klemm, easing: SANFT })), 0);
  const drift = (s - ab) * 4;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton="#0c0b0d" />
      <AbsoluteFill style={{ transform: `translateY(${-camY - drift}px)` }}>
        {zitate.map((z, i) => {
          if (s < z.ab - 0.05) return null;
          const k = interpolate(s, [z.ab, z.ab + 0.4], [0, 1], { ...klemm, easing: EXPO });
          const neuere = zitate.filter((zz, j) => j > i && s >= zz.ab).length;
          const dunkel = 1 - Math.min(0.5, neuere * 0.22);
          const dreh = (i % 2 ? 1.6 : -2.2) + (hoch ? 0 : i * 0.3);
          const y = H / 2 - (hoch ? 170 : 110) + i * abstand;
          const markK = interpolate(s, [z.markAb ?? z.ab + 0.7, (z.markAb ?? z.ab + 0.7) + 0.45], [0, 1], { ...klemm, easing: SANFT });
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: (W - breite) / 2 + (1 - k) * (i % 2 ? 180 : -180),
                top: y,
                width: breite,
                transform: `rotate(${dreh}deg) skewX(${i % 2 ? -3 : 3}deg)`,
                opacity: k,
                filter: `brightness(${dunkel})`,
                background: "linear-gradient(180deg, #f4efe4 0%, #e7e0d1 100%)",
                padding: hoch ? "34px 40px 54px" : "30px 48px 50px",
                boxSizing: "border-box",
                boxShadow: "0 30px 60px rgba(0,0,0,0.75), 0 6px 14px rgba(0,0,0,0.5)",
                clipPath: "polygon(0 4%, 2% 0, 30% 3%, 55% 0, 80% 2%, 100% 0, 99% 50%, 100% 100%, 70% 97%, 40% 100%, 12% 97%, 0 100%, 1% 50%)",
              }}
            >
              <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: hoch ? 56 : 56, lineHeight: 1.28, color: "#1c1813" }}>
                „<MarkierterText text={z.text} markiere={z.markiere} k={markK} />“
              </div>
              <div style={{ position: "absolute", left: hoch ? 40 : 48, bottom: 14, fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: "#7a7166", textTransform: "uppercase" }}>{z.quelle}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};


/* ───────── 14. OrtZeitChip: Ort und Datum beim Cold Open ───────── */
// Klein unten links (Hochformat: oben links, unten liegen die Untertitel), tippt sich, Strich wächst. Nur in langen Videos (Reels: kein Text im Bild).
export const OrtZeitChip: React.FC<{ s: number; ab: number; bis: number; ort: string; zeit: string }> = ({ s, ab, bis, ort, zeit }) => {
  const { H, hoch } = useFlaeche();
  if (s < ab || s > bis + 0.4) return null;
  const aus = interpolate(s, [bis, bis + 0.4], [1, 0], klemm);
  const strich = interpolate(s, [ab, ab + 0.5], [0, 1], { ...klemm, easing: SANFT });
  const tipp = (t: string, start: number) => t.slice(0, Math.floor(interpolate(s, [start, start + t.length * 0.035], [0, t.length], klemm)));
  return (
    <div style={{ position: "absolute", left: hoch ? 60 : 90, top: hoch ? 170 : H - 190, opacity: aus, fontFamily: "monospace", color: "#f1ede6" }}>
      <div style={{ width: 340 * strich, height: 3, background: NOIR_ORANGE, boxShadow: `0 0 10px ${NOIR_ORANGE}` }} />
      <div style={{ marginTop: 14, fontSize: 34, letterSpacing: 3, textTransform: "uppercase", textShadow: "0 2px 8px #000" }}>{tipp(ort, ab + 0.3)}</div>
      <div style={{ marginTop: 6, fontSize: 26, letterSpacing: 3, color: NOIR_ORANGE, textShadow: "0 2px 8px #000" }}>{tipp(zeit, ab + 0.3 + ort.length * 0.035 + 0.1)}</div>
    </div>
  );
};

