import type { PlanInfo, Szene } from "../regie/typen";

// Vorführung der Techniken aus der Tutorial-Auswertung 04.12.2026 (doku-bausteine4.tsx):
// Vox-Bühne mit Ausschnitten, Wort-Schnitt über echte Belege, Foto-Auftritt bei foto3d.
export const INFO: PlanInfo = { titel: "Tutorial-Techniken", format: "16:9", ende: 13 };

export const PLAN: Szene[] = [
  {
    typ: "ausschnitte", ab: 0, bis: 4.5, grund: "video-03/muelheim.jpg",
    elemente: [
      { bild: "video-03/frei-a-3-warnung-fingerzeig.png", ab: 0.3, x: 0.3, y: 1.02, hoehe: 0.85 },
      { bild: "reel-dm/dm-logo.png", ab: 0.75, x: 0.68, y: 0.55, hoehe: 0.22, drehung: -4 },
      { bild: "video-03/frei-b-mind-blown.png", ab: 1.15, x: 0.8, y: 1.02, hoehe: 0.62, stil: "halbton", rot: true },
    ],
    kamera: [[0, 1.0, 0.5, 0.5], [2.6, 1.0, 0.5, 0.5], [3.6, 1.25, 0.72, 0.55]],
  },
  {
    typ: "wortSchnitt", ab: 4.5, bis: 8.5, wort: "AUF JEDEM BRIEF",
    belege: [
      { bild: "video-03/beleg-bnetza.png", punkt: [0.451, 0.497] },
      { bild: "video-03/beleg-eus-storno.png", punkt: [0.493, 0.499] },
      { bild: "video-03/beleg-olg.png", punkt: [0.331, 0.499] },
      { bild: "video-03/beleg-vz-bindestrich.png", punkt: [0.579, 0.611] },
      { bild: "video-03/beleg-vz-einschreiben.png", punkt: [0.447, 0.611] },
      { bild: "video-03/beleg-bnetza.png", punkt: [0.451, 0.497] },
      { bild: "video-03/beleg-eus-storno.png", punkt: [0.493, 0.499] },
    ],
  },
  { typ: "foto3d", ab: 8.5, bis: 13, bild: "video-03/muelheim.jpg", tiefe: "video-03/muelheim-tiefe.png", bewegung: "rein", titel: "Mülheim an der Ruhr" },
];
