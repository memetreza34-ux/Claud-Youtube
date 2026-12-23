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

Erst prüfen, dann schneiden: Bei FEHLER oder NICHT_GEPRUEFT startet ffmpeg nicht, und der Zielordner bleibt, wie er war.
Geschnitten wird in einem Arbeitsordner daneben. Die drei Dateien werden erst am Ende ersetzt, alle oder keine.

FEHLER   Schnitt sicher mitten im Satz oder im Wort. Fehlt nur ein Satzzeichen der Abschrift, dort ergänzen.
HINWEIS  Satzende nicht sicher erkennbar (Zahl mit Punkt, Abkürzung, „…“, wörtliche Rede) oder Bezug fraglich: anhören.
Nicht erkennbar: ob ein ganzer Satz ohne das lange Video verständlich ist, und ob ein Satzzeichen der Abschrift stimmt.
"""
import json
import math
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from hook import MITTEN_IM_GEDANKEN, RICHTWERT, UNKLARER_BEZUG, anschluss_pruefen  # noqa: E402
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren, wortliste_lesen, wortliste_pruefen  # noqa: E402

DATEIEN = ("audio.wav", "untertitel.json", "stuecke.json")  # gehören zusammen: ein Ton, seine Wörter, seine Karte
WEICH = 0.025  # Ein- und Ausblenden je Stück: so viel von einem Nachbarwort ist kaum zu hören
ZU_KURZ = 0.05  # so weit darf ein Stück hinter das Tonende greifen, es wird dann dort beendet
ABWEICHUNG = 0.005  # so viel darf der fertige Ton von den Zeitdaten abweichen, insgesamt (weit unter einem Bild)
ANGESCHNITTEN = 0.08  # ab hier ist ein halbes Wort sicher zu hören (gesetzter Wert, wie die Toleranz in im_stueck)
MONATE = "januar februar märz april mai juni juli august september oktober november dezember".split()
VOR_NAMEN = "dr prof hr fr nr st bzw ca vgl z z.b d.h".split()  # danach geht der Satz immer weiter
KURZ = "usw etc mio mrd abs art str co inkl evtl ggf u.a a.d".split()  # können auch am Satzende stehen


def satzende(worte, i):
    """Endet nach Wort i ein Satz? -> „ja“, „nein“ oder „unklar“ (Satzzeichen mehrdeutig, muss jemand anhören)."""
    roh = worte[i]["text"].strip()
    text = roh.rstrip("“”\"’'‘)»«")
    danach = worte[i + 1]["text"].strip().lstrip("„“\"»«‚'(") if i + 1 < len(worte) else ""
    if not text.endswith((".", "!", "?", "…")):
        return "nein"
    if text.endswith(("…", "..")):
        return "unklar"
    if (roh != text or text[-1] in "!?") and danach[:1].islower():  # „Zahl nicht!“ sagt er
        return "unklar"
    if text.endswith("."):
        kurz = text[:-1].lower().lstrip("„“\"»«‚'(")
        if re.search(r"\d$", kurz):  # „29. November“, „1. 000“, aber auch „Es waren 41. Eine …“
            return "nein" if danach[:1].isdigit() or danach.lower().strip(".,;:!?") in MONATE else "unklar" if danach else "ja"
        if kurz in VOR_NAMEN:
            return "nein"
        if kurz in KURZ or len(kurz) == 1:
            return "unklar" if danach else "ja"
    return "ja"


def schnitte_pruefen(worte, stuecke):
    """Liegt jeder Schnitt zwischen zwei Wörtern und an einer Satzgrenze? Maßgeblich ist das lange Video, nicht das einzelne Wort:
    „dm“ oder „und“ dürfen einen Satz beginnen, „Anrufer“ kann trotz Großbuchstabe mitten im Satz stehen."""
    worte = [w for w in worte if w["text"].strip()]
    if not any(re.search(r"[.!?…]", w["text"]) for w in worte):
        raise NichtGeprueft("Wortliste hat keine Satzzeichen, Satzgrenzen sind nicht prüfbar – erst in untertitel.json ergänzen")
    # Whisper trennt „E-Mail“ in „ E“ und „-Mail“: ohne Leerzeichen davor geht das Wort weiter
    mit_leerzeichen = sum(w["text"].startswith(" ") for w in worte) > len(worte) / 2
    befunde, versatz, vorher = [], 0.0, None
    dazu = lambda stufe, text: befunde.append((stufe, text))
    for a, b in stuecke:
        ende = versatz + b - a
        drin = [i for i, w in enumerate(worte) if im_stueck(w, a, b)]
        start_ok = ende_ok = True
        for i, w in enumerate(worte):
            s0, s1, name = w["startMs"] / 1000, w["endMs"] / 1000, w["text"].strip()
            hoerbar = min(b, s1) - max(a, s0)
            if i in drin or hoerbar <= WEICH:
                continue
            stufe = "FEHLER" if hoerbar > ANGESCHNITTEN else "HINWEIS"
            if s0 < a:
                dazu(stufe, f"Stück ab {a:g} s beginnt im Wort „{name}“ ({s0:g}–{s1:g} s), {hoerbar * 1000:.0f} ms sind noch zu hören, im Untertitel fehlt es")
                start_ok = start_ok and stufe == "HINWEIS"
            else:
                dazu(stufe, f"Stück bis {b:g} s endet im Wort „{name}“ ({s0:g}–{s1:g} s), {hoerbar * 1000:.0f} ms sind schon zu hören, im Untertitel fehlt es")
                ende_ok = ende_ok and stufe == "HINWEIS"
        if not drin:
            if start_ok and ende_ok:
                dazu("HINWEIS", f"Stück {a:g}-{b:g} s enthält kein ganzes Wort – Pause gewollt?")
        else:
            erstes, letztes = drin[0], drin[-1]
            wort_a, wort_b = worte[erstes]["text"].strip(), worte[letztes]["text"].strip()
            if start_ok and erstes:
                if mit_leerzeichen and not worte[erstes]["text"].startswith(" "):
                    dazu("FEHLER", f"Stück ab {a:g} s beginnt mitten im Wort („{worte[erstes - 1]['text'].strip()}{wort_a}“)")
                elif (g := satzende(worte, erstes - 1)) == "nein":
                    dazu("FEHLER", f"Stück ab {a:g} s beginnt mitten im Satz („{wort_a} …“, im Short bei {versatz:.1f} s)")
                elif g == "unklar":
                    dazu("HINWEIS", f"Stück ab {a:g} s: Endet mit „{worte[erstes - 1]['text'].strip()}“ davor wirklich ein Satz? Anhören")
            if ende_ok:
                if mit_leerzeichen and letztes + 1 < len(worte) and not worte[letztes + 1]["text"].startswith(" "):
                    dazu("FEHLER", f"Stück bis {b:g} s bricht mitten im Wort ab („{wort_b}{worte[letztes + 1]['text'].strip()}“)")
                elif (g := satzende(worte, letztes)) == "nein":
                    dazu("FEHLER", f"Stück bis {b:g} s bricht mitten im Satz ab („… {wort_b}“, im Short bei {ende:.1f} s)")
                elif g == "unklar":
                    dazu("HINWEIS", f"Stück bis {b:g} s: Endet mit „{wort_b}“ wirklich ein Satz? Anhören")
            if vorher is not None and abs(a - vorher) > ANGESCHNITTEN and wort_a.lower().strip(",.:;!?„“\"") in {*MITTEN_IM_GEDANKEN, *UNKLARER_BEZUG}:
                dazu("HINWEIS", f"Stück ab {a:g} s beginnt nach einem Sprung mit „{wort_a}“ – stimmt der Bezug zum Stück davor noch?")
        versatz, vorher = ende, b
    return befunde


def im_stueck(w, a, b):
    s0, s1 = w["startMs"] / 1000, w["endMs"] / 1000
    return a - 0.02 <= s0 < b and s1 <= b + 0.08 and s1 >= a  # Wörter außerhalb ergäben Ende vor Anfang


def worte_umrechnen(worte, stuecke):
    """-> (Wortliste des Shorts, Karte [[von, bis, start_im_short], …], Länge)"""
    neu, karte, start = [], [], 0.0
    for a, b in stuecke:
        karte.append([a, b, round(start, 3)])
        for w in worte:
            if im_stueck(w, a, b):
                s0, s1 = w["startMs"] / 1000, w["endMs"] / 1000
                von, bis, versatz = max(s0, a), min(s1, b), start - a
                zeiten = {"startMs": von, "endMs": bis}
                if isinstance(w.get("timestampMs"), (int, float)):  # freiwilliges Feld, auch null ist erlaubt
                    zeiten["timestampMs"] = min(max(w["timestampMs"] / 1000, von), bis)
                neu.append({**w, **{k: round((t + versatz) * 1000) for k, t in zeiten.items()}})
        start += b - a
    return neu, karte, start


def eingaben_pruefen(quelle, ziel, stuecke):
    """Alles, was sich ohne ffmpeg feststellen lässt. Schreibt nichts. -> Stücke, die sicher im Ton liegen"""
    if quelle.resolve() == ziel.resolve():
        raise NichtGeprueft("Quelle und Ziel sind derselbe Ordner, das lange Video würde überschrieben")
    if ziel.exists() and not ziel.is_dir():
        raise NichtGeprueft(f"{ziel} ist kein Ordner")
    if falsch := [n for n in DATEIEN if (ziel / n).is_dir()]:
        raise NichtGeprueft(f"{ziel}: {', '.join(falsch)} ist ein Ordner")
    try:
        with wave.open(str(quelle / "audio.wav"), "rb") as w:
            laenge = w.getnframes() / w.getframerate()
    except (OSError, EOFError, wave.Error, ZeroDivisionError) as ex:
        raise NichtGeprueft(f"{quelle / 'audio.wav'} nicht lesbar: {ex}") from None
    if zu_lang := [f"{a:g}-{b:g}" for a, b in stuecke if b > laenge + ZU_KURZ]:
        raise NichtGeprueft(f"Stück hinter dem Ende des Tons ({laenge:.2f} s): {', '.join(zu_lang)}")
    if not shutil.which("ffmpeg"):
        raise NichtGeprueft("ffmpeg fehlt")
    # Hinter dem Tonende liefert ffmpeg weniger als bestellt, dann verrutschen alle späteren Wörter und Bilder.
    # Ganze Millisekunden, damit Zeitdaten und Schnitt dieselbe Zahl benutzen
    im_ton = [(round(a, 3), min(round(b, 3), math.floor(laenge * 1000) / 1000)) for a, b in stuecke]
    if leer := [f"{a:g}-{b:g}" for a, b in im_ton if a >= b]:
        raise NichtGeprueft(f"Stück ohne Länge: {', '.join(leer)}")
    return im_ton


def dauer_pruefen(pfad, soll, was):
    try:
        with wave.open(str(pfad), "rb") as w:
            ist = w.getnframes() / w.getframerate()
    except (OSError, EOFError, wave.Error, ZeroDivisionError) as ex:
        raise NichtGeprueft(f"ffmpeg lieferte keinen Ton ({was}: {ex})") from None
    if abs(ist - soll) > ABWEICHUNG:
        raise NichtGeprueft(f"{was} dauert {ist:.3f} s statt {soll:.3f} s, Untertitel und Bilder würden verrutschen. Nichts ersetzt")


def schneiden(ton, stuecke, arbeit):
    """Jedes Stück ausschneiden, kurz ein-/ausblenden, aneinanderhängen -> arbeit/neu/audio.wav"""
    zeilen = []
    for i, (a, b) in enumerate(stuecke):
        d, teil = b - a, arbeit / f"_teil{i}.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", str(ton),
             "-af", f"afade=t=in:d={WEICH},afade=t=out:st={max(0, d - WEICH):.3f}:d={WEICH}", "-ar", "48000", "-ac", "1", str(teil)],
            check=True,
        )
        dauer_pruefen(teil, d, f"Stück {a:g}-{b:g}")
        zeilen.append(f"file '{teil.name}'\n")  # Name genügt (liegt neben der Liste), so stört kein Apostroph im Pfad
    liste = arbeit / "_liste.txt"
    liste.write_text("".join(zeilen), encoding="utf-8")
    neu = arbeit / "neu" / "audio.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(liste), "-c", "copy", str(neu)], check=True)
    dauer_pruefen(neu, sum(b - a for a, b in stuecke), "Der fertige Ton")


def ersetzen(arbeit, ziel):
    """Alle drei Dateien tauschen. Scheitert eine, kommen die alten zurück."""
    ziel_neu, alt = not ziel.exists(), arbeit / "alt"
    alt.mkdir()
    for n in DATEIEN:
        if (ziel / n).exists():
            shutil.copy2(ziel / n, alt / n)
    try:
        ziel.mkdir(exist_ok=True)
        for n in DATEIEN:
            (arbeit / "neu" / n).replace(ziel / n)
    except BaseException as ex:
        try:
            for n in DATEIEN:
                if (alt / n).exists():
                    shutil.copy2(alt / n, arbeit / n)  # „alt“ bleibt vollständig, falls auch das Zurücklegen scheitert
                    (arbeit / n).replace(ziel / n)
                else:
                    (ziel / n).unlink(missing_ok=True)
            if ziel_neu and ziel.exists():
                ziel.rmdir()
        except OSError as ex2:
            raise ZurueckGescheitert(f"Ersetzen und Zurücklegen gescheitert ({ex2}). Die alten Dateien liegen vollständig in {alt}") from ex
        raise


class ZurueckGescheitert(NichtGeprueft):
    """Der Arbeitsordner enthält die einzige vollständige Fassung und darf nicht aufgeräumt werden."""


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    quelle, ziel, stuecke_txt = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
    try:
        stuecke = [(float(a), float(b)) for a, b in (st.split("-") for st in stuecke_txt)]
    except ValueError:
        raise NichtGeprueft("jedes Stück als „von-bis“ in Sekunden angeben") from None
    if falsch := [f"{a}-{b}" for a, b in stuecke if not 0 <= a < b]:
        raise NichtGeprueft(f"Stück ohne Länge: {', '.join(falsch)}")

    # --- Prüfen: schreibt nichts und startet kein ffmpeg
    worte = wortliste_lesen(quelle / "untertitel.json")
    e, befunde = Ergebnis(), schnitte_pruefen(worte, stuecke)
    if not any(stufe == "FEHLER" for stufe, _ in befunde):
        stuecke = eingaben_pruefen(quelle, ziel, stuecke)
        neu, karte, laenge = worte_umrechnen(worte, stuecke)
        if not neu:
            raise NichtGeprueft("in keinem Stück liegt ein ganzes Wort")
        wortliste_pruefen(neu, "Wortliste des Shorts")
        anschluss_pruefen(neu[0]["text"], befunde)
        ende = next((w["endMs"] / 1000 for w in neu if w["text"].strip().endswith((".", "!", "?"))), None)
        if ende is None or ende > RICHTWERT[False]:
            befunde.append(("HINWEIS", f"erster Satz endet {'nie' if ende is None else f'bei {ende:.1f} s'}, Richtwert {RICHTWERT[False]:.0f} s"))
    for stufe, text in befunde:
        (e.fehler if stufe == "FEHLER" else e.hinweis)(text)
        print(f"{stufe:8s} {text}")
    if e.status == "FEHLER":
        print(f"Nichts geschnitten, {ziel} ist unverändert.")
        return e

    # --- Schneiden: neben dem Ziel, damit das Ersetzen am Ende nur ein Umbenennen ist
    signal.signal(signal.SIGTERM, lambda *_: sys.exit("abgebrochen"))  # sonst bliebe der Arbeitsordner liegen
    ziel.parent.mkdir(parents=True, exist_ok=True)
    arbeit = Path(tempfile.mkdtemp(prefix=f".{ziel.name}-", dir=ziel.parent))
    aufraeumen = True
    try:
        (arbeit / "neu").mkdir()
        schneiden(quelle / "audio.wav", stuecke, arbeit)
        (arbeit / "neu/untertitel.json").write_text(json.dumps(neu, ensure_ascii=False, indent=1), encoding="utf-8")
        (arbeit / "neu/stuecke.json").write_text(json.dumps(karte), encoding="utf-8")
        ersetzen(arbeit, ziel)
    except ZurueckGescheitert:
        aufraeumen = False
        raise
    finally:
        if aufraeumen:
            shutil.rmtree(arbeit, ignore_errors=True)
    print(f"{ziel}: {len(stuecke)} Stücke, {laenge:.1f} s, {len(neu)} Wörter")
    return e


if __name__ == "__main__":
    ausfuehren("short_aus_video", main)
