import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { Ban, Check, CreditCard, Hand, Landmark, Mail, Phone, PhoneOff, QrCode, Skull, IdCard, Banknote, Lock } from "lucide-react";
import { RauerGrund } from "../doku-bausteine";
import { EXPO, klemm, lauf, mix, NOIR_GRUEN, NOIR_ORANGE, NOIR_ROT, rein, SANFT, schwung } from "../noir-buehne";
import { ANTON_SCHRIFT, TEXT_SCHRIFT, ZAHLEN_SCHRIFT } from "../stil";
import { useFlaeche } from "../format";

// Video 03 – Der Bankbrief mit dem QR-Code. Eigene Szenen (16:9, laufen auch im Hochformat für die Shorts).
// Held: der Brief (Papier → Code → Daten). Zweiter Held: das Handy (Anruf → App → Freigabe).
// Alle Zeiten in Sekunden; nicht gesetzte Zeiten = 9999 (passiert nie in dieser Szene).

const NIE = 9999;
const PAPIER = "#f3efe6";
const TINTE = "#1b1d24";
const BANKBLAU = "#24486e";

// Maß-Einheit: 1 = 1 px bei 1080 Höhe (Querformat) bzw. 1080 Breite (Hochformat)
const useMass = () => {
  const { W, H, hoch } = useFlaeche();
  return { W, H, hoch, u: Math.min(W, H) / 1080 };
};

const Nachgestellt: React.FC<{ u: number }> = ({ u }) => (
  <div style={{ position: "absolute", left: 40 * u, top: 36 * u, fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 20 * u, letterSpacing: 3 * u, color: "rgba(255,255,255,0.55)", border: `1.5px solid rgba(255,255,255,0.35)`, padding: `${4 * u}px ${10 * u}px`, borderRadius: 4 * u }}>
    NACHGESTELLT
  </div>
);

/* ───────── Pseudo-QR-Code (nicht scannbar, nur Requisite) ───────── */
export const PseudoQr: React.FC<{ groesse: number; seed?: string; farbe?: string; hell?: string }> = ({ groesse, seed = "qr", farbe = TINTE, hell = "#fff" }) => {
  const n = 25;
  const z = groesse / n;
  const finder = (x: number, y: number) => x < 7 && y < 7 ? [x, y] : x >= n - 7 && y < 7 ? [x - (n - 7), y] : x < 7 && y >= n - 7 ? [x, y - (n - 7)] : null;
  const zellen: React.ReactNode[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const f = finder(x, y);
      let an: boolean;
      if (f) {
        const [fx, fy] = f;
        const rand = fx === 0 || fy === 0 || fx === 6 || fy === 6;
        const kern = fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4;
        an = rand || kern;
      } else if ((x === 7 || y === 7 || x === n - 8 || y === n - 8) && (x < 8 || y < 8) && !(x >= n - 8 && y >= n - 8)) {
        an = false;
      } else an = random(`${seed}-${x}-${y}`) > 0.52;
      if (an) zellen.push(<rect key={`${x}-${y}`} x={x * z} y={y * z} width={z + 0.5} height={z + 0.5} fill={farbe} />);
    }
  return (
    <svg width={groesse} height={groesse} style={{ display: "block" }}>
      <rect width={groesse} height={groesse} fill={hell} />
      {zellen}
    </svg>
  );
};

/* ───────── Held 1: der Brief ───────── */
export type BriefZeiten = { absender?: string; ort?: string; arbeit?: number; sperre?: number; qr?: number; scan?: number; seite?: number; daten?: number; einschreiben?: number; keinKunde?: number; chip?: [ab: number, bis: number, ort: string, zeit: string] };

const BankLogo: React.FC<{ u: number }> = ({ u }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12 * u }}>
    <div style={{ width: 46 * u, height: 46 * u, borderRadius: 23 * u, background: BANKBLAU, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
      <Landmark size={26 * u} strokeWidth={1.8} />
    </div>
    <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 30 * u, letterSpacing: 2 * u, color: BANKBLAU }}>IHRE BANK</div>
  </div>
);

const Balken: React.FC<{ u: number; b: number; dunkel?: boolean }> = ({ u, b, dunkel }) => (
  <div style={{ height: 11 * u, width: `${b}%`, background: dunkel ? "#9aa0ab" : "#c9ccd2", borderRadius: 6 * u, margin: `${12 * u}px 0` }} />
);

export const BriefSzene: React.FC<{ s: number; ab: number; z: BriefZeiten }> = ({ s, ab, z }) => {
  const { W, H, hoch, u } = useMass();
  const t = (k?: number) => k ?? NIE;
  // Brief steigt aus dem Umschlag
  const raus = interpolate(s, [ab, ab + 0.9], [0, 1], { ...klemm, easing: EXPO });
  const bw = (hoch ? 860 : 720) * u;
  const bh = bw * 1.32;
  const cx = hoch ? W / 2 : W * 0.4;
  const cy = hoch ? H * 0.42 : H * 0.53;
  // Kamera fährt über den Brief zu dem, worüber gerade gesprochen wird (Adresse → Drohung → QR-Code)
  const qrX = cx + bw * 0.27;
  const qrY = cy + bh * 0.23;
  const ziele: [number, number, number, number][] = [
    [ab, cx, cy - bh * 0.05, hoch ? 1.0 : 1.08],
    [t(z.arbeit), cx - bw * 0.12, cy - bh * 0.2, hoch ? 1.25 : 1.5],
    [t(z.sperre), cx, cy + bh * 0.02, hoch ? 1.15 : 1.35],
    [t(z.qr), qrX - bw * 0.05, qrY, hoch ? 1.3 : 1.55],
    [t(z.scan), hoch ? cx : cx + bw * 0.3, cy, hoch ? 1.0 : 1.05],
    [t(z.einschreiben) - 0.4, cx + bw * 0.2, cy + bh * 0.4, hoch ? 1.15 : 1.3],
    [t(z.keinKunde) - 0.3, cx, cy - bh * 0.08, hoch ? 1.1 : 1.22],
  ];
  ziele.sort((a, b) => a[0] - b[0]);
  let camX = ziele[0][1];
  let camY = ziele[0][2];
  let zoom = ziele[0][3];
  for (const [zt, zx, zy, zz] of ziele.slice(1)) {
    if (zt >= NIE - 1) continue;
    const k = interpolate(s, [zt, zt + 0.9], [0, 1], { ...klemm, easing: SANFT });
    camX = mix(camX, zx, k);
    camY = mix(camY, zy, k);
    zoom = mix(zoom, zz, k);
  }
  zoom += 0.04 * interpolate(s, [ab, ab + 20], [0, 1], klemm);
  const sperreK = interpolate(s, [t(z.sperre), t(z.sperre) + 0.5], [0, 1], { ...klemm, easing: SANFT });
  const arbeitK = rein(s, t(z.arbeit), 0.4);
  const qrPuls = s >= t(z.qr) ? 0.5 + 0.5 * Math.sin((s - t(z.qr)) * 6) : 0;
  const stempel = (zeit: number) => {
    const k = interpolate(s, [zeit, zeit + 0.18], [0, 1], { ...klemm, easing: EXPO });
    return { o: k, sc: mix(2.2, 1, k) };
  };
  const st1 = stempel(t(z.einschreiben));
  const st2 = stempel(t(z.keinKunde));
  // Handy scannt
  const handyK = interpolate(s, [t(z.scan), t(z.scan) + 0.6], [0, 1], { ...klemm, easing: EXPO });
  const seiteK = rein(s, t(z.seite), 0.35);
  const datenK = interpolate(s, [t(z.daten), t(z.daten) + 1.6], [0, 1], klemm);
  const hw = (hoch ? 380 : 330) * u;
  const hh = hw * 2.05;
  const hx = hoch ? W * 0.62 : W * 0.74;
  const hy = hoch ? H * 0.56 : H * 0.52;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton="#120e0b" />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 60% at ${hoch ? 50 : 42}% 45%, rgba(255,190,120,0.16), transparent 70%)` }} />
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${W / 2 - camX * zoom}px, ${H / 2 - camY * zoom}px) scale(${zoom})` }}>
        {/* Umschlag */}
        <div style={{ position: "absolute", left: cx - bw * 0.56, top: cy + bh * 0.18, width: bw * 1.12, height: bh * 0.5, background: "linear-gradient(180deg,#d9cfbd,#c8bca6)", borderRadius: 8 * u, boxShadow: "0 40px 70px rgba(0,0,0,0.75)", transform: `rotate(-3deg)` }}>
          <svg width={bw * 1.12} height={bh * 0.5} style={{ position: "absolute", inset: 0 }}>
            <path d={`M0 0 L${bw * 0.56} ${bh * 0.24} L${bw * 1.12} 0`} fill="none" stroke="#b3a68d" strokeWidth={3 * u} />
          </svg>
          {/* Einschreiben-Aufkleber */}
          {s >= t(z.einschreiben) ? (
            <div style={{ position: "absolute", right: 30 * u, bottom: 24 * u, width: 360 * u, padding: `${10 * u}px ${16 * u}px`, background: "#ffd23f", border: `3px solid #1b1d24`, transform: `rotate(-6deg) scale(${st1.sc})`, opacity: st1.o, boxShadow: "0 10px 20px rgba(0,0,0,0.5)" }}>
              <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 900, fontSize: 40 * u, letterSpacing: 2 * u, color: "#1b1d24" }}>EINSCHREIBEN</div>
              <div style={{ marginTop: 6 * u, height: 54 * u, background: "repeating-linear-gradient(90deg,#1b1d24 0 3px,transparent 3px 7px,#1b1d24 7px 12px,transparent 12px 15px)" }} />
              <div style={{ fontFamily: "monospace", fontSize: 18 * u, color: "#1b1d24" }}>RR 4•• ••• •••DE</div>
            </div>
          ) : null}
        </div>
        {/* Brief */}
        <div
          style={{
            position: "absolute",
            left: cx - bw / 2,
            top: cy - bh / 2,
            width: bw,
            height: bh,
            background: PAPIER,
            borderRadius: 4 * u,
            boxShadow: "0 50px 80px rgba(0,0,0,0.7), 0 8px 18px rgba(0,0,0,0.45)",
            transform: `translateY(${(1 - raus) * bh * 0.55}px) rotate(${mix(-3, -1.2, raus)}deg)`,
            padding: `${56 * u}px ${60 * u}px`,
            boxSizing: "border-box",
            fontFamily: TEXT_SCHRIFT,
            color: TINTE,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            {z.absender ? <div style={{ fontFamily: "Georgia, serif", fontSize: 38 * u, fontWeight: 700, color: "#3a3a3a", letterSpacing: 1 * u }}>{z.absender}</div> : <BankLogo u={u} />}
            <div style={{ fontSize: 18 * u, color: "#6b7280", textAlign: "right", lineHeight: 1.4 }}>Kundenservice<br />Sicherheitsabteilung</div>
          </div>
          {/* Adressfeld */}
          <div style={{ marginTop: 44 * u, fontSize: 22 * u, lineHeight: 1.45, position: "relative", width: "fit-content" }}>
            <div>Herrn M. ••••••</div>
            <div style={{ position: "relative", display: "inline-block" }}>
              <span style={{ position: "absolute", left: -6 * u, right: -6 * u, top: 2 * u, bottom: 0, background: NOIR_ORANGE, opacity: 0.85 * arbeitK, transformOrigin: "0 50%", transform: `scaleX(${arbeitK})`, borderRadius: 3 * u }} />
              <span style={{ position: "relative", fontWeight: arbeitK > 0.5 ? 800 : 500 }}>c/o Arbeitsstelle</span>
            </div>
            <div>•••••straße ••, {z.ort ?? "45••• Mülheim"}</div>
          </div>
          <div style={{ marginTop: 40 * u, fontSize: 27 * u, fontWeight: 800 }}>Bestätigung Ihres Kontos erforderlich</div>
          <div style={{ marginTop: 18 * u, fontSize: 21 * u }}>Sehr geehrte Kontoinhaberin, sehr geehrter Kontoinhaber,</div>
          <Balken u={u} b={96} />
          <Balken u={u} b={88} />
          <Balken u={u} b={70} />
          <div style={{ fontSize: 22 * u, fontWeight: 700, position: "relative", width: "fit-content", marginTop: 6 * u }}>
            Andernfalls wird Ihr Konto zeitnah gesperrt.
            <svg width="100%" height={16 * u} style={{ position: "absolute", left: 0, bottom: -12 * u, overflow: "visible" }}>
              <path d={`M0 ${8 * u} Q 120 ${2 * u}, 260 ${9 * u} T 520 ${6 * u}`} pathLength={1} fill="none" stroke={NOIR_ROT} strokeWidth={4 * u} strokeDasharray="1 1" strokeDashoffset={1 - sperreK} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ display: "flex", marginTop: 34 * u, gap: 30 * u, alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <Balken u={u} b={100} />
              <Balken u={u} b={92} />
              <Balken u={u} b={60} />
              <div style={{ marginTop: 26 * u, fontSize: 19 * u, color: "#4b5563" }}>Vielen Dank für Ihre sofortige Kooperation.</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ padding: 10 * u, background: "#fff", boxShadow: qrPuls ? `0 0 ${30 * qrPuls * u}px ${NOIR_ORANGE}` : "none", border: `${3 * u}px solid ${s >= t(z.qr) ? NOIR_ORANGE : "#d1d5db"}` }}>
                <PseudoQr groesse={200 * u} seed="bankbrief" />
              </div>
              <div style={{ marginTop: 8 * u, fontSize: 18 * u, fontWeight: 800, color: BANKBLAU, letterSpacing: 1 * u }}>JETZT SCANNEN</div>
            </div>
          </div>
          {/* Stempel „Kein Kunde“ */}
          {s >= t(z.keinKunde) ? (
            <div style={{ position: "absolute", left: bw * 0.18, top: bh * 0.36, padding: `${10 * u}px ${24 * u}px`, border: `6px solid ${NOIR_ROT}`, color: NOIR_ROT, fontFamily: TEXT_SCHRIFT, fontWeight: 900, fontSize: 58 * u, letterSpacing: 4 * u, transform: `rotate(-14deg) scale(${st2.sc})`, opacity: st2.o * 0.92, background: "rgba(243,239,230,0.5)" }}>GAR KEIN KUNDE</div>
          ) : null}
        </div>
      </AbsoluteFill>
      {/* Handy scannt den Code (außerhalb der Kamera, liegt vorne) */}
      {handyK > 0 ? (
        <div style={{ position: "absolute", left: hx - hw / 2, top: hy - hh / 2 + (1 - handyK) * H * 0.7, width: hw, height: hh, borderRadius: 46 * u, background: "#0c0c0f", border: `${6 * u}px solid #2a2a30`, boxShadow: "0 40px 80px rgba(0,0,0,0.8)", overflow: "hidden", transform: `rotate(${mix(14, 4, handyK)}deg)` }}>
          {/* Kamera-Ansicht */}
          <div style={{ position: "absolute", inset: 0, background: "#1a1814", opacity: 1 - seiteK }}>
            <div style={{ position: "absolute", left: "50%", top: "42%", transform: "translate(-50%,-50%)", padding: 8 * u, background: "#fff" }}>
              <PseudoQr groesse={hw * 0.62} seed="bankbrief" />
            </div>
            <div style={{ position: "absolute", left: "12%", right: "12%", top: `${30 + 26 * ((s - t(z.scan)) % 1.2) / 1.2}%`, height: 4 * u, background: NOIR_ORANGE, boxShadow: `0 0 16px ${NOIR_ORANGE}` }} />
            {[[0.16, 0.24], [0.84, 0.24], [0.16, 0.6], [0.84, 0.6]].map(([x, y], i) => (
              <div key={i} style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, width: 30 * u, height: 30 * u, borderLeft: x < 0.5 ? `4px solid #fff` : undefined, borderRight: x > 0.5 ? `4px solid #fff` : undefined, borderTop: y < 0.5 ? `4px solid #fff` : undefined, borderBottom: y > 0.5 ? `4px solid #fff` : undefined, transform: "translate(-50%,-50%)" }} />
            ))}
          </div>
          {/* gefälschte Anmeldeseite */}
          <div style={{ position: "absolute", inset: 0, background: "#f4f6f9", opacity: seiteK, padding: `${70 * u}px ${28 * u}px`, boxSizing: "border-box", fontFamily: TEXT_SCHRIFT }}>
            <div style={{ display: "flex", justifyContent: "center", transform: `scale(${0.8})` }}>
              <BankLogo u={u} />
            </div>
            <div style={{ marginTop: 30 * u, fontSize: 24 * u, fontWeight: 800, color: TINTE, textAlign: "center" }}>Konto bestätigen</div>
            {["Anmeldename", "PIN", "Name", "Geburtsdatum", "Telefon"].map((f, i) => {
              const k = interpolate(datenK, [i / 5, (i + 1) / 5], [0, 1], klemm);
              return (
                <div key={f} style={{ marginTop: 16 * u, background: "#fff", border: `2px solid ${k > 0 ? NOIR_ORANGE : "#d1d5db"}`, borderRadius: 10 * u, padding: `${10 * u}px ${14 * u}px`, fontSize: 18 * u, color: "#6b7280" }}>
                  {f}
                  <div style={{ fontSize: 22 * u, color: TINTE, letterSpacing: 3 * u, height: 26 * u }}>{"•".repeat(Math.floor(k * 9))}</div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      <Nachgestellt u={u} />
      {z.chip ? <OrtZeit s={s} ab={z.chip[0]} bis={z.chip[1]} ort={z.chip[2]} zeit={z.chip[3]} /> : null}
    </AbsoluteFill>
  );
};

// Ort/Datum-Chip (wie OrtZeitChip, hier oben links unter „nachgestellt“, damit er nichts verdeckt)
const OrtZeit: React.FC<{ s: number; ab: number; bis: number; ort: string; zeit: string }> = ({ s, ab, bis, ort, zeit }) => {
  const { u } = useMass();
  if (s < ab || s > bis + 0.4) return null;
  const aus = interpolate(s, [bis, bis + 0.4], [1, 0], klemm);
  const strich = interpolate(s, [ab, ab + 0.5], [0, 1], { ...klemm, easing: SANFT });
  const tipp = (x: string, start: number) => x.slice(0, Math.floor(interpolate(s, [start, start + x.length * 0.035], [0, x.length], klemm)));
  return (
    <div style={{ position: "absolute", left: 40 * u, top: 96 * u, opacity: aus, fontFamily: "monospace", color: "#f1ede6" }}>
      <div style={{ width: 380 * u * strich, height: 3 * u, background: NOIR_ORANGE, boxShadow: `0 0 10px ${NOIR_ORANGE}` }} />
      <div style={{ marginTop: 12 * u, fontSize: 34 * u, letterSpacing: 3 * u, textTransform: "uppercase", textShadow: "0 2px 8px #000" }}>{tipp(ort, ab + 0.3)}</div>
      <div style={{ marginTop: 4 * u, fontSize: 26 * u, letterSpacing: 3 * u, color: NOIR_ORANGE, textShadow: "0 2px 8px #000" }}>{tipp(zeit, ab + 0.3 + ort.length * 0.035 + 0.1)}</div>
    </div>
  );
};

/* ───────── Handy-Rahmen ───────── */
const Handy: React.FC<{ x: number; y: number; w: number; dreh?: number; y0?: number; children: React.ReactNode; glow?: string }> = ({ x, y, w, dreh = 0, y0 = 0, children, glow }) => {
  const { u } = useMass();
  const h = w * 2.05;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + y0, width: w, height: h, borderRadius: 52 * u, background: "#0b0b0e", border: `${7 * u}px solid #2b2b31`, boxShadow: `0 50px 90px rgba(0,0,0,0.85)${glow ? `, 0 0 60px ${glow}` : ""}`, overflow: "hidden", transform: `rotate(${dreh}deg)` }}>
      <div style={{ position: "absolute", left: "50%", top: 14 * u, width: 110 * u, height: 30 * u, borderRadius: 15 * u, background: "#000", transform: "translateX(-50%)", zIndex: 5 }} />
      {children}
    </div>
  );
};

/* ───────── Sprechblase des Anrufers ───────── */
export type Blase = { ab: number; text: string; bis?: number; durchgestrichen?: number; ersatz?: string };
const Blasen: React.FC<{ s: number; blasen: Blase[]; x: number; y: number; breite: number }> = ({ s, blasen, x, y, breite }) => {
  const { u, hoch } = useMass();
  const sichtbar = blasen.filter((b) => s >= b.ab && s < (b.bis ?? NIE) + 0.3);
  const letzte = sichtbar.slice(hoch ? -2 : -3);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: breite, display: "flex", flexDirection: "column", gap: 22 * u }}>
      {letzte.map((b, i) => {
        const k = Math.min(1.05, schwung(s, b.ab));
        const aus = b.bis !== undefined ? interpolate(s, [b.bis, b.bis + 0.3], [1, 0], klemm) : 1;
        const alt = i < letzte.length - 1;
        const strich = b.durchgestrichen !== undefined ? interpolate(s, [b.durchgestrichen, b.durchgestrichen + 0.35], [0, 1], klemm) : 0;
        return (
          <div key={`${b.ab}`} style={{ alignSelf: "flex-start", maxWidth: breite, background: alt ? "#26262c" : "#f4f1ea", color: alt ? "#cfcfd6" : TINTE, fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: (hoch ? 36 : 40) * u, lineHeight: 1.22, padding: `${20 * u}px ${28 * u}px`, borderRadius: `${30 * u}px ${30 * u}px ${30 * u}px ${6 * u}px`, transform: `scale(${k})`, transformOrigin: "0 100%", opacity: aus, boxShadow: "0 20px 40px rgba(0,0,0,0.6)", position: "relative" }}>
            „{b.text}“
            {strich > 0 ? <div style={{ position: "absolute", left: 20 * u, top: "50%", height: 6 * u, width: `calc(${strich * 100}% - ${40 * u}px)`, background: NOIR_ROT, borderRadius: 3 * u }} /> : null}
            {b.ersatz && strich >= 1 ? <div style={{ marginTop: 8 * u, color: NOIR_ROT, fontWeight: 900, fontSize: 44 * u }}>{b.ersatz}</div> : null}
          </div>
        );
      })}
    </div>
  );
};

/* ───────── Held 2a: der Anruf ───────── */
export type AnrufZeiten = { klingel: number; annehmen?: number; nummerEcht?: number; spoof?: number; blasen?: Blase[]; auflegen?: number };

const NUMMER_BANK = "0201 •••• ••• 0";

export const AnrufSzene: React.FC<{ s: number; ab: number; z: AnrufZeiten }> = ({ s, ab, z }) => {
  const { W, H, hoch, u } = useMass();
  const an = s >= (z.annehmen ?? NIE);
  const auf = s >= (z.auflegen ?? NIE);
  const auftritt = interpolate(s, [ab, ab + 0.6], [0, 1], { ...klemm, easing: EXPO });
  const nummerZoom = interpolate(s, [z.nummerEcht ?? NIE, (z.nummerEcht ?? NIE) + 0.7], [0, 1], { ...klemm, easing: SANFT }) * (1 - interpolate(s, [(z.annehmen ?? NIE) + 0.2, (z.annehmen ?? NIE) + 0.9], [0, 1], { ...klemm, easing: SANFT }) * (z.annehmen !== undefined && (z.annehmen ?? 0) > (z.nummerEcht ?? NIE) ? 1 : 0));
  const schub = 1 + 0.06 * interpolate(s, [ab, ab + 14], [0, 1], klemm) + 0.9 * nummerZoom;
  const driftX = Math.sin((s - ab) * 0.5) * 14 * u;
  const driftY = Math.cos((s - ab) * 0.37) * 9 * u;
  const wackel = !an && s >= z.klingel ? Math.sin(s * 38) * 2.2 * (Math.sin(s * 3.2) > 0 ? 1 : 0.2) : 0;
  const hw = (hoch ? 520 : 400) * u;
  const hx = hoch ? W / 2 : W * 0.27;
  const hy = hoch ? H * 0.33 : H * 0.52;
  // Rufnummer: bei spoof flackert eine fremde Nummer, dann rastet die Banknummer ein
  const spoofT = s - (z.spoof ?? NIE);
  const fremd = spoofT >= 0 && spoofT < 1.6 && Math.floor(spoofT * 12) % 2 === 0;
  const nummer = fremd ? "+371 2••• ••••" : NUMMER_BANK;
  const echtK = rein(s, z.nummerEcht ?? NIE, 0.4);
  const dauer = an ? Math.max(0, s - (z.annehmen ?? 0)) : 0;
  const mm = String(Math.floor(dauer / 60)).padStart(2, "0");
  const ss = String(Math.floor(dauer % 60)).padStart(2, "0");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton="#0d0c10" />
      <AbsoluteFill style={{ transform: `translate(${driftX}px, ${driftY}px) scale(${schub})`, transformOrigin: `${(hx / W) * 100}% ${((hy - hw * 0.2) / H) * 100}%` }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 40% 55% at ${hoch ? 50 : 27}% ${hoch ? 36 : 52}%, rgba(80,140,255,0.13), transparent 70%)` }} />
      {/* Klingel-Wellen */}
      {!an && s >= z.klingel
        ? [0, 1, 2].map((i) => {
            const p = ((s - z.klingel) * 0.9 + i / 3) % 1;
            return <div key={i} style={{ position: "absolute", left: hx - hw * (0.7 + p), top: hy - hw * (0.7 + p), width: hw * 2 * (0.7 + p), height: hw * 2 * (0.7 + p), borderRadius: "50%", border: `${3 * u}px solid rgba(255,138,31,${0.5 * (1 - p)})` }} />;
          })
        : null}
      <Handy x={hx} y={hy} w={hw} dreh={wackel} y0={(1 - auftritt) * H * 0.6} glow={echtK > 0 ? `rgba(255,138,31,${0.5 * echtK})` : undefined}>
        <div style={{ position: "absolute", inset: 0, background: auf ? "#1a0b0b" : "linear-gradient(180deg,#1d2a3f,#0d1320 70%)", fontFamily: TEXT_SCHRIFT, color: "#fff", textAlign: "center" }}>
          <div style={{ marginTop: 140 * u, fontSize: 22 * u, color: "#9fb2cc", letterSpacing: 2 * u }}>{auf ? "ANRUF BEENDET" : an ? `${mm}:${ss}` : "eingehender Anruf"}</div>
          <div style={{ margin: `${30 * u}px auto 0`, width: 130 * u, height: 130 * u, borderRadius: 65 * u, background: BANKBLAU, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Landmark size={70 * u} strokeWidth={1.6} />
          </div>
          <div style={{ marginTop: 26 * u, fontSize: 44 * u, fontWeight: 800 }}>Ihre Bank</div>
          <div style={{ marginTop: 8 * u, fontSize: 30 * u, fontFamily: "monospace", color: fremd ? NOIR_ROT : echtK > 0 ? NOIR_ORANGE : "#c9d4e4", display: "inline-block", padding: `${4 * u}px ${12 * u}px`, border: echtK > 0 ? `${3 * u}px solid ${NOIR_ORANGE}` : "3px solid transparent", borderRadius: 10 * u, transform: fremd ? `translateX(${(random(`g${Math.floor(s * 30)}`) - 0.5) * 16 * u}px)` : undefined }}>
            {nummer}
          </div>
          {an && !auf ? (
            <svg width={hw * 0.8} height={80 * u} style={{ display: "block", margin: `${50 * u}px auto 0` }}>
              {new Array(24).fill(0).map((_, i) => {
                const hgt = (0.25 + 0.75 * Math.abs(Math.sin(s * 9 + i * 1.3) * Math.sin(s * 2.3 + i))) * 70 * u;
                return <rect key={i} x={(i * hw * 0.8) / 24} y={(80 * u - hgt) / 2} width={hw * 0.018} height={hgt} rx={3} fill="#7fb0ff" />;
              })}
            </svg>
          ) : null}
          {!an ? (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 120 * u, display: "flex", justifyContent: "space-around" }}>
              <div style={{ width: 96 * u, height: 96 * u, borderRadius: 48 * u, background: NOIR_ROT, display: "flex", alignItems: "center", justifyContent: "center" }}><PhoneOff size={44 * u} /></div>
              <div style={{ width: 96 * u, height: 96 * u, borderRadius: 48 * u, background: NOIR_GRUEN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.08 * Math.sin(s * 8)})` }}><Phone size={44 * u} /></div>
            </div>
          ) : null}
        </div>
      </Handy>
      </AbsoluteFill>
      {z.blasen ? <Blasen s={s} blasen={z.blasen} x={hoch ? 80 * u : W * 0.47} y={hoch ? H * 0.635 : H * 0.24} breite={hoch ? W - 160 * u : W * 0.46} /> : null}
      <Nachgestellt u={u} />
    </AbsoluteFill>
  );
};

/* ───────── Held 2b: die Banking-App und die Freigabe-Falle ───────── */
export type AppZeiten = { stempel?: { ab: number; text: string }; vorher?: boolean; zehn?: number; zweiacht?: number; zurueck?: number; anmelden?: number; unbekannt?: number; freigeben?: number; tippen?: number; gegenteil?: number; blasen?: Blase[] };

export const AppSzene: React.FC<{ s: number; ab: number; z: AppZeiten }> = ({ s, ab, z }) => {
  const { W, H, hoch, u } = useMass();
  const t = (k?: number) => k ?? NIE;
  const auftritt = interpolate(s, [ab, ab + 0.6], [0, 1], { ...klemm, easing: EXPO });
  const schub = 1 + 0.05 * interpolate(s, [ab, ab + 20], [0, 1], klemm);
  const driftX = Math.sin((s - ab) * 0.45) * 12 * u;
  const hw = (hoch ? 520 : 420) * u;
  const hx = hoch ? W / 2 : W * 0.7;
  const hy = hoch ? H * 0.33 : H * 0.52;
  const modal = z.vorher ? 1 : interpolate(s, [t(z.unbekannt), t(z.unbekannt) + 0.5], [0, 1], { ...klemm, easing: EXPO });
  const getippt = z.vorher || s >= t(z.tippen);
  const kippt = interpolate(s, [t(z.gegenteil), t(z.gegenteil) + 0.5], [0, 1], { ...klemm, easing: SANFT });
  const zeile = (betrag: string, zeit: number) => {
    const k = Math.min(1.05, schwung(s, zeit));
    const zur = rein(s, t(z.zurueck), 0.3);
    return (
      <div style={{ marginTop: 16 * u, background: "#fff", borderRadius: 16 * u, padding: `${16 * u}px ${18 * u}px`, transform: `scale(${k})`, opacity: Math.min(1, k * 1.5), boxShadow: "0 4px 10px rgba(0,0,0,0.08)" }}>
        <div style={{ fontSize: 18 * u, color: "#6b7280" }}>Überweisung · verdächtig</div>
        <div style={{ fontSize: 32 * u, fontWeight: 800, color: NOIR_ROT, whiteSpace: "nowrap" }}>{betrag}</div>
        <div style={{ display: "inline-block", marginTop: 8 * u, fontSize: 16 * u, fontWeight: 800, color: "#9a5b00", background: "#ffe9c7", padding: `${6 * u}px ${10 * u}px`, borderRadius: 8 * u, opacity: zur, transform: `scale(${mix(1.4, 1, zur)})`, transformOrigin: "0 50%" }}>ZURÜCKGEHALTEN</div>
      </div>
    );
  };
  // Geldscheine fliegen aus dem Handy zum Totenkopf
  const geld = s >= t(z.gegenteil)
    ? new Array(9).fill(0).map((_, i) => {
        const k = interpolate(s, [t(z.gegenteil) + i * 0.11, t(z.gegenteil) + i * 0.11 + 1.1], [0, 1], { ...klemm, easing: SANFT });
        if (k <= 0) return null;
        const zx = hoch ? W * 0.82 : W * 0.2;
        const zy = hoch ? H * 0.12 : H * 0.5;
        const x = mix(hx, zx, k) + Math.sin(k * Math.PI) * (random(`gx${i}`) - 0.5) * 300 * u;
        const y = mix(hy, zy, k) - Math.sin(k * Math.PI) * 200 * u;
        return (
          <div key={i} style={{ position: "absolute", left: x - 50 * u, top: y - 28 * u, width: 100 * u, height: 56 * u, borderRadius: 8 * u, background: "linear-gradient(135deg,#5fbf6a,#2e7d3c)", border: `2px solid #bfe8c4`, transform: `rotate(${(random(`gr${i}`) - 0.5) * 80 + k * 200}deg) scale(${1 - k * 0.5})`, opacity: 1 - interpolate(k, [0.85, 1], [0, 1], klemm), display: "flex", alignItems: "center", justifyContent: "center", color: "#e9fbe9" }}>
            <Banknote size={34 * u} />
          </div>
        );
      })
    : null;
  const kopfK = rein(s, t(z.gegenteil) + 0.4, 0.4);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton={kippt > 0 ? "#170909" : "#0d0c10"} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 40% 55% at ${hoch ? 50 : 70}% ${hoch ? 37 : 52}%, rgba(${kippt > 0.5 ? "239,68,68" : "80,140,255"},0.15), transparent 70%)` }} />
      <AbsoluteFill style={{ transform: `translateX(${driftX}px) scale(${schub})`, transformOrigin: `${(hx / W) * 100}% ${(hy / H) * 100}%` }}>
      <Handy x={hx} y={hy} w={hw} y0={(1 - auftritt) * H * 0.6} glow={kippt > 0 ? `rgba(239,68,68,${0.6 * kippt})` : undefined}>
        <div style={{ position: "absolute", inset: 0, background: "#eef1f5", fontFamily: TEXT_SCHRIFT, color: TINTE, padding: `${70 * u}px ${24 * u}px`, boxSizing: "border-box" }}>
          <div style={{ display: "flex", justifyContent: "center", transform: "scale(0.85)" }}>
            <BankLogo u={u} />
          </div>
          <div style={{ marginTop: 30 * u, fontSize: 22 * u, fontWeight: 800, color: "#374151" }}>Sicherheitscenter</div>
          {s >= t(z.zehn) ? zeile("−10.000,00 €", t(z.zehn)) : null}
          {s >= t(z.zweiacht) ? zeile("−2.800,00 €", t(z.zweiacht)) : null}
          {/* Freigabe-Fenster */}
          {modal > 0 ? (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "62%", background: "#fff", borderRadius: `${34 * u}px ${34 * u}px 0 0`, transform: `translateY(${(1 - modal) * 100}%)`, boxShadow: "0 -20px 40px rgba(0,0,0,0.25)", padding: `${30 * u}px ${26 * u}px`, boxSizing: "border-box" }}>
              <div style={{ fontSize: 30 * u, fontWeight: 900 }}>Auftrag freigeben</div>
              <div style={{ marginTop: 20 * u, fontSize: 19 * u, color: "#6b7280" }}>Empfänger</div>
              <div style={{ fontSize: 28 * u, fontWeight: 800, color: s >= t(z.unbekannt) + 0.8 ? NOIR_ROT : TINTE }}>unbekannt</div>
              <div style={{ marginTop: 12 * u, fontSize: 19 * u, color: "#6b7280" }}>IBAN</div>
              <div style={{ fontSize: 24 * u, fontFamily: "monospace" }}>•••• •••• •••• ••</div>
              <div style={{ marginTop: 30 * u, height: 92 * u, borderRadius: 46 * u, background: getippt ? (kippt > 0.5 ? NOIR_ROT : NOIR_GRUEN) : NOIR_GRUEN, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34 * u, fontWeight: 900, gap: 14 * u, transform: `scale(${getippt ? mix(0.94, 1, rein(s, t(z.tippen) + 0.1, 0.3)) : 1 + 0.04 * Math.sin(s * 7)})`, boxShadow: !getippt && s >= t(z.freigeben) ? `0 0 ${24 + 12 * Math.sin(s * 7)}px ${NOIR_GRUEN}` : "none" }}>
                {getippt ? <Check size={40 * u} strokeWidth={3} /> : null}
                {kippt > 0.5 ? "ÜBERWIESEN" : getippt ? "Freigegeben" : "Freigeben"}
              </div>
            </div>
          ) : null}
        </div>
        {/* Tipp-Finger */}
        {s >= t(z.tippen) - 0.6 && s < t(z.tippen) + 0.8 ? (
          <div style={{ position: "absolute", left: "50%", bottom: `${12 - 4 * rein(s, t(z.tippen) - 0.6, 0.5)}%`, transform: "translateX(-10%)", color: "#fff", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.6))" }}>
            <Hand size={110 * u} strokeWidth={1.6} fill="#e8d6c4" color="#5a4636" />
          </div>
        ) : null}
      </Handy>
      </AbsoluteFill>
      {geld}
      {kopfK > 0 ? (
        <div style={{ position: "absolute", left: (hoch ? W * 0.82 : W * 0.2) - 110 * u, top: (hoch ? H * 0.12 : H * 0.5) - 110 * u, width: 220 * u, height: 220 * u, borderRadius: 110 * u, border: `${5 * u}px solid ${NOIR_ROT}`, color: NOIR_ROT, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(20,6,6,0.9)", transform: `scale(${Math.min(1.08, schwung(s, t(z.gegenteil) + 0.4))})`, boxShadow: `0 0 60px ${NOIR_ROT}88` }}>
          <Skull size={130 * u} strokeWidth={1.4} />
        </div>
      ) : null}
      {z.blasen ? <Blasen s={s} blasen={z.blasen} x={hoch ? 80 * u : 110 * u} y={hoch ? H * 0.635 : H * 0.2} breite={hoch ? W - 160 * u : W * 0.44} /> : null}
      {z.stempel && s >= z.stempel.ab ? (
        <div style={{ position: "absolute", left: hoch ? W / 2 : W * 0.3, top: hoch ? H * 0.78 : H * 0.5, transform: `translate(-50%,-50%) rotate(-10deg) scale(${mix(2.4, 1, interpolate(s, [z.stempel.ab, z.stempel.ab + 0.18], [0, 1], { ...klemm, easing: EXPO }))})`, padding: `${16 * u}px ${34 * u}px`, border: `${7 * u}px solid ${NOIR_ROT}`, color: NOIR_ROT, fontFamily: ANTON_SCHRIFT, fontSize: 96 * u, letterSpacing: 4 * u, background: "rgba(20,6,6,0.75)", boxShadow: `0 0 50px ${NOIR_ROT}55`, whiteSpace: "nowrap" }}>
          {z.stempel.text}
        </div>
      ) : null}
      <Nachgestellt u={u} />
    </AbsoluteFill>
  );
};

/* ───────── Begrüßung (beide Formate) ───────── */
export const Begruessung: React.FC<{ s: number; ab: number }> = ({ s, ab }) => {
  const { W, H, hoch, u } = useMass();
  const t = s - ab;
  const licht = interpolate(t, [0, 0.06, 0.1, 0.16, 0.24], [0, 0.9, 0.25, 1, 1], klemm);
  const strich = interpolate(t, [0.5, 1.0], [0, 1], { ...klemm, easing: EXPO });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: hoch ? 0 : W * 0.42, top: 0, width: hoch ? W : W * 0.58, height: hoch ? H * 0.7 : H, opacity: licht, transform: `scale(${1 + t * 0.03})` }}>
        <Img src={staticFile("figur/master.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} />
      </div>
      <AbsoluteFill style={{ background: hoch ? "linear-gradient(180deg, rgba(0,0,0,0) 45%, #000 72%)" : "linear-gradient(90deg, #000 38%, rgba(0,0,0,0.6) 52%, rgba(0,0,0,0) 72%)" }} />
      <div style={{ position: "absolute", left: hoch ? 70 * u : 110 * u, top: hoch ? H * 0.72 : H * 0.36 }}>
        <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 700, fontSize: 34 * u, letterSpacing: 12 * u, color: "#e9e4da", opacity: rein(s, ab + 0.1, 0.3) }}>WILLKOMMEN BEIM</div>
        <div style={{ marginTop: 10 * u, clipPath: `inset(0 ${100 - strich * 100}% 0 0)` }}>
          <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: (hoch ? 140 : 150) * u, color: "#f5f5f5", lineHeight: 1 }}>STRICHERMITTLER</div>
        </div>
        <div style={{ height: 8 * u, width: 860 * u * strich, background: NOIR_ORANGE, borderRadius: 4 * u, boxShadow: `0 0 24px ${NOIR_ORANGE}` }} />
      </div>
    </AbsoluteFill>
  );
};

/* ───────── Die Tür: der Kurier holt Karte und PIN ───────── */
export type TuerZeiten = { tuer: number; karte?: number; pin?: number; weg?: number };

export const TuerSzene: React.FC<{ s: number; ab: number; z: TuerZeiten }> = ({ s, ab, z }) => {
  const { W, H, hoch, u } = useMass();
  const t = (k?: number) => k ?? NIE;
  const auf = interpolate(s, [z.tuer, z.tuer + 1.2], [0, 1], { ...klemm, easing: SANFT });
  const tw = (hoch ? 640 : 520) * u;
  const th = tw * 1.95;
  const tx = W / 2;
  const ty = hoch ? H * 0.42 : H * 0.53;
  const zoom = mix(1, 1.07, interpolate(s, [ab, ab + 6], [0, 1], klemm));
  const flug = (zeit: number, i: number) => interpolate(s, [zeit, zeit + 0.9], [0, 1], { ...klemm, easing: SANFT }) * (i + 1) > 0 ? interpolate(s, [zeit, zeit + 0.9], [0, 1], { ...klemm, easing: SANFT }) : 0;
  const kK = flug(t(z.karte), 0);
  const pK = flug(t(z.pin), 1);
  const weg = interpolate(s, [t(z.weg), t(z.weg) + 0.8], [0, 1], { ...klemm, easing: SANFT });
  const handX = tx + tw * 0.08;
  const handY = ty + th * 0.02;
  const ding = (k: number, sx: number, sy: number, kind: "karte" | "pin") => {
    if (k <= 0) return null;
    const x = mix(sx, handX + (kind === "pin" ? 60 * u : -20 * u), k);
    const y = mix(sy, handY + (kind === "pin" ? 40 * u : 0), k) - Math.sin(k * Math.PI) * 160 * u;
    const sc = mix(1.5, 0.6, k);
    return (
      <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${sc}) rotate(${mix(-20, 8, k)}deg)`, opacity: 1 - weg }}>
        {kind === "karte" ? (
          <div style={{ width: 200 * u, height: 126 * u, borderRadius: 14 * u, background: "linear-gradient(135deg,#3a5a86,#1b2c45)", border: "2px solid #8fb0d8", boxShadow: "0 20px 40px rgba(0,0,0,0.7)", position: "relative" }}>
            <div style={{ position: "absolute", left: 20 * u, top: 40 * u, width: 40 * u, height: 30 * u, borderRadius: 6 * u, background: "linear-gradient(135deg,#f6d27a,#c69a2b)" }} />
            <div style={{ position: "absolute", left: 20 * u, bottom: 18 * u, fontFamily: "monospace", fontSize: 16 * u, color: "#dbe7f7", letterSpacing: 2 * u }}>•••• •••• •••• 4821</div>
            <CreditCard size={30 * u} color="#dbe7f7" style={{ position: "absolute", right: 14 * u, top: 12 * u }} />
          </div>
        ) : (
          <div style={{ width: 150 * u, height: 100 * u, background: "#f3e6a8", boxShadow: "0 20px 40px rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Marker Felt', 'Comic Sans MS', cursive", fontSize: 40 * u, color: "#2a1d0c" }}>PIN ••••</div>
        )}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#07070a" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `50% ${hoch ? 42 : 53}%` }}>
        {/* Flur-Wand */}
        <RauerGrund ton="#17130f" />
        {/* Türöffnung mit Gegenlicht */}
        <div style={{ position: "absolute", left: tx - tw / 2, top: ty - th / 2, width: tw, height: th, background: `radial-gradient(ellipse 70% 60% at 50% 40%, rgba(255,214,160,${0.95 * auf}), rgba(255,150,70,${0.5 * auf}) 50%, rgba(20,14,10,1) 100%)`, boxShadow: `inset 0 0 60px rgba(0,0,0,0.8)` }}>
          {/* Silhouette */}
          <svg width={tw} height={th} style={{ position: "absolute", inset: 0, opacity: interpolate(auf, [0.3, 0.8], [0, 1], klemm) * (1 - weg) }}>
            <g transform={`translate(${tw / 2} ${th * 0.2})`} fill="#050507">
              <ellipse cx={0} cy={0} rx={tw * 0.11} ry={tw * 0.13} />
              <path d={`M${-tw * 0.3} ${th * 0.8} L${-tw * 0.27} ${th * 0.2} Q${-tw * 0.24} ${th * 0.1} ${-tw * 0.1} ${th * 0.085} L${tw * 0.1} ${th * 0.085} Q${tw * 0.24} ${th * 0.1} ${tw * 0.27} ${th * 0.2} L${tw * 0.3} ${th * 0.8} Z`} />
              {/* ausgestreckter Arm */}
              <path d={`M${tw * 0.2} ${th * 0.16} Q${tw * 0.34} ${th * 0.28} ${tw * 0.12} ${th * 0.34} L${tw * 0.08} ${th * 0.31} Q${tw * 0.24} ${th * 0.26} ${tw * 0.15} ${th * 0.2} Z`} />
            </g>
          </svg>
        </div>
        {/* Türblatt dreht auf */}
        <div style={{ position: "absolute", left: tx - tw / 2, top: ty - th / 2, width: tw, height: th, transformOrigin: "0% 50%", transform: `perspective(${1600 * u}px) rotateY(${-auf * 78}deg)`, background: "linear-gradient(90deg,#3a2a1d,#2b1f15)", border: `${4 * u}px solid #1a120c`, boxSizing: "border-box", boxShadow: "0 0 40px rgba(0,0,0,0.8)" }}>
          {[0.08, 0.52].map((yy) => (
            <div key={yy} style={{ position: "absolute", left: "12%", right: "12%", top: `${yy * 100}%`, height: "38%", border: `${3 * u}px solid #4a3626`, borderRadius: 6 * u }} />
          ))}
          <div style={{ position: "absolute", right: "9%", top: "52%", width: 26 * u, height: 26 * u, borderRadius: 13 * u, background: "radial-gradient(circle at 35% 30%,#f3d28b,#8b6a2a)" }} />
        </div>
        {/* Türrahmen */}
        <div style={{ position: "absolute", left: tx - tw / 2 - 26 * u, top: ty - th / 2 - 26 * u, width: tw + 52 * u, height: th + 52 * u, border: `${26 * u}px solid #241a12`, boxSizing: "border-box", boxShadow: "0 0 80px rgba(0,0,0,0.9)" }} />
      </AbsoluteFill>
      {ding(kK, W * 0.3, H * 1.05, "karte")}
      {ding(pK, W * 0.7, H * 1.05, "pin")}
      <Nachgestellt u={u} />
    </AbsoluteFill>
  );
};

/* ───────── Drei Fallen ───────── */
export const DreiFallen: React.FC<{ s: number; z: { karten: number[]; falle: number } }> = ({ s, z }) => {
  const { W, H, hoch, u } = useMass();
  const daten = [
    { titel: "PAPIER", icon: <Mail size={200 * u} strokeWidth={1.2} /> },
    { titel: "CODE", icon: <QrCode size={200 * u} strokeWidth={1.2} /> },
    { titel: "DATEN", icon: <IdCard size={200 * u} strokeWidth={1.2} /> },
  ];
  const kb = hoch ? 600 * u : 540 * u;
  const kh = hoch ? 420 * u : 780 * u;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton="#0d0c10" />
      {daten.map((d, i) => {
        const ab = z.karten[i] ?? z.karten[0];
        if (s < ab) return null;
        const k = Math.min(1.06, schwung(s, ab));
        const dreh = interpolate(s, [z.falle + i * 0.18, z.falle + i * 0.18 + 0.5], [0, 180], { ...klemm, easing: SANFT });
        const rueck = dreh > 90;
        const x = hoch ? W / 2 : W / 2 + (i - 1) * (kb + 60 * u);
        const y = hoch ? H * 0.2 + i * (kh + 50 * u) + kh / 2 : H / 2;
        return (
          <div key={i} style={{ position: "absolute", left: x - kb / 2, top: y - kh / 2, width: kb, height: kh, transform: `perspective(${1400 * u}px) rotateY(${dreh}deg) scale(${k})`, opacity: Math.min(1, k * 1.4) }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26 * u, background: rueck ? "linear-gradient(160deg,#3a0f0f,#160606)" : "linear-gradient(160deg,#1f1b17,#0f0d0b)", border: `${4 * u}px solid ${rueck ? NOIR_ROT : NOIR_ORANGE}`, boxShadow: `0 30px 60px rgba(0,0,0,0.7), 0 0 40px ${rueck ? NOIR_ROT : NOIR_ORANGE}44`, transform: rueck ? "scaleX(-1)" : undefined, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: rueck ? NOIR_ROT : NOIR_ORANGE, gap: 26 * u }}>
              <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 70 * u, opacity: 0.6 }}>{i + 1}</div>
              {rueck ? <Lock size={200 * u} strokeWidth={1.2} /> : d.icon}
              <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 96 * u, color: "#f4efe6", letterSpacing: 3 * u }}>{rueck ? "FALLE" : d.titel}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───────── Adresse: Bindestrich statt Schrägstrich ───────── */
export type UrlZeiten = { link?: number; nicht?: number; muster?: number; qr: number; kwisching?: number; sofort?: number; adresse?: number; begann?: number; bindestrich?: number; andere?: number };

export const UrlSzene: React.FC<{ s: number; z: UrlZeiten }> = ({ s, z }) => {
  const { W, H, hoch, u } = useMass();
  const t = (k?: number) => k ?? NIE;
  const phase2 = interpolate(s, [t(z.adresse) - 0.4, t(z.adresse)], [0, 1], { ...klemm, easing: SANFT });
  // Phase 0: Link kann man lesen, QR-Code nicht
  const p0 = z.link !== undefined && s < t(z.muster) + 0.5;
  const p0aus = interpolate(s, [t(z.muster) - 0.1, t(z.muster) + 0.4], [0, 1], { ...klemm, easing: SANFT });
  // Phase 1: der Code verrät nichts
  const qrK = Math.min(1.05, schwung(s, z.link !== undefined ? t(z.muster) : z.qr)) * (1 + 0.12 * interpolate(s, [z.qr, t(z.adresse)], [0, 1], klemm));
  const scanY = ((s - z.qr) * 0.45) % 1;
  const fragePuls = 1 + 0.06 * Math.sin((s - z.qr) * 4);
  const sofortK = rein(s, t(z.sofort), 0.25);
  const qg = (hoch ? 700 : 560) * u;
  const fake = "https://commerzbank.de-id-j5tr6j0x…";
  const echt = "https://commerzbank.de/";
  const tippK = interpolate(s, [t(z.adresse), t(z.adresse) + 1.6], [0, 1], klemm);
  const zeichen = Math.floor(tippK * fake.length);
  const begannK = rein(s, t(z.begann), 0.4);
  const strichK = rein(s, t(z.bindestrich), 0.35);
  const andereK = rein(s, t(z.andere), 0.4);
  const schrift = (hoch ? 50 : 64) * u;
  const balken = (text: string, farbe: string, sicht: number, markiere: number, mFarbe: string, glow: boolean) => {
    const vor = text.slice(0, Math.min(sicht, 22));
    const mitte = sicht > 22 ? text.slice(22, 23) : "";
    const nach = sicht > 23 ? text.slice(23, sicht) : "";
    return (
      <div style={{ width: hoch ? W - 120 * u : W * 0.86, background: "#16161b", border: `${3 * u}px solid ${farbe}`, borderRadius: 22 * u, padding: `${24 * u}px ${30 * u}px`, fontFamily: "monospace", fontSize: schrift, color: "#e7e7ee", whiteSpace: hoch ? "normal" : "nowrap", wordBreak: hoch ? "break-all" : undefined, overflow: "hidden", textOverflow: "clip", boxShadow: glow ? `0 0 40px ${farbe}66` : "0 20px 40px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", gap: 18 * u }}>
        <Lock size={schrift * 0.8} color="#8f8f99" />
        <span>
          <span style={{ background: begannK > 0 ? `rgba(255,138,31,${0.25 * begannK})` : undefined, borderRadius: 6 * u }}>{vor}</span>
          <span style={{ display: "inline-block", color: markiere > 0 ? mFarbe : undefined, transform: `scale(${1 + 0.9 * markiere})`, margin: `0 ${6 * markiere * u}px`, fontWeight: 900, textShadow: markiere > 0 ? `0 0 18px ${mFarbe}` : undefined }}>{mitte}</span>
          <span style={{ color: andereK > 0 && farbe === NOIR_ROT ? NOIR_ROT : undefined, opacity: 1 - 0.0 * andereK }}>{nach}</span>
        </span>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton="#0d0c10" />
      {p0 ? (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: hoch ? "column" : "row", alignItems: "center", justifyContent: "center", gap: (hoch ? 60 : 260) * u, opacity: 1 - p0aus }}>
          <div style={{ width: (hoch ? 860 : 760) * u, background: "#f4f6f9", borderRadius: 24 * u, padding: `${34 * u}px ${40 * u}px`, boxShadow: "0 30px 60px rgba(0,0,0,0.7)", fontFamily: TEXT_SCHRIFT, color: TINTE, transform: `scale(${Math.min(1.05, schwung(s, t(z.link))) * (hoch ? 1 : 1.2)})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 * u, color: "#6b7280", fontSize: 26 * u }}><Mail size={34 * u} /> E-Mail</div>
            <div style={{ marginTop: 20 * u, fontSize: 30 * u }}>Bitte bestätigen Sie hier:</div>
            <div style={{ marginTop: 10 * u, fontFamily: "monospace", fontSize: 40 * u, color: "#1d4ed8", textDecoration: "underline" }}>https://ihre-bank.de/login</div>
            <div style={{ marginTop: 22 * u, display: "flex", alignItems: "center", gap: 12 * u, color: NOIR_GRUEN, fontWeight: 800, fontSize: 32 * u, opacity: rein(s, t(z.link) + 1.0, 0.3) }}><Check size={36 * u} strokeWidth={3} /> Adresse lesbar</div>
          </div>
          {s >= t(z.nicht) - 0.9 ? (
            <div style={{ textAlign: "center", transform: `scale(${Math.min(1.05, schwung(s, t(z.nicht) - 0.9)) * (hoch ? 1 : 1.25)})` }}>
              <div style={{ position: "relative", padding: 16 * u, background: "#fff", boxShadow: "0 30px 60px rgba(0,0,0,0.7)" }}>
                <PseudoQr groesse={(hoch ? 440 : 420) * u} seed="bankbrief" />
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON_SCHRIFT, fontSize: 260 * u, color: NOIR_ORANGE, textShadow: "0 0 30px #000", opacity: rein(s, t(z.nicht), 0.3) }}>?</div>
              </div>
              <div style={{ marginTop: 22 * u, display: "inline-flex", alignItems: "center", gap: 12 * u, color: NOIR_ROT, fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 32 * u, opacity: rein(s, t(z.nicht) + 0.2, 0.3) }}><Ban size={36 * u} /> Adresse unsichtbar</div>
            </div>
          ) : null}
        </div>
      ) : null}
      {/* Phase 1 */}
      <div style={{ position: "absolute", left: W / 2 - qg / 2, top: H * (hoch ? 0.38 : 0.5) - qg / 2, width: qg, height: qg, transform: `scale(${qrK * (1 - 0.6 * phase2)}) translateY(${-phase2 * H * 0.3}px)`, opacity: (1 - phase2) * (z.link !== undefined ? p0aus : 1), boxShadow: "0 40px 80px rgba(0,0,0,0.7)" }}>
        <div style={{ padding: 18 * u, background: "#fff" }}>
          <PseudoQr groesse={qg - 36 * u} seed="bankbrief" />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: `${scanY * 100}%`, height: 6 * u, background: NOIR_ORANGE, boxShadow: `0 0 24px ${NOIR_ORANGE}`, opacity: 0.85 }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON_SCHRIFT, fontSize: 300 * u, color: NOIR_ORANGE, textShadow: "0 0 40px #000, 0 0 10px #000", opacity: rein(s, z.qr + 1.2, 0.4) * (1 - sofortK), transform: `scale(${fragePuls})` }}>?</div>
        {sofortK > 0 ? (
          <div style={{ position: "absolute", inset: 0, background: `rgba(255,138,31,${0.35 * (1 - rein(s, t(z.sofort) + 0.3, 0.4))})` }} />
        ) : null}
      </div>
      {/* Wort-Erklärung */}
      {s >= t(z.kwisching) && phase2 < 1 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: H * (hoch ? 0.72 : 0.86) - 40 * u, textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 84 * u, color: "#f4efe6", opacity: rein(s, t(z.kwisching), 0.3) * (1 - phase2), transform: `scale(${Math.min(1.06, schwung(s, t(z.kwisching)))})` }}>
          <span style={{ color: NOIR_ORANGE }}>QR</span> + <span style={{ color: NOIR_ORANGE }}>PHISHING</span> = QUISHING
        </div>
      ) : null}
      {/* Phase 2: die Adresse */}
      {phase2 > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: H * (hoch ? 0.2 : 0.24), display: "flex", flexDirection: "column", alignItems: "center", gap: 56 * u, opacity: phase2 }}>
          {balken(fake, s >= t(z.bindestrich) ? NOIR_ROT : "#3a3a44", zeichen, strichK, NOIR_ROT, strichK > 0)}
          {strichK > 0 ? (
            <div style={{ opacity: strichK, transform: `translateY(${(1 - strichK) * 30}px)` }}>
              {balken(echt, NOIR_GRUEN, echt.length, strichK, NOIR_GRUEN, true)}
            </div>
          ) : null}
          {strichK > 0 ? (
            <div style={{ display: "flex", flexDirection: hoch ? "column" : "row", gap: (hoch ? 24 : 120) * u, fontFamily: ANTON_SCHRIFT, fontSize: (hoch ? 84 : 92) * u, opacity: strichK, alignItems: "center" }}>
              <div style={{ color: NOIR_ROT, display: "flex", alignItems: "center", gap: 16 * u }}><Ban size={60 * u} /> „-“ = BETRÜGER</div>
              <div style={{ color: NOIR_GRUEN, display: "flex", alignItems: "center", gap: 16 * u }}><Check size={60 * u} /> „/“ = BANK</div>
            </div>
          ) : null}
        </div>
      ) : null}
      <div style={{ position: "absolute", right: 40 * u, bottom: 30 * u, fontFamily: TEXT_SCHRIFT, fontSize: 18 * u, color: "rgba(255,255,255,0.5)" }}>Adresse laut Verbraucherzentrale NRW (Fall München, 2024)</div>
    </AbsoluteFill>
  );
};

/* ───────── Vier Regeln + Notfall ───────── */
export type RegelZeiten = { r: number[]; notfall?: number; schritte?: number[] };

const REGELN = [
  { icon: <QrCode size={80} strokeWidth={1.4} />, titel: "Kein QR-Code aus Bankbriefen", sub: "Bank nur über App oder bekannte Adresse" },
  { icon: <Ban size={80} strokeWidth={1.4} />, titel: "Nie freigeben zum Stornieren", sub: "So funktioniert Stornieren nicht" },
  { icon: <PhoneOff size={80} strokeWidth={1.4} />, titel: "Auflegen. Selbst anrufen.", sub: "Nummer von der Bankkarte" },
  { icon: <CreditCard size={80} strokeWidth={1.4} />, titel: "Karte & PIN nie rausgeben", sub: "Auch nicht an Kuriere" },
];
const SCHRITTE = ["Bank anrufen", "Konto & Karten sperren", "Überweisung zurückrufen", "Polizei", "Brief & Nummern aufheben"];

export const RegelSzene: React.FC<{ s: number; z: RegelZeiten }> = ({ s, z }) => {
  const { W, H, hoch, u } = useMass();
  const nf = interpolate(s, [z.notfall ?? NIE, (z.notfall ?? NIE) + 0.6], [0, 1], { ...klemm, easing: SANFT });
  const spalteB = hoch ? W - 120 * u : mix(W - 240 * u, W * 0.52, nf);
  const kartenB = hoch ? spalteB : (spalteB - 40 * u) / 2;
  const kartenH = hoch ? 230 * u : 300 * u;
  const aktiv = z.r.reduce((a, t, i) => (s >= t ? i : a), -1);
  if (hoch && nf === 0) {
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <RauerGrund ton="#0d0c10" />
        <div style={{ position: "absolute", left: 60 * u, right: 60 * u, top: 170 * u, display: "flex", gap: 20 * u }}>
          {REGELN.map((r, i) => (
            <div key={i} style={{ flex: 1, height: 14 * u, borderRadius: 7 * u, background: i < aktiv ? "#5a4a38" : i === aktiv ? NOIR_ORANGE : "#2a2622" }} />
          ))}
        </div>
        {aktiv >= 0 ? (() => {
          const r = REGELN[aktiv];
          const k = Math.min(1.05, schwung(s, z.r[aktiv]));
          return (
            <div key={aktiv} style={{ position: "absolute", left: 60 * u, right: 60 * u, top: 290 * u, height: 1060 * u, borderRadius: 40 * u, background: "linear-gradient(160deg,#241e18,#0f0d0b)", border: `${6 * u}px solid ${NOIR_ORANGE}`, boxShadow: `0 0 60px ${NOIR_ORANGE}44`, transform: `scale(${k})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40 * u, padding: 60 * u, boxSizing: "border-box", textAlign: "center" }}>
              <div style={{ fontFamily: ZAHLEN_SCHRIFT, fontSize: 150 * u, color: NOIR_ORANGE, lineHeight: 1 }}>{aktiv + 1}</div>
              <div style={{ color: NOIR_ORANGE, transform: `scale(${2.6 * u})`, margin: `${50 * u}px 0` }}>{r.icon}</div>
              <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 96 * u, color: "#f4efe6", lineHeight: 1.05 }}>{r.titel}</div>
              <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 600, fontSize: 44 * u, color: "#b8b0a6" }}>{r.sub}</div>
            </div>
          );
        })() : null}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton="#0d0c10" />
      <div style={{ position: "absolute", left: hoch ? 60 * u : 110 * u, top: hoch ? 150 * u : H / 2 - kartenH - 20 * u, width: spalteB, display: "flex", flexWrap: "wrap", gap: 40 * u, opacity: hoch ? 1 - nf : 1 }}>
        {REGELN.map((r, i) => {
          const t0 = z.r[i] ?? NIE;
          if (s < t0) return <div key={i} style={{ width: kartenB, height: kartenH }} />;
          const k = Math.min(1.05, schwung(s, t0));
          const hell = i === aktiv || nf > 0 ? 1 : 0.55;
          return (
            <div key={i} style={{ width: kartenB, height: kartenH, borderRadius: 24 * u, background: "linear-gradient(160deg,#1f1b17,#0f0d0b)", border: `${4 * u}px solid ${i === aktiv && nf === 0 ? NOIR_ORANGE : "#3a3128"}`, boxShadow: i === aktiv && nf === 0 ? `0 0 40px ${NOIR_ORANGE}55` : "0 20px 40px rgba(0,0,0,0.6)", transform: `scale(${k})`, opacity: hell, display: "flex", alignItems: "center", gap: 26 * u, padding: `0 ${30 * u}px`, boxSizing: "border-box" }}>
              <div style={{ position: "relative", color: NOIR_ORANGE, transform: `scale(${u * (nf > 0 && !hoch ? 0.8 : 1.1)})`, flexShrink: 0 }}>
                {r.icon}
                <div style={{ position: "absolute", left: -14, top: -22, fontFamily: ZAHLEN_SCHRIFT, fontSize: 40, color: "#f4efe6" }}>{i + 1}</div>
              </div>
              <div>
                <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 900, fontSize: (nf > 0 && !hoch ? 34 : 42) * u, color: "#f4efe6", lineHeight: 1.1 }}>{r.titel}</div>
                <div style={{ marginTop: 10 * u, fontFamily: TEXT_SCHRIFT, fontWeight: 500, fontSize: (nf > 0 && !hoch ? 24 : 28) * u, color: "#a8a29a" }}>{r.sub}</div>
              </div>
            </div>
          );
        })}
      </div>
      {nf > 0 ? (
        <div style={{ position: "absolute", left: hoch ? 60 * u : W * 0.6, top: hoch ? 200 * u : H / 2 - 330 * u, width: hoch ? W - 120 * u : W * 0.34, opacity: nf, transform: `translateX(${(1 - nf) * 80}px)` }}>
          <div style={{ fontFamily: ANTON_SCHRIFT, fontSize: 70 * u, color: NOIR_ROT, letterSpacing: 2 * u }}>SCHON PASSIERT?</div>
          {SCHRITTE.map((txt, i) => {
            const t0 = z.schritte?.[i] ?? NIE;
            const k = rein(s, t0, 0.35);
            return (
              <div key={i} style={{ marginTop: 26 * u, display: "flex", alignItems: "center", gap: 22 * u, opacity: 0.45 + 0.55 * k }}>
                <div style={{ width: 62 * u, height: 62 * u, borderRadius: 14 * u, border: `${4 * u}px solid ${k > 0 ? NOIR_GRUEN : "#4a4a52"}`, display: "flex", alignItems: "center", justifyContent: "center", color: NOIR_GRUEN, background: k > 0 ? "rgba(34,197,94,0.12)" : undefined }}>
                  {k > 0 ? <Check size={44 * u} strokeWidth={3} style={{ transform: `scale(${Math.min(1.2, schwung(s, t0))})` }} /> : null}
                </div>
                <div style={{ fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 40 * u, color: "#f4efe6" }}>{txt}</div>
              </div>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────── Geld weg: Kontostand stürzt ───────── */
export const KontoSzene: React.FC<{ s: number; ab: number; z: { sturz: number; mindestens?: number; verdeckt?: boolean } }> = ({ s, ab, z }) => {
  const { H, hoch, u } = useMass();
  const k = interpolate(s, [z.sturz, z.sturz + 0.8], [0, 1], { ...klemm, easing: Easing3 });
  const zufallsZahl = 100000 + Math.floor(random(`k${Math.floor(s * 15)}`) * 899) * 1000;
  const wert = z.verdeckt ? zufallsZahl : Math.round(mix(0, 100000, k) / 1000) * 1000;
  const minK = rein(s, z.mindestens ?? NIE, 0.4);
  const zittern = k > 0 && k < 1 ? (random(`z${Math.floor(s * 30)}`) - 0.5) * 6 * u : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RauerGrund ton={k > 0.6 ? "#160808" : "#0d0c10"} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(239,68,68,${0.22 * k}), transparent 70%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: H * (hoch ? 0.3 : 0.26), textAlign: "center", fontFamily: TEXT_SCHRIFT, fontWeight: 800, fontSize: 36 * u, letterSpacing: 8 * u, color: "#a8a29a", opacity: rein(s, ab, 0.4) }}>ABGEBUCHT</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: H * (hoch ? 0.36 : 0.34), textAlign: "center", fontFamily: ZAHLEN_SCHRIFT, fontSize: (hoch ? 220 : 300) * u, color: NOIR_ROT, textShadow: `0 0 50px ${NOIR_ROT}88`, transform: `translateX(${zittern}px)` }}>
        −{z.verdeckt ? `1${Math.floor(s * 12) % 2 ? "••.•••" : "▪▪.▪▪▪"} €` : `${wert.toLocaleString("de-DE")} €`}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: H * (hoch ? 0.52 : 0.66), textAlign: "center", fontFamily: ANTON_SCHRIFT, fontSize: 64 * u, color: "#f4efe6", opacity: minK, transform: `scale(${mix(1.3, 1, minK)})` }}>MINDESTENS</div>
      <div style={{ position: "absolute", left: 40 * u, bottom: 30 * u, fontFamily: TEXT_SCHRIFT, fontSize: 20 * u, color: "rgba(255,255,255,0.5)" }}>„niedrige sechsstellige Summe“ – Polizei Essen, 18.11.2026</div>
    </AbsoluteFill>
  );
};
const Easing3 = (x: number) => 1 - Math.pow(1 - x, 3);

export const NIE_ZEIT = NIE;
export { lauf };
