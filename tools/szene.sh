#!/usr/bin/env bash
# Eine einzelne Szene (Zeitbereich) einer Komposition schnell rendern und als Kontaktbogen ansehen.
#   tools/szene.sh <Komposition> <von_s> <bis_s> [scale=0.5]
# Ergebnis: /Volumes/T7/strichermittler-tmp/szenen/<Komposition>-<von>-<bis>.mp4, …-bogen.jpg (Standbilder)
#           sowie Rand-Prüfung (…/rand/<Komposition>-<von>-<bis>-rand.jpg)
#           …-rahmung.jpg (Größe des Bildes im Bild)
#           und …-bewegung.jpg (Bewegung, 10 Bilder/s) plus Bewegungsbericht
# Gedacht für die Schleife „bauen → ansehen → besser machen“ pro Szene (planung/regie-system.md).
set -eu
# Zwischenbilder auf die T7 (Mac-Speicher ist knapp, sonst ENOSPC)
if [ -d /Volumes/T7 ]; then export TMPDIR=/Volumes/T7/strichermittler-tmp/remotion-tmp; mkdir -p "$TMPDIR"; fi
K=${1:?Komposition fehlt}; VON=${2:?von fehlt}; BIS=${3:?bis fehlt}; SCALE=${4:-0.5}
REPO=$(cd "$(dirname "$0")/.." && pwd -P)
OUT=/Volumes/T7/strichermittler-tmp/szenen
mkdir -p "$OUT"
NAME="$K-$VON-$BIS"
F1=$(python3 -c "print(round($VON*30))"); F2=$(python3 -c "print(round($BIS*30)-1)")
cd "$REPO/animationen"
# Liegt das Ende hinter dem Video, auf das letzte Bild kürzen statt abzubrechen
if ! FEHLER=$(npx remotion render "$K" "$OUT/$NAME.mp4" --frames="$F1-$F2" --scale="$SCALE" --concurrency=3 --timeout=300000 --log=error 2>&1); then
  N=$(printf '%s' "$FEHLER" | sed -n 's/.*evaluated to be \([0-9]*\).*/\1/p' | head -1)
  if [ -n "$N" ]; then
    F2=$((N - 1)); echo "Ende auf Bild $F2 gekürzt (Video hat $N Bilder)"
    npx remotion render "$K" "$OUT/$NAME.mp4" --frames="$F1-$F2" --scale="$SCALE" --concurrency=3 --timeout=300000 --log=error
  else
    printf '%s\n' "$FEHLER"; exit 1
  fi
fi
"$REPO/tools/kontaktbogen.sh" "$OUT/$NAME.mp4" 0.5 6 >/dev/null
echo "Video:        $OUT/$NAME.mp4"
echo "Kontaktbogen: $OUT/$NAME-bogen.jpg"
# Bewegungsprüfung: 10 Bilder je Sekunde + Kurve, Bericht über Stillstand, harte Starts, Sprünge, Ruckeln
python3 "$REPO/tools/bewegung.py" "$OUT/$NAME.mp4" --offset "$VON"
# Neuigkeits-Prüfung: Wo steht das Bild länger als 3 s ohne neuen Zustand? (Bogen …-zustaende.jpg)
python3 "$REPO/tools/neuigkeit.py" "$OUT/$NAME.mp4" --offset "$VON"
# Rahmungs-Prüfung: zu klein, untere Hälfte leer, zu lange randlos? (Anteil VOLL zählt nur im ganzen Video)
python3 "$REPO/tools/rahmung.py" "$OUT/$NAME.mp4" --offset "$VON" --voll 100
# Rand-Prüfung: Text/Schild/Karte am Bildrand angeschnitten oder im Untertitelband? (rendert klein ohne Untertitel)
python3 "$REPO/tools/randpruefung.py" "$K" "$VON" "$BIS" || echo "Rand-Prüfung fehlgeschlagen (siehe oben)"
