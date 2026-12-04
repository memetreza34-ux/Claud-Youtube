#!/usr/bin/env python3
"""Hook-Prüfer: die ersten Sekunden entscheiden, ob jemand weiterschaut.

  python3 tools/hook.py <sprechtext.txt>                       # schon beim Skript
  python3 tools/hook.py <sprechtext.txt> --untertitel <json>   # nach der Vertonung (echte Wortzeiten)
  python3 tools/hook.py <sprechtext.txt> --untertitel <json> --video <video.mp4>   # fertiges Video
  python3 tools/hook.py --varianten <hooks.txt>               # Hook-Wettbewerb: Varianten bewerten
  Optionen: --lang  (langes Video: nur bis zur ersten Frage, Grenze 10 s)
            --short (Short aus einem langen Video: darf nicht mitten im Satz beginnen)

Hook-Wettbewerb (planung/reel-regeln.md): mindestens 5 Varianten in eine Datei, getrennt durch
Leerzeilen, dann --varianten. Jede bekommt Punkte nach festen Regeln; die beste kommt ins Skript.
Nicht nach Gefühl wählen.

Prüft die Regeln aus planung/reel-regeln.md (Punkt 1 und 2) und planung/kanal-lernen.md:
- Hook (erster Block vor „---“) unter 7 s, Neuigkeit + Grund, endet mit einer Frage
- keine gespielte Szene („Du öffnest …“), kein „Hallo/Heute“-Einstieg
- erstes Wort spätestens nach 0,5 s, Begrüßung direkt nach dem Hook und kurz
- Video: ab Frame 1 Bewegung, kein schwarzes Startbild, kein Stillstand im Hook

FEHLER = Regel verletzt, HINWEIS = ansehen und entscheiden.
"""
import argparse
import json
import re
import sys
from pathlib import Path

TEMPO = 2.7  # Wörter pro Sekunde, gemessen an den Reels 02–08 (2,5–2,8)
WEICHER_START = ("hallo", "hi ", "heute ", "in diesem video", "willkommen", "na, ", "leute")


def bloecke(text):
    return [b.strip() for b in re.split(r"^\s*---\s*$", text, flags=re.M) if b.strip()]


def woerter(s):
    return [w for w in re.split(r"\s+", s) if re.search(r"\w", w)]


SPRECHTEXTE = Path(__file__).resolve().parent.parent / "skripte" / "sprechtexte"
SATZ_ANSCHLUSS = ("und ", "aber ", "doch ", "denn ", "also ", "oder ", "dann ", "da ", "das ", "dabei ", "deshalb ")
DU = re.compile(r"\b(du|dein\w*|dich|dir|wer|jede[rnms]?|deutschland|millionen deutsche)\b")


def alte_hooks(ausser=None):
    """Hooks aller bisherigen Sprechtexte (erster Block), ohne den gerade geprüften."""
    hooks = []
    for f in sorted(SPRECHTEXTE.glob("*.txt")):
        if f.name.endswith("-marken.txt") or (ausser and f.resolve() == Path(ausser).resolve()):
            continue
        bl = bloecke(f.read_text(encoding="utf-8"))
        if bl:
            hooks.append((f.stem, bl[0]))
    return hooks


def frage_von(hook):
    fr = re.findall(r"[^.!?]*\?", hook)
    return fr[-1].strip().lower() if fr else ""


def schablone_pruefen(hook, befunde, ausser=None):
    """Gleicher Anfang oder gleiche Frage wie frühere Videos = Zuschauer erkennen das Muster und wischen."""
    alt = alte_hooks(ausser)
    w0 = (woerter(hook) or [""])[0].lower().strip(",.")
    gleich_anfang = [n for n, h in alt if (woerter(h) or [""])[0].lower().strip(",.") == w0]
    if len(gleich_anfang) >= 2:
        befunde.append(("FEHLER", f"Hook beginnt mit „{w0}“ wie schon {len(gleich_anfang)} Videos ({', '.join(gleich_anfang[:4])}) – anderen Einstieg wählen"))
    f = frage_von(hook)
    gleich_frage = [n for n, h in alt if f and frage_von(h) == f]
    if len(gleich_frage) >= 2:
        befunde.append(("FEHLER", f"Frage „{f}“ gab es schon in {len(gleich_frage)} Videos – eigene, konkrete Frage zum Fall"))


def text_pruefen(hook, zweiter, grenze, befunde, gemessen, lang=False):
    if lang and "?" in hook:
        # langes Video (langvideo-regeln.md): Titelfrage sofort, danach darf der Einstieg weitergehen
        hook = hook[: hook.index("?") + 1]
    w = woerter(hook)
    sek = len(w) / TEMPO
    print(f"Hook: {len(w)} Wörter ≈ {sek:.1f} s bei {TEMPO} W/s")
    print(f"  „{hook}“")
    if sek > grenze and not gemessen:  # mit Wortzeiten zählt die echte Dauer
        befunde.append(("FEHLER", f"Hook ist zu lang (≈{sek:.1f} s, Ziel < {grenze:.0f} s) – kürzen, Details nach der Begrüßung"))
    if "?" not in hook:
        befunde.append(("FEHLER", "Hook endet ohne Frage – Neuigkeit + Grund, dann eine Frage"))
    saetze = [s for s in re.split(r"(?<=[.!?])\s+", hook) if s]
    if len(saetze) > 3:
        befunde.append(("HINWEIS", f"{len(saetze)} Sätze im Hook – ein Satz Neuigkeit + eine Frage reicht"))
    klein = hook.lower()
    if re.match(r"^(du|stell dir vor|stellt euch vor)\b", klein):
        befunde.append(("FEHLER", "Hook beginnt wie eine gespielte Szene („Du …“) – mit der Neuigkeit selbst beginnen"))
    if klein.startswith(WEICHER_START):
        befunde.append(("FEHLER", "weicher Einstieg (Begrüßung/„Heute“) vor der Neuigkeit"))
    if not DU.search(klein):
        befunde.append(("HINWEIS", "kein Bezug zum Zuschauer (du/dein/wer …) – warum betrifft es MICH?"))
    if not re.search(r"\d|zahl|million|milliard|prozent|tausend|hundert|\b(zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)\b|zig\b|ßig\b", klein):
        befunde.append(("HINWEIS", "keine Zahl im Hook – eine konkrete Zahl macht ihn oft stärker"))
    if zweiter is None or "willkommen" not in zweiter.lower():
        befunde.append(("HINWEIS", "kein „Willkommen beim Strichermittler.“ als zweiter Block"))
    elif len(woerter(zweiter)) > 6:
        befunde.append(("HINWEIS", f"Begrüßung hat {len(woerter(zweiter))} Wörter – kurz halten"))
    return len(w)


def wortzeiten_pruefen(pfad, n_hook, grenze, befunde):
    ws = json.load(open(pfad))
    t = lambda x: x / 1000
    start = t(ws[0]["startMs"])
    if start > 0.5:
        befunde.append(("FEHLER", f"erstes Wort erst bei {start:.2f} s – Stimme muss sofort da sein (< 0,5 s)"))
    # Hook-Ende: erstes Fragezeichen in der Nähe der erwarteten Wortzahl, sonst Wortzahl
    ende_i = None
    for i, w in enumerate(ws[: n_hook + 8]):
        if "?" in w["text"]:
            ende_i = i
            break
    if ende_i is None:
        ende_i = min(n_hook, len(ws)) - 1
    hook_ende = t(ws[ende_i]["endMs"])
    print(f"Wortzeiten: erstes Wort {start:.2f} s, Hook endet bei {hook_ende:.2f} s")
    if hook_ende > grenze:
        befunde.append(("FEHLER", f"Hook endet erst bei {hook_ende:.1f} s (Ziel < {grenze:.0f} s)"))
    pausen = [(t(a["endMs"]), t(b["startMs"]) - t(a["endMs"])) for a, b in zip(ws[: ende_i], ws[1: ende_i + 1])]
    for ab, p in pausen:
        if p > 0.6:
            befunde.append(("HINWEIS", f"Pause von {p:.1f} s im Hook bei {ab:.1f} s – Tempo halten"))
    # Begrüßung
    gi = next((i for i, w in enumerate(ws[ende_i + 1: ende_i + 12], ende_i + 1) if "willkommen" in w["text"].lower()), None)
    if gi is not None:
        ei = next((i for i, w in enumerate(ws[gi: gi + 8], gi) if "ermittler" in w["text"].lower()), gi)
        g0, g1 = t(ws[gi]["startMs"]), t(ws[ei]["endMs"])
        luecke = g0 - hook_ende
        print(f"Begrüßung: {g0:.2f}–{g1:.2f} s ({g1 - g0:.1f} s), Lücke nach dem Hook {luecke:.1f} s")
        if luecke > 1.2:
            befunde.append(("HINWEIS", f"{luecke:.1f} s Lücke zwischen Hook und Begrüßung – Figur-Reaktion dort oder kürzen"))
        if g1 - g0 > 2.5:
            befunde.append(("HINWEIS", f"Begrüßung dauert {g1 - g0:.1f} s – unter 2 s halten"))
        if ei + 1 < len(ws):
            weiter = t(ws[ei + 1]["startMs"]) - g1
            if weiter > 1.5:
                befunde.append(("HINWEIS", f"nach der Begrüßung {weiter:.1f} s ohne Stimme – Intro-Animation zu lang?"))
    return hook_ende


def video_pruefen(pfad, hook_ende, befunde):
    sys.path.insert(0, str(Path(__file__).parent))
    import numpy as np
    from bewegung import KLEIN, SCHWELLE, frames, probe

    w, h, fps = probe(pfad)
    bis = max(hook_ende or 0, 3.0)
    f = frames(pfad, w, h, KLEIN, 0, bis, True).astype(np.int16)
    if len(f) < 3:
        befunde.append(("FEHLER", "Video zu kurz zum Prüfen"))
        return
    hell0 = f[0].mean()
    if hell0 < 12:
        befunde.append(("FEHLER", f"Frame 1 ist fast schwarz (Helligkeit {hell0:.0f}) – ab dem ersten Bild die Sache zeigen"))
    # wie bewegung.py: bewegte Fläche über 1/6 s (macht langsame Kamerafahrten sichtbar)
    L = max(1, int(round(fps / 6)))
    f5 = (np.abs(f[L:] - f[:-L]) > SCHWELLE).mean(axis=(1, 2)) * 100
    erste = f5[: max(1, int(fps * 0.5))].mean()
    print(f"Video: {w}×{h}, {fps:.0f} fps, Bewegung in der ersten 0,5 s: {erste:.1f} % der Fläche")
    if erste < 1.5:
        befunde.append(("FEHLER", "in der ersten 0,5 s bewegt sich fast nichts – ab Frame 1 Bewegung"))
    # Stillstand im Hook: strenger als bewegung.py (dort 2 s) – im Hook zählt jede Sekunde
    k = max(1, int(fps // 2))
    glatt = np.array([np.median(f5[max(0, i - k):i + k + 1]) for i in range(len(f5))])
    n = int(fps * 1.2)
    lauf = 0
    for i, g in enumerate(glatt):
        lauf = lauf + 1 if g < 1.5 else 0
        if lauf == n:
            befunde.append(("FEHLER", f"Stillstand im Hook ab {(i - n + 1 + L) / fps:.1f} s (über 1,2 s kaum Bewegung)"))
            break


def varianten_wettbewerb(pfad, grenze):
    """Bewertet Hook-Varianten nach festen Regeln: 10 Punkte, je FEHLER −3, je HINWEIS −1."""
    roh = Path(pfad).read_text(encoding="utf-8")
    var = [v.strip() for v in re.split(r"\n\s*\n", roh) if v.strip() and not v.strip().startswith("#")]
    if len(var) < 5:
        print(f"HINWEIS  nur {len(var)} Varianten – mindestens 5 schreiben, sonst entscheidet der Zufall")
    ergebnis = []
    for v in var:
        b = []
        import io, contextlib
        with contextlib.redirect_stdout(io.StringIO()):
            text_pruefen(v, "Willkommen beim Strichermittler.", grenze, b, False)
        schablone_pruefen(v, b)
        punkte = 10 - 3 * sum(s == "FEHLER" for s, _ in b) - sum(s == "HINWEIS" for s, _ in b)
        ergebnis.append((punkte, len(woerter(v)), v, b))
    fehler = lambda e: sum(s == "FEHLER" for s, _ in e[3])
    ergebnis.sort(key=lambda e: (-e[0], fehler(e), e[1]))
    for i, (p, n, v, b) in enumerate(ergebnis, 1):
        print(f"{i}. {p:3d} Punkte · {n} Wörter ≈ {n / TEMPO:.1f} s\n   „{v}“")
        for st, t in b:
            print(f"     {st}: {t}")
    print("\nGewinner (bei Gleichstand: weniger Fehler, dann kürzer):", f"„{ergebnis[0][2]}“" if ergebnis else "–")
    if not ergebnis or ergebnis[0][0] < 8:
        print("Keine Variante erreicht 8 Punkte → neue Varianten schreiben, nicht die beste schlechte nehmen.")
        sys.exit(1)
    sys.exit(0)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sprechtext", nargs="?")
    ap.add_argument("--varianten", help="Datei mit Hook-Varianten (durch Leerzeilen getrennt)")
    ap.add_argument("--short", action="store_true", help="Short aus langem Video: Einstieg darf nicht an einen Satz davor anschließen")
    ap.add_argument("--untertitel")
    ap.add_argument("--video")
    ap.add_argument("--lang", action="store_true", help="langes Video: Titelfrage bis 10 s, Einstieg danach frei")
    a = ap.parse_args()

    if a.video:
        try:
            import numpy  # noqa: F401
        except ImportError:  # Videoprüfung braucht NumPy/Pillow aus der Screenshot-Umgebung
            import os
            py = Path(__file__).resolve().parent / "screenshots" / ".venv" / "bin" / "python"
            os.execv(py, [str(py), "-I", *sys.argv])
    grenze = 10.0 if a.lang else 7.0
    if a.varianten:
        varianten_wettbewerb(a.varianten, grenze)
    if not a.sprechtext:
        ap.error("Sprechtext fehlt")
    bl = bloecke(Path(a.sprechtext).read_text(encoding="utf-8"))
    if not bl:
        sys.exit("Sprechtext ist leer")
    befunde = []
    n = text_pruefen(bl[0], bl[1] if len(bl) > 1 else None, grenze, befunde, bool(a.untertitel), a.lang)
    if not a.short:
        schablone_pruefen(bl[0], befunde, a.sprechtext)
    if a.short and bl[0].lower().startswith(SATZ_ANSCHLUSS):
        befunde.append(("FEHLER", "Short beginnt mitten im Gedanken („Und/Aber/Das …“) – Stück davor mitnehmen oder eigenen Hook-Satz vertonen"))
    hook_ende = None
    if a.untertitel:
        hook_ende = wortzeiten_pruefen(a.untertitel, n, grenze, befunde)
    if a.video:
        video_pruefen(a.video, hook_ende, befunde)

    print()
    for stufe, text in befunde:
        print(f"{stufe:8s} {text}")
    fehler = sum(1 for s, _ in befunde if s == "FEHLER")
    print(f"\n{fehler} Fehler, {len(befunde) - fehler} Hinweise")
    sys.exit(1 if fehler else 0)


if __name__ == "__main__":
    main()
