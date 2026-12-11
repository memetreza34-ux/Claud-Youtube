import React from "react";
import { Regie } from "./regie/Regie";
import { PLAN } from "./plaene/reel-14-siegmund";
import { BelegAusschnitt } from "./szenen/reel11-verivox";
import {
  AlarmSzene, AussagenSzene, Begruessung, ENDE, GeheimSzene, HookSzene, OrtSzene, R, RechnungSzene, SchlussSzene, StapelSzene, T, WahlgangSzene,
} from "./szenen/reel14-siegmund";

export const REEL_SIEGMUND_SEK = ENDE;
const LT = "Landtag Sachsen-Anhalt · 08.12.2026";
const ZDF = "ZDFheute · Analyse 09.12.2026";

export const ReelSiegmund: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${R}/audio.wav`}
    musik={`${R}/musik.wav`}
    untertitel={{
      datei: `${R}/untertitel.json`,
      ohne: [[T.willkommen * 1000, T.magdeburg * 1000 - 150]],
    }}
    eigeneSzenen={{
      hook: (s) => <HookSzene s={s} />,
      begruessung: () => <Begruessung />,
      ort: (s, sz) => <OrtSzene s={s} ab={sz.ab} />,
      belegW1: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-landtag-wahlgang1.png`} von={420} oben={520} bis={1620} xVersatz={0} zoomFaktor={1.0}
          fokus={[940, 982]} fokusAb={T.einundvierzig - 0.2} quelle={LT} />
      ),
      wahlgang1: (s, sz) => <WahlgangSzene s={s} ab={sz.ab} nr={1} />,
      belegW2: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-landtag-wahlgang2.png`} von={400} oben={500} bis={1430} xVersatz={0} zoomFaktor={1.0}
          fokus={[916, 978]} fokusAb={T.vierundvierzig2 - 0.2} quelle={LT} />
      ),
      wahlgang2: (s, sz) => <WahlgangSzene s={s} ab={sz.ab} nr={2} />,
      alarm: (s, sz) => <AlarmSzene s={s} ab={sz.ab} />,
      rechnung: (s, sz) => <RechnungSzene s={s} ab={sz.ab} />,
      belegSitze: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-sitze.png`} von={260} oben={330} bis={1400} xVersatz={0} zoomFaktor={1.0}
          fokus={[935, 990]} fokusAb={sz.ab + 0.1} quelle="Landeswahlleiterin Sachsen-Anhalt · Sitzverteilung" />
      ),
      stapel: (s, sz) => <StapelSzene s={s} ab={sz.ab} modus="stapel" />,
      varianten: (s, sz) => <StapelSzene s={s} ab={T.heikel - 0.15} modus="varianten" />,
      belegMerz: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-zdf-merz.png`} von={400} oben={430} bis={1190} xVersatz={0} zoomFaktor={1.0}
          fokus={[1018, 1060]} fokusAb={T.fuenfzehn - 0.2} quelle={ZDF} />
      ),
      aussagen: (s, sz) => <AussagenSzene s={s} ab={sz.ab} />,
      geheim: (s, sz) => <GeheimSzene s={s} ab={sz.ab} />,
      schluss: (s, sz) => <SchlussSzene s={s} ab={sz.ab} />,
    }}
  />
);
