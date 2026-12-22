# Der Strichermittler – Figur

Maßgeblich für das Aussehen der Figur.

**Aussehen:** Stickman-Detektiv in 3D – glatter weißer Kugelkopf, schwarze ovale Augen, schwarzer Fedora mit glänzendem orangem Band, hoher schwarzer Mantelkragen bis unter die Augen, schwarze Handschuhe, schwarzer Hintergrund mit orangem Kantenlicht. Nie ein Mensch, nie Kinder-Cartoon.

## Dateien

- `master.jpg` – Original aus Google Flow (31.10.2026), Referenz für jedes neue Bild
- `profilbild-rund.png` / `profilbild-quadrat.png` – Profilbild 800×800
- `posen/` – 56 fertige Posen (14.11.2026, nur lokal, nicht im öffentlichen Repo):
  - `b-…` (32 Bilder) = **Stil B**, passt zur Master-Figur → bevorzugen
  - `a-…` (24 Bilder) = Stil A, Kragen tiefer und Mund sichtbar → nur Bilder mit Requisiten, wo es kaum auffällt; `a-4-schockiert` (mit Brille) nicht verwenden
  - Einsatz: `planung/regie-system.md`, Abschnitt 6

## Neue Posen erzeugen (Google Flow, `figur/master.jpg` als Referenz)
Immer kompletter Prompt. Format 1:1 für Posen, 16:9 bzw. 9:16 für Szenen und Cover. Nur mit Produktionsauftrag, Befehle: `tools/LIES-MICH.md`, Abschnitt Flow. Vorher in `posen/` suchen. Jedes Bild ansehen: menschliches Gesicht, falscher Hut oder fehlendes Kantenlicht heißt verwerfen.

### Schockiert
```
Use the uploaded image as the exact character reference: the same STICKMAN detective with a smooth white sphere head, simple black oval eyes, black fedora with glossy orange band, tall black trench coat collar covering the mouth, black gloves, same 3D style, same pure black background and orange rim light. NOT a human. New pose: shocked, both eyes wide open and round, eyebrows raised high, both gloved hands raised next to his head, hat lifting slightly off his head, magnifying glass falling from his hand. Upper body, centered, square format.
```

### Zeigt auf etwas
```
Use the uploaded image as the exact character reference: the same STICKMAN detective with a smooth white sphere head, simple black oval eyes, black fedora with glossy orange band, tall black trench coat collar covering the mouth, black gloves, same 3D style, same pure black background and orange rim light. NOT a human. New pose: pointing with one gloved finger to the right side of the image, looking at the viewer with a confident skeptical look, one eyebrow raised, other hand holding the magnifying glass down at his side. Upper body, placed on the left third of the image with empty space on the right, square format.
```

### Denkt nach
```
Use the uploaded image as the exact character reference: the same STICKMAN detective with a smooth white sphere head, simple black oval eyes, black fedora with glossy orange band, tall black trench coat collar covering the mouth, black gloves, same 3D style, same pure black background and orange rim light. NOT a human. New pose: thinking, one gloved hand on his chin above the collar, eyes looking up to the side, one eyebrow raised, other hand holding the magnifying glass. Upper body, centered, square format.
```
