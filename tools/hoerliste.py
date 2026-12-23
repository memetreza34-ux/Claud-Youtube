#!/usr/bin/env python3
"""Kurze Liste für die Hörprobe: Welche Stellen lohnt es sich, gezielt anzuhören?

  python3 tools/hoerliste.py <audio.wav> <untertitel.json> [--mix <video.mp4>] [--hoechstens 8]

Sucht auffällige Stellen: Nähte zwischen Sprachstücken (naehte.json) oder Schnitten (stuecke.json), Sätze mit
ungewöhnlichem Tempo, Wörter, bei denen Whisper unsicher war, und mit --mix Wörter, die Musik oder Klänge fast zudecken.
Gewertet wird nur im Vergleich mit dem Rest derselben Aufnahme. Das Werkzeug hört nicht: Es sagt nie „klingt gut“,
und eine kurze Liste heißt nicht, dass alles stimmt. Darum immer zuerst einmal ganz anhören.
"""
import argparse
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren, json_lesen, wortliste_lesen  # noqa: E402

if __name__ == "__main__":
    from pyumgebung import brauche
    brauche("numpy")
import numpy as np  # noqa: E402

SR = 16000
SCHRITT = SR // 100  # 10 ms
SPRACHE = "highpass=f=300:p=2,lowpass=f=4000:p=2"  # Hier liegen die Laute, die man zum Verstehen braucht; Bass stört kaum
KNAPP = 10  # dB: darunter gilt ein Wort als fast zugedeckt (gesetzter Wert, noch nicht an Hörern geprüft)


def laden(pfad, filter_="anull"):
    if not Path(pfad).exists():
        raise NichtGeprueft(f"{pfad} fehlt")
    roh = subprocess.run(["ffmpeg", "-v", "error", "-i", str(pfad), "-vn", "-af", filter_, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(roh, "<f4").astype(float)
    if len(x) < SR or np.abs(x).max() < 1e-3:
        raise NichtGeprueft(f"{pfad} enthält keinen brauchbaren Ton")
    return x


def pegel(x):
    n = len(x) // SCHRITT
    return 10 * np.log10((x[:n * SCHRITT].reshape(n, SCHRITT) ** 2).mean(1) + 1e-12)


def tonhoehe(x):
    """Mittlere Tonhöhe in Halbtönen über 100 Hz, None ohne stimmhafte Laute (Autokorrelation)"""
    lang, werte = 640, []
    fenster = np.hanning(lang)
    w = np.fft.irfft(np.abs(np.fft.rfft(fenster, 2048)) ** 2)
    for i in range(0, len(x) - lang, SCHRITT):
        s = x[i:i + lang] - x[i:i + lang].mean()
        if (s ** 2).mean() < 1e-4:
            continue
        a = np.fft.irfft(np.abs(np.fft.rfft(s * fenster, 2048)) ** 2)
        a = a / a[0] / (w / w[0] + 1e-9)
        k = SR // 260 + int(a[SR // 260:SR // 65].argmax())
        if a[k] > 0.6:
            werte.append(12 * np.log2(SR / k / 100))
    return float(np.median(werte)) if len(werte) >= 10 else None


def ausrichten(stimme, mix):
    """Versatz des Mixes gegen die Stimme in Samples. NichtGeprueft, wenn die Stimme darin nicht zu finden ist."""
    n = 1 << (len(stimme) + len(mix)).bit_length()
    k = np.fft.irfft(np.fft.rfft(mix, n) * np.conj(np.fft.rfft(stimme, n)), n)
    v = int(np.abs(k).argmax())
    if abs(k[v]) < 0.3 * np.sqrt((stimme ** 2).sum() * (mix ** 2).sum()):
        raise NichtGeprueft("Die Stimme ist im Mix nicht wiederzufinden (anderes Video, andere Tonfassung oder verändertes Tempo?)")
    return v if v < n // 2 else v - n


def abstand(stimme, mix, versatz, von, bis):
    """Wie viele dB liegt die Stimme zwischen von und bis über allem anderen im Mix? None: Stelle nicht messbar.

    Der Mix ist Stimme mal Faktor plus Rest. Den Faktor liefert die beste Anpassung; was übrig bleibt, ist Musik, Klang, Kodierung."""
    a, b = max(0, int(von * SR), -versatz), min(len(stimme), int(bis * SR), len(mix) - versatz)
    if b - a < SR // 20:
        return None
    s, m = stimme[a:b], mix[a + versatz:b + versatz]
    if not (s ** 2).sum():
        return None
    g = np.vdot(s, m) / np.vdot(s, s)
    return float(10 * np.log10(((g * s) ** 2).sum() / (((m - g * s) ** 2).sum() + 1e-12) + 1e-12))


def saetze(worte):
    aus, satz = [], []
    for w in worte:
        satz.append(w)
        if w["text"].strip().rstrip("“”\"’)").endswith((".", "!", "?", "…")):
            aus.append(satz)
            satz = []
    return aus + ([satz] if satz else [])


def umgebung(worte, t):
    """Die Worte rund um t"""
    i = min(range(len(worte)), key=lambda i: abs(worte[i]["startMs"] / 1000 - t))
    return "".join((" " if not w["text"].startswith((" ", "-", ".")) else "") + w["text"] for w in worte[max(0, i - 3):i + 4]).strip()


def naehte_finden(x, naehte, art):
    """Nähte mit Sprung in Tonhöhe oder Pegel, die größten zuerst."""
    aus = []
    for t in naehte:
        vor, nach = x[max(0, int((t - 1.7) * SR)):int(t * SR)], x[int(t * SR):int((t + 1.7) * SR)]
        if min(len(vor), len(nach)) < SR // 2:
            continue
        h1, h2 = tonhoehe(vor), tonhoehe(nach)
        laut = [p[p > -45] for p in (pegel(vor), pegel(nach))]
        dp = abs(laut[0].mean() - laut[1].mean()) if all(map(len, laut)) else 0
        dh = abs(h1 - h2) if h1 is not None and h2 is not None else 0
        if dh < 2 and dp < 3:  # so viel schwankt die Stimme auch mitten im Satz
            continue
        aus.append((dh / 4 + dp / 4, t, f"{art}: Tonhöhe springt um {dh:.1f} Halbtöne, Pegel um {dp:.1f} dB", "Klingt es wie ein Atemzug oder wie neu angesetzt?"))
    return sorted(aus, reverse=True)


def tempo_finden(x, worte):
    werte = []
    laut = pegel(x) > -40
    for s in saetze(worte):
        a, b = s[0]["startMs"] / 1000, s[-1]["endMs"] / 1000
        zeichen, sek = len(re.sub(r"\W", "", "".join(w["text"] for w in s))), laut[int(a * 100):int(b * 100)].sum() / 100
        if zeichen >= 20 and sek > 0.5 and not any(re.search(r"\d", w["text"]) for w in s):  # Ziffern werden länger gesprochen als geschrieben
            werte.append((zeichen / sek, a))
    if len(werte) < 5:
        return []
    mitte = float(np.median([v for v, _ in werte]))
    return sorted(((abs(v / mitte - 1) * 4, a, f"Tempo: Satz {abs(v / mitte - 1):.0%} {'schneller' if v > mitte else 'langsamer'} als der Rest", "Passt das zum Inhalt, oder klingt es gehetzt bzw. gedehnt?")
                   for v, a in werte if abs(v / mitte - 1) > 0.15), reverse=True)


def unsicher_finden(worte):
    return sorted(((1.2 - w["confidence"], w["startMs"] / 1000, f"Aussprache: Whisper unsicher bei „{w['text'].strip()}“ ({w['confidence']:.0%})", "Versteht man das Wort beim ersten Hören?")
                   for w in worte if isinstance(w.get("confidence"), (int, float)) and w["confidence"] < 0.5 and len(w["text"].strip()) > 3), reverse=True)


def verdeckt_finden(x, mix, worte):
    v = ausrichten(x, mix)
    aus = []
    for w in worte:
        d = abstand(x, mix, v, w["startMs"] / 1000, w["endMs"] / 1000)
        if d is not None and d < KNAPP:
            aus.append((1 + (KNAPP - d) / 10, w["startMs"] / 1000, f"Überdeckt: „{w['text'].strip()}“ {f'nur {d:.0f} dB über' if d >= 0 else f'{-d:.0f} dB unter'} Musik und Klängen", "Versteht man es auf dem Handylautsprecher?"))
    return sorted(aus, reverse=True)


def auswaehlen(gruppen, hoechstens):
    """Reihum aus jeder Gruppe die auffälligste Stelle, damit eine Art die anderen nicht verdrängt. Nahe Stellen zusammenlegen."""
    aus = []
    gruppen = [list(g) for g in gruppen]
    while any(gruppen) and len(aus) < hoechstens:
        for g in gruppen:
            if g and len(aus) < hoechstens:
                _, t, grund, frage = g.pop(0)
                nah = next((p for p in aus if abs(p[0] - t) < 1), None)
                if nah:
                    nah[1].append(grund)
                else:
                    aus.append((t, [grund], frage))
    return sorted(aus, key=lambda p: p[0])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio", type=Path, help="reine Stimme")
    ap.add_argument("untertitel")
    ap.add_argument("--mix", help="fertiges Video oder fertiger Ton")
    ap.add_argument("--hoechstens", type=int, default=8)
    a = ap.parse_args()
    e = Ergebnis()
    worte, x = wortliste_lesen(a.untertitel), laden(a.audio)
    fehlt, naehte, art = [], [], "Naht"
    if (d := a.audio.with_name("naehte.json")).exists():
        naehte = json_lesen(d)
    elif (d := a.audio.with_name("stuecke.json")).exists():
        naehte, art = [s[2] for s in json_lesen(d)[1:]], "Schnitt"
    else:
        fehlt.append("Nähte (naehte.json fehlt, ältere Aufnahme)")
    if all(w.get("confidence") is None for w in worte):
        fehlt.append("unsichere Wörter (Wortliste ohne Whisper-Werte, ältere Aufnahme)")
    if not a.mix:
        fehlt.append("Überdeckung durch Musik (--mix fehlt)")
    gruppen = [verdeckt_finden(laden(a.audio, SPRACHE), laden(a.mix, SPRACHE), worte) if a.mix else [], naehte_finden(x, naehte, art), unsicher_finden(worte), tempo_finden(x, worte)]
    liste = auswaehlen(gruppen, a.hoechstens)
    print("1. Einmal ganz anhören, ohne aufs Bild zu achten: Wo klingt es abgelesen? Wo verliert man den Faden? Trifft die wichtigste Stelle?")
    print(f"2. Dann diese {len(liste)} Stellen, jeweils 2 s davor anfangen:" if liste else "2. Keine Stelle fällt messbar auf. Das ganze Anhören ersetzt das nicht.")
    for t, gruende, frage in liste:
        m, s = divmod(t, 60)
        print(f"  {int(m)}:{s:04.1f}  „… {umgebung(worte, t)} …“\n          {' + '.join(gruende)}\n          → {frage}")
        e.hinweis(f"anhören: {' + '.join(gruende)}", t)
    if fehlt:
        print("Nicht gesucht: " + "; ".join(fehlt))
    print("Ob es gut klingt, entscheidet nur das Ohr.")
    if not liste:
        e.hinweis("keine Stelle fällt messbar auf, ganz anhören bleibt nötig")
    return e


if __name__ == "__main__":
    ausfuehren("hoerliste", main)
