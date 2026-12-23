"""Sprechtext aufteilen, Stücke wiederverwenden und zusammensetzen – für qwen_mlx.py, ohne MLX und ohne NumPy.

Einstellungen der gewählten Variante A: Temperatur 0,6, gekürzte Pausen, Lautstärke -16 LUFS.
"""
import array
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

MAX_ZEICHEN = 160
TEMPERATUR = 0.6
STARTWERT = 42
STRAFE = 1.5  # Wiederholungsstrafe: mlx-audio hebt beim Stimmklon jeden kleineren Wert auf 1,5 an
PAUSE_SATZ, PAUSE_ABSCHNITT = 0.35, 0.6  # hörbare Pause zwischen zwei Stücken, vorhandene Stille mitgerechnet
PAUSEN_FILTER = (
    "silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.05"
    ":stop_periods=-1:stop_threshold=-40dB:stop_duration=0.3:stop_silence=0.25"
)
LAUTSTAERKE_FILTER = "loudnorm=I=-16:TP=-1.5:LRA=11"
SAMPLERATE = 24000
LEISE = round(32768 * 10 ** (-40 / 20))  # -40 dB, dieselbe Schwelle wie in den Filtern
VOR_NAMEN = "dr prof hr fr nr st bzw ca vgl z b d h u a mio mrd".split()  # danach endet meist kein Satz
PAUSE = re.compile(r"\[\s*Pause\s+(\d+(?:[.,]\d+)?)\s*\]", re.I)


# --- Text -------------------------------------------------------------------------------------------------------

def saetze(text):
    """Sätze trennen, aber nicht in „29. November“, „Dr. Weber“ oder „z. B. so“."""
    aus = []
    for teil in re.split(r"(?<=[.!?…])\s+|(?<=[.!?…][“\"’)])\s+", " ".join(text.split())):
        vorher = re.search(r"(\w+)\.$", aus[-1]) if aus else None
        if aus and (teil[:1].islower() or (vorher and (vorher[1].isdigit() or vorher[1].lower() in VOR_NAMEN))):
            aus[-1] += " " + teil
        elif teil:
            aus.append(teil)
    return aus


def buendeln(ss, grenze):
    """Aufeinanderfolgende Sätze zu möglichst wenigen, möglichst gleich langen Stücken. Ein langer Satz bleibt ganz."""
    beste = [(0, 0, [])]
    for i in range(1, len(ss) + 1):
        wege = []
        for j in range(i):
            stueck = " ".join(ss[j:i])
            if len(stueck) <= grenze or j == i - 1:
                n, summe, davor = beste[j]
                wege.append((n + 1, summe + len(stueck) ** 2, [*davor, stueck]))
        beste.append(min(wege, key=lambda w: w[:2]))
    return beste[-1][2]


def stuecke_bilden(text, grenze=MAX_ZEICHEN, pause_abschnitt=PAUSE_ABSCHNITT):
    """-> [(Text, Pause danach in s, bewusst gesetzt?)]

    „---“ trennt Abschnitte. Freiwillig: Ein Zeilenumbruch hält Zusammengehöriges in einem eigenen Stück,
    [Pause 0,9] setzt eine Pause von 0,9 s. Beides trennt auch die Satzmelodie, darum nur zwischen Sätzen."""
    aus = []
    for abschnitt in re.split(r"^\s*---\s*$", text, flags=re.M):
        vorher = len(aus)
        for zeile in abschnitt.splitlines():
            if zeile.lstrip().startswith("#"):
                continue
            teile = PAUSE.split(zeile)  # Text, Dauer, Text, Dauer, …, Text
            for k in range(0, len(teile), 2):
                aus += [(s, PAUSE_SATZ, False) for s in buendeln(saetze(teile[k]), grenze)]
                if k + 1 < len(teile) and aus:
                    aus[-1] = (aus[-1][0], float(teile[k + 1].replace(",", ".")), True)
        if len(aus) > vorher and not aus[-1][2]:
            aus[-1] = (aus[-1][0], pause_abschnitt, True)
    if not aus:
        raise SystemExit("Der Sprechtext ist leer.")
    aus[-1] = (aus[-1][0], 0.0, False)
    return aus


def aussprache_lesen(pfad):
    """„QR-Code = Kuh-Er-Code“ je Zeile -> [(geschrieben, gesprochen)]"""
    aus = []
    for nr, z in enumerate(Path(pfad).read_text(encoding="utf-8").splitlines(), 1):
        if z.strip() and not z.lstrip().startswith("#"):
            links, trenner, rechts = (t.strip() for t in z.partition("="))
            if not (links and trenner and rechts):
                raise SystemExit(f"{pfad}, Zeile {nr}: erwartet „geschrieben = gesprochen“")
            aus.append((links, rechts))
    return aus


def aussprechen(text, liste):
    """Nur für die Stimme. Skript und Untertitel behalten die richtige Schreibweise."""
    for links, rechts in liste:
        text = re.sub(rf"(?<![\w-]){re.escape(links)}(?!\w)", lambda _: rechts, text)
    return text


# --- Dateien, die zusammengehören -----------------------------------------------------------------------------------

class ZurueckGescheitert(RuntimeError):
    """Tauschen und Zurücklegen gescheitert. Die Meldung nennt den Ordner mit dem vollständigen alten Satz."""


def gemeinsam_ersetzen(paare):
    """[(neue Datei, Ziel), …] alle tauschen oder keine; None statt einer neuen Datei entfernt das Ziel.

    Jede neue Datei liegt schon fertig auf demselben Laufwerk wie ihr Ziel. Scheitert ein Tausch, kommen die alten
    zurück. Gegen Stromausfall oder hartes Beenden mitten im Tausch schützt das nicht."""
    sicher = Path(tempfile.mkdtemp(prefix=".alter-stand-", dir=paare[0][1].parent))
    behalten = False
    try:
        for _, ziel in paare:
            if ziel.exists():
                shutil.copy2(ziel, sicher / ziel.name)
        try:
            for neu, ziel in paare:
                os.replace(neu, ziel) if neu else ziel.unlink(missing_ok=True)
        except BaseException as ex:
            try:
                for _, ziel in paare:
                    alt, zurueck = sicher / ziel.name, ziel.with_name(f"{sicher.name}-{ziel.name}")
                    if alt.exists():
                        shutil.copy2(alt, zurueck)  # der gesicherte Satz bleibt vollständig, falls das hier auch scheitert
                        os.replace(zurueck, ziel)
                    else:
                        ziel.unlink(missing_ok=True)
            except BaseException as ex2:
                behalten = True
                zurueck.unlink(missing_ok=True)
                raise ZurueckGescheitert(f"Ersetzen und Zurücklegen gescheitert ({ex2}). Die alten Dateien liegen vollständig in {sicher}") from ex
            raise
    finally:
        if not behalten:
            shutil.rmtree(sicher, ignore_errors=True)


# --- Wiederverwenden: Der Dateiname ist der Fingerabdruck von allem, was den Klang bestimmt --------------------------

def pruefsumme(pfad):
    return hashlib.sha256(Path(pfad).read_bytes()).hexdigest()


def schluessel(text, angaben):
    return hashlib.sha256(json.dumps({**angaben, "text": text}, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:20]


def wav_lesen(pfad):
    """-> Samples (16 Bit, mono). ValueError, wenn die Aufnahme nicht zu gebrauchen ist."""
    try:
        with wave.open(str(pfad), "rb") as w:
            art, n = (w.getnchannels(), w.getsampwidth(), w.getframerate()), w.getnframes()
            daten = array.array("h", w.readframes(n)) if art == (1, 2, SAMPLERATE) else None
    except (OSError, EOFError, wave.Error, ValueError) as ex:
        raise ValueError(f"nicht lesbar ({ex})") from None
    if daten is None:
        raise ValueError(f"falsches Format {art}")
    if sys.byteorder == "big":
        daten.byteswap()
    if len(daten) != n or n < SAMPLERATE // 10:
        raise ValueError("abgeschnitten oder leer")
    if max(max(daten), -min(daten)) < 33:
        raise ValueError("nur Stille")
    return daten


def wav_schreiben(pfad, daten):
    if sys.byteorder == "big":
        daten = array.array("h", daten)
        daten.byteswap()
    with wave.open(str(pfad), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(SAMPLERATE)
        w.writeframes(daten.tobytes())


def verwendbar(pfad, text, angaben):
    """None, wenn die gespeicherte Aufnahme heil ist und genau diesen Text mit diesen Einstellungen enthält, sonst der Grund."""
    nachweis = pfad.with_suffix(".json")
    if not pfad.exists():
        return "fehlt"
    try:
        wav_lesen(pfad)
        inhalt = json.loads(nachweis.read_text(encoding="utf-8"))
        if inhalt["sha256"] != pruefsumme(pfad):
            return "nachträglich verändert"
        if {k: v for k, v in inhalt.items() if k not in ("sha256", "sekunden")} != {**angaben, "text": text} or pfad.stem != schluessel(text, angaben):
            return "Nachweis gehört zu einer anderen Aufnahme"
    except ValueError as ex:  # auch beschädigtes JSON
        return str(ex)
    except (OSError, KeyError, TypeError):
        return "ohne Nachweis"
    return None


def ablegen(pfad, klang, text, angaben):
    """Neue Aufnahme prüfen und speichern. Eine unbrauchbare alte wird umbenannt, nie gelöscht."""
    if not all(map(math.isfinite, klang)):
        raise RuntimeError(f"Fehlerhafte Aufnahme: „{text[:60]}“")
    arbeit = Path(tempfile.mkdtemp(prefix=f".{pfad.stem}-", dir=pfad.parent))
    try:
        neu, nachweis, alt = arbeit / "neu.wav", arbeit / "neu.json", arbeit / "alt.wav"
        wav_schreiben(neu, array.array("h", (max(-32768, min(32767, round(x * 32767))) for x in klang)))
        try:
            daten = wav_lesen(neu)
        except ValueError as ex:
            raise RuntimeError(f"Aufnahme {ex}: „{text[:60]}“") from None
        angaben = {"text": text, "sekunden": round(len(daten) / SAMPLERATE, 2), "sha256": pruefsumme(neu), **angaben}
        nachweis.write_text(json.dumps(angaben, ensure_ascii=False, indent=1), encoding="utf-8")
        paare = [(neu, pfad), (nachweis, pfad.with_suffix(".json"))]
        if pfad.exists():
            nr = next(i for i in range(1, 1000) if not pfad.with_name(f"{pfad.stem}-verworfen{i}.wav").exists())
            shutil.copy2(pfad, alt)
            paare.append((alt, pfad.with_name(f"{pfad.stem}-verworfen{nr}.wav")))
        gemeinsam_ersetzen(paare)
    finally:
        shutil.rmtree(arbeit, ignore_errors=True)


# --- Zusammensetzen -----------------------------------------------------------------------------------------------

def stille(daten, hinten):
    """Leise Samples am Ende bzw. Anfang."""
    n = 0
    for x in reversed(daten) if hinten else daten:
        if abs(x) > LEISE:
            break
        n += 1
    return n


def fuge(links, rechts, pause):
    """Zwei Stücke so verbinden, dass genau `pause` Sekunden Ruhe sind -> (links, Nullen, rechts, Ruhe links).

    Zu viel Stille wird in der Mitte entfernt: 0,17 s am Wort bleiben, dort kann ein leises Wortende liegen."""
    a, b, soll = stille(links, True), stille(rechts, False), round(pause * SAMPLERATE)
    bleibt = min(round(0.17 * SAMPLERATE), soll // 2)
    weg = max(0, a + b - soll)
    weg_a = min(weg, max(0, a - bleibt))
    weg_b = min(weg - weg_a, max(0, b - bleibt))
    return links[:len(links) - weg_a], max(0, soll - a - b), rechts[weg_b:], a - weg_a


def zusammensetzen(stuecke, pfade, ziel):
    """Schreibt ziel und daneben <ziel>-regie.json: wo die bewussten Pausen und die Nähte liegen."""
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise SystemExit("ffmpeg wurde nicht gefunden.")
    ruf = [ffmpeg, "-y", "-hide_banner", "-loglevel", "error", "-i"]
    ziel = Path(ziel)
    ziel.parent.mkdir(parents=True, exist_ok=True)
    arbeit = Path(tempfile.mkdtemp(prefix=f".{ziel.stem}-", dir=ziel.parent))
    try:
        teile = {}
        for pfad in dict.fromkeys(pfade):
            subprocess.run([*ruf, str(pfad), "-af", PAUSEN_FILTER, "-ar", str(SAMPLERATE), "-ac", "1", str(arbeit / "teil.wav")], check=True)
            teile[pfad] = wav_lesen(arbeit / "teil.wav")
        ganz, pausen, naehte = array.array("h"), [], []
        for i, pfad in enumerate(pfade):
            neu = teile[pfad]
            if i:
                pause, bewusst = stuecke[i - 1][1:]
                ganz, nullen, neu, ruhe = fuge(ganz, neu, pause)
                von = (len(ganz) - ruhe) / SAMPLERATE
                ganz.extend(array.array("h", bytes(2 * nullen)))
                naehte.append(round(von + pause / 2, 3))
                if bewusst:
                    pausen.append([round(von, 3), round(von + pause, 3)])
            ganz.extend(neu)
        wav_schreiben(arbeit / "ganz.wav", ganz)
        subprocess.run([*ruf, str(arbeit / "ganz.wav"), "-af", LAUTSTAERKE_FILTER, "-ar", str(SAMPLERATE), "-ac", "1", str(arbeit / "fertig.wav")], check=True)
        laenge = len(wav_lesen(arbeit / "fertig.wav"))
        if abs(laenge - len(ganz)) > 0.05 * SAMPLERATE:
            raise RuntimeError(f"Tonlänge änderte sich beim Pegeln ({len(ganz) / SAMPLERATE:.2f} → {laenge / SAMPLERATE:.2f} s), Pausen lägen falsch")
        regie = {"ton_sha256": pruefsumme(arbeit / "fertig.wav"), "bewusste_pausen": pausen, "naehte": naehte}
        (arbeit / "regie.json").write_text(json.dumps(regie), encoding="utf-8")
        gemeinsam_ersetzen([(arbeit / "fertig.wav", ziel), (arbeit / "regie.json", regie_datei(ziel))])
    finally:
        shutil.rmtree(arbeit, ignore_errors=True)


def regie_datei(wav):
    return Path(wav).with_name(f"{Path(wav).stem}-regie.json")
