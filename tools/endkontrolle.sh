#!/usr/bin/env bash
# Technische Endkontrolle eines fertigen Videos.
#   tools/endkontrolle.sh <video.mp4>
# Prüft: Auflösung, Länge, Lautheit (Ziel −14 LUFS), schwarze Stellen, stumme Stellen. Macht einen Kontaktbogen.
# Exit-Code: 0 geprüft (schwarze/stille Stellen = Hinweis) · 1 Lautheit mehr als 1 LU neben −14 oder
# falsches Format · 2 Prüfung lief nicht (Datei kaputt, ffmpeg fehlt). Ein ffmpeg-Abbruch heißt nie „keine“.
set -u
nicht_geprueft() { echo "ERGEBNIS endkontrolle: NICHT_GEPRUEFT – $1"; exit 2; }
[ $# -ge 1 ] || nicht_geprueft "Aufruf: tools/endkontrolle.sh <video.mp4>"
V=$1; FEHLER=0; HINWEISE=0
[ -s "$V" ] || nicht_geprueft "$V fehlt oder ist leer"
echo "== $V"
MASSE=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$V") && [ -n "$MASSE" ] || nicht_geprueft "keine Bildspur lesbar"
DAUER=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V") && [ -n "$DAUER" ] || nicht_geprueft "Länge nicht lesbar"
echo "Bild: $MASSE"; echo "Länge: $DAUER s"
case $MASSE in 1080,1920,*|1920,1080,*) ;; *) echo "FEHLER   Auflösung ist nicht 1080×1920 oder 1920×1080"; FEHLER=1 ;; esac

TON=$(ffmpeg -hide_banner -nostats -i "$V" -map 0:a:0 -af ebur128,silencedetect=n=-45dB:d=1.5 -f null - 2>&1) || { printf '%s\n' "$TON" | tail -3; nicht_geprueft "Ton nicht messbar (keine Tonspur?)"; }
LUFS=$(printf '%s\n' "$TON" | sed -n '/Integrated loudness/,$ s/^ *I: *\(-*[0-9.]*\) LUFS.*/\1/p' | tail -1)
[ -n "$LUFS" ] || nicht_geprueft "Lautheit nicht messbar"
echo "Lautheit: $LUFS LUFS"
if ! awk -v l="$LUFS" 'BEGIN { exit !(l >= -15 && l <= -13) }'; then echo "FEHLER   Lautheit $LUFS statt −14 LUFS (tools/lautheit.sh)"; FEHLER=1; fi

BILD=$(ffmpeg -hide_banner -nostats -i "$V" -vf "blackdetect=d=0.4:pix_th=0.04" -an -f null - 2>&1) || { printf '%s\n' "$BILD" | tail -3; nicht_geprueft "Bild nicht prüfbar"; }
echo "Schwarze Stellen (> 0,4 s):"
if ! printf '%s\n' "$BILD" | grep -o "black_start:[0-9.]* black_end:[0-9.]*"; then echo "  keine"; else HINWEISE=1; fi
echo "Stille Stellen (> 1,5 s):"
if ! printf '%s\n' "$TON" | grep -o "silence_start: [0-9.]*"; then echo "  keine"; else HINWEISE=1; fi
BOGEN=$("$(dirname "$0")/kontaktbogen.sh" "$V" 4 5) || nicht_geprueft "Kontaktbogen fehlgeschlagen"
echo "Kontaktbogen: $BOGEN"
if [ $FEHLER = 1 ]; then echo "ERGEBNIS endkontrolle: FEHLER"; exit 1; fi
if [ $HINWEISE = 1 ]; then echo "ERGEBNIS endkontrolle: HINWEIS"; else echo "ERGEBNIS endkontrolle: OK"; fi
