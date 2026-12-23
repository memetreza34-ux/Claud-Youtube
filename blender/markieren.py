"""Legt Textmarker-Striche auf eine echte Dokumentseite (multipliziert, Text bleibt unverändert).

/usr/bin/python3 blender/markieren.py seite.png ziel.png x0,y0,x1,y1 [weitere]   (Werte 0..1 der Seite)
"""
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

quelle, ziel, *striche = sys.argv[1:]
im = Image.open(quelle).convert("RGB")
B, H = im.size
random.seed(4)
maske = Image.new("L", im.size, 0)
for s in striche:
    x0, y0, x1, y1 = (float(v) for v in s.split(","))
    e = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(e)
    oben, unten = [], []
    n = 40
    for i in range(n + 1):
        x = (x0 + (x1 - x0) * i / n) * B
        w = 0.00035 * H
        oben.append((x, y0 * H + random.uniform(-w, w) - 0.0012 * H * i / n))
        unten.append((x, y1 * H + random.uniform(-w, w) - 0.0012 * H * i / n))
    d.polygon(oben + unten[::-1], fill=215)
    for k in (0, 1):  # dunklere Enden, wo der Stift ansetzt
        x = (x0 if k == 0 else x1 - 0.004) * B
        d.rectangle([x, y0 * H, x + 0.004 * B, y1 * H - 0.0012 * H * k], fill=250)
    maske = Image.fromarray(np.maximum(np.array(maske), np.array(e.filter(ImageFilter.GaussianBlur(B / 2200)))))
a = np.array(im).astype(np.float32) / 255
m = (np.array(maske).astype(np.float32) / 255)[..., None]
farbe = np.array([1.0, 0.50, 0.08], dtype=np.float32)
papier = np.array([0.975, 0.965, 0.94], dtype=np.float32)
aus = a * papier * (1 - m + m * farbe)
Image.fromarray((aus.clip(0, 1) * 255).astype(np.uint8)).save(ziel)
