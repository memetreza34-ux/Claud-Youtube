import React from "react";
import { Regie } from "./regie/Regie";
import { PLAN } from "./plaene/reel-10-webgo";
import { Begruessung, BelegAusschnitt, Buehne, ENDE, KommentarSzene, PortalSzene, R, RechnungSzene, T, WebgoSeite } from "./szenen/reel10-webgo";

export const REEL_WEBGO_SEK = ENDE;

export const ReelWebgo: React.FC = () => (
  <Regie
    plan={PLAN}
    audio={`${R}/audio.wav`}
    musik={`${R}/musik.wav`}
    untertitel={{ datei: `${R}/untertitel.json`, ohne: [[T.willkommen * 1000, T.dritten * 1000 - 250], [T.jetzt * 1000, (T.haken + 0.85) * 1000]] }}
    eigeneSzenen={{
      buehne: (s) => <Buehne s={s} />,
      begruessung: () => <Begruessung />,
      webgoSeite: (s, sz) => <WebgoSeite s={s} ab={sz.ab} />,
      belegAngriff: (s, sz) => <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-webgo-angriff.png`} oben={370} quelle="webgo.de · Hinweis an Kunden, 04.12.2026" />,
      belegDenic: (s, sz) => <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-denic.png`} kopf={150} oben={700} bis={1290} quelle="denic.de · Verwaltung der .de-Domains" zusatz={{ ab: T.denic, text: "AUTHINFO = TRANSFERCODE" }} />,
      belegGesperrt: (s, sz) => <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-webgo-gesperrt.png`} oben={515} fokus={[1415, 1485]} quelle="webgo.de · „Was wir bisher getan haben“" />,
      belegTransfercode: (s, sz) => <BelegAusschnitt s={s} ab={sz.ab} bild={`${R}/beleg-webgo-transfercode.png`} von={165} oben={515} quelle="webgo.de · „Was Sie jetzt tun sollten“" />,
      rechnung: (s) => <RechnungSzene s={s} />,
      portal: (s, sz) => <PortalSzene s={s} ab={sz.ab} />,
      kommentar: (s, sz) => <KommentarSzene s={s} ab={sz.ab} />,
    }}
  />
);
