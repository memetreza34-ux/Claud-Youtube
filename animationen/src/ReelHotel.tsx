import React from "react";
import { Regie } from "./regie/Regie";
import { PLAN } from "./plaene/reel-16-hotel";
import {
  AbsenderSzene, Begruessung, ENDE, EchtSzene, HookSzene, MascheSzene, R, SchlussSzene, T, TechnikSzene, WarnungSzene,
} from "./szenen/reel16-hotel";

export const REEL_HOTEL_SEK = ENDE;

export const ReelHotel: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${R}/audio.wav`}
    musik={`${R}/musik.wav`}
    untertitel={{
      datei: `${R}/untertitel.json`,
      ohne: [[T.willkommen * 1000, T.warnung * 1000 - 150]],
    }}
    eigeneSzenen={{
      hook: (s) => <HookSzene s={s} />,
      begruessung: () => <Begruessung />,
      warnung: (s, sz) => <WarnungSzene s={s} ab={sz.ab} bis={sz.bis} />,
      echt: (s, sz) => <EchtSzene s={s} ab={sz.ab} bis={sz.bis} />,
      technik: (s, sz) => <TechnikSzene s={s} ab={sz.ab} bis={sz.bis} />,
      masche: (s, sz) => <MascheSzene s={s} ab={sz.ab} bis={sz.bis} />,
      absender: (s, sz) => <AbsenderSzene s={s} ab={sz.ab} bis={sz.bis} />,
      schluss: (s, sz) => <SchlussSzene s={s} ab={sz.ab} />,
    }}
  />
);
