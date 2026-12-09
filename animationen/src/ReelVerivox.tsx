import React from "react";
import { Regie } from "./regie/Regie";
import { PLAN } from "./plaene/reel-11-verivox";
import { NOIR_GRUEN, NOIR_ORANGE } from "./noir-buehne";
import {
  AbbuchungSzene,
  AngriffSzene,
  Begruessung,
  BelegAusschnitt,
  DatenListeSzene,
  DreiDatenSchluesselSzene,
  ENDE,
  ErmittlungsStandSzene,
  HeikelSzene,
  HookSzene,
  KontoPruefenSzene,
  LastschriftUndRechnungSzene,
  PasswortSchutzSzene,
  PhishingHandySzene,
  R,
  RettungSzene,
  SchlussRegelSzene,
  T,
  UeberweisungBlockiertSzene,
  VerivoxWikiSzene,
} from "./szenen/reel11-verivox";

export const REEL_VERIVOX_SEK = ENDE;

export const ReelVerivox: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${R}/audio.wav`}
    musik={`${R}/musik.wav`}
    untertitel={{
      datei: `${R}/untertitel.json`,
      ohne: [
        [T.willkommen * 1000, T.zwischen * 1000 - 200],
        [T.undHier * 1000, (T.iban3 - 0.2) * 1000],
      ],
    }}
    eigeneSzenen={{
      hook: (s) => <HookSzene s={s} />,
      begruessung: () => <Begruessung />,
      angriff: (s, sz) => <AngriffSzene s={s} ab={sz.ab} />,
      verivoxWiki: (s, sz) => <VerivoxWikiSzene s={s} ab={sz.ab} />,
      datenliste: (s, sz) => <DatenListeSzene s={s} ab={sz.ab} />,
      belegDaten: (s, sz) => (
        <BelegAusschnitt
          s={s}
          ab={sz.ab}
          bild={`${R}/beleg-finanztip-daten.png`}
          von={420}
          oben={520}
          bis={1340}
          zoomFaktor={0.96}
          fokus={[895, 1245]}
          fokusAb={sz.ab + 0.55}
          quelle="finanztip.de · Datenleck bei Verivox (03.12.2026)"
        />
      ),
      passwoerter: (s, sz) => <PasswortSchutzSzene s={s} ab={sz.ab} />,
      heikel: (s, sz) => <HeikelSzene s={s} ab={sz.ab} />,
      ueberweisungBlockiert: (s, sz) => <UeberweisungBlockiertSzene s={s} ab={sz.ab} />,
      dreiDaten: (s, sz) => <DreiDatenSchluesselSzene s={s} ab={sz.ab} />,
      lastschriftUndRechnung: (s, sz) => <LastschriftUndRechnungSzene s={s} ab={sz.ab} />,
      belegLastschrift: (s, sz) => (
        <BelegAusschnitt
          s={s}
          ab={sz.ab}
          bild={`${R}/beleg-finanztip-lastschrift.png`}
          oben={790}
          bis={1460}
          zoomFaktor={0.96}
          fokus={[895, 1245]}
          fokusAb={sz.ab + 0.9}
          quelle="finanztip.de · Kontodaten & Lastschriften"
          badge={{ ab: T.mandat - 0.2, text: "KEINE VORAB-MANDATSPRÜFUNG" }}
        />
      ),
      abbuchung: (s) => <AbbuchungSzene s={s} />,
      ermittlung: (s, sz) => <ErmittlungsStandSzene s={s} ab={sz.ab} />,
      belegPhishing: (s, sz) => (
        <BelegAusschnitt
          s={s}
          ab={sz.ab}
          bild={`${R}/beleg-finanztip-phishing.png`}
          oben={825}
          bis={1450}
          zoomFaktor={0.96}
          fokus={[895, 1245]}
          fokusAb={sz.ab + 0.65}
          quelle="finanztip.de · Phishing-Warnung"
        />
      ),
      phishingHandy: (s, sz) => <PhishingHandySzene s={s} ab={sz.ab} />,
      kontoPruefen: (s, sz) => <KontoPruefenSzene s={s} ab={sz.ab} />,
      belegBgb8: (s, sz) => (
        <BelegAusschnitt
          s={s}
          ab={sz.ab}
          bild={`${R}/beleg-bgb-8wochen.png`}
          oben={904}
          bis={1060}
          xVersatz={-291}
          zoomFaktor={1.75}
          fokus={[905, 1005]}
          fokusAb={sz.ab + 0.55}
          quelle="gesetze-im-internet.de · § 675x BGB"
          badge={{ ab: T.achtWochen - 0.05, text: "8 WOCHEN · OHNE GRUND ZURÜCK", farbe: NOIR_GRUEN }}
        />
      ),
      belegBgb13: (s, sz) => (
        <BelegAusschnitt
          s={s}
          ab={sz.ab}
          bild={`${R}/beleg-bgb-13monate.png`}
          oben={835}
          bis={1085}
          kopf={185}
          xVersatz={-291}
          zoomFaktor={1.75}
          fokus={[895, 1015]}
          fokusAb={sz.ab + 0.55}
          quelle="gesetze-im-internet.de · § 676b BGB Abs. 2"
          badge={{ ab: T.sofort - 0.1, text: "SOFORT MELDEN · BIS 13 MONATE", farbe: NOIR_ORANGE }}
        />
      ),
      rettung: (s, sz) => <RettungSzene s={s} ab={sz.ab} />,
      schlussRegel: (s, sz) => <SchlussRegelSzene s={s} ab={sz.ab} />,
    }}
  />
);
