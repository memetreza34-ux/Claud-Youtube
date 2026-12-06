#!/usr/bin/env python3
"""Findet die gelbe Markierung (shot.py --text) in Beleg-Screenshots und gibt ihre Mitte aus.

  python3 tools/markierung.py animationen/public/video-03/beleg-*.png

Ausgabe je Bild: punkt [x, y] (0 … 1) – direkt nutzbar für
  - wortSchnitt: belege: [{ bild, punkt }]  (das markierte Wort landet in der Bildmitte)
  - artikel:     fokusY = y                   (scharfer Streifen genau auf der Markierung)
Ohne Markierung: „keine“.
"""
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
from pyumgebung import brauche as _brauche
_brauche("PIL")
import json
import os
import sys
from pathlib import Path

try:
    import numpy as np
    from PIL import Image
except ImportError:  # Pillow/NumPy liegen in der Screenshot-Umgebung
    py = Path(__file__).resolve().parent / "screenshots" / ".venv" / "bin" / "python"
    os.execv(py, [str(py), "-I", *sys.argv])

if len(sys.argv) < 2:
    sys.exit(__doc__)
ergebnis = []
for pfad in sys.argv[1:]:
    a = np.asarray(Image.open(pfad).convert("RGB")).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    gelb = (r > 200) & (g > 180) & (b < 140) & (r - b > 90)  # Textmarker-Gelb, kein Weiß
    if gelb.sum() < 200:
        print(f"{Path(pfad).name}: keine")
        continue
    ys, xs = np.nonzero(gelb)
    # größte zusammenhängende Zeile: Median statt Mittelwert, damit Streupixel nicht ziehen
    x, y = float(np.median(xs)) / a.shape[1], float(np.median(ys)) / a.shape[0]
    rel = Path(pfad).resolve()
    teile = rel.parts
    bild = "/".join(teile[teile.index("public") + 1:]) if "public" in teile else rel.name
    ergebnis.append({"bild": bild, "punkt": [round(x, 3), round(y, 3)]})
    print(f"{Path(pfad).name}: punkt [{x:.3f}, {y:.3f}]")
if ergebnis:
    print("\nbelege:", json.dumps(ergebnis, ensure_ascii=False))
