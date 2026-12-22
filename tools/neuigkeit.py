#!/usr/bin/env python3
"""Neuigkeits-Prüfung: Wie lange zeigt das Bild nichts Neues?

`bewegung.py` misst Bewegung. Eine Tonwelle, Kamera-Drift oder flackerndes Licht sind aber
Bewegung ohne neue Information. Diese Prüfung zählt nur echte neue Zustände: Ein Bild gilt als
neu, wenn sich nach Ausgleich von Zoom und Verschiebung ein großer Teil der Fläche geändert hat
(neues Objekt, Objekt wechselt den Zustand, Schnitt, Beleg-Markierung …).

  python3 tools/neuigkeit.py <video.mp4> [--max 3.0] [--neu 5] [--ohne 0.80-0.95] [--offset S]

  --max    ab dieser Zeit ohne neuen Zustand melden (Shorts 3 s, lange Videos eher 5 s)
  --neu    geänderte Fläche in %, ab der ein Bild als neuer Zustand zählt
  --ohne   Bildstreifen (Anteil der Höhe), die nicht zählen, z. B. Untertitel: 0.80-0.95.
           Mehrere mit Komma. Standard: Hochformat 0.80-0.95 (Untertitel), Querformat keiner.

Ergebnis: Liste der Zustände, Warnung STEHT für jede Stelle über --max und
<video>-zustaende.jpg (erstes Bild jedes Zustands mit Zeit; rot = zu lang). Mit Read ansehen.
STEHT ist eine Stelle zum Ansehen, kein Verbot (planung/regie-system.md, Abschnitt 3): Gut ist Stehen, solange
der Zuschauer liest, eine Pointe wirkt oder der Gedanke noch läuft. Schlecht ist es, wenn die Stimme schon beim
nächsten Gedanken ist. Das Werkzeug misst Bildänderung, nicht Verständnis – nie nur wegen der Meldung animieren.
Zum Einordnen: gemessene Erklär-Shorts ≈ ein Zustand pro 2–2,5 s; ob das Zuschauer hält, ist nicht belegt.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren  # noqa: E402
from pyumgebung import brauche  # noqa: E402

brauche("PIL", "numpy")
import numpy as np  # noqa: E402
from PIL import Image, ImageDraw, ImageFont  # noqa: E402

FPS = 5          # Messbilder je Sekunde
BREITE = 72      # Messbreite: grob genug, dass Korn und kleine Wackler nicht zählen
SCHWELLE = 18    # Grauwert-Unterschied, ab dem ein Pixel als geändert zählt
RAND = 4         # Randpixel, die beim Vergleich wegfallen (Verschiebung)


def probe(v):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height", "-of", "json", v], capture_output=True, text=True, check=True).stdout
    spuren = json.loads(out).get("streams")
    if not spuren:
        raise NichtGeprueft(f"{v} hat keine Bildspur")
    s = spuren[0]
    return s["width"], s["height"]


def lesen(v, breite, hoehe, grau):
    vf = f"fps={FPS},scale={breite}:{hoehe}" + (",gblur=sigma=1.2,format=gray" if grau else ",format=rgb24")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", vf, "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    k = 1 if grau else 3
    n = len(raw) // (breite * hoehe * k)
    a = np.frombuffer(raw[: n * breite * hoehe * k], np.uint8)
    return a.reshape((n, hoehe, breite) if grau else (n, hoehe, breite, 3))


def varianten(bild):
    """Anker leicht gezoomt und verschoben: so zählt Kamera-Drift nicht als neu."""
    h, w = bild.shape
    im = Image.fromarray(bild)
    out = []
    for z in (0.96, 0.98, 1.0, 1.02, 1.04):
        zw, zh = max(1, round(w * z)), max(1, round(h * z))
        s = np.asarray(im.resize((zw, zh), Image.BILINEAR), np.float32)
        # auf Originalgröße mittig zuschneiden bzw. auffüllen
        c = np.full((h, w), np.nan, np.float32)
        ox, oy = (zw - w) // 2, (zh - h) // 2
        sx0, sy0 = max(0, ox), max(0, oy)
        dx0, dy0 = max(0, -ox), max(0, -oy)
        bw, bh = min(w - dx0, zw - sx0), min(h - dy0, zh - sy0)
        c[dy0:dy0 + bh, dx0:dx0 + bw] = s[sy0:sy0 + bh, sx0:sx0 + bw]
        for dy in (-2, -1, 0, 1, 2):
            for dx in (-2, -1, 0, 1, 2):
                out.append(np.roll(np.roll(c, dy, 0), dx, 1))
    return np.stack(out)[:, RAND:-RAND, RAND:-RAND]


def zeit(t):
    m, s = divmod(t, 60)
    return f"{int(m):02d}:{s:05.2f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--max", type=float, default=3.0)
    ap.add_argument("--neu", type=float, default=5.0)
    ap.add_argument("--ohne", default=None)
    ap.add_argument("--offset", type=float, default=0.0)
    a = ap.parse_args()

    w, h = probe(a.video)
    hh = int(round(h * BREITE / w))
    g = lesen(a.video, BREITE, hh, True).astype(np.float32)
    if len(g) < 2:
        raise NichtGeprueft(f"{a.video}: zu wenige Bilder ({len(g)})")
    ohne = a.ohne if a.ohne is not None else ("0.80-0.95" if h > w else "")
    maske = np.ones((hh, BREITE), bool)
    for teil in filter(None, ohne.split(",")):
        y0, y1 = (float(x) for x in teil.split("-"))
        maske[int(y0 * hh):int(y1 * hh) + 1] = False
    maske = maske[RAND:-RAND, RAND:-RAND]

    anker, var, zustaende = 0, varianten(g[0]), [0]
    for i in range(1, len(g)):
        f = g[i][RAND:-RAND, RAND:-RAND]
        diff = np.abs(var - f)
        geaendert = np.where(np.isnan(diff), 0, diff > SCHWELLE) & maske
        gueltig = (~np.isnan(diff)) & maske
        anteil = (geaendert.sum(axis=(1, 2)) / np.maximum(1, gueltig.sum(axis=(1, 2)))).min() * 100
        if anteil > a.neu:
            anker, var = i, varianten(g[i])
            zustaende.append(i)

    ende = len(g) / FPS
    starts = [z / FPS for z in zustaende]
    dauern = [b - s for s, b in zip(starts, starts[1:] + [ende])]
    T = lambda t: zeit(a.offset + t)
    # Übergänge (Einfahren, Überblenden) erzeugen Zustände von 0,2–0,4 s: zählen nicht, kommen nicht in den Bogen
    echt = [(z, s, d) for z, s, d in zip(zustaende, starts, dauern) if d >= 0.6]
    print(f"{len(echt)} stehende Zustände in {ende:.1f} s = einer pro {ende / max(1, len(echt)):.1f} s "
          f"(ohne Streifen: {ohne or 'keine'})")
    lange = [(s, d) for s, d in zip(starts, dauern) if d > a.max]
    e = Ergebnis()
    for s, d in lange:
        e.hinweis(f"STEHT {d:.1f} s ohne neuen Zustand", a.offset + s)
        print(f"  STEHT  {T(s)}–{T(s + d)}  {d:.1f} s ohne neuen Zustand – liest oder fühlt der Zuschauer hier etwas, oder ist die Stimme schon weiter?")
    if not lange:
        print(f"  ok: nirgends länger als {a.max:.1f} s ohne neuen Zustand")

    # Bogen: erstes Bild jedes Zustands
    farbe = lesen(a.video, 180, int(round(h * 180 / w / 2) * 2), False)
    kw, kh = farbe.shape[2], farbe.shape[1]
    spalten = 10 if h > w else 6
    zeilen = (len(echt) + spalten - 1) // spalten
    bogen = Image.new("RGB", (spalten * kw, zeilen * (kh + 22)), (20, 20, 20))
    d = ImageDraw.Draw(bogen)
    try:
        schrift = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 14)
    except OSError:
        schrift = ImageFont.load_default()
    for n, (z, _, du) in enumerate(echt):
        x, y = (n % spalten) * kw, (n // spalten) * (kh + 22)
        bogen.paste(Image.fromarray(farbe[min(z, len(farbe) - 1)]), (x, y + 22))
        rot = du > a.max
        d.rectangle([x, y, x + kw - 1, y + 21], fill=(170, 20, 30) if rot else (30, 30, 30))
        d.text((x + 4, y + 3), f"{T(z / FPS)}  {du:.1f}s", font=schrift, fill="white")
    ziel = Path(a.video).with_name(Path(a.video).stem + "-zustaende.jpg")
    bogen.save(ziel, quality=85)
    print(f"Bogen: {ziel}")
    return e


if __name__ == "__main__":
    ausfuehren("neuigkeit", main)
