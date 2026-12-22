#!/usr/bin/env bash
# Eine einzelne Szene (Zeitbereich) einer Komposition schnell rendern und als Kontaktbogen ansehen.
#   tools/szene.sh <Komposition> <von_s> <bis_s> [scale=0.5]
# Ergebnis: /Volumes/T7/strichermittler-tmp/szenen/<Komposition>-<von>-<bis>.mp4, …-bogen.jpg (Standbilder)
#           sowie Rand-Prüfung (…/rand/<Komposition>-<von>-<bis>-rand.jpg)
#           …-rahmung.jpg (Größe des Bildes im Bild)
#           und …-bewegung.jpg (Bewegung, 10 Bilder/s) plus Bewegungsbericht
#           …-pruefung/<werkzeug>.json (Ergebnis je Prüfung, maschinenlesbar)
# Alle Prüfungen laufen immer durch, am Ende steht eine Übersicht. Exit-Code (tools/pruefergebnis.py):
#   0 alles geprüft (Hinweise ansehen) · 1 bestätigter Fehler · 2 mindestens eine Prüfung lief nicht
# Gedacht für die Schleife „bauen → ansehen → besser machen“ pro Szene (planung/regie-system.md).
set -u
nicht_geprueft() { echo "ERGEBNIS szene: NICHT_GEPRUEFT – $1"; exit 2; }
[ $# -ge 3 ] || nicht_geprueft "Aufruf: tools/szene.sh <Komposition> <von_s> <bis_s> [scale]"
K=$1; VON=$2; BIS=$3; SCALE=${4:-0.5}
REPO=$(cd "$(dirname "$0")/.." && pwd -P)
if [ -n "${STRICHERMITTLER_TMP:-}" ]; then BASIS=$STRICHERMITTLER_TMP
elif [ -d /Volumes/T7 ]; then BASIS=/Volumes/T7/strichermittler-tmp
else nicht_geprueft "SSD T7 ist nicht eingehängt"; fi
OUT="$BASIS/szenen"
# Zwischenbilder auf die T7 (Mac-Speicher ist knapp, sonst ENOSPC)
export TMPDIR="$BASIS/remotion-tmp"
mkdir -p "$OUT" "$TMPDIR" || nicht_geprueft "$OUT nicht beschreibbar"
NAME="$K-$VON-$BIS"
BILDER=$(python3 -c 'import sys; v, b = map(float, sys.argv[1:]); assert 0 <= v < b < 1e6; print(round(v*30), round(b*30)-1)' "$VON" "$BIS" 2>/dev/null) \
  || nicht_geprueft "ungültiger Zeitbereich ${VON}–${BIS}"
F1=${BILDER% *}; F2=${BILDER#* }
JSON="$OUT/$NAME-pruefung"
rm -f "$OUT/$NAME.mp4" "$OUT/$NAME-bogen.jpg"; rm -rf "$JSON"; mkdir -p "$JSON"
cd "$REPO/animationen" || nicht_geprueft "animationen/ fehlt"
rendern() { npx remotion render "$K" "$OUT/$NAME.mp4" --frames="$F1-$F2" --scale="$SCALE" --concurrency=3 --timeout=300000 --log=error 2>&1; }
# Liegt das Ende hinter dem Video, auf das letzte Bild kürzen statt abzubrechen
if ! MELDUNG=$(rendern); then
  N=$(printf '%s' "$MELDUNG" | sed -n 's/.*evaluated to be \([0-9]*\).*/\1/p' | head -1)
  if [ -z "$N" ]; then printf '%s\n' "$MELDUNG"; nicht_geprueft "Rendern fehlgeschlagen"; fi
  F2=$((N - 1)); echo "Ende auf Bild $F2 gekürzt (Video hat $N Bilder)"
  MELDUNG=$(rendern) || { printf '%s\n' "$MELDUNG"; nicht_geprueft "Rendern fehlgeschlagen"; }
fi
[ -s "$OUT/$NAME.mp4" ] || nicht_geprueft "Rendern hat kein Video erzeugt"
echo "Video:        $OUT/$NAME.mp4"

UEBERSICHT=""; FEHLER=0; OFFEN=0
# pruefe <name> <befehl …>: Exit 0/1/2 auswerten; jeder andere Code heißt „nicht geprüft“
pruefe() {
  local name=$1 status code; shift
  echo; echo "── $name"
  "$@" --json "$JSON/$name.json"; code=$?
  status=$(python3 -c 'import json, sys; d = json.load(open(sys.argv[1])); print(d["status"] if d["exit"] == int(sys.argv[2]) else "NICHT_GEPRUEFT")' "$JSON/$name.json" "$code" 2>/dev/null) || status=NICHT_GEPRUEFT
  case $status in FEHLER) FEHLER=1 ;; OK|HINWEIS) ;; *) OFFEN=1 ;; esac
  UEBERSICHT="$UEBERSICHT$(printf '  %-14s %s' "$name" "$status")"$'\n'
}
if "$REPO/tools/kontaktbogen.sh" "$OUT/$NAME.mp4" 0.5 6 >/dev/null && [ -s "$OUT/$NAME-bogen.jpg" ]; then
  echo "Kontaktbogen: $OUT/$NAME-bogen.jpg"
else
  OFFEN=1; UEBERSICHT="  kontaktbogen   NICHT_GEPRUEFT"$'\n'
fi
# Bewegungsprüfung: 10 Bilder je Sekunde + Kurve, Bericht über Stillstand, harte Starts, Sprünge, Ruckeln
pruefe bewegung python3 "$REPO/tools/bewegung.py" "$OUT/$NAME.mp4" --offset "$VON"
# Neuigkeits-Prüfung: Wo steht das Bild länger als 3 s ohne neuen Zustand? (Bogen …-zustaende.jpg)
pruefe neuigkeit python3 "$REPO/tools/neuigkeit.py" "$OUT/$NAME.mp4" --offset "$VON"
# Rahmungs-Prüfung: klein, untere Hälfte leer oder lange randlos ohne Grund? (Anteil VOLL zählt nur im ganzen Video)
pruefe rahmung python3 "$REPO/tools/rahmung.py" "$OUT/$NAME.mp4" --offset "$VON" --voll 100
# Rand-Prüfung: Text/Schild/Karte am Bildrand angeschnitten oder im Untertitelband? (rendert klein ohne Untertitel)
pruefe randpruefung python3 "$REPO/tools/randpruefung.py" "$K" "$VON" "$BIS"

echo; echo "Übersicht (HINWEIS = ansehen und entscheiden):"; printf '%s' "$UEBERSICHT"
if [ $FEHLER = 1 ]; then echo "ERGEBNIS szene: FEHLER"; exit 1; fi
if [ $OFFEN = 1 ]; then echo "ERGEBNIS szene: NICHT_GEPRUEFT – mindestens eine Prüfung lief nicht"; exit 2; fi
echo "ERGEBNIS szene: GEPRUEFT"
