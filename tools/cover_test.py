#!/usr/bin/env python3
"""Briefmarken-Test für das Cover: so klein, wie es Zuschauer im Feed sehen.

  python3 tools/cover_test.py <cover.png> [ziel.png]

Legt das Cover in den echten Feed-Größen nebeneinander, auf hellem und dunklem Grund
(YouTube hell/dunkel), jeweils neben einem neutralen Platzhalter-Kachelraster:
  16:9  → 168×94 (Seitenleiste), 246×138 (Suche Handy), 360×202 (Startseite Handy)
  9:16  → 135×240 (Shorts-Regal), 180×320 (Reels-Raster)
Ziel (Standard): /Volumes/T7/strichermittler-tmp/<name>-cover-test.png
Danach mit Read ansehen bzw. dem video-kritiker geben. Bestanden, wenn in der KLEINSTEN Größe
(1) die Schlagzeile lesbar ist, (2) Figur und Themen-Objekt erkennbar sind,
(3) genau eine Signalfarbe auffällt, (4) man in 2 Sekunden weiß, worum es geht.

Das Werkzeug misst nur Format und Größe. Ob das Cover besteht, entscheidet immer ein Blick auf das
Blatt – darum ist das Ergebnis nie „OK“, sondern HINWEIS. FEHLER = falsches Seitenverhältnis
(das Blatt würde das Cover verzerrt zeigen) oder zu klein.
"""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, ausfuehren, tmp_ordner  # noqa: E402
from pyumgebung import brauche  # noqa: E402

brauche("PIL")
from PIL import Image, ImageDraw, ImageFont  # noqa: E402


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cover")
    ap.add_argument("ziel", nargs="?")
    a = ap.parse_args()
    e = Ergebnis()
    quelle = Path(a.cover)
    bild = Image.open(quelle).convert("RGB")
    ziel = Path(a.ziel) if a.ziel else tmp_ordner() / f"{quelle.parent.name}-cover-test.png"
    hoch = bild.height > bild.width
    soll = 9 / 16 if hoch else 16 / 9
    if abs(bild.width / bild.height / soll - 1) > 0.02:
        e.fehler(f"Cover ist {bild.width}×{bild.height} – erwartet {'9:16' if hoch else '16:9'}")
    if min(bild.size) < 720:
        e.fehler(f"Cover ist {bild.width}×{bild.height} – kurze Seite unter 720 Pixel")
    groessen = [(135, 240), (180, 320)] if hoch else [(168, 94), (246, 138), (360, 202)]

    try:
        schrift = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 14)
    except OSError:
        schrift = ImageFont.load_default()

    rand = 24
    zeilen = []
    for grund, platz in (((249, 249, 249), (215, 215, 215)), ((15, 15, 15), (48, 48, 48))):
        breite = sum(w for w, _ in groessen) * 2 + rand * (2 * len(groessen) + 1)
        hoehe = max(h for _, h in groessen) + 2 * rand + 20
        z = Image.new("RGB", (breite, hoehe), grund)
        d = ImageDraw.Draw(z)
        x = rand
        for w, h in groessen:
            # Platzhalter-Kachel daneben: so konkurriert das Cover im Feed mit anderen Videos
            d.rectangle([x, rand, x + w, rand + h], fill=platz)
            x += w + rand
            z.paste(bild.resize((w, h), Image.LANCZOS), (x, rand))
            d.text((x, rand + h + 4), f"{w}×{h}", fill=(120, 120, 120), font=schrift)
            x += w + rand
        zeilen.append(z)

    blatt = Image.new("RGB", (max(z.width for z in zeilen), sum(z.height for z in zeilen)))
    y = 0
    for z in zeilen:
        blatt.paste(z, (0, y))
        y += z.height
    blatt = blatt.resize((blatt.width * 2, blatt.height * 2), Image.NEAREST)  # vergrößert ansehen, Pixel bleiben echt
    ziel.parent.mkdir(parents=True, exist_ok=True)
    blatt.save(ziel)
    print(ziel)
    for b in e.befunde:
        print(f"{b['stufe']:8s} {b['text']}")
    e.hinweis("Blatt ansehen: Schlagzeile lesbar, Figur und Objekt erkennbar, eine Signalfarbe, Story in 2 s?")
    return e


if __name__ == "__main__":
    ausfuehren("cover_test", main)
