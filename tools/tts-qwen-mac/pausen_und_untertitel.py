"""Sprechpausen kürzen und Wortzeiten für Remotion-Untertitel holen.

  python3 pausen_und_untertitel.py QUELLE.wav ZIEL.wav ZIEL.json ARBEITSORDNER

1. Sucht Pausen über 0,45 s (ffmpeg silencedetect, -40 dB) und kürzt jede auf etwa 0,35 s.
   Bewusste Pausen aus QUELLE-regie.json (Abschnittswechsel, [Pause 0,9]) behalten ihre Länge.
2. Lässt Whisper (small, Deutsch) über den gekürzten Ton laufen.
3. Schreibt die Wortzeiten als Remotion-Captions: {text, startMs, endMs, timestampMs, confidence}.
   confidence = wie sicher Whisper beim Wort ist (0–1), für tools/hoerliste.py.
4. Schreibt neben ZIEL.wav naehte.json: wo zwei Sprachstücke aneinanderstoßen.

Danach die JSON-Datei kurz gegenlesen: Whisper verschreibt manchmal Namen und Zahlen.
Braucht ffmpeg und das whisper-Programm (z. B. über Homebrew).
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parent.parent)]
from pruefergebnis import NichtGeprueft, atomar_schreiben, json_lesen, wortliste_pruefen  # noqa: E402
from qwen_teile import ZurueckGescheitert, gemeinsam_ersetzen, pruefsumme, regie_datei  # noqa: E402

VOR, NACH = 0.17, 0.18  # so viel Ruhe bleibt am Wort davor und danach


def stille_suchen(wav, ab):
    """-> ([(von, bis), …], Dauer)"""
    aus = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(wav), "-af", f"silencedetect=n=-40dB:d={ab}", "-f", "null", "-"],
        capture_output=True, text=True).stderr
    gefunden = re.search(r"Duration: (\d+):(\d+):([\d.]+)", aus)
    if not gefunden:
        raise NichtGeprueft(f"{wav} nicht lesbar")
    h, m, s = gefunden.groups()
    dauer = 3600 * int(h) + 60 * int(m) + float(s)
    starts = [max(0.0, float(x)) for x in re.findall(r"silence_start: (-?[\d.]+)", aus)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", aus)]
    return [(a, ends[i] if i < len(ends) else dauer) for i, a in enumerate(starts)], dauer


def regie_lesen(quelle):
    """Nachweis von qwen_mlx.py. Fehlt er (ältere oder fremde Aufnahme), gilt wie früher: alle Pausen kürzen."""
    datei = regie_datei(quelle)
    if not datei.exists():
        return {"bewusste_pausen": [], "naehte": None}
    regie = json_lesen(datei)
    if regie.get("ton_sha256") != pruefsumme(quelle):
        raise NichtGeprueft(f"{datei.name} gehört zu einem anderen Ton als {Path(quelle).name}. Neu vertonen oder die Datei weglegen")
    return regie


def schnitte_planen(stille, dauer, bewusst):
    """Welche Zeitspannen werden entfernt?"""
    schnitte = []
    for a, e in stille:
        geplant = max((b - v for v, b in bewusst if min(b, e) - max(v, a) > 0.5 * (b - v)), default=0)
        if a < 0.05:  # Stille am Anfang fast ganz weg
            schnitte.append((0.0, max(0.0, e - 0.05)))
        elif e >= dauer - 0.01:  # Stille am Ende auf 0,4 s
            schnitte.append((a + 0.4, e))
        elif geplant:
            if e - a > geplant + 0.1:
                schnitte.append((a + VOR, e - geplant + VOR))
        else:  # Pause in der Mitte auf etwa 0,35 s
            schnitte.append((a + VOR, e - NACH))
    return [(a, b) for a, b in schnitte if b > a]


def nach_schnitt(t, schnitte):
    return t - sum(min(b, t) - a for a, b in schnitte if a < t)


def pausen_kuerzen(quelle, ziel):
    """Schreibt ziel -> Nähte im neuen Ton (None: unbekannt)"""
    regie = regie_lesen(quelle)
    stille, dauer = stille_suchen(quelle, 0.45)
    schnitte = schnitte_planen(stille, dauer, regie["bewusste_pausen"])
    filter_ = "anull"
    if schnitte:
        # kleine Häppchen: sonst schneidet aselect nur auf etwa 40 ms genau
        filter_ = f"asetnsamples=n=24:p=0,aselect='not({'+'.join(f'between(t,{a:.3f},{b:.3f})' for a, b in schnitte)})',asetpts=N/SR/TB"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(quelle), "-af", filter_, str(ziel)], check=True)
    print("Pausen gekürzt:", len(schnitte), "· gespart:", round(sum(b - a for a, b in schnitte), 2), "s · bewusste behalten:", len(regie["bewusste_pausen"]))
    return None if regie["naehte"] is None else [round(nach_schnitt(t, schnitte), 3) for t in regie["naehte"]]


def an_ton_anlegen(caps, stille):
    """Whisper lässt ein Wort nach einer Pause manchmal zu früh beginnen, mitten in der Stille. Dann gilt der Tonbeginn.
    Beginnt es später als der Ton, bleibt es: Das kann auch ein Atemzug sein."""
    n = 0
    for i, c in enumerate(caps):
        for a, e in stille:
            e = round(e * 1000)
            spaeter = caps[i + 1]["startMs"] if i + 1 < len(caps) else e
            if a * 1000 < c["startMs"] < e - 50 and e < c["endMs"] and e <= spaeter:
                c["startMs"] = c["timestampMs"] = e
                n += 1
    return n


def whisper_aufruf():
    """Whisper-Befehl, der wirklich läuft: nach Python-Updates fehlt das Modul oft im neuen python3."""
    for py in ("python3", "python3.14", "python3.13", "python3.12"):
        pfad = shutil.which(py) or (f"/opt/homebrew/bin/{py}" if os.path.exists(f"/opt/homebrew/bin/{py}") else None)
        if pfad and subprocess.run([pfad, "-c", "import whisper"], capture_output=True).returncode == 0:
            return [pfad, "-m", "whisper"]
    return ["whisper"]


def abschreiben(wav, arbeits):
    befehl = [
        *whisper_aufruf(), str(wav), "--model", "small", "--language", "de", "--word_timestamps", "True",
        "--output_format", "json", "--output_dir", str(arbeits), "--fp16", "False", "--verbose", "False",
    ]
    modellordner = "/Volumes/T7/strichermittler-modelle/whisper"
    if os.path.isfile(os.path.join(modellordner, "small.pt")):
        befehl.extend(["--model_dir", modellordner])
    abschrift = Path(arbeits) / f"{Path(wav).stem}.json"
    abschrift.unlink(missing_ok=True)  # Whisper endet auch nach einem Fehler mit Exit 0, dann läge hier die vorige
    subprocess.run(befehl, check=True, capture_output=True)
    daten = json_lesen(abschrift)
    return [
        {
            "text": w["word"],
            "startMs": round(w["start"] * 1000),
            "endMs": round(w["end"] * 1000),
            "timestampMs": round(w["start"] * 1000),
            "confidence": round(w["probability"], 2) if "probability" in w else None,
        }
        for seg in daten["segments"] for w in seg.get("words", [])
    ]


def main():
    if len(sys.argv) < 5:
        sys.exit(__doc__)
    quelle, ziel_wav, ziel_json, arbeits = sys.argv[1:5]
    ziel_wav, ziel_json = Path(ziel_wav).absolute(), Path(ziel_json).absolute()
    os.makedirs(arbeits, exist_ok=True)
    # Erst wenn Ton, Wortzeiten und Nähte fertig sind, werden die alten Dateien ersetzt: alle oder keine
    arbeit = Path(tempfile.mkdtemp(prefix=f".{ziel_wav.stem}-", dir=ziel_wav.parent))
    neu_wav, neu_naehte = arbeit / f"_neu-{ziel_wav.name}", arbeit / "naehte.json"
    neu_json = ziel_json.with_name(f"{arbeit.name}-{ziel_json.name}")  # kann auf einem anderen Laufwerk liegen
    caps = None
    try:
        naehte = pausen_kuerzen(quelle, neu_wav)
        caps = abschreiben(neu_wav, arbeits)
        n = an_ton_anlegen(caps, stille_suchen(neu_wav, 0.15)[0])
        wortliste_pruefen(caps, "Whisper-Abschrift")
        neu_json.write_text(json.dumps(caps, ensure_ascii=False), encoding="utf-8")
        if naehte is not None:
            neu_naehte.write_text(json.dumps(naehte), encoding="utf-8")
        gemeinsam_ersetzen([(neu_wav, ziel_wav), (neu_json, ziel_json), (None if naehte is None else neu_naehte, ziel_wav.with_name("naehte.json"))])
    except ZurueckGescheitert as ex:
        print(ex, file=sys.stderr)
        sys.exit(2)
    except (NichtGeprueft, OSError) as ex:
        print(f"Nichts ersetzt: {ex}", file=sys.stderr)
        if caps is not None:
            roh = os.path.join(arbeits, "untertitel-verworfen.json")
            atomar_schreiben(roh, json.dumps(caps, ensure_ascii=False))
            print(f"Abschrift zum Ansehen: {roh}", file=sys.stderr)
        sys.exit(2)
    finally:
        neu_json.unlink(missing_ok=True)
        shutil.rmtree(arbeit, ignore_errors=True)
    for i, c in enumerate(caps):
        print(f"{i:3d} {c['startMs'] / 1000:6.2f} {c['text']}")
    if n:
        print(f"{n} Wortanfänge aus der Stille auf den Tonbeginn gelegt")
    print("Dauer:", round(stille_suchen(ziel_wav, 0.45)[1], 2), "s")


if __name__ == "__main__":
    main()
