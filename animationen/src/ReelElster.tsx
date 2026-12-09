import React from "react";
import { Regie } from "./regie/Regie";
import { PLAN } from "./plaene/reel-12-elster";
import { Stempel } from "./requisiten";
import { BelegAusschnitt } from "./szenen/reel11-verivox";
import {
  Begruessung, BetreffSzene, DetailSzene, DruckSzene, ElsterRegelSzene, ENDE, FalschSzene, HakenSzene, HookSzene,
  LinkVersprechenSzene, MonatSzene, NotfallSzene, R, SchlussSzene, SelbstSzene, SpamSzene, T, TrickSzene,
} from "./szenen/reel12-elster";

export const REEL_ELSTER_SEK = ENDE;

export const ReelElster: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${R}/audio.wav`}
    musik={`${R}/musik.wav`}
    untertitel={{
      datei: `${R}/untertitel.json`,
      ohne: [[T.willkommen * 1000, T.betreff * 1000 - 150]],
    }}
    eigeneSzenen={{
      hook: (s) => <HookSzene s={s} />,
      begruessung: () => <Begruessung />,
      betreff: (s, sz) => <BetreffSzene s={s} ab={sz.ab} />,
      belegVz: (s, sz) => (
        <>
          <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-vz-betreff.png`} von={300} oben={930} bis={1720} xVersatz={10} zoomFaktor={0.99}
            fokus={[1078, 1182]} fokusAb={T.nrw} quelle="VZ NRW · Phishing-Radar" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <g transform="translate(720 1250)"><Stempel s={s} ab={T.vierten - 0.05} text="SEIT 4.12." breite={420} dreh={-6} /></g>
          </svg>
        </>
      ),
      linkVersprechen: (s, sz) => <LinkVersprechenSzene s={s} ab={sz.ab} />,
      druck: (s, sz) => <DruckSzene s={s} ab={sz.ab} />,
      belegFrist: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-vz-frist.png`} von={300} oben={760} bis={1420} xVersatz={-19} zoomFaktor={1.12}
          fokus={[1100, 1160]} fokusAb={T.warnsignal - 0.6} quelle="VZ NRW · Phishing-Radar" />
      ),
      belegEstg: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-estg-36.png`} von={640} oben={700} bis={1300} xVersatz={-291} zoomFaktor={1.75}
          fokus={[928, 992]} fokusAb={T.gesetz + 0.6} quelle="gesetze-im-internet.de · § 36 Abs. 4 EStG" />
      ),
      monat: (s, sz) => <MonatSzene s={s} ab={sz.ab} />,
      detail: (s, sz) => <DetailSzene s={s} ab={sz.ab} />,
      belegElster: (s, sz) => <ElsterRegelSzene s={s} ab={sz.ab} />,
      falsch: (s, sz) => <FalschSzene s={s} ab={sz.ab} />,
      haken: (s, sz) => <HakenSzene s={s} ab={sz.ab} />,
      belegTeltarif: (s, sz) => (
        <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-teltarif-729.png`} von={420} oben={520} bis={1700} zoomFaktor={0.916}
          fokus={[930, 1140]} fokusAb={T.teltarif} quelle="teltarif.de (07.12.) über die Welle im September" />
      ),
      trick: (s, sz) => <TrickSzene s={s} ab={sz.ab} />,
      spam: (s, sz) => <SpamSzene s={s} ab={sz.ab} />,
      selbst: (s, sz) => <SelbstSzene s={s} ab={sz.ab} />,
      notfall: (s, sz) => <NotfallSzene s={s} ab={sz.ab} />,
      schluss: (s, sz) => <SchlussSzene s={s} ab={sz.ab} />,
    }}
  />
);
