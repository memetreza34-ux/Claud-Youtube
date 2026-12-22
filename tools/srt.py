#!/usr/bin/env python3
"""Untertitel-Datei (.srt) aus der Whisper-Wortliste (untertitel.json) bauen – für YouTube/Instagram.

  python3 tools/srt.py animationen/public/video-03/untertitel.json video-03/untertitel.srt [max_zeichen=42]

Zeilen enden am Satzende oder spätestens bei max_zeichen; höchstens 2 Zeilen je Untertitel.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, atomar_schreiben, ausfuehren, wortliste_lesen  # noqa: E402


def zeit(ms: int) -> str:
    h, ms = divmod(int(ms), 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    if len(sys.argv) < 3:
        raise NichtGeprueft("Aufruf: srt.py <untertitel.json> <ziel.srt> [max_zeichen]")
    worte = wortliste_lesen(sys.argv[1])
    maxz = int(sys.argv[3]) if len(sys.argv) > 3 else 42
    bloecke, akt = [], []
    for w in worte:
        akt.append(w)
        text = " ".join(x["text"].strip() for x in akt)
        satzende = w["text"].strip().endswith((".", "?", "!"))
        if satzende or len(text) >= maxz * 2 - 10:
            bloecke.append(akt)
            akt = []
    if akt:
        bloecke.append(akt)
    aus = []
    for i, b in enumerate(bloecke, 1):
        woerter = [x["text"].strip() for x in b]
        zeilen, z = [], ""
        for wort in woerter:
            if len(z) + len(wort) + 1 > maxz and z:
                zeilen.append(z)
                z = wort
            else:
                z = f"{z} {wort}".strip()
        zeilen.append(z)
        aus.append(f"{i}\n{zeit(b[0]['startMs'])} --> {zeit(b[-1]['endMs'])}\n" + "\n".join(zeilen[:2] if len(zeilen) <= 2 else [" ".join(zeilen[: len(zeilen) // 2]), " ".join(zeilen[len(zeilen) // 2 :])]) + "\n\n")
    atomar_schreiben(sys.argv[2], "".join(aus))
    print(f"{sys.argv[2]}: {len(bloecke)} Untertitel")
    return Ergebnis()


if __name__ == "__main__":
    ausfuehren("srt", main)
