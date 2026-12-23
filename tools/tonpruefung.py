#!/usr/bin/env python3
"""Tonprüfung durch Abschrift: Versteht man jedes Wort? (Ersatz für mein fehlendes Gehör)

  python3 tools/tonpruefung.py <video.mp4|ton.wav> <sprechtext.txt> [--stimme audio.wav]

Schreibt den fertigen Ton mit Whisper ab und vergleicht ihn Wort für Wort mit dem Skript.
  FEHLT       Wort aus dem Skript ist im Ton nicht zu verstehen
  FALSCH      etwas anderes zu hören (Aussprache der KI-Stimme oder überdeckt)
  ÜBERDECKT   nur mit --stimme: in der reinen Stimme an derselben Stelle verständlich, im Mix nicht → Klang/Musik zu laut
  ZAHL?       Ziffern gehört, deren Wert sich nicht automatisch mit dem Skript vergleichen lässt
Alles davon ist HINWEIS (Whisper verhört sich auch selbst). FEHLER nur, wenn weniger als die Hälfte passt.
Zahlen in Ziffern mit gleichem Wert und zusammengeschriebene Wörter zählen als richtig.
Whisper-Modell: /Volumes/T7/strichermittler-modelle/whisper (small). Zwischendateien: /Volumes/T7/strichermittler-tmp/tonpruefung.
"""
import argparse
import difflib
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren, json_lesen, sprechtext_lesen, tmp_ordner  # noqa: E402

MODELLE = (Path("/Volumes/T7/strichermittler-modelle/whisper"), Path.home() / ".cache" / "whisper")
MINDEST_QUOTE = 0.5  # darunter ist es kein Hörfehler mehr, sondern der falsche oder fehlende Ton


# Absichtlich lautgetreu geschriebene Wörter im Sprechtext (planung/stimme.md) → so schreibt Whisper sie
LAUTGETREU = {"kuhercode": "qrcode", "kwisching": "quishing", "fisching": "phishing", "klaud": "cloud", "punkt": ""}


def norm(w):
    w = w.lower().replace("ß", "ss")
    n = re.sub(r"[^0-9a-zäöü]", "", w)
    return LAUTGETREU.get(n, n)


def skript_woerter(pfad):
    text = sprechtext_lesen(pfad)
    text = "\n".join(z for z in text.splitlines() if z.strip() != "---" and not z.strip().startswith("#"))
    return [n for n in (norm(w) for w in text.split()) if n]


def abschrift(quelle, name):
    modelle = next((m for m in MODELLE if (m / "small.pt").exists()), None)
    if modelle is None:  # sonst lädt Whisper das Modell ungefragt aus dem Netz
        raise NichtGeprueft(f"Whisper-Modell small.pt fehlt in {MODELLE[0]}")
    if not Path(quelle).exists():
        raise NichtGeprueft(f"{quelle} fehlt")
    TMP = tmp_ordner() / "tonpruefung"
    TMP.mkdir(parents=True, exist_ok=True)
    (TMP / f"{name}.json").unlink(missing_ok=True)  # alte Abschrift nie als neue lesen
    wav = TMP / f"{name}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(quelle), "-vn", "-ac", "1", "-ar", "16000", str(wav)], check=True)
    wpy = next((x for x in (shutil.which(py) for py in ("python3", "python3.14", "python3.13", "python3.12")) if x and subprocess.run([x, "-c", "import whisper"], capture_output=True).returncode == 0), None)
    befehl = [*([wpy, "-m", "whisper"] if wpy else ["whisper"]), str(wav), "--model", "small", "--language", "de", "--word_timestamps", "True",
              "--output_format", "json", "--output_dir", str(TMP), "--fp16", "False", "--verbose", "False",
              "--model_dir", str(modelle)]
    subprocess.run(befehl, check=True, capture_output=True)
    daten = json_lesen(TMP / f"{name}.json")
    woerter = []
    for seg in daten.get("segments", []):
        for w in seg.get("words", []):
            n = norm(w["word"])
            if n:
                woerter.append((n, w["start"], w["word"].strip()))
    return woerter


EINER = {"null": 0, "ein": 1, "eins": 1, "eine": 1, "zwei": 2, "drei": 3, "vier": 4, "fünf": 5, "sechs": 6, "sieben": 7,
         "acht": 8, "neun": 9, "zehn": 10, "elf": 11, "zwölf": 12, "sechzehn": 16, "siebzehn": 17,
         "zwanzig": 20, "dreissig": 30, "vierzig": 40, "fünfzig": 50, "sechzig": 60, "siebzig": 70, "achtzig": 80, "neunzig": 90}


def zahl_aus_wort(w):
    """„zweihundertdreiundvierzig“ → 243; None, wenn es kein (verstandenes) Zahlwort ist."""
    if w.isdigit():
        return int(w)
    if w in EINER:
        return EINER[w]
    for teil, mal in (("tausend", 1000), ("hundert", 100)):
        if teil in w:
            vor, nach = w.split(teil, 1)
            v = zahl_aus_wort(vor) if vor else 1
            n = zahl_aus_wort(nach.removeprefix("und") if nach.startswith("und") else nach) if nach else 0
            return None if v is None or n is None else v * mal + n
    if w.endswith("zehn"):
        v = EINER.get(w[:-4])
        return None if v is None or v > 9 else v + 10
    if "und" in w:
        vor, nach = w.split("und", 1)
        v, n = EINER.get(vor), EINER.get(nach)
        return v + n if v and n and v < 10 and n >= 20 else None
    return None


def vergleiche(skript, gehoert):
    """-> Funde [(art, skript_text, gehört_text, zeit, wortnummern)] und Anteil verstandener Wörter.

    Die Wortnummern (Stellen im Skript) machen gleiche Wörter an verschiedenen Stellen unterscheidbar."""
    g = [w for w, *_ in gehoert]
    sm = difflib.SequenceMatcher(a=skript, b=g, autojunk=False)
    funde, ok = [], 0
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            ok += i2 - i1
            continue
        a, b = skript[i1:i2], g[j1:j2]
        stellen = range(i1, i2)
        gesagt, gehoert_text = " ".join(a), " ".join(w for *_, w in gehoert[j1:j2])
        zeit = gehoert[min(j1, len(gehoert) - 1)][1] if gehoert else 0
        if tag == "replace":
            if "".join(a) == "".join(b):
                ok += len(a)  # zusammengeschrieben/getrennt
                continue
            if all(x.isdigit() for x in b):  # Zahl als Ziffern: den Wert vergleichen, nicht blind durchwinken
                soll, ist = zahl_aus_wort("".join(x for x in a if x not in ("prozent", "euro"))), int("".join(b))  # „90%“, „5€“
                if soll == ist:
                    ok += len(a)
                    continue
                funde.append(("ZAHL?" if soll is None else "FALSCH", gesagt, gehoert_text, zeit, stellen))
                ok += len(a) if soll is None else 0
                continue
            if difflib.SequenceMatcher(a="".join(a), b="".join(b)).ratio() >= 0.8:
                ok += len(a)
                funde.append(("ÄHNLICH", gesagt, gehoert_text, zeit, stellen))
                continue
            funde.append(("FALSCH", gesagt, gehoert_text, zeit, stellen))
        elif tag == "delete":
            funde.append(("FEHLT", gesagt, "", zeit, stellen))
        elif tag == "insert":
            funde.append(("EXTRA", "", gehoert_text, zeit, stellen))
    return funde, ok / max(1, len(skript))


SCHLECHT = ("FEHLT", "FALSCH")


def ueberdeckung(funde_mix, funde_stimme, skript):
    """Im Mix unverständlich, in der reinen Stimme an DERSELBEN Stelle verständlich → ÜBERDECKT."""
    stimme_schlecht = {i for art, *_, stellen in funde_stimme if art in SCHLECHT for i in stellen}
    out = []
    for art, s, h, t, stellen in funde_mix:
        verdeckt = [i for i in stellen if i not in stimme_schlecht] if art in SCHLECHT else []
        rest = [i for i in stellen if i in stimme_schlecht]
        if verdeckt:
            out.append(("ÜBERDECKT", " ".join(skript[i] for i in verdeckt), h, t, verdeckt))
        if not verdeckt or rest:
            out.append((art, " ".join(skript[i] for i in rest) if verdeckt else s, h, t, rest if verdeckt else stellen))
    return out


def zeit(t):
    m, s = divmod(t, 60)
    return f"{int(m):02d}:{s:05.2f}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ton")
    ap.add_argument("sprechtext")
    ap.add_argument("--stimme", help="reine Stimme (audio.wav) zum Vergleich: zeigt, was Klänge/Musik überdecken")
    a = ap.parse_args()
    e = Ergebnis()
    skript = skript_woerter(a.sprechtext)
    if not skript:
        raise NichtGeprueft(f"{a.sprechtext} enthält keinen Text")
    mix = abschrift(a.ton, Path(a.ton).stem + "-mix")
    funde, quote = vergleiche(skript, mix)
    print(f"Verständlich im fertigen Ton: {quote * 100:.1f} % der {len(skript)} Skript-Wörter")
    if a.stimme:
        f2, q2 = vergleiche(skript, abschrift(a.stimme, Path(a.stimme).stem + "-stimme"))
        print(f"Verständlich in der reinen Stimme: {q2 * 100:.1f} %")
        funde = ueberdeckung(funde, f2, skript)
    if quote < MINDEST_QUOTE:
        e.fehler(f"nur {quote * 100:.0f} % des Skripts zu hören – falsche Datei, falsches Skript oder Stimme fehlt")
        print("FEHLER  ", e.befunde[-1]["text"])
    if not funde:
        print("Alles verstanden.")
    for art, s, h, t, _ in funde:
        if art == "ÄHNLICH":
            print(f"  {zeit(t)}  ähnlich    „{s}“ ≈ „{h}“ (Whisper-Schreibweise, meist ok)")
            continue
        if art == "EXTRA":
            print(f"  {zeit(t)}  extra      „{h}“ (nicht im Skript – Versprecher der Stimme?)")
        elif art == "ZAHL?":
            print(f"  {zeit(t)}  ZAHL?      Skript „{s}“ → gehört „{h}“ (Wert nicht automatisch vergleichbar, selbst prüfen)")
        else:
            print(f"  {zeit(t)}  {art:<10} Skript „{s}“ → gehört „{h}“")
        e.hinweis(f"{art}: Skript „{s}“, gehört „{h}“", t)
    print("\nFALSCH = Aussprache prüfen (Wort im Sprechtext lautgetreu schreiben, neu vertonen).")
    print("ÜBERDECKT/FEHLT im Mix = Klang oder Musik an der Stelle leiser.")
    print("Ob es gut klingt, misst das nicht: tools/hoerliste.py zeigt Stellen zum gezielten Anhören, mit Abstand zur Musik in dB.")
    return e


if __name__ == "__main__":
    ausfuehren("tonpruefung", main)
