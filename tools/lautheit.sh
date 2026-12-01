#!/usr/bin/env bash
# Video auf −14 LUFS angleichen (nur der Ton wird neu kodiert, das Bild wird kopiert).
#   tools/lautheit.sh <video.mp4> [ziel.mp4]   (ohne Ziel: <video>-14.mp4)
# Nötig vor allem bei Shorts aus langen Videos (ShortAusVideo), die sonst bei etwa −17 LUFS liegen.
set -eu
V=${1:?Video fehlt}; Z=${2:-${V%.*}-14.mp4}
ffmpeg -y -loglevel error -i "$V" -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k "$Z"
ffmpeg -i "$Z" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
echo "$Z"
