import React from "react";
import { Regie } from "./regie/Regie";
import { PLAN } from "./plaene/reel-09-dm";
import { BelegBazaarvoice, BelegDaten, BelegDatum, BelegWarnung, Begruessung, ENDE, FakeMailSzene, HookDm, KetteSzene, R, T, TippSzene, ZettelSzene } from "./szenen/reel09-dm";

export const REEL_DM_SEK = ENDE;

export const ReelDm: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${R}/audio.wav`}
    musik={`${R}/musik.wav`}
    untertitel={{ datei: `${R}/untertitel.json`, ohne: [[T.willkommen * 1000, T.fakten * 1000 - 50]] }}
    eigeneSzenen={{
      hook: (s, sz) => <HookDm s={s} ab={sz.ab} bis={sz.bis} />,
      begruessung: () => <Begruessung />,
      belegDatum: (s) => <BelegDatum s={s} />,
      zettelDaten: (s, sz) => <ZettelSzene s={s} ab={sz.ab} modus="daten" />,
      belegDaten: (s) => <BelegDaten s={s} />,
      zettelSchutz: (s, sz) => <ZettelSzene s={s} ab={sz.ab} modus="schutz" />,
      kette: (s, sz) => <KetteSzene s={s} ab={sz.ab} />,
      belegBazaarvoice: (s) => <BelegBazaarvoice s={s} />,
      zettelRuhe: (s, sz) => <ZettelSzene s={s} ab={sz.ab} modus="ruhe" />,
      fakeMail: (s, sz) => <FakeMailSzene s={s} ab={sz.ab} />,
      belegWarnung: (s) => <BelegWarnung s={s} />,
      tipp: (s, sz) => <TippSzene s={s} ab={sz.ab} />,
    }}
  />
);
