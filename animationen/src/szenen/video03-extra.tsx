import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Ban, Check, CreditCard, Gavel, Hand, Landmark, PhoneOff, QrCode, UserRound } from "lucide-react";
import { RauerGrund } from "../doku-bausteine";
import { EXPO, klemm, mix, NOIR_GRUEN, NOIR_ORANGE, NOIR_ROT, rein, schwung } from "../noir-buehne";
import { ANTON_SCHRIFT, TEXT_SCHRIFT, ZAHLEN_SCHRIFT } from "../stil";
import { useFlaeche } from "../format";
import { PseudoQr } from "./video03-qrbrief";

// Video 03 – zweite Runde nach dem video-kritiker: Waage (Kapitel „Wer zahlt?“) und Regeln mit Helden.
const useMass = () => {
  const { W, H, hoch } = useFlaeche();
  return { W, H, hoch, u: Math.min(W, H) / 1080 };
};

/* ───────── Waage: Kunde gegen Bank ───────── */
export const WaageSzene: React.FC<{ s: number; ab: number; z: { handy: number; stempel: number; gericht: number } }> = ({ s, ab, z }) => {
  const { W, H, hoch, u } = useMass();
  const auf = interpolate(s, [ab, ab + 0.8], [0, 1], { ...klemm, easing: EXPO });
  const fall = interpolate(s, [z.handy, z.handy + 0.55], [0, 1], { ...klemm, easing: (x) => x * x });
  const kipp = s >= z.handy + 0.55 ? Math.min(1.08, schwung(s, z.handy + 0.55)) : 0;
  const winkel = 13 * kipp; // positiv = links (Kunde) sinkt
  const cx = W / 2;
  const cy = H * (hoch ? 0.42 : 0.6);
  const arm = (hoch ? 380 : 600) * u;
  const rad = (winkel * Math.PI) / 180;
  const pY = cy - 170 * u;
  const lx = cx - Math.cos(rad) * arm;
  const ly = pY + Math.sin(rad) * arm;
  const rx = cx + Math.cos(rad) * arm;
  const ry = pY - Math.sin(rad) * arm;
  const schale = (x: number, y: number, titel: string, icon: React.ReactNode, farbe: string) => (
    <div style={{ position: "absolute", left: x - 190 * u, top: y, width: 380 * u, textAlign: "center" }}>
      <svg width={380 * u} height={200 * u} style={{ display: "block", overflow: "visible" }}>
        <line x1={190 * u} y1={0} x2={30 * u} y2={170 * u} stroke="#bdb6aa" strokeWidth={3 * u} />
        <line x1={190 * u} y1={0} x2={350 * u} y2={170 * u} stroke="#bdb6aa" strokeWidth={3 * u} />
        <path d={`M${10 * u} ${170 * u} Q${190 * u} ${250 * u} ${370 * u} ${170 * u} Z`} fill="#2b241d" stroke={farbe} strokeWidth={4 * u} />
      </svg>
      <div style={{ marginTop: 50 * u, display: "flex", alignItems: "center", justifyContent: "center", gap: 16 * u, color: farbe, fontFamily: ANTON_SCHRIFT, fontSize: 80 * u }}>
        {icon}
        {titel}
      </div>
    </div>
  );
  const stK = interpolate(s, [z.stempel, z.stempel + 0.18], [0, 1], { ...klemm, easing: EXPO });
  const hammer = s >= z.gericht ? Math.min(1, (s - z.gericht) / 0.25) : 0;
  const hammerDreh = s >= z.gericht ? (s - z.gericht < 0.25 ? mix(-50, 10, hammer) : 10 - 10 * rein(s, z.gericht + 0.25, 0.3)) : -50;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton="#0e0c0b" />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 60% at 50% 35%, rgba(255,190,120,0.14), transparent 70%)" }} />
      <AbsoluteFill style={{ opacity: auf, transform: `translateY(${(1 - auf) * 60}px)` }}>
        {/* Säule und Balken */}
        <div style={{ position: "absolute", left: cx - 12 * u, top: cy - 170 * u, width: 24 * u, height: H * 0.34, background: "linear-gradient(90deg,#8f877a,#d8d0c2,#8f877a)", borderRadius: 8 * u }} />
        <div style={{ position: "absolute", left: cx - 160 * u, top: cy - 170 * u + H * 0.34, width: 320 * u, height: 30 * u, background: "#6e665a", borderRadius: 10 * u }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#d8d0c2" strokeWidth={14 * u} strokeLinecap="round" />
          <circle cx={cx} cy={cy - 170 * u} r={22 * u} fill={NOIR_ORANGE} />
        </svg>
        {schale(lx, ly, "KUNDE", <UserRound size={64 * u} />, NOIR_ROT)}
        {schale(rx, ry, "BANK", <Landmark size={64 * u} />, "#cfc8bd")}
        {/* Handy mit „Freigegeben“ fällt in die Kunden-Schale */}
        {s >= z.handy - 0.1 ? (
          <div style={{ position: "absolute", left: lx - 70 * u, top: mix(-300 * u, ly + 175 * u - 230 * u, fall), width: 140 * u, height: 260 * u, borderRadius: 24 * u, background: "#eef1f5", border: `${5 * u}px solid #2b2b31`, transform: `rotate(${mix(-30, -8, fall)}deg)`, boxShadow: "0 20px 40px rgba(0,0,0,0.7)", display: "flex", alignItems: "flex-end", padding: 12 * u, boxSizing: "border-box" }}>
            <div style={{ width: "100%", height: 44 * u, borderRadius: 22 * u, background: NOIR_GRUEN, color: "#fff", fontFamily: TEXT_SCHRIFT, fontWeight: 900, fontSize: 16 * u, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 * u }}>
              <Check size={18 * u} strokeWidth={3} /> Freigegeben
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
      {/* Stempel */}
      {stK > 0 ? (
        <div style={{ position: "absolute", left: W / 2, top: H * (hoch ? 0.2 : 0.18), transform: `translate(-50%,-50%) rotate(-8deg) scale(${mix(2.4, 1, stK)})`, padding: `${16 * u}px ${40 * u}px`, border: `${8 * u}px solid ${NOIR_ROT}`, color: NOIR_ROT, fontFamily: ANTON_SCHRIFT, fontSize: (hoch ? 96 : 120) * u, letterSpacing: 4 * u, background: "rgba(20,6,6,0.8)", boxShadow: `0 0 60px ${NOIR_ROT}55`, whiteSpace: "nowrap", opacity: stK }}>
          GROB FAHRLÄSSIG
        </div>
      ) : null}
      {/* Richterhammer */}
      {s >= z.gericht - 0.3 ? (
        <div style={{ position: "absolute", right: (hoch ? 60 : 140) * u, bottom: (hoch ? 520 : 120) * u, color: "#d8b27a", transformOrigin: "80% 80%", transform: `rotate(${hammerDreh}deg)`, opacity: rein(s, z.gericht - 0.3, 0.25), filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.7))" }}>
          <Gavel size={220 * u} strokeWidth={1.3} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────── Regeln mit Helden (16:9): große Regel links, Held rechts ───────── */
const REGEL_TEXT = [
  { titel: "Kein QR-Code aus Bankbriefen", sub: "Bank nur über App oder bekannte Adresse" },
  { titel: "Nie freigeben zum Stornieren", sub: "So funktioniert Stornieren nicht" },
  { titel: "Auflegen. Selbst anrufen.", sub: "Mit der Nummer von deiner Bankkarte" },
  { titel: "Karte & PIN nie rausgeben", sub: "Auch nicht an Kuriere" },
];

const Held: React.FC<{ i: number; s: number; t0: number; u: number }> = ({ i, s, t0, u }) => {
  const k = Math.min(1.05, schwung(s, t0 + 0.15));
  const nach = rein(s, t0 + 0.9, 0.35);
  if (i === 0)
    return (
      <div style={{ position: "relative", transform: `scale(${k})` }}>
        <div style={{ padding: 18 * u, background: "#fff", boxShadow: "0 30px 60px rgba(0,0,0,0.7)" }}>
          <PseudoQr groesse={440 * u} seed="bankbrief" />
        </div>
        <div style={{ position: "absolute", left: -40 * u, top: "50%", width: `calc(100% + ${80 * u}px)`, height: 34 * u, background: NOIR_ROT, borderRadius: 17 * u, transform: `rotate(-35deg) scaleX(${nach})`, boxShadow: `0 0 40px ${NOIR_ROT}` }} />
      </div>
    );
  if (i === 1)
    return (
      <div style={{ width: 680 * u, height: 160 * u, borderRadius: 80 * u, background: nach > 0.5 ? NOIR_ROT : NOIR_GRUEN, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 20 * u, whiteSpace: "nowrap", fontFamily: TEXT_SCHRIFT, fontWeight: 900, fontSize: 60 * u, transform: `scale(${k * (1 + 0.04 * Math.sin(s * 6))})`, boxShadow: `0 0 50px ${nach > 0.5 ? NOIR_ROT : NOIR_GRUEN}88` }}>
        {nach > 0.5 ? <Ban size={70 * u} /> : null}
        {nach > 0.5 ? "NICHT freigeben" : "Freigeben"}
      </div>
    );
  if (i === 2)
    return (
      <div style={{ position: "relative", width: 620 * u, height: 390 * u, borderRadius: 30 * u, background: "linear-gradient(135deg,#2c3e58,#141e2e)", border: "3px solid #8fb0d8", boxShadow: "0 30px 60px rgba(0,0,0,0.7)", transform: `perspective(${1600 * u}px) rotateY(${mix(180, 0, Math.min(1, k))}deg) scale(1.2)`, overflow: "hidden" }}>
        <div style={{ marginTop: 50 * u, height: 70 * u, background: "#0a0a0a" }} />
        <div style={{ margin: `${40 * u}px ${40 * u}px 0`, fontFamily: TEXT_SCHRIFT, fontSize: 26 * u, color: "#c9d4e4" }}>Kundenservice / Sperre</div>
        <div style={{ margin: `${10 * u}px ${40 * u}px 0`, display: "inline-block", padding: `${8 * u}px ${16 * u}px`, fontFamily: "monospace", fontSize: 46 * u, color: NOIR_ORANGE, border: `${3 * u}px solid ${NOIR_ORANGE}`, borderRadius: 10 * u, boxShadow: `0 0 ${30 * nach}px ${NOIR_ORANGE}` }}>0800 ••• •• ••</div>
        <PhoneOff size={80 * u} color="#c9d4e4" style={{ position: "absolute", right: 40 * u, bottom: 30 * u }} />
      </div>
    );
  return (
    <div style={{ position: "relative", width: 620 * u, height: 420 * u, transform: `scale(${k})` }}>
      <div style={{ position: "absolute", left: 0, top: 60 * u, width: 400 * u, height: 252 * u, borderRadius: 22 * u, background: "linear-gradient(135deg,#3a5a86,#1b2c45)", border: "3px solid #8fb0d8", transform: "rotate(-8deg)", boxShadow: "0 30px 60px rgba(0,0,0,0.7)" }}>
        <div style={{ position: "absolute", left: 40 * u, top: 90 * u, width: 70 * u, height: 54 * u, borderRadius: 8 * u, background: "linear-gradient(135deg,#f6d27a,#c69a2b)" }} />
        <CreditCard size={50 * u} color="#dbe7f7" style={{ position: "absolute", right: 24 * u, top: 20 * u }} />
      </div>
      <div style={{ position: "absolute", right: 0, top: 170 * u, width: 230 * u, height: 150 * u, background: "#f3e6a8", transform: "rotate(6deg)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Marker Felt', 'Comic Sans MS', cursive", fontSize: 54 * u, color: "#2a1d0c", boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }}>PIN ••••</div>
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) scale(${mix(2, 1, nach)})`, opacity: nach, color: NOIR_ROT, filter: `drop-shadow(0 0 30px ${NOIR_ROT})` }}>
        <Hand size={300 * u} strokeWidth={1.6} />
      </div>
    </div>
  );
};

export const RegelHeldSzene: React.FC<{ s: number; z: { r: number[] } }> = ({ s, z }) => {
  const { W, H, u } = useMass();
  const aktiv = z.r.reduce((a, t, i) => (s >= t ? i : a), -1);
  if (aktiv < 0) return <RauerGrund ton="#0d0c10" />;
  const t0 = z.r[aktiv];
  const k = Math.min(1.04, schwung(s, t0));
  const r = REGEL_TEXT[aktiv];
  const icons = [<QrCode key="q" size={110 * u} strokeWidth={1.3} />, <Ban key="b" size={110 * u} strokeWidth={1.3} />, <PhoneOff key="p" size={110 * u} strokeWidth={1.3} />, <CreditCard key="c" size={110 * u} strokeWidth={1.3} />];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton="#0d0c10" />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 45% 60% at 73% 50%, rgba(255,138,31,0.12), transparent 70%)" }} />
      {/* Fortschritt: vier Striche oben */}
      <div style={{ position: "absolute", left: 110 * u, top: 90 * u, width: W * 0.4, display: "flex", gap: 16 * u }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ flex: 1, height: 12 * u, borderRadius: 6 * u, background: i < aktiv ? "#5a4a38" : i === aktiv ? NOIR_ORANGE : "#2a2622" }} />
        ))}
      </div>
      {/* Regel links */}
      <div key={aktiv} style={{ position: "absolute", left: 110 * u, top: H * 0.2, width: W * 0.44, transform: `translateX(${(1 - Math.min(1, k)) * -60}px)`, opacity: Math.min(1, k * 1.4) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 30 * u, color: NOIR_ORANGE }}>
          <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 220 * u, lineHeight: 0.9 }}>{aktiv + 1}</div>
          {icons[aktiv]}
        </div>
        <div style={{ marginTop: 30 * u, fontFamily: ANTON_SCHRIFT, fontSize: 104 * u, color: "#f4efe6", lineHeight: 1.02 }}>{r.titel}</div>
        <div style={{ marginTop: 26 * u, fontFamily: TEXT_SCHRIFT, fontWeight: 600, fontSize: 40 * u, color: "#b8b0a6" }}>{r.sub}</div>
      </div>
      {/* Held rechts */}
      <div key={`h${aktiv}`} style={{ position: "absolute", left: W * 0.56, top: 0, width: W * 0.44, height: H, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Held i={aktiv} s={s} t0={t0} u={u} />
      </div>
    </AbsoluteFill>
  );
};

