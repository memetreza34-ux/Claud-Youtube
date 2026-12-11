import React from "react";
import { Regie } from "./regie/Regie";
import { PLAN } from "./plaene/reel-13-ghost";
import { BelegAusschnitt } from "./szenen/reel11-verivox";
import {
  Begruessung, ChatSzene, CodeSzene, ENDE, FakeSeiteSzene, FallSzene, GeldSzene, GemeinSzene, HookSzene, NiemandSzene,
  PruefSzene, R, RegelSzene, RotenburgSzene, SchlussSzene, T, TrickSzene,
} from "./szenen/reel13-ghost";

export const REEL_GHOST_SEK = ENDE;
const PP = "Presseportal · Polizei Heidekreis, 04.12.2026";

export const ReelGhost: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${R}/audio.wav`}
    musik={`${R}/musik.wav`}
    untertitel={{
      datei: `${R}/untertitel.json`,
      ohne: [[T.willkommen * 1000, T.fall * 1000 - 150]],
    }}
    eigeneSzenen={{
      hook: (s) => <HookSzene s={s} />,
      begruessung: () => <Begruessung />,
      fall: (s, sz) => <FallSzene s={s} ab={sz.ab} />,
      belegWk: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-wk-osterholz.png`} von={120} oben={200} bis={1300} xVersatz={26} zoomFaktor={1.02}
          fokus={[455, 600]} fokusAb={T.polizei1 - 0.2} quelle="Weser-Kurier · 08.12.2026 (Polizei Verden)" />
      ),
      belegName: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-polizei-name.png`} von={150} oben={230} bis={1400} xVersatz={7} zoomFaktor={1.02}
          fokus={[910, 1010]} fokusAb={T.ghost - 0.4} quelle={PP} />
      ),
      chat: (s, sz) => <ChatSzene s={s} ab={sz.ab} />,
      belegVz: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-vz-voting.png`} von={420} oben={560} bis={1700} xVersatz={4} zoomFaktor={0.983}
          fokus={[1100, 1160]} fokusAb={T.stimm - 0.2} quelle="Verbraucherzentrale Niedersachsen · Ghost Pairing" />
      ),
      fakeSeite: (s, sz) => <FakeSeiteSzene s={s} ab={sz.ab} />,
      trick: (s, sz) => <TrickSzene s={s} ab={sz.ab} />,
      belegCode: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-polizei-code.png`} von={300} oben={400} bis={1500} xVersatz={3} zoomFaktor={1.014}
          fokus={[935, 985]} fokusAb={T.achtstelligen - 0.15} quelle={PP} />
      ),
      code: (s, sz) => <CodeSzene s={s} ab={sz.ab} />,
      gemein: (s, sz) => <GemeinSzene s={s} ab={sz.ab} />,
      rotenburg: (s, sz) => <RotenburgSzene s={s} ab={sz.ab} />,
      niemand: (s, sz) => <NiemandSzene s={s} ab={sz.ab} />,
      pruef: (s, sz) => <PruefSzene s={s} ab={sz.ab} />,
      regel: (s, sz) => <RegelSzene s={s} ab={sz.ab} />,
      geld: (s, sz) => <GeldSzene s={s} ab={sz.ab} />,
      schluss: (s, sz) => <SchlussSzene s={s} ab={sz.ab} />,
    }}
  />
);
