#!/usr/bin/env python3
"""Findet die größten Verluste einer abgelesenen Zuschauerkurve und das Wort, das dort gesprochen wird.

  python3 tools/zuschauer.py <kurve.csv> [--untertitel <untertitel.json>] [--stellen 3]

kurve.csv: „sekunde,anteil“ je Zeile (Anteil in Prozent, über 100 möglich). Zeilen mit # davor sind Notizen,
„# SYNTHETISCH“ kennzeichnet Testdaten. Sortiert nach verlorenen Punkten, die
Verluste pro Sekunde stehen daneben: Sehr kurze Abschnitte wirken sonst steil, obwohl kaum jemand geht. Wie groß ein
Abschnitt ist, hängt von den abgelesenen Punkten ab. Die Kurve sagt WO Zuschauer gehen, nie WARUM. Echte Zahlen bleiben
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

    def zeile(s1, s2, v1, v2):
        text = f"{abs(v2 - v1):.1f} Punkte · {s1:.1f}–{s2:.1f} s: {v1:.0f} → {v2:.0f} % ({(v2 - v1) / (s2 - s1):.1f}/s)"
        if worte:
            text += " · gesprochen: " + (" ".join(w["text"].strip() for w in worte if w["endMs"] / 1000 > s1 and w["startMs"] / 1000 < s2)[:160] or "–")
        return text
    if synthetisch:
        print("*** SYNTHETISCHE TESTDATEN – sagen nichts über Zuschauer aus ***")
    if punkte[0][0] > 0:
        print(f"Anfang fehlt: erste Messung bei {punkte[0][0]:.1f} s, frühere Verluste sind unbekannt")
    for s in (3, 15, 30):
        v = wert(punkte, s)
        nachbarn = next(((s1, s2) for (s1, _), (s2, _) in zip(punkte, punkte[1:]) if s1 < s < s2), None)
        print(f"nach {s:>2} s: " + ("nicht gemessen" if v is None else f"{v:.0f} %" + (f" (geschätzt zwischen {nachbarn[0]:g} und {nachbarn[1]:g} s)" if nachbarn else "")))
    print(f"letzter Messpunkt ({punkte[-1][0]:.0f} s): {punkte[-1][1]:.0f} %")
    stufen = [(s1, s2, v1, v2) for (s1, v1), (s2, v2) in zip(punkte, punkte[1:])]
    verluste = sorted((x for x in stufen if x[3] < x[2]), key=lambda x: x[3] - x[2])
    if verluste:
        print("\nGrößte Verluste (in Klammern pro Sekunde):")
        for x in verluste[:a.stellen]:
            print("  " + zeile(*x))
        steil = min(verluste, key=lambda x: (x[3] - x[2]) / (x[1] - x[0]))
        if steil not in verluste[:a.stellen]:
            print("Am steilsten, aber insgesamt kleiner:\n  " + zeile(*steil))
    else:
        print("\nIn den Messpunkten keine Verluste.")
    hoch = sorted((x for x in stufen if x[3] > x[2]), key=lambda x: x[2] - x[3])[:a.stellen]
    if hoch:
        print("Anstiege (mögliche Wiederholungen):")
        for x in hoch:
            print("  " + zeile(*x))
    print("\nEin Video ergibt eine Beobachtung, keine Regel. Ursache im Video ansehen, Regel erst ab drei Videos.")
    return Ergebnis()


if __name__ == "__main__":
    ausfuehren("zuschauer", main)
