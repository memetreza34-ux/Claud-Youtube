"""Nach Homebrew-Updates fehlt dem neuen python3 oft Pillow/NumPy/Whisper.
`brauche("PIL")` startet das Skript dann mit einem älteren Python neu, das die Module hat."""
import os
import shutil
import subprocess
import sys

KANDIDATEN = ("python3.14", "python3.13", "python3.12")


def brauche(*module):
    try:
        for m in module:
            __import__(m)
        return
    except ImportError:
        pass
    if os.environ.get("PYUMGEBUNG_NEU"):
        return
    test = "; ".join(f"import {m}" for m in module)
    for py in KANDIDATEN:
        pfad = shutil.which(py) or (f"/opt/homebrew/bin/{py}" if os.path.exists(f"/opt/homebrew/bin/{py}") else None)
        if pfad and subprocess.run([pfad, "-c", test], capture_output=True).returncode == 0:
            os.environ["PYUMGEBUNG_NEU"] = "1"
            os.execv(pfad, [pfad, *sys.argv])
