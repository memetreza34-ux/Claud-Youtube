"""Verschiedene Einstellungen der eigenen Stimme blind anhören: Welche klingt besser, ohne zu wissen, welche es ist?

  python3 blindvergleich.py plan                    # zeigt, was entstünde. Erzeugt nichts
  python3 blindvergleich.py erzeugen --freigegeben  # spricht neue Aufnahmen. Nur mit Armans ausdrücklichem OK
  python3 blindvergleich.py mischen                 # gleich laute, anonyme Proben und bewertung.csv
  python3 blindvergleich.py auswerten               # erst nach dem Ausfüllen: löst auf

Weitere Optionen: --ordner ORDNER, --vorlage ANDERE-AUFNAHME.wav (zusätzliche Variante mit neuer Stimmvorlage).
Je Text gibt es jede Variante einmal und eine davon heimlich doppelt. Bekommt dieselbe Aufnahme zwei verschiedene
Noten, sind kleinere Unterschiede zwischen den Varianten nichts wert.
"""
import argparse
import csv
import json
import os
import random
import re
import subprocess
import sys
from pathlib import Path

import qwen_teile as qt

ORDNER = Path(__file__).resolve().parent
STANDARD = Path("/Volumes/T7/strichermittler-tmp/blindvergleich")
VARIANTEN = {
    "neu": [],  # Einstellungen, mit denen heute vertont wird
    "kurze-pausen": ["--pause-abschnitt", "0.35"],  # so klangen die Videos bis Phase 06
    "lebhafter": ["--temperatur", "0.9"],
    "strafe-1.05": ["--strafe", "1.05"],  # umgeht den Mindestwert 1,5 in mlx-audio, nie erprobt
}
STARTWERTE = (42, 7, 99)  # je Text ein anderer, aber derselbe für alle Varianten
DOPPELT = "neu"
LAUTHEIT = -20  # LUFS, nur durch gleichmäßige Verstärkung


def texte():
    return [t.strip() for t in re.split(r"^===$", (ORDNER / "blindvergleich-texte.txt").read_text(encoding="utf-8"), flags=re.M)]


def varianten(vorlage):
    return VARIANTEN | ({"neue-vorlage": ["--vorlage", str(vorlage.resolve())]} if vorlage else {})


def aufnahmen(ordner, vorlage):
    """-> [(Textnummer, Variante, Datei, Optionen)]"""
    return [(n, name, ordner / "roh" / f"text{n}-{name}.wav", ["--startwert", str(STARTWERTE[(n - 1) % len(STARTWERTE)]), *opt])
            for n in range(1, len(texte()) + 1) for name, opt in varianten(vorlage).items()]


def erzeugen(a):
    py = ORDNER / ".venv-mlx/bin/python"
    if not py.exists():
        raise SystemExit(f"{py} fehlt, siehe LIES-MICH.txt")
    for n, name, ziel, opt in aufnahmen(a.ordner, a.vorlage):
        quelle = a.ordner / "roh" / f"text{n}.txt"
        quelle.parent.mkdir(parents=True, exist_ok=True)
        quelle.write_text(texte()[n - 1], encoding="utf-8")
        print(f"== Text {n}, {name}", flush=True)
        subprocess.run([str(py), str(ORDNER / "qwen_mlx.py"), "--text", str(quelle), "--ziel", str(ziel), "--teile", str(a.ordner / "stuecke"), *opt], check=True)


def lautheit(wav):
    aus = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(wav), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", aus)[-1])


def mischen(a):
    from pausen_und_untertitel import pausen_kuerzen
    bogen, loesung, proben = a.ordner / "bewertung.csv", a.ordner / "NICHT-OEFFNEN-loesung.json", a.ordner / "proben"
    if bogen.exists() or loesung.exists():
        raise SystemExit(f"{a.ordner} enthält schon gemischte Proben. Für einen neuen Durchgang --ordner mit neuem Namen angeben, sonst gehen Noten verloren.")
    alle = aufnahmen(a.ordner, a.vorlage)
    if fehlt := [z.name for _, _, z, _ in alle if not z.exists()]:
        raise SystemExit(f"Aufnahmen fehlen: {', '.join(fehlt)}")
    proben.mkdir(parents=True, exist_ok=True)
    schluessel, zufall = {}, random.SystemRandom()
    for n in sorted({x[0] for x in alle}):
        reihe = [(name, z) for m, name, z, _ in alle if m == n]
        reihe += [x for x in reihe if x[0] == DOPPELT]
        zufall.shuffle(reihe)
        for buchstabe, (name, quelle) in zip("ABCDEFGH", reihe):
            fertig, probe = a.ordner / "roh" / "_gekuerzt.wav", proben / f"text{n}-{buchstabe}.wav"
            pausen_kuerzen(quelle, fertig)  # derselbe Weg wie im Video
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(fertig), "-af", f"volume={LAUTHEIT - lautheit(fertig):.2f}dB",
                            "-map_metadata", "-1", str(probe)], check=True)
            fertig.unlink()
            schluessel[probe.stem] = name
    loesung.write_text(json.dumps(schluessel, indent=1), encoding="utf-8")
    with open(bogen, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["probe", "natuerlich (1 = Roboter, 5 = echter Mensch)", "was stoert, bei welcher Sekunde?"])
        w.writerows([p, "", ""] for p in schluessel)
    print(f"{len(schluessel)} Proben in {proben}\nAnhören, {bogen.name} ausfüllen, dann „auswerten“. Die Lösung vorher nicht öffnen.")


def auswerten(a):
    schluessel = json.loads((a.ordner / "NICHT-OEFFNEN-loesung.json").read_text(encoding="utf-8"))
    with open(a.ordner / "bewertung.csv", newline="", encoding="utf-8-sig") as f:
        kopf = f.readline()
        zeilen = [z + ["", ""] for z in csv.reader(f, delimiter=";" if ";" in kopf else ",") if z]
    noten = {}
    for probe, note, *_ in zeilen:
        try:
            noten[probe] = float(note.replace(",", "."))
        except ValueError:
            pass
    falsch = [p for p in schluessel if not 1 <= noten.get(p, 0) <= 5]
    if falsch or set(noten) - set(schluessel):
        raise SystemExit(f"Noten von 1 bis 5 fehlen oder passen nicht: {', '.join(falsch or sorted(set(noten) - set(schluessel)))}")
    je_text, spanne = {}, []
    for p, name in schluessel.items():
        je_text.setdefault(p.split("-")[0], {}).setdefault(name, []).append(noten[p])
    for werte in je_text.values():
        spanne.append(abs(werte[DOPPELT][0] - werte[DOPPELT][1]))
    mittel = {name: sum(sum(t[name]) / len(t[name]) for t in je_text.values()) / len(je_text) for name in dict.fromkeys(schluessel.values())}
    rang = sorted(mittel, key=mittel.get, reverse=True)
    for name in rang:
        print(f"{mittel[name]:.1f}  {name:<14} {'  '.join(f'{t} {sum(w[name]) / len(w[name]):.1f}' for t, w in je_text.items())}")
    for p, _, was, *_ in zeilen:
        if was.strip():
            print(f"     {schluessel[p]}, {p}: {was.strip()}")
    unsicher = max(max(spanne), 0.5)
    print(f"Dieselbe Aufnahme bekam Noten, die bis zu {max(spanne):g} auseinanderliegen.")
    if mittel[rang[0]] - mittel[rang[1]] <= unsicher:
        print("Kein belastbarer Sieger. Bei der jetzigen Einstellung bleiben.")
    else:
        print(f"Vorn: {rang[0]}. Das ist das Urteil einer Person über {len(je_text)} Texte, kein Beweis. Vor einer Umstellung ein ganzes Skript damit anhören.")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("was", choices=["plan", "erzeugen", "mischen", "auswerten"])
    p.add_argument("--ordner", type=Path, default=STANDARD)
    p.add_argument("--vorlage", type=Path)
    p.add_argument("--freigegeben", action="store_true", help="Arman hat neue Aufnahmen für diesen Vergleich erlaubt")
    a = p.parse_args()
    if a.was == "plan":
        for n, name, _, opt in aufnahmen(a.ordner, a.vorlage):
            print(f"Text {n}  {name:<14} {' '.join(opt)}")
        # „neu“ und „kurze-pausen“ teilen sich dieselben Stücke
        zeichen = sum(len(s[0]) for t in texte() for s in qt.stuecke_bilden(t))
        print(f"Neu zu sprechen: etwa {(len(varianten(a.vorlage)) - 1) * zeichen / 15 / 60:.0f} Minuten Ton. Es wurde nichts erzeugt.")
    elif a.was == "erzeugen":
        if not a.freigegeben:
            raise SystemExit("Neue Aufnahmen brauchen Armans OK. Danach mit --freigegeben starten.")
        erzeugen(a)
    else:
        {"mischen": mischen, "auswerten": auswerten}[a.was](a)


if __name__ == "__main__":
    os.environ.setdefault("PYTHONDONTWRITEBYTECODE", "1")
    sys.exit(main())
