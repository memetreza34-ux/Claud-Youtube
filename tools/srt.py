#!/usr/bin/env python3
"""Untertitel-Datei (.srt) aus der Whisper-Wortliste (untertitel.json) bauen – für YouTube/Instagram.

  python3 tools/srt.py animationen/public/video-03/untertitel.json video-03/untertitel.srt [max_zeichen=42]

Zeilen enden am Satzende oder spätestens bei max_zeichen; höchstens 2 Zeilen je Untertitel.
"""
import json
import sys


def zeit(ms: int) -> str:
    h, ms = divmod(int(ms), 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    worte = json.load(open(sys.argv[1]))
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
    with open(sys.argv[2], "w") as f:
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
            f.write(f"{i}\n{zeit(b[0]['startMs'])} --> {zeit(b[-1]['endMs'])}\n" + "\n".join(zeilen[:2] if len(zeilen) <= 2 else [" ".join(zeilen[: len(zeilen) // 2]), " ".join(zeilen[len(zeilen) // 2 :])]) + "\n\n")
    print(f"{sys.argv[2]}: {len(bloecke)} Untertitel")


if __name__ == "__main__":
    main()
