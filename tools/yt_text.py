#!/usr/bin/env python3
"""YouTube-Video als kompakter Text: Untertitel holen, ohne Video-Download, ohne Browser.

  python3 tools/yt_text.py VIDEO_ID [VIDEO_ID …] [--max 2500] [--alle]

Schreibt je Video /Volumes/T7/strichermittler-tmp/texte/<ID>.txt (ganzer Text, Zeitmarke alle ~30 s)
und gibt eine gekürzte Fassung aus (Standard: höchstens 2500 Wörter, gleichmäßig über das Video
verteilt), damit Tutorials schnell und mit wenig Tokens gelesen werden können.
Sprache: Deutsch, sonst Englisch (manuelle Untertitel vor automatischen).
Wiederholte Zeilen der automatischen Untertitel werden entfernt.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ZIEL = Path("/Volumes/T7/strichermittler-tmp/texte")


def hole(vid):
    ZIEL.mkdir(parents=True, exist_ok=True)
    datei = ZIEL / f"{vid}.txt"
    if datei.exists():
        return datei.read_text(encoding="utf-8")
    with tempfile.TemporaryDirectory(dir="/Volumes/T7/strichermittler-tmp") as tmp:
        # Originalsprache zuerst (…-orig = Auto-Untertitel ohne Übersetzung); nur falls keine da: de/en.
        # Wenige Sprachen je Abruf, sonst sperrt YouTube mit „429 Too Many Requests“.
        for sprachen in ("de-orig,en-orig", "de,en"):
            subprocess.run(
                ["yt-dlp", "--skip-download", "--write-subs", "--write-auto-subs", "--sub-langs", sprachen,
                 "--sub-format", "json3", "-o", f"{tmp}/%(id)s.%(ext)s", "-q", "--no-warnings", "--sleep-subtitles", "1",
                 f"https://www.youtube.com/watch?v={vid}"],
                capture_output=True, text=True, timeout=120,
            )
            # exFAT-SSD legt „._“-Begleitdateien an – überspringen
            dateien = [p for p in Path(tmp).glob("*.json3") if not p.name.startswith("._")]
            if dateien:
                break
        rang = lambda p: (0 if "de-orig" in p.name else 1 if "en-orig" in p.name else 2 if ".de." in p.name else 3)
        dateien = sorted(dateien, key=rang)
        if not dateien:
            return ""
        d = json.loads(dateien[0].read_text())
        zeilen, letzte, marke = [], "", -30
        for ev in d.get("events", []):
            t = "".join(s.get("utf8", "") for s in ev.get("segs", []) or []).replace("\n", " ").strip()
            if not t or t == letzte:
                continue
            sek = ev.get("tStartMs", 0) / 1000
            if sek - marke >= 30:
                zeilen.append(f"\n[{int(sek // 60)}:{int(sek % 60):02d}]")
                marke = sek
            zeilen.append(t)
            letzte = t
        text = " ".join(zeilen).replace(" \n", "\n")
        datei.write_text(f"{dateien[0].name}\n{text}", encoding="utf-8")
        return datei.read_text(encoding="utf-8")


def kuerzen(text, maxw):
    w = text.split(" ")
    if len(w) <= maxw:
        return text
    # gleichmäßig verteilte Blöcke, damit Anfang, Mitte und Ende vorkommen
    bloecke, groesse = 10, maxw // 10
    schritt = len(w) // bloecke
    teile = [" ".join(w[i * schritt: i * schritt + groesse]) for i in range(bloecke)]
    return " […] ".join(teile)


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    maxw = 2500
    if "--max" in args:
        i = args.index("--max")
        maxw = int(args[i + 1])
        del args[i:i + 2]
    alle = "--alle" in args
    for vid in [a for a in args if not a.startswith("--")]:
        t = hole(vid)
        print(f"===== {vid} ({len(t.split())} Wörter)")
        print(t if alle else kuerzen(t, maxw) if t else "(keine Untertitel)")
