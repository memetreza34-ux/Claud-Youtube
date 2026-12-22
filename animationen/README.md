# Animationen (Remotion)

Alle Animationen und Reels des Strichermittlers, gebaut mit [Remotion](https://www.remotion.dev).

## Befehle
```bash
npm i --loglevel=error   # einmalig: Pakete installieren
npm run dev              # Vorschau im Browser (Remotion Studio)
npm run lint             # Code prüfen (ESLint + TypeScript)
npx remotion render <Komposition> <ziel.mp4> --concurrency=2   # nur mit Auftrag
```

## Aufbau
| Ort | Inhalt |
|---|---|
| `src/Root.tsx` | alle Kompositionen (Liste: `node ../tools/kompositionen-pruefen.mjs`) |
| `src/plaene/` | Szenenpläne, ein Plan pro Video |
| `src/regie/` | Renderer `Regie`, Typen, technische Prüfung |
| `src/szenen/` | eigene Szenen pro Video |
| `src/doku-bausteine*.tsx`, `requisiten.tsx`, `foto3d.tsx` | wiederverwendbare Bausteine |
| `src/kennzeichnung.tsx` | Kennzeichnung für Nachgestelltes |
| `src/intro-noir.tsx`, `Untertitel.tsx`, `stil.tsx`, `noir-buehne.tsx` | Begrüßung, Untertitel, Farben, Bewegungskurven |

Aktuelles Beispiel: Reel 16 (`plaene/reel-16-…`, `szenen/reel16-hotel.tsx`). Reels 01–08 (`ReelFireworks.tsx`, `ruhig.tsx`, `outlook.tsx` …) sind nur noch Nachschlagewerk. Gestaltung: `../planung/regie-system.md`.

## Medien
Ton, Untertitel-JSON, Screenshots und Fotos liegen in `public/reel-*/`. Der Ordner ist absichtlich nicht im Repo, weil das Repo öffentlich ist (eigene Stimme, fremde Inhalte).

## Lizenz
Remotion ist für Einzelpersonen und kleine Teams kostenlos. Für größere Firmen braucht es eine Firmenlizenz: [Bedingungen](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
