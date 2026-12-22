#!/usr/bin/env python3
"""Rand-Prüfung: Was ist am Bildrand angeschnitten, was liegt im Untertitelband?

Ersetzt das Durchsehen jeder halben Sekunde von Hand (Armans Rückmeldung zu Reel 10:
„Sachen verrutscht, Texte abgeschnitten“). Rendert die Komposition klein und OHNE Untertitel
(Regie liest die Eingabe `ohneUntertitel`) und meldet mit Zeit:
  RAND    helle oder farbige Inhalte (Text, Schild, Karte) berühren links/rechts/oben den Rand
  BAND    Inhalte liegen im Untertitelband (nur Hochformat, dort stehen später die Untertitel)
Volle Bilder (Foto, Meme, Beleg über die ganze Breite) zählen nicht als Anschnitt.
Kurze Durchflüge bei Kamerafahrten (< --min s) werden nur gezählt, nicht gemeldet.

  python3 tools/randpruefung.py <Komposition> [von bis] [--min 0.4] [--ohne 6-8,26-27.5]
  python3 tools/randpruefung.py --video <datei.mp4>     (Video ohne Untertitel schon vorhanden)

Ergebnis: Liste der Stellen und <name>-rand.jpg (erstes Bild jeder Stelle, Fundstelle rot
umrandet). Mit Read ansehen; jede Stelle beheben oder begründen (z. B. Figur-Foto am Rand).
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren, tmp_ordner  # noqa: E402
from pyumgebung import brauche  # noqa: E402

brauche("PIL", "numpy")
import numpy as np  # noqa: E402
from PIL import Image, ImageDraw, ImageFont  # noqa: E402

REPO = Path(__file__).resolve().parent.parent
FPS = 5
BREITE = 270          # Messbreite (1080 / 4)
STREIFEN = 4          # Randstreifen in Messpixeln (= 16 px bei 1080)
HELL = 120            # ab dieser Helligkeit zählt ein Pixel als Inhalt (Grund ist dunkel)
FARBIG = (0.45, 95)   # oder: Sättigung und Helligkeit ab diesen Werten (Orange, Rot, Grün)


def inhalt(rgb):
    """Maske der Pixel, die Inhalt sind (nicht der dunkle Grund)."""
    a = rgb.astype(np.float32)
    mx, mn = a.max(axis=-1), a.min(axis=-1)
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    return (lum > HELL) | ((sat > FARBIG[0]) & (mx > FARBIG[1]))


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


def rendern(k, von, bis):
    out = tmp_ordner() / "rand"
    out.mkdir(parents=True, exist_ok=True)
    # Zwischenbilder auf die T7 (Mac-Speicher ist knapp, sonst ENOSPC)
    os.environ["TMPDIR"] = str(tmp_ordner() / "remotion-tmp")
    os.makedirs(os.environ["TMPDIR"], exist_ok=True)
    name = f"{k}" + (f"-{von:g}-{bis:g}" if von is not None else "")
    ziel = out / f"{name}-ohne-ut.mp4"
    ziel.unlink(missing_ok=True)  # nie ein altes Video prüfen, wenn das Rendern scheitert
    cmd = ["npx", "remotion", "render", k, str(ziel), "--scale=0.25", "--concurrency=4",
           "--timeout=300000", "--log=error", "--muted", "--props", json.dumps({"ohneUntertitel": True})]
    if von is not None:
        cmd.append(f"--frames={round(von * 30)}-{round(bis * 30) - 1}")
    print(f"rendere {k} klein und ohne Untertitel …", flush=True)
    # Chrome antwortet beim Start manchmal nicht rechtzeitig: einmal neu versuchen
    # „bis“ länger als die Komposition: auf deren Länge kürzen statt abzubrechen
    r = subprocess.run(cmd, cwd=REPO / "animationen", capture_output=True, text=True)
    if r.returncode != 0:
        m = re.search(r"evaluated to be (\d+)", r.stdout + r.stderr)
        if m and von is not None:
            cmd[-1] = f"--frames={round(von * 30)}-{int(m.group(1)) - 1}"
            print(f"Ende auf {int(m.group(1)) / 30:.2f} s gekürzt (Länge der Komposition)", flush=True)
        else:
            print((r.stdout + r.stderr)[-1500:], flush=True)
            print("zweiter Versuch …", flush=True)
        subprocess.run(cmd, cwd=REPO / "animationen", check=True)
    if not ziel.exists():
        raise NichtGeprueft(f"Rendern von {k} hat kein Video erzeugt")
    return ziel, name


def zeit(t):
    m, s = divmod(t, 60)
    return f"{int(m):02d}:{s:05.2f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("komposition", nargs="?")
    ap.add_argument("von", nargs="?", type=float)
    ap.add_argument("bis", nargs="?", type=float)
    ap.add_argument("--video")
    ap.add_argument("--min", type=float, default=0.4, help="kürzere Stellen gelten als Durchflug")
    ap.add_argument("--ohne", default="", help="Zeitbereiche ohne Prüfung, z. B. 6-8,26-27.5")
    a = ap.parse_args()

    if a.video:
        video, name, offset = a.video, Path(a.video).stem, 0.0
    else:
        if not a.komposition:
            ap.error("Komposition oder --video fehlt")
        if (a.von is None) != (a.bis is None):
            ap.error("von und bis nur zusammen angeben")
        video, name = rendern(a.komposition, a.von, a.bis)
        video, offset = str(video), a.von or 0.0
    ohne = [tuple(float(x) for x in b.split("-")) for b in a.ohne.split(",") if b]

    w, h = probe(video)
    hh = int(round(h * BREITE / w))
    bilder = lesen(video, BREITE, hh)
    if not len(bilder):
        raise NichtGeprueft(f"{video}: keine Bilder gelesen")
    hoch = h > w
    # Untertitelband im Hochformat: Regie setzt die Untertitel bei H-420 (≈ 0,78) bis etwa 0,90
    b0, b1 = (int(hh * 0.765), int(hh * 0.90)) if hoch else (None, None)

    funde = []  # (i, art, seite, kasten)
    for i, f in enumerate(bilder):
        t = offset + i / FPS
        if any(x <= t <= y for x, y in ohne):
            continue
        m = inhalt(f)
        streifen = {"links": m[:, :STREIFEN], "rechts": m[:, -STREIFEN:], "oben": m[:STREIFEN, :]}
        voll = sum(s.mean() > 0.5 for s in streifen.values()) >= 2  # Foto/Meme/Beleg randvoll
        if not voll:
            for seite, s in streifen.items():
                # entlang des Randes: wie viele Zeilen/Spalten berühren Inhalt?
                spur = s.any(axis=1) if seite != "oben" else s.any(axis=0)
                anteil = spur.mean()
                # Untertitelband und unterster Rand zählen links/rechts nicht (dort lebt der Untertitel)
                if 0.015 < anteil < 0.7:
                    idx = np.where(spur)[0]
                    if seite == "links":
                        kasten = (0, idx[0], STREIFEN * 3, idx[-1])
                    elif seite == "rechts":
                        kasten = (BREITE - STREIFEN * 3, idx[0], BREITE - 1, idx[-1])
                    else:
                        kasten = (idx[0], 0, idx[-1], STREIFEN * 3)
                    funde.append((i, "RAND", seite, kasten))
            if hoch:
                band = m[b0:b1, STREIFEN:-STREIFEN]
                if band.mean() > 0.02:
                    ys, xs = np.where(band)
                    funde.append((i, "BAND", "unten", (xs.min() + STREIFEN, ys.min() + b0, xs.max() + STREIFEN, ys.max() + b0)))

    # zu Stellen zusammenfassen (gleiche Art + Seite, Lücken bis 1 Bild)
    stellen = {}
    for i, art, seite, kasten in funde:
        key = (art, seite)
        lst = stellen.setdefault(key, [])
        if lst and i - lst[-1]["bis"] <= 2:
            lst[-1]["bis"] = i
        else:
            lst.append({"von": i, "bis": i, "kasten": kasten})
    alle = sorted(((s["von"], art, seite, s) for (art, seite), l in stellen.items() for s in l), key=lambda x: x[0])
    echt = [x for x in alle if (x[3]["bis"] - x[3]["von"] + 1) / FPS >= a.min]
    kurz = len(alle) - len(echt)

    text = {"RAND": "berührt den Rand", "BAND": "liegt im Untertitelband"}
    print(f"{len(echt)} Stellen ({kurz} kurze Durchflüge unter {a.min:g} s nicht gemeldet)")
    e = Ergebnis()
    for von, art, seite, s in echt:
        e.hinweis(f"{art} {seite}: Inhalt {text[art]}", offset + von / FPS)
        d = (s["bis"] - s["von"] + 1) / FPS
        print(f"  {art:4}  {zeit(offset + von / FPS)}–{zeit(offset + (s['bis'] + 1) / FPS)}  {d:.1f} s  {seite}: Inhalt {text[art]}")
    if not echt:
        print("  ok: nichts angeschnitten, Untertitelband frei")
        return e
    print("  Hinweis: Figur-Fotos (Intro, Meme, Abspann) werden oft mitgemeldet – dort gewollt; mit --ohne von-bis ausnehmen.")

    # Bogen: erstes Bild jeder Stelle, Fundstelle rot
    sp = 8
    zeilen = (len(echt) + sp - 1) // sp
    bogen = Image.new("RGB", (sp * BREITE, zeilen * (hh + 22)), (20, 20, 20))
    d = ImageDraw.Draw(bogen)
    try:
        schrift = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 13)
    except OSError:
        schrift = ImageFont.load_default()
    for n, (von, art, seite, s) in enumerate(echt):
        x, y = (n % sp) * BREITE, (n // sp) * (hh + 22)
        mitte = (s["von"] + s["bis"]) // 2
        bogen.paste(Image.fromarray(bilder[mitte]), (x, y + 22))
        x0, y0, x1, y1 = s["kasten"]
        d.rectangle([x + x0, y + 22 + y0, x + x1, y + 22 + y1], outline=(255, 40, 40), width=3)
        if b0 is not None:
            d.line([x, y + 22 + b0, x + BREITE, y + 22 + b0], fill=(255, 220, 0), width=1)
        d.rectangle([x, y, x + BREITE - 1, y + 21], fill=(170, 20, 30))
        d.text((x + 4, y + 4), f"{zeit(offset + von / FPS)} {art} {seite}", font=schrift, fill="white")
    out = tmp_ordner() / "rand"
    out.mkdir(parents=True, exist_ok=True)
    ziel = out / f"{name}-rand.jpg"
    bogen.save(ziel, quality=85)
    print(f"Bogen: {ziel}")
    return e


if __name__ == "__main__":
    ausfuehren("randpruefung", main)
