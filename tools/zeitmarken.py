"""Zeitmarken für Remotion aus der Whisper-Wortliste (untertitel.json) holen.

  python3 tools/zeitmarken.py animationen/public/video-02/untertitel.json marken.txt animationen/src/video02-zeiten.ts
  python3 tools/zeitmarken.py <untertitel.json> <marken.txt> <zeiten.ts> --pruefen   # nur vergleichen, nichts schreiben

marken.txt: eine Zeile pro Marke, "name: wort1|wort2" (Alternativen, z. B. Zahl als Wort oder Ziffer).
Die Suche läuft der Reihe nach: jede Marke wird erst NACH der vorigen gesucht.
  name: wort @ab andere_marke   Suche beginnt beim Wort einer früheren Marke (dieses Wort zählt mit)
  name: =wort                   nur das ganze Wort, kein Wortanfang
  name: @zeit 60.96             feste Zeit in Sekunden (statt die erzeugte Datei von Hand zu ändern)
Wörter vergleichen ohne Satzzeichen und Groß/Klein, Treffer = Wort beginnt mit dem Suchwort.
`ende` (Ende des letzten Worts) kommt immer automatisch dazu.

Fehlt eine Marke oder ist etwas ungültig, wird NICHTS geschrieben – die alte Datei bleibt.
Exit 0 = geschrieben bzw. gleich, 1 = Marken falsch, 2 = Eingabe fehlt/beschädigt.
"""
import argparse
import math
import os
import re
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren, wortliste_lesen  # noqa: E402


def norm(w: str) -> str:
    return re.sub(r"[^\wäöüß%-]", "", w.lower()).lstrip("-")


def marken_lesen(text):
    """-> [(zeilennummer, zeile)] ohne Leerzeilen und Kommentare"""
    return [(n, z.strip()) for n, z in enumerate(text.splitlines(), 1) if z.strip() and not z.strip().startswith("#")]


def marken_suchen(worte, zeilen, e):
    """-> {name: Sekunden}; Fehler und Hinweise landen in e."""
    normiert = [norm(w["text"]) for w in worte]
    zeiten, index, gesehen = {}, {}, set()
    pos = 0
    for nr, z in zeilen:
        name, trenner, rest = (t.strip() for t in z.partition(":"))
        wo = f"Zeile {nr} („{z}“)"
        if not trenner or not rest:
            e.fehler(f"{wo}: erwartet „name: wort“")
            continue
        if not name.isidentifier():
            e.fehler(f"{wo}: „{name}“ ist kein gültiger Markenname (nur Buchstaben, Ziffern, _)")
            continue
        if name == "ende":
            e.hinweis(f"{wo}: übersprungen, „ende“ wird immer automatisch gesetzt")
            continue
        if name in gesehen:
            e.fehler(f"{wo}: Marke „{name}“ gibt es doppelt")
            continue
        gesehen.add(name)

        if rest.startswith("@zeit"):
            try:
                t = float(rest[5:].strip().replace(",", "."))
            except ValueError:
                t = math.nan
            if not 0 <= t <= worte[-1]["endMs"] / 1000:
                e.fehler(f"{wo}: @zeit braucht Sekunden zwischen 0 und {worte[-1]['endMs'] / 1000:.2f}")
                continue
            zeiten[name] = round(t, 2)
            index[name] = pos = next((i for i, w in enumerate(worte) if w["startMs"] >= t * 1000 - 5), len(worte))
            continue

        start = pos
        if "@ab" in rest:
            rest, _, ab = (t.strip() for t in rest.partition("@ab"))
            if ab not in index:
                grund = "steht erst später oder wurde nicht gefunden" if any(x.partition(":")[0].strip() == ab for _, x in zeilen) else "gibt es nicht"
                e.fehler(f"{wo}: @ab verweist auf „{ab}“ – die Marke {grund}")
                continue
            start = index[ab]  # Wort-Index statt gerundeter Zeit: die Rundung konnte das Wort überspringen
        kandidaten = [(norm(k), k.strip().startswith("=")) for k in rest.split("|")]
        kandidaten = [(k, genau) for k, genau in kandidaten if k]
        if not kandidaten:
            e.fehler(f"{wo}: kein Suchwort")
            continue
        passt = lambda w: next((k for k, genau in kandidaten if (w == k if genau else w.startswith(k))), None)
        i = next((i for i in range(start, len(worte)) if passt(normiert[i])), None)
        if i is None:
            frueher = any(passt(w) for w in normiert[:start])
            e.fehler(f"Marke „{name}“ NICHT GEFUNDEN: „{rest}“" + (" kommt nur vor der vorigen Marke vor (Reihenfolge oder @ab prüfen)" if frueher else " kommt im Ton nicht vor"))
            continue
        zeiten[name], index[name], pos = round(worte[i]["startMs"] / 1000, 2), i, i + 1

        alle = {k for k, _ in kandidaten}
        if normiert[i] not in alle:  # nur der Wortanfang passt: melden, wenn das leicht das falsche Wort sein kann
            spaeter = next((j for j in range(i + 1, len(worte)) if normiert[j] in alle), None)
            if len(passt(normiert[i])) <= 2:
                e.hinweis(f"„{name}“ trifft „{worte[i]['text'].strip()}“ nur über den kurzen Wortanfang „{passt(normiert[i])}“", zeiten[name])
            elif spaeter is not None:
                e.hinweis(f"„{name}“ trifft „{worte[i]['text'].strip()}“; das ganze Wort kommt erst bei {worte[spaeter]['startMs'] / 1000:.2f} s (erzwingen: „=wort“)", zeiten[name])
    return zeiten


def als_ts(zeiten, ende):
    zeilen = "".join(f"  {k}: {v},\n" for k, v in zeiten.items())
    return ("// Automatisch erzeugt mit tools/zeitmarken.py – nicht von Hand ändern\n"
            f"export const Z = {{\n{zeilen}  ende: {ende},\n}};\n")


def atomar_schreiben(ziel, text):
    """Erst vollständig in eine Nachbardatei, dann umbenennen: nie eine halbe Zeitdatei."""
    ziel = Path(ziel)
    fd, tmp = tempfile.mkstemp(prefix=f".{ziel.name}.", dir=ziel.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(text)
        os.chmod(tmp, ziel.stat().st_mode & 0o777 if ziel.exists() else 0o644)
        os.replace(tmp, ziel)
    except BaseException:
        Path(tmp).unlink(missing_ok=True)
        raise


def ts_marken(text):
    return dict(re.findall(r"^\s*(\w+):\s*([-\d.]+),", text, re.M))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("untertitel")
    ap.add_argument("marken")
    ap.add_argument("ziel")
    ap.add_argument("--pruefen", action="store_true", help="nur mit der vorhandenen Datei vergleichen")
    a = ap.parse_args()

    e = Ergebnis()
    worte = wortliste_lesen(a.untertitel)
    zeilen = marken_lesen(Path(a.marken).read_text(encoding="utf-8"))
    if not zeilen:
        raise NichtGeprueft(f"{a.marken} enthält keine Marken")
    zeiten = marken_suchen(worte, zeilen, e)
    for b in e.befunde:
        print(f"{b['stufe']:8s} {b['text']}")
    if e.status == "FEHLER":
        print(f"Nichts geschrieben, {a.ziel} bleibt unverändert.")
        return e
    ende = round(worte[-1]["endMs"] / 1000, 2)
    text = als_ts(zeiten, ende)
    if a.pruefen:
        alt = Path(a.ziel).read_text(encoding="utf-8")
        if alt != text:
            va, vn = ts_marken(alt), ts_marken(text)
            anders = [f"{k}: Datei {va.get(k, '–')}, Ton {vn.get(k, '–')}" for k in dict.fromkeys([*va, *vn]) if va.get(k) != vn.get(k)]
            e.fehler(f"{a.ziel} passt nicht zu Marken und Ton: " + ("; ".join(anders) or "nur Aufbau/Format verschieden"))
            print("FEHLER  ", e.befunde[-1]["text"])
        return e
    atomar_schreiben(a.ziel, text)
    print(f"{len(zeiten)} Marken, Ende {ende} s")
    return e


if __name__ == "__main__":
    ausfuehren("zeitmarken", main)
