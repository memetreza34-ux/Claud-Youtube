import React from "react";
import { Regie } from "./regie/Regie";
import { PLAN } from "./plaene/reel-15-huang";
import { BelegAusschnitt } from "./szenen/reel11-verivox";
import {
  AussageSzene, Begruessung, ENDE, GruenderSzene, HookSzene, MegaspeedSzene, R, RueckkehrSzene, SchlussSzene, SenatSzene, T, VerdachtSzene,
} from "./szenen/reel15-huang";

export const REEL_HUANG_SEK = ENDE;

export const ReelHuang: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${R}/audio.wav`}
    musik={`${R}/musik.wav`}
    untertitel={{
      datei: `${R}/untertitel.json`,
      ohne: [[T.willkommen * 1000, T.jensen * 1000 - 150]],
    }}
    eigeneSzenen={{
      hook: (s) => <HookSzene s={s} />,
      begruessung: () => <Begruessung />,
      gruender: (s, sz) => <GruenderSzene s={s} ab={sz.ab} />,
      megaspeed: (s, sz) => <MegaspeedSzene s={s} ab={sz.ab} bis={sz.bis} />,
      verdacht: (s, sz) => <VerdachtSzene s={s} ab={sz.ab} bis={sz.bis} />,
      rat: (s, sz) => <RueckkehrSzene s={s} ab={sz.ab} bis={sz.bis} teil="rat" />,
      belegRueckkehr: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-rueckkehr.png`} von={860} oben={880} bis={1310} xVersatz={0} zoomFaktor={0.92} quelle="Euronews · 24.11.2026" />
      ),
      chef: (s, sz) => <RueckkehrSzene s={s} ab={sz.ab} bis={sz.bis} teil="chef" />,
      senat: (s, sz) => <SenatSzene s={s} ab={sz.ab} bis={sz.bis} />,
      belegSchmuggel: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-schmuggel.png`} von={470} oben={480} bis={1270} xVersatz={0} zoomFaktor={0.92}
          quelle="Euronews · 04.12.2026" />
      ),
      aussage: (s, sz) => <AussageSzene s={s} ab={sz.ab} bis={sz.bis} />,
      schluss: (s, sz) => <SchlussSzene s={s} ab={sz.ab} />,
    }}
  />
);
