"""Bildfolge sicher fortsetzen: nur vollständige Bilder aus genau demselben Aufbau werden wiederverwendet (ohne Blender testbar).

Jeder Ordner bekommt lauf.json mit einer Kennung aus Code, Texturen, Profil und Startwert. Passt sie nicht, wird
nichts angefasst: neue Fassung = neuer Ordner. So bleibt auch eine freigegebene Bildfolge unberührt.
"""
import hashlib
import json
import os
import re
import struct
import zlib
from pathlib import Path

NACHWEIS = "lauf.json"
BILD = re.compile(r"\d{4}\.png")


def kennung(einstellungen, dateien):
    h = hashlib.sha256(json.dumps(einstellungen, sort_keys=True, default=str).encode())
    for d in sorted({Path(x).resolve() for x in dateien}):
        h.update(d.name.encode() + b"\0" + hashlib.sha256(d.read_bytes()).digest())
    return h.hexdigest()


def png_ganz(pfad):
    """Alle Blöcke da, Prüfsummen richtig, Ende vorhanden? Ein abgebrochenes Bild fällt hier durch."""
    try:
        b = Path(pfad).read_bytes()
    except OSError:
        return False
    if b[:8] != b"\x89PNG\r\n\x1a\n":
        return False
    i, daten = 8, False
    while i + 12 <= len(b):
        n, art = struct.unpack(">I4s", b[i:i + 8])
        if i + 12 + n > len(b) or zlib.crc32(b[i + 4:i + 8 + n]) != struct.unpack(">I", b[i + 8 + n:i + 12 + n])[0]:
            return False
        daten |= art == b"IDAT"
        i += 12 + n
        if art == b"IEND":
            return daten and i == len(b)
    return False


def schreiben(pfad, text):
    pfad = Path(pfad)
    neu = pfad.with_name(f".{pfad.name}.neu")
    neu.write_text(text, encoding="utf-8")
    os.replace(neu, pfad)


def ordner_oeffnen(ordner, kenn, profil):
    """Vor dem ersten Schreiben aufrufen. Bricht ab, wenn im Ordner etwas anderes liegt."""
    ordner = Path(ordner)
    datei = ordner / NACHWEIS
    if datei.exists():
        try:
            alt = json.loads(datei.read_text(encoding="utf-8"))
            alt = alt if isinstance(alt, dict) else {}
        except ValueError:
            alt = {}
        # Entwürfe werden immer neu gerechnet, dort darf sich der Aufbau ändern
        if alt.get("kennung") != kenn and not (profil == alt.get("profil") == "entwurf"):
            raise SystemExit(f"{ordner} gehört zu einem anderen Lauf (Code, Texturen, Profil oder Startwert). Bitte neuen Ordner nehmen.")
    elif ordner.exists() and any(BILD.fullmatch(p.name) or p.name == "anker.json" for p in ordner.iterdir()):
        raise SystemExit(f"{ordner} enthält Bilder ohne {NACHWEIS}, Herkunft unbekannt. Bitte neuen Ordner nehmen.")
    ordner.mkdir(parents=True, exist_ok=True)
    schreiben(datei, json.dumps({"kennung": kenn, "profil": profil}, indent=1))


def bild_sichern(ziel, rendern):
    """rendern(pfad) schreibt daneben; erst ein vollständiges Bild bekommt den endgültigen Namen."""
    ziel = Path(ziel)
    teil = ziel.with_name(f"teil-{ziel.name}")
    teil.unlink(missing_ok=True)
    rendern(teil)
    if not png_ganz(teil):
        raise SystemExit(f"{teil} ist unvollständig, {ziel.name} bleibt unverändert.")
    os.replace(teil, ziel)
