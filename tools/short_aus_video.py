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


def main():
    quelle, ziel, *stuecke_txt = sys.argv[1:]
    if not stuecke_txt:
        sys.exit(__doc__)
    os.makedirs(ziel, exist_ok=True)
    stuecke = [tuple(float(x) for x in st.split("-")) for st in stuecke_txt]
    worte = json.load(open(os.path.join(quelle, "untertitel.json")))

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

    # Wortzeiten umrechnen
    neu, karte, start = [], [], 0.0
    for a, b in stuecke:
        karte.append([a, b, round(start, 3)])
        for w in worte:
            s0, s1 = w["startMs"] / 1000, w["endMs"] / 1000
            if s0 >= a - 0.02 and s1 <= b + 0.08:
                versatz = start - a
                neu.append({**w, "startMs": round((max(s0, a) + versatz) * 1000), "endMs": round((min(s1, b) + versatz) * 1000)})
        start += b - a
    json.dump(neu, open(os.path.join(ziel, "untertitel.json"), "w"), ensure_ascii=False, indent=1)
    json.dump(karte, open(os.path.join(ziel, "stuecke.json"), "w"))
    print(f"{ziel}: {len(stuecke)} Stücke, {start:.1f} s, {len(neu)} Wörter")

    # Einstieg prüfen: ein Short darf nicht mitten im Gedanken beginnen, der Hook muss < 7 s sein
    if neu:
        erstes = neu[0]["text"].strip().lower().strip(",.")
        if erstes in ("und", "aber", "doch", "denn", "also", "oder", "dann", "da", "das", "dabei", "deshalb"):
            print(f"FEHLER  Short beginnt mit „{neu[0]['text'].strip()}“ – wirkt wie mitten im Satz. Stück früher beginnen "
                  "oder einen eigenen Hook-Satz vertonen (tools/hook.py --varianten).")
        frage = next((w for w in neu if "?" in w["text"]), None)
        if frage is None or frage["endMs"] > 7000:
            ende = f"{frage['endMs'] / 1000:.1f} s" if frage else "nie"
            print(f"FEHLER  Hook-Frage endet bei {ende} – im Short muss sie vor 7 s fallen.")


if __name__ == "__main__":
    main()
