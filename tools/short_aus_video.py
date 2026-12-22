#!/usr/bin/env python3
"""Schneidet aus einem langen Video (Stimme + Wortzeiten) einen Short zusammen.

  python3 tools/short_aus_video.py animationen/public/video-03 animationen/public/short-03a \
      "12.4-31.0" "21.9-23.6" "31.0-58.2" "300.1-305.0" "410.2-412.0"

Jedes Stück ist "von-bis" in Sekunden des langen Videos (meist aus den Zeitmarken).
Ergebnis im Zielordner:
  audio.wav        – die Stücke hintereinander, mit 25 ms weichen Übergängen
  untertitel.json  – Wortzeiten aus dem langen Video, auf den Short umgerechnet
  stuecke.json     – [[von, bis, start_im_short], …] für die Bild-Umrechnung in Remotion
Danach Musik mit tools/musik.py auf die neue audio.wav legen.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from hook import RICHTWERT, anschluss_pruefen  # noqa: E402
from pruefergebnis import Ergebnis, NichtGeprueft, atomar_schreiben, ausfuehren, wortliste_lesen, wortliste_pruefen  # noqa: E402


def worte_umrechnen(worte, stuecke):
    """-> (Wortliste des Shorts, Karte [[von, bis, start_im_short], …], Länge)"""
    neu, karte, start = [], [], 0.0
    for a, b in stuecke:
        karte.append([a, b, round(start, 3)])
        for w in worte:
            s0, s1 = w["startMs"] / 1000, w["endMs"] / 1000
            if a - 0.02 <= s0 < b and s1 <= b + 0.08 and s1 >= a:  # Wörter außerhalb ergäben Ende vor Anfang
                versatz = start - a
                neu.append({**w, "startMs": round((max(s0, a) + versatz) * 1000), "endMs": round((min(s1, b) + versatz) * 1000)})
        start += b - a
    return neu, karte, start


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    quelle, ziel, *stuecke_txt = sys.argv[1:]
    try:
        stuecke = [(float(a), float(b)) for a, b in (st.split("-") for st in stuecke_txt)]
    except ValueError:
        raise NichtGeprueft("jedes Stück als „von-bis“ in Sekunden angeben") from None
    if falsch := [f"{a}-{b}" for a, b in stuecke if not 0 <= a < b]:
        raise NichtGeprueft(f"Stück ohne Länge: {', '.join(falsch)}")
    # Wortzeiten zuerst: bei widersprüchlichen Daten bleiben Ton und Liste des Shorts unberührt
    neu, karte, start = worte_umrechnen(wortliste_lesen(os.path.join(quelle, "untertitel.json")), stuecke)
    wortliste_pruefen(neu, "Wortliste des Shorts")
    os.makedirs(ziel, exist_ok=True)

    # Ton: jedes Stück ausschneiden, kurz ein-/ausblenden, aneinanderhängen
    teile = []
    for i, (a, b) in enumerate(stuecke):
        teil = os.path.join(ziel, f"_teil{i}.wav")
        d = b - a
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", os.path.join(quelle, "audio.wav"),
             "-af", f"afade=t=in:d=0.025,afade=t=out:st={max(0, d - 0.025):.3f}:d=0.025", "-ar", "48000", "-ac", "1", teil],
            check=True,
        )
        teile.append(teil)
    liste = os.path.join(ziel, "_liste.txt")
    with open(liste, "w") as f:
        for t in teile:
            f.write(f"file '{os.path.abspath(t)}'\n")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", liste, "-c", "copy", os.path.join(ziel, "audio.wav")], check=True)
    for t in teile + [liste]:
        os.remove(t)

    atomar_schreiben(os.path.join(ziel, "untertitel.json"), json.dumps(neu, ensure_ascii=False, indent=1))
    atomar_schreiben(os.path.join(ziel, "stuecke.json"), json.dumps(karte))
    print(f"{ziel}: {len(stuecke)} Stücke, {start:.1f} s, {len(neu)} Wörter")

    # Einstieg und Nahtstellen: ein Short darf nicht mitten im Gedanken beginnen und nicht mitten im Satz weitergehen
    e, befunde = Ergebnis(), []
    anschluss_pruefen(neu[0]["text"], befunde)
    ende = next((w["endMs"] / 1000 for w in neu if w["text"].strip().endswith((".", "!", "?"))), None)
    if ende is None or ende > RICHTWERT[False]:
        befunde.append(("HINWEIS", f"erster Satz endet {'nie' if ende is None else f'bei {ende:.1f} s'}, Richtwert {RICHTWERT[False]:.0f} s"))
    for von, _, ab in karte[1:]:
        w = next((w for w in neu if w["startMs"] / 1000 >= ab - 0.03), None)
        if w and w["text"].strip()[:1].islower():
            befunde.append(("FEHLER", f"Stück ab {von:g} s beginnt mitten im Satz („{w['text'].strip()} …“, im Short bei {ab:.1f} s)"))
    for stufe, text in befunde:
        (e.fehler if stufe == "FEHLER" else e.hinweis)(text)
        print(f"{stufe:8s} {text}")
    return e


if __name__ == "__main__":
    ausfuehren("short_aus_video", main)
