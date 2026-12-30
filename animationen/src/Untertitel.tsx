import { createTikTokStyleCaptions } from "@remotion/captions";
import type { Caption, TikTokPage } from "@remotion/captions";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import { ANTON_SCHRIFT, FARBE, TEXT_SCHRIFT } from "./stil";
import { ruhigeSeiten, satzSeiten, seitenZeit } from "./untertitel-seiten";


const Seite: React.FC<{ page: TikTokPage; top: number; groesse: number; comic: boolean; ruhig: boolean }> = ({ page, top, groesse, comic, ruhig }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const jetztMs = page.startMs + (frame / fps) * 1000;
  return (
    <AbsoluteFill style={{ top, bottom: "auto", height: 300, alignItems: "center", justifyContent: "center", padding: "0 80px" }}>
      <div
        style={{
          fontFamily: comic ? ANTON_SCHRIFT : TEXT_SCHRIFT,
          fontSize: groesse,
          fontWeight: comic ? 400 : 800,
          textTransform: comic ? "uppercase" : "none",
          WebkitTextStroke: comic ? "14px #000" : undefined,
          paintOrder: comic ? "stroke fill" : undefined,
          letterSpacing: comic ? 1 : 0,
          lineHeight: 1.15,
          textAlign: "center",
          whiteSpace: "pre-wrap",
          textWrap: ruhig ? "balance" : undefined, // zwei etwa gleich lange Zeilen statt eines einzelnen Worts darunter
          color: FARBE.weiss,
          textShadow: "0 4px 18px rgba(0,0,0,0.9)",
        }}
      >
        {page.tokens.map((t, i) => (
          <span key={`${t.fromMs}-${i}`} style={{ color: t.fromMs <= jetztMs && t.toMs > jetztMs ? FARBE.gelb : FARBE.weiss }}>
            {t.text}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const KEINE: [number, number][] = [];
const NIE: number[] = [];

export const Untertitel: React.FC<{
  datei: string;
  top: number;
  wechselMs?: number;
  groesse?: number;
  comic?: boolean;
  saetze?: boolean;
  ruhig?: boolean; // Seiten nach Wortgruppen statt nach festem Takt (untertitel-seiten.ts), für neue Videos
  // Zeitbereiche in ms ohne Untertitel (z. B. wenn ein Schild denselben Text zeigt)
  ohne?: [number, number][];
  // Ab diesen Zeiten (ms) kein Nachlauf: Der Text verschwindet für eine bewusste Pause sofort
  stille?: number[];
}> = ({ datei, top, wechselMs = 1200, groesse = 78, comic = false, saetze = false, ruhig = false, ohne = KEINE, stille = NIE }) => {
  const { fps } = useVideoConfig();
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender());

  const laden = useCallback(async () => {
    try {
      const res = await fetch(staticFile(datei));
      setCaptions(await res.json());
      continueRender(handle);
    } catch (e) {
      cancelRender(e);
    }
  }, [datei, continueRender, cancelRender, handle]);

  useEffect(() => {
    laden();
  }, [laden]);

  const pages = useMemo(() => {
    if (!captions) return [];
    const sichtbar = captions.filter((c) => !ohne.some(([a, b]) => c.startMs >= a && c.startMs < b));
    if (ruhig) return ruhigeSeiten(sichtbar);
    return saetze ? satzSeiten(sichtbar, wechselMs) : createTikTokStyleCaptions({ captions: sichtbar, combineTokensWithinMilliseconds: wechselMs }).pages;
  }, [captions, wechselMs, saetze, ruhig, ohne]);

  return (
    <AbsoluteFill>
      {pages.map((page, i) => {
        const { von, bis } = seitenZeit(pages, i, fps, ruhig ? 600 : 400, stille);
        if (bis - von <= 0) return null;
        return (
          <Sequence key={i} from={von} durationInFrames={bis - von}>
            <Seite page={page} top={top} groesse={groesse} comic={comic} ruhig={ruhig} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
