#!/usr/bin/env python3
"""Rahmungs-Prüfung: Wie groß ist das Bild im Bild, und ist zu viel randlos?

Arman, 12.12.2026: Bilder nicht immer Vollbild, aber auch nicht winzig. Der richtige Rahmen hängt vom
Szenentyp ab (planung/regie-system.md, Abschnitt 4). Misst 4-mal je Sekunde, welche Fläche der Inhalt einnimmt
(ohne dunklen Grund und ohne Untertitelband), und meldet mit Zeit:
  VOLL    randlose Bilder: zusammen mehr als --voll % des Videos oder am Stück länger als --stueck s
  KLEIN   Inhalt schmaler als 55 % der Breite (nur Hochformat)
  OBEN    Inhalt endet über der Mitte, die untere Bildhälfte ist leer (nur Hochformat)
  LEER    kein erkennbarer Inhalt (leerer Grund, Blende)

  python3 tools/rahmung.py <video.mp4> [--voll 35] [--stueck 6] [--min 1.0] [--offset S]

Ergebnis: Liste der Stellen und <video>-rahmung.jpg (ein Bild je Sekunde mit gemessenem Rahmen;
rot = VOLL, gelb = KLEIN/OBEN, grau = LEER, grün = gerahmt). Mit Read ansehen: Die Messung ist ein
Hinweis, keine Vorgabe: Raum-, Detail- und Pausen-Szenen dürfen bewusst abweichen. Grenzen: Sehr dunkle randlose Fotos zählen als gerahmt, dunkle Geräte (Handy) werden
schmaler gemessen, als sie sind. Begrüßung, Schlussfigur und ein Höhepunkt dürfen randlos sein.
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
from PIL import Image, ImageDraw  # noqa: E402

FPS = 4
BREITE = 180
HELL = 58            # Helligkeit, ab der ein Pixel Inhalt ist (Noir-Grund liegt darunter)
KANTE = 16           # Helligkeits-Sprung zum Nachbarn, ab dem auch Dunkles Inhalt ist
BELEGT = 0.05        # Anteil belegter Pixel, ab dem eine Spalte/Zeile zum Inhalt zählt
UNTERTITEL = 0.80    # Hochformat: darunter stehen die Untertitel
FARBEN = {"VOLL": (225, 40, 50), "KLEIN": (250, 200, 0), "OBEN": (250, 200, 0),
          "LEER": (130, 130, 130), "GERAHMT": (40, 200, 90)}


def probe(v):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height", "-of", "json", v], capture_output=True, text=True, check=True).stdout
    spuren = json.loads(out).get("streams")
    if not spuren:
        raise NichtGeprueft(f"{v} hat keine Bildspur")
    s = spuren[0]
    return s["width"], s["height"]


def lesen(v, w, h):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", f"fps={FPS},scale={w}:{h}",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    n = len(raw) // (w * h * 3)
    return np.frombuffer(raw[: n * w * h * 3], np.uint8).reshape(n, h, w, 3)


def messen(bild, hochformat):
    """Gibt (Art, Rahmen) zurück; Rahmen = x0, y0, x1, y1 in Anteilen des Bildes."""
    h, w = bild.shape[:2]
    unten = int(h * UNTERTITEL) if hochformat else h
    lum = bild[:unten].astype(np.float32) @ np.array([0.299, 0.587, 0.114], np.float32)
    dx = np.abs(np.diff(lum, axis=1, prepend=lum[:, :1]))
    dy = np.abs(np.diff(lum, axis=0, prepend=lum[:1]))
    maske = (lum > HELL) | (np.maximum(dx, dy) > KANTE)
    if maske.mean() < 0.015:
        return "LEER", None
    spalten = np.flatnonzero(maske.mean(axis=0) > BELEGT)
    zeilen = np.flatnonzero(maske.mean(axis=1) > BELEGT)
    if not len(spalten) or not len(zeilen):
        return "LEER", None
    x0, x1 = spalten[0] / w, (spalten[-1] + 1) / w
    y0, y1 = zeilen[0] / h, (zeilen[-1] + 1) / h
    rahmen = (x0, y0, x1, y1)
    if x1 - x0 > 0.95 and (y1 - y0) > 0.85 * unten / h:
        return "VOLL", rahmen
    if hochformat and x1 - x0 < 0.55:
        return "KLEIN", rahmen
    if hochformat and y1 < 0.5:
        return "OBEN", rahmen
    return "GERAHMT", rahmen


def abschnitte(arten):
    start = 0
    for i in range(1, len(arten) + 1):
        if i == len(arten) or arten[i] != arten[start]:
            yield arten[start], start / FPS, i / FPS
            start = i


def zeit(t):
    return f"{int(t // 60):02d}:{t % 60:05.2f}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--voll", type=float, default=35, help="höchster Anteil randloser Bilder in %%")
    ap.add_argument("--stueck", type=float, default=6, help="längste randlose Strecke in s")
    ap.add_argument("--min", type=float, default=1.0, help="KLEIN/OBEN/LEER erst ab dieser Dauer melden")
    ap.add_argument("--offset", type=float, default=0.0)
    a = ap.parse_args()

    w, h = probe(a.video)
    hoch = h > w
    bilder = lesen(a.video, BREITE, round(h * BREITE / w / 2) * 2)
    if not len(bilder):
        raise NichtGeprueft(f"{a.video}: keine Bilder gelesen")
    werte = [messen(b, hoch) for b in bilder]
    arten = [x[0] for x in werte]

    anteil = {k: 100 * arten.count(k) / len(arten) for k in FARBEN}
    print("Rahmung: " + ", ".join(f"{k.lower()} {v:.0f} %" for k, v in anteil.items() if v))
    e = Ergebnis()
    if anteil["VOLL"] > a.voll:
        e.hinweis(f"VOLL: {anteil['VOLL']:.0f} % randlos")
        print(f"  VOLL   {anteil['VOLL']:.0f} % randlos (Meldung ab {a.voll:.0f} %) – Absicht oder Gewohnheit? Sonst rahmen: Karte, Polaroid, Kreis, Split")
    for art, s, b in abschnitte(arten):
        grenze = a.stueck if art == "VOLL" else a.min
        if art == "GERAHMT" or b - s < grenze:
            continue
        text = {"VOLL": "am Stück randlos – trägt der Gedanke so lange?", "KLEIN": "schmaler als 55 % – ist die Kleinheit die Aussage? Sonst größer bauen",
                "OBEN": "untere Bildhälfte leer – führt die freie Fläche den Blick? Sonst höher ausschneiden", "LEER": "kein Inhalt zu sehen"}[art]
        e.hinweis(f"{art}: {b - s:.1f} s {text}", a.offset + s)
        print(f"  {art:<6} {zeit(a.offset + s)}–{zeit(a.offset + b)}  {b - s:.1f} s  {text}")
    if not e.befunde:
        print("  ok: keine Auffälligkeit")

    auswahl = list(range(0, len(bilder), FPS))
    sp = 12 if hoch else 6
    bh, bw = bilder.shape[1:3]
    bogen = Image.new("RGB", (sp * bw, -(-len(auswahl) // sp) * (bh + 14)), (20, 20, 20))
    d = ImageDraw.Draw(bogen)
    for n, i in enumerate(auswahl):
        x, y = (n % sp) * bw, (n // sp) * (bh + 14)
        art, r = werte[i]
        bogen.paste(Image.fromarray(bilder[i]), (x, y + 14))
        d.text((x + 3, y + 1), f"{zeit(a.offset + i / FPS)} {art}", fill=FARBEN[art])
        if r:
            d.rectangle([x + r[0] * bw, y + 14 + r[1] * bh, x + r[2] * bw - 1, y + 13 + r[3] * bh], outline=FARBEN[art], width=2)
    ziel = Path(a.video).with_name(Path(a.video).stem + "-rahmung.jpg")
    bogen.save(ziel, quality=82)
    print(f"Bogen: {ziel}")
    return e


if __name__ == "__main__":
    ausfuehren("rahmung", main)
