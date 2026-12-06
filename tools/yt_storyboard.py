#!/usr/bin/env python3
"""Lädt die YouTube-Vorschaubilder (Storyboard, 1 Bild alle ~5 s) eines Videos
als Kontaktbögen, um Schnitt, Design und Animationen anderer Kanäle zu analysieren,
ohne das Video herunterzuladen.

Nutzung: python3 tools/yt_storyboard.py VIDEO_ID [ZIELORDNER]
        (Standard-Ziel: /Volumes/T7/strichermittler-tmp/vorbilder – nie ins Repo)
Ergebnis: ZIELORDNER/VIDEO_ID/sheet_00.jpg ... (3x3 Bilder je Bogen, 320x180)
          + info.txt (Titel, Länge, Abstand zwischen Bildern)
"""
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
from pyumgebung import brauche as _brauche
_brauche("PIL")
import json, os, re, sys, urllib.request

UA = {"User-Agent": "Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/131 Safari/537.36",
      "Accept-Language": "de-DE,de;q=0.9", "Cookie": "SOCS=CAI; CONSENT=PENDING+987"}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()


def player_response(vid):
    html = get(f"https://www.youtube.com/watch?v={vid}&hl=de").decode("utf-8", "replace")
    m = re.search(r"ytInitialPlayerResponse\s*=\s*(\{.+?\})\s*;\s*(?:var|</script>)", html, re.S)
    if not m:
        sys.exit("ytInitialPlayerResponse nicht gefunden")
    return json.loads(m.group(1))


def main():
    vid = sys.argv[1]
    out = os.path.join(sys.argv[2] if len(sys.argv) > 2 else "/Volumes/T7/strichermittler-tmp/vorbilder", vid)
    os.makedirs(out, exist_ok=True)
    p = player_response(vid)
    spec = p["storyboards"]["playerStoryboardSpecRenderer"]["spec"].split("|")
    base, levels = spec[0], spec[1:]
    lvl = len(levels) - 1  # höchste Auflösung
    w, h, count, cols, rows, interval, name, sig = levels[lvl].split("#")
    per = int(cols) * int(rows)
    sheets = -(-int(count) // per)
    length = int(p["videoDetails"]["lengthSeconds"])
    step = int(interval) / 1000 if int(interval) else length / int(count)
    for i in range(sheets):
        n = name.replace("$M", str(i))
        url = base.replace("$L", str(lvl)).replace("$N", n) + "&sigh=" + sig
        path = os.path.join(out, f"sheet_{i:02d}.jpg")
        data = get(url)
        try:  # YouTube liefert oft WebP – für Bildbetrachter in echtes JPEG wandeln
            import io
            from PIL import Image
            Image.open(io.BytesIO(data)).convert("RGB").save(path, "JPEG", quality=85)
        except ImportError:  # ohne Pillow: macOS-sips oder ffmpeg nutzen
            import subprocess
            with open(path + ".src", "wb") as f:
                f.write(data)
            ok = subprocess.run(["sips", "-s", "format", "jpeg", path + ".src", "--out", path],
                                capture_output=True).returncode == 0 or subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", path + ".src", path]).returncode == 0
            if ok:
                os.remove(path + ".src")
            else:
                os.replace(path + ".src", path)
    with open(os.path.join(out, "info.txt"), "w") as f:
        f.write(f"titel: {p['videoDetails']['title']}\nkanal: {p['videoDetails']['author']}\n"
                f"laenge_s: {length}\nbilder: {count}\nabstand_s: {step:.1f}\n"
                f"raster: {cols}x{rows} je Bogen, Bild {w}x{h}\n"
                f"Bogen i, Feld k (zeilenweise) = Sekunde ~ (i*{per}+k)*{step:.1f}\n")
    print(out, sheets, "Bögen", f"{step:.1f}s Abstand")


if __name__ == "__main__":
    main()
