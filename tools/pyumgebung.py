"""Nach Homebrew-Updates fehlt dem neuen python3 oft Pillow/NumPy/Whisper.
`brauche("PIL")` startet das Skript dann mit einem anderen Python neu, das die Module hat.
Gibt es keins, endet das Programm mit Exit 2 (NICHT_GEPRUEFT) statt mit einem Import-Absturz (Exit 1)."""
import os
import shutil
import subprocess
import sys
from pathlib import Path

KANDIDATEN = ("python3.14", "python3.13", "python3.12")
SCREENSHOT_PY = Path(__file__).resolve().parent / "screenshots" / ".venv" / "bin" / "python"


def finde_python(*module):
    """Pfad eines Pythons, das alle Module hat, sonst None."""
    test = "; ".join(f"import {m}" for m in module)
    wege = [shutil.which(py) or f"/opt/homebrew/bin/{py}" for py in KANDIDATEN]
    for pfad in [*wege, str(SCREENSHOT_PY), "/usr/bin/python3"]:
        if os.path.exists(pfad) and subprocess.run([pfad, "-c", test], capture_output=True).returncode == 0:
            return pfad
    return None


def brauche(*module):
    # sofort wieder entfernen: sonst erben Unterprozesse die Marke und suchen selbst nicht mehr
    neu_gestartet = os.environ.pop("PYUMGEBUNG_NEU", None)
    try:
        for m in module:
            __import__(m)
        return
    except ImportError:
        pass
    pfad = None if neu_gestartet else finde_python(*module)
    if pfad:
        os.environ["PYUMGEBUNG_NEU"] = "1"
        os.execv(pfad, [pfad, *sys.argv])
    name = Path(sys.argv[0]).stem
    print(f"ERGEBNIS {name}: NICHT_GEPRUEFT – kein Python mit {', '.join(module)} gefunden", flush=True)
    sys.exit(2)
