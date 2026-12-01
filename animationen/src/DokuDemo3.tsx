import React from "react";
import { Banknote, FileLock2, Folder, Landmark, Skull } from "lucide-react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FilmLook } from "./doku-bausteine";
import { AkteurKette, OrtZeitChip, PersonenKette, ZitatStapel } from "./doku-bausteine3";
import { NOIR_GRUEN, NOIR_ROT } from "./noir-buehne";
import { useFlaeche } from "./format";

// Vorführung Teil 3: AkteurKette, PersonenKette, ZitatStapel, OrtZeitChip (beide Formate).
// Inhalte sind Platzhalter – im echten Video nur belegte Zitate und echte Porträts (Lizenz prüfen).
export const DOKU_DEMO3_SEK = 34;

const ic = (I: typeof Skull, g = 92) => <I size={g} strokeWidth={1.4} />;

export const DokuDemo3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { W, H, hoch } = useFlaeche();
  const s = frame / fps;

  let szene: React.ReactNode;
  if (s < 12) {
    // Erpressung als Ablauf: Daten raus, Drohung rein, Lösegeld raus – ohne Text
    const st = hoch
      ? [
          { name: "STADTVERWALTUNG", icon: ic(Landmark), x: W / 2, y: H * 0.3, ab: 0.3, alarmAb: 3.2 },
          { name: "TÄTER", icon: ic(Skull), x: W / 2, y: H * 0.68, ab: 0.9 },
        ]
      : [
          { name: "STADTVERWALTUNG", icon: ic(Landmark), x: W * 0.27, y: H * 0.5, ab: 0.3, alarmAb: 3.2 },
          { name: "TÄTER", icon: ic(Skull), x: W * 0.73, y: H * 0.5, ab: 0.9 },
        ];
    szene = (
      <>
        <AkteurKette
          s={s}
          ab={0}
          titel="ABLAUF // ERPRESSUNG"
          stationen={st}
          gegenstaende={[
            { icon: ic(Folder, 48), von: 0, nach: 1, ab: 2.0, anzahl: 3 },
            { icon: ic(FileLock2, 48), von: 1, nach: 0, ab: 5.0, farbe: NOIR_ROT },
            { icon: ic(Banknote, 48), von: 0, nach: 1, ab: 8.0, farbe: NOIR_GRUEN, anzahl: 2 },
          ]}
        />
        <OrtZeitChip s={s} ab={0.4} bis={4.5} ort="Berlin" zeit="Beispiel · Demo" />
      </>
    );
  } else if (s < 22) {
    szene = (
      <PersonenKette
        s={s}
        ab={12}
        personen={[
          { bild: "posen/a-8-hacking-laptop.jpg", name: "Täter", rolle: "Erpresser", ab: 12.3 },
          { bild: "posen/a-12-geldkoffer-scam.jpg", name: "Vermittler", rolle: "Geldwäsche", ab: 13.3 },
          { bild: "posen/a-15-aktenordner-beweise.jpg", name: "Opfer", rolle: "Stadt", ab: 14.3 },
        ]}
        hervor={{ index: 1, ab: 17.5 }}
      />
    );
  } else {
    szene = (
      <ZitatStapel
        s={s}
        ab={22}
        zitate={[
          { text: "Wer Lösegeld zahlt, finanziert den nächsten Angriff.", markiere: "nächsten Angriff", quelle: "Platzhalter · Beispielquelle", ab: 22.3 },
          { text: "Die Daten waren bereits vor der Forderung kopiert.", markiere: "bereits", quelle: "Platzhalter · Beispielquelle", ab: 25.8 },
          { text: "Es gibt keine Garantie, dass die Daten gelöscht werden.", markiere: "keine Garantie", quelle: "Platzhalter · Beispielquelle", ab: 29.2 },
        ]}
      />
    );
  }

  return (
    <FilmLook s={s} lichtschein={[12, 22]}>
      {szene}
    </FilmLook>
  );
};
