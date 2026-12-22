"""Sprechpausen kürzen und Wortzeiten für Remotion-Untertitel holen.

  python3 pausen_und_untertitel.py QUELLE.wav ZIEL.wav ZIEL.json ARBEITSORDNER

1. Sucht Pausen über 0,45 s (ffmpeg silencedetect, -40 dB) und kürzt jede auf etwa 0,35 s.
2. Lässt Whisper (small, Deutsch) über den gekürzten Ton laufen.
3. Schreibt die Wortzeiten als Remotion-Captions: {text, startMs, endMs, timestampMs, confidence}.

Danach die JSON-Datei kurz gegenlesen: Whisper verschreibt manchmal Namen und Zahlen.
Braucht ffmpeg und das whisper-Programm (z. B. über Homebrew).
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from pruefergebnis import NichtGeprueft, atomar_schreiben, wortliste_pruefen  # noqa: E402

quelle, ziel_wav, ziel_json, arbeits = sys.argv[1:5]
# Erst wenn Ton UND Wortzeiten stimmen, werden die alten Dateien ersetzt – nie nur eine von beiden
neu_wav = os.path.join(os.path.dirname(os.path.abspath(ziel_wav)), f"_neu-{os.path.basename(ziel_wav)}")
os.makedirs(arbeits, exist_ok=True)

aus = subprocess.run(
    ["ffmpeg", "-hide_banner", "-nostats", "-i", quelle, "-af", "silencedetect=n=-40dB:d=0.45", "-f", "null", "-"],
    capture_output=True,
    text=True,
).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", aus)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", aus)]
h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", aus).groups()
dauer = 3600 * int(h) + 60 * int(m) + float(s)

schnitte = []
for i, a in enumerate(starts):
    e = ends[i] if i < len(ends) else dauer
    if a < 0.05:  # Stille am Anfang fast ganz weg
        schnitte.append((0.0, max(0.0, e - 0.05)))
    elif e >= dauer - 0.01:  # Stille am Ende auf 0,4 s
        schnitte.append((a + 0.4, e))
    else:  # Pause in der Mitte auf etwa 0,35 s
        schnitte.append((a + 0.17, e - 0.18))

if schnitte:
    ausdruck = "+".join(f"between(t,{a:.3f},{b:.3f})" for a, b in schnitte)
    filter_ = f"aselect='not({ausdruck})',asetpts=N/SR/TB"
else:
    filter_ = "anull"
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", quelle, "-af", filter_, neu_wav], check=True)
print("Pausen gekürzt:", len(schnitte), "· gespart:", round(sum(b - a for a, b in schnitte), 2), "s")

def whisper_aufruf():
    """Whisper-Befehl, der wirklich läuft: nach Python-Updates fehlt das Modul oft im neuen python3."""
    import shutil
    for py in ("python3", "python3.14", "python3.13", "python3.12"):
        pfad = shutil.which(py) or (f"/opt/homebrew/bin/{py}" if os.path.exists(f"/opt/homebrew/bin/{py}") else None)
        if pfad and subprocess.run([pfad, "-c", "import whisper"], capture_output=True).returncode == 0:
            return [pfad, "-m", "whisper"]
    return ["whisper"]


whisper_befehl = [
    *whisper_aufruf(), neu_wav, "--model", "small", "--language", "de", "--word_timestamps", "True",
    "--output_format", "json", "--output_dir", arbeits, "--fp16", "False", "--verbose", "False",
]
modellordner = "/Volumes/T7/strichermittler-modelle/whisper"
if os.path.isfile(os.path.join(modellordner, "small.pt")):
    whisper_befehl.extend(["--model_dir", modellordner])

subprocess.run(
    whisper_befehl,
    check=True,
    capture_output=True,
)
daten = json.load(open(os.path.join(arbeits, os.path.splitext(os.path.basename(neu_wav))[0] + ".json")))
woerter = [w for seg in daten["segments"] for w in seg.get("words", [])]
caps = [
    {
        "text": w["word"],
        "startMs": round(w["start"] * 1000),
        "endMs": round(w["end"] * 1000),
        "timestampMs": round(w["start"] * 1000),
        "confidence": None,
    }
    for w in woerter
]
try:
    wortliste_pruefen(caps, "Whisper-Abschrift")
except NichtGeprueft as ex:
    roh = os.path.join(arbeits, "untertitel-verworfen.json")
    atomar_schreiben(roh, json.dumps(caps, ensure_ascii=False))
    os.remove(neu_wav)
    print(f"Nichts ersetzt: {ex}\nAbschrift zum Ansehen: {roh}", file=sys.stderr)
    sys.exit(2)
atomar_schreiben(ziel_json, json.dumps(caps, ensure_ascii=False))
os.replace(neu_wav, ziel_wav)
for i, c in enumerate(caps):
    print(f"{i:3d} {c['startMs'] / 1000:6.2f} {c['text']}")
neu = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ziel_wav], capture_output=True, text=True)
print("Dauer:", round(float(neu.stdout.strip()), 2), "s")
