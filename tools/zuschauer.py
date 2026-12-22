#!/usr/bin/env python3
"""Findet die steilsten Stellen einer abgelesenen Zuschauerkurve und das Wort, das dort gesprochen wird.

  python3 tools/zuschauer.py <kurve.csv> [--untertitel <untertitel.json>] [--stellen 3]

kurve.csv: „sekunde,anteil“ je Zeile (Anteil in Prozent, über 100 möglich). Zeilen mit # davor sind Notizen,
„# SYNTHETISCH“ kennzeichnet Testdaten. Die Kurve sagt WO Zuschauer gehen, nie WARUM. Echte Zahlen bleiben
privat unter /Volumes/T7/strichermittler-auswertung/.
"""
import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren, wortliste_lesen  # noqa: E402


def lies_kurve(pfad):
    if not Path(pfad).is_file():
        raise NichtGeprueft(f"Datei fehlt: {pfad}")
    zeilen = [z.strip() for z in Path(pfad).read_text(encoding="utf-8-sig").splitlines() if z.strip()]
    synthetisch = any(z.startswith("#") and "SYNTHETISCH" in z for z in zeilen)
    punkte = []
    for z in zeilen:
        if z.startswith("#") or z.lower().replace(" ", "") == "sekunde,anteil":
            continue
        if not re.fullmatch(r"\d+(\.\d+)? *, *\d+(\.\d+)?", z):
            raise NichtGeprueft(f"Zeile nicht lesbar: „{z[:40]}“ (erwartet: 12.5,63.0)")
        punkte.append(tuple(float(x) for x in z.split(",")))
    if len(punkte) < 5:
        raise NichtGeprueft(f"nur {len(punkte)} Messpunkte, mindestens 5 nötig")
    if any(b[0] <= a[0] for a, b in zip(punkte, punkte[1:])):
        raise NichtGeprueft("Sekunden müssen ansteigen")
    if any(v > 1000 for _, v in punkte):
        raise NichtGeprueft("Anteil über 1000 %, Einheit prüfen")
    return punkte, synthetisch


def wert(punkte, s):
    """Zwischen zwei Messpunkten gerade verbunden, außerhalb der Kurve None."""
    for (s1, v1), (s2, v2) in zip(punkte, punkte[1:]):
        if s1 <= s <= s2:
            return v1 + (v2 - v1) * (s - s1) / (s2 - s1)
    return None


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("kurve")
    p.add_argument("--untertitel")
    p.add_argument("--stellen", type=int, default=3)
    a = p.parse_args()
    punkte, synthetisch = lies_kurve(a.kurve)
    worte = wortliste_lesen(a.untertitel) if a.untertitel else []

    def satz(von, bis):
        return " ".join(w["text"].strip() for w in worte if w["endMs"] / 1000 > von and w["startMs"] / 1000 < bis)[:160] or "–"
    if synthetisch:
        print("*** SYNTHETISCHE TESTDATEN – sagen nichts über Zuschauer aus ***")
    for s in (3, 15, 30):
        v = wert(punkte, s)
        print(f"nach {s:>2} s: " + (f"{v:.0f} %" if v is not None else "nicht gemessen"))
    print(f"am Ende ({punkte[-1][0]:.0f} s): {punkte[-1][1]:.0f} %")
    stufen = [((v2 - v1) / (s2 - s1), s1, s2, v1, v2) for (s1, v1), (s2, v2) in zip(punkte, punkte[1:])]
    print("\nSteilste Verluste (Punkte je Sekunde):")
    for t, s1, s2, v1, v2 in sorted(x for x in stufen if x[0] < 0)[:a.stellen]:
        print(f"  {s1:.1f}–{s2:.1f} s: {v1:.0f} → {v2:.0f} % ({t:.1f}/s) · gesprochen: {satz(s1, s2)}")
    hoch = sorted((x for x in stufen if x[0] > 0), reverse=True)[:a.stellen]
    if hoch:
        print("Anstiege (mögliche Wiederholungen):")
        for t, s1, s2, v1, v2 in hoch:
            print(f"  {s1:.1f}–{s2:.1f} s: {v1:.0f} → {v2:.0f} % · gesprochen: {satz(s1, s2)}")
    print("\nEin Video ergibt eine Beobachtung, keine Regel. Ursache im Video ansehen, Regel erst ab drei Videos.")
    return Ergebnis()


if __name__ == "__main__":
    ausfuehren("zuschauer", main)
