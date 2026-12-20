import React from "react";
import { Regie } from "./regie/Regie";
import { PLAN } from "./plaene/reel-18-scheuer";
import {
  AussageSzene, Begruessung, ENDE, EughSzene, FrageSzene, HookSzene, ManagerSzene, PersonSzene, R,
  SchlussSzene, StandSzene, T, UrteilSzene, VertragSzene, WendeSzene,
} from "./szenen/reel18-scheuer";

export const REEL_SCHEUER_SEK = ENDE;

export const ReelScheuer: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${R}/audio.wav`}
    musik={`${R}/musik.wav`}
    untertitel={{ datei: `${R}/untertitel.json`, ohne: [[T.willkommen * 1000, T.andreas * 1000 - 250]] }}
    eigeneSzenen={{
      hook: (s) => <HookSzene s={s} />,
      begruessung: () => <Begruessung />,
      person: (s, sz) => <PersonSzene s={s} ab={sz.ab} bis={sz.bis} />,
      vertrag: (s, sz) => <VertragSzene s={s} ab={sz.ab} bis={sz.bis} />,
      eugh: (s, sz) => <EughSzene s={s} ab={sz.ab} bis={sz.bis} />,
      wende: (s, sz) => <WendeSzene s={s} ab={sz.ab} bis={sz.bis} />,
      frage: (s, sz) => <FrageSzene s={s} ab={sz.ab} bis={sz.bis} />,
      aussage: (s, sz) => <AussageSzene s={s} ab={sz.ab} bis={sz.bis} />,
      manager: (s, sz) => <ManagerSzene s={s} ab={sz.ab} bis={sz.bis} />,
      urteil: (s, sz) => <UrteilSzene s={s} ab={sz.ab} bis={sz.bis} />,
      stand: (s, sz) => <StandSzene s={s} ab={sz.ab} bis={sz.bis} />,
      schluss: (s, sz) => <SchlussSzene s={s} ab={sz.ab} bis={sz.bis} />,
    }}
  />
);
