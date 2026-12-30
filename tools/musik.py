#!/usr/bin/env python3
"""Hintergrundmusik unter die Stimme legen – sie wird automatisch leiser, sobald gesprochen wird.

  python3 tools/musik.py <musik.mp3|wav> <stimme audio.wav> <ziel musik-fertig.wav> [--laut -24] [--start 0] [--ausblenden 3] [--ueberschreiben]

- Musik wird auf die Länge der Stimme gebracht (wiederholt, falls zu kurz), am Ende ausgeblendet.
- Unter der Stimme duckt sie sich zusätzlich (Sidechain), in Sprechpausen kommt sie hoch.
- --laut: Grundlautstärke der Musik in LUFS (−24 bis −28 passt unter Sprache bei −14 LUFS Gesamt).
- Eine vorhandene Zieldatei bleibt stehen, außer mit --ueberschreiben. Ersetzt wird erst, wenn der neue Ton vollständig ist.
Ergebnis in der Komposition: <Regie … musik="<ordner>/musik-fertig.wav" />
Musikquellen: /Volumes/T7/strichermittler-musik/ – incompetech/ (Kevin MacLeod, CC BY 4.0: investigations,
hidden-agenda, lightless-dawn, the-descent, darkness-speaks, ossuary-6---air, long-note-four, dark-fog; Nachweis
wird automatisch in bildnachweise.txt geschrieben → Caption), oder eigener Teppich: tools/klang.py spannung --dauer 60.
"""
import argparse
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import atomar_schreiben  # noqa: E402

RAMPE = 0.15  # so weich geht die Musik vor der Pointe weg und danach wieder an (kein Knacken)


def dauer(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True, check=True).stdout)


def pruefen(a):
    """-> (Länge der Stimme, Pointen). Bricht ab, bevor etwas geschrieben wird."""
    ziel = Path(a.ziel)
    for quelle in (a.musik, a.stimme):
        if not Path(quelle).is_file():
            sys.exit(f"{quelle} fehlt.")
        if ziel.resolve() == Path(quelle).resolve() or (ziel.exists() and ziel.samefile(quelle)):
            sys.exit(f"Ziel und Quelle sind dieselbe Datei: {ziel}")
    if ziel.exists() and not a.ueberschreiben:
        sys.exit(f"{ziel} gibt es schon – anderes Ziel wählen oder --ueberschreiben.")
    try:
        d, musik = dauer(a.stimme), dauer(a.musik)
    except (subprocess.CalledProcessError, ValueError):
        sys.exit("Musik oder Stimme ist nicht lesbar.")
    if not 0 <= a.start < musik:
        sys.exit(f"--start {a.start:g} liegt nicht im Musikstück (0 bis {musik:.1f} s).")
    if a.ausblenden < 0:
        sys.exit("--ausblenden darf nicht negativ sein.")
    try:
        pointen = [float(x) for x in a.pausen.split(",") if x.strip()]
    except ValueError:
        sys.exit(f"--pausen braucht Sekunden, z. B. \"12.4,48\": {a.pausen}")
    if falsch := [p for p in pointen if not 0 < p <= d]:
        sys.exit(f"--pausen {falsch[0]:g} liegt nicht in der Stimme (0 bis {d:.1f} s).")
    return d, pointen


def nachweis(a):
    """CC BY verlangt Namensnennung in der Caption: Zeile neben das Ziel schreiben, jede nur einmal."""
    lizenz = Path(a.musik).with_name("LIZENZ.txt")
    if not lizenz.exists():
        return
    for z in lizenz.read_text(encoding="utf-8").splitlines():
        if z.startswith(Path(a.musik).name + ":"):
            text = z.split(":", 1)[1].strip()
            datei = Path(a.ziel).with_name("bildnachweise.txt")
            alt = datei.read_text(encoding="utf-8") if datei.exists() else ""
            if f"Musik: {text}" not in alt.splitlines():
                atomar_schreiben(datei, alt + ("\n" if alt and not alt.endswith("\n") else "") + f"Musik: {text}\n")
            print("Nachweis: " + text)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("musik")
    ap.add_argument("stimme")
    ap.add_argument("ziel")
    ap.add_argument("--laut", type=float, default=-24)
    ap.add_argument("--start", type=float, default=0, help="ab Sekunde x im Musikstück beginnen")
    ap.add_argument("--ausblenden", type=float, default=3)
    ap.add_argument("--ohne-tasche", action="store_true", help="Musik nicht in den Stimm-Frequenzen absenken")
    ap.add_argument("--pausen", default="", help="Sekunden der Pointen, z. B. \"12.4,48\": Musik wird 1,2 s davor dumpf und leise (Atem anhalten)")
    ap.add_argument("--ueberschreiben", action="store_true", help="vorhandene Zieldatei ersetzen")
    a = ap.parse_args()
    d, pointen = pruefen(a)
    # Tasche: Musik bei 1–4 kHz absenken, dort sitzt die Verständlichkeit der Stimme (Sounddesign-Tutorials 04.12.2026)
    tasche = "" if a.ohne_tasche else "equalizer=f=2200:t=o:w=1.6:g=-6,"
    # Negativraum vor der Pointe: Tiefpass + leiser, die Pointe selbst trifft dann auf Stille
    # loudnorm gibt die letzten Sekunden als einen Block aus; ohne kleine Häppchen griffe die Pause dort nie
    pausen = "aresample=48000,asetnsamples=n=480:p=0," if pointen else ""
    for p in pointen:
        v0, v1 = max(0, p - 1.2), p + 0.35
        pausen += (f"lowpass=f=450:enable='between(t,{v0:.2f},{v1:.2f})',"
                   f"volume='1-0.65*clip((t-{v0:.2f})/{RAMPE},0,1)*clip(({v1:.2f}-t)/{RAMPE},0,1)':eval=frame,")
    f = (f"[0:a]atrim=start={a.start},asetpts=PTS-STARTPTS,aloop=loop=-1:size=2e9,atrim=0:{d:.3f},"
         f"aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I={a.laut}:TP=-3:LRA=11,{tasche}{pausen}"
         f"afade=t=in:d=1.5,afade=t=out:st={max(0, d - a.ausblenden):.3f}:d={a.ausblenden}[m];"
         f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo[sc];"
         f"[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=80:release=600:makeup=1[out]")
    ziel = Path(a.ziel)
    fd, tmp = tempfile.mkstemp(prefix=f".{ziel.stem}-", suffix=ziel.suffix, dir=ziel.absolute().parent)
    os.close(fd)
    try:
        lauf = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.musik, "-i", a.stimme, "-filter_complex", f,
                               "-map", "[out]", "-ar", "48000", tmp], capture_output=True, text=True)
        try:
            laenge = dauer(tmp) if lauf.returncode == 0 else 0
        except (subprocess.CalledProcessError, ValueError):
            laenge = 0
        # Exit-Code zählt für sich: bei sehr kurzen Stimmen läge auch „0 s“ in der Längentoleranz
        if lauf.returncode != 0 or not 0 < laenge < math.inf or abs(laenge - d) > 0.1:
            sys.exit(f"Nichts ersetzt: Musik wurde nicht vollständig erzeugt ({laenge:.1f} statt {d:.1f} s). {lauf.stderr.strip()[-300:]}")
        os.chmod(tmp, ziel.stat().st_mode & 0o777 if ziel.exists() else 0o644)
        os.replace(tmp, ziel)
    finally:
        Path(tmp).unlink(missing_ok=True)
    # Kontrolle: Lautheit von Musik allein und Mix
    mess = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.ziel, "-i", a.stimme, "-filter_complex",
                           "[0:a][1:a]amix=inputs=2:normalize=0,ebur128=framelog=quiet", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    zeile = [z for z in mess.splitlines() if z.strip().startswith("I:")]
    print(f"{a.ziel}  ({d:.1f} s)  Mix mit Stimme: {zeile[-1].strip() if zeile else '?'}")
    nachweis(a)


if __name__ == "__main__":
    main()
