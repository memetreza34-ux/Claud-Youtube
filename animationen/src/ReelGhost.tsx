import React from "react";
import { Regie } from "./regie/Regie";
import { PLAN } from "./plaene/reel-13-ghost";
import { PapierBeleg } from "./szenen/papier-beleg";
import {
  AnmeldenSzene, ChatSzene, CodeSzene, EigenSzene, ENDE, FakeSeiteSzene, GemeinSzene, HookSzene, PruefSzene, R, RegelSzene,
  RotenburgSzene, SchlussSzene,
} from "./szenen/reel13-ghost";

export const REEL_GHOST_SEK = ENDE;
const PB = "Polizeiliche Kriminalprävention";

export const ReelGhost: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${R}/audio.wav`}
    musik={`${R}/musik.wav`}
    untertitel={{ datei: `${R}/untertitel.json` }}
    eigeneSzenen={{
      hook: (s) => <HookSzene s={s} />,
      chat: (s, sz) => <ChatSzene s={s} ab={sz.ab} />,
      belegUmfeld: (s, sz) => (
        <PapierBeleg s={s} ab={sz.ab} bild={`${R}/beleg-pb-gehackt.png`} von={468} bis={1082} quelle={PB} marken={[{ ab: 10.0, x: 834, y: 760, b: 148, h: 56 }, { ab: 10.2, x: 64, y: 825, b: 596, h: 56 }]} />
      ),
      fakeSeite: (s, sz) => <FakeSeiteSzene s={s} ab={sz.ab} />,
      anmelden: (s, sz) => <AnmeldenSzene s={s} ab={sz.ab} />,
      code: (s, sz) => <CodeSzene s={s} ab={sz.ab} />,
      gemein: (s, sz) => <GemeinSzene s={s} ab={sz.ab} />,
      rotenburg: (s, sz) => <RotenburgSzene s={s} ab={sz.ab} />,
      pruef: (s) => <PruefSzene s={s} />,
      eigen: (s, sz) => <EigenSzene s={s} ab={sz.ab} />,
      regel: (s, sz) => <RegelSzene s={s} ab={sz.ab} />,
      belegNiemals: (s, sz) => (
        <PapierBeleg s={s} ab={sz.ab} bild={`${R}/beleg-pb-niemals.png`} von={694} bis={1022} quelle={PB} />
      ),
      schluss: (s, sz) => <SchlussSzene s={s} ab={sz.ab} />,
    }}
  />
);
