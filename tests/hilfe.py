"""Gemeinsames für die Tests: Wegwerf-Ordner, Werkzeuge starten, gefälschte Programme (kein Rendern, kein Netz)."""
import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile
import unittest
import wave
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
TOOLS = REPO / "tools"
sys.path.insert(0, str(TOOLS))
sys.dont_write_bytecode = True
os.environ["PYTHONDONTWRITEBYTECODE"] = "1"

# Ein Programm für alles: Verhalten kommt aus FAKE_* (json), Aufrufe landen in FAKE_LOG
FAKE = r'''#!/usr/bin/env python3
import json, os, sys
name, args = os.path.basename(sys.argv[0]), sys.argv[1:]
with open(os.environ["FAKE_LOG"], "a") as f: f.write(json.dumps([name, args]) + "\n")
regeln = json.loads(os.environ.get("FAKE_" + name.upper(), "[]"))
for r in regeln:  # erste passende Regel: "wenn" muss in den Argumenten vorkommen
    if r.get("wenn", "") in " ".join(args):
        if "datei" in r: open(next(a for a in args if a.endswith(r["datei"])), "wb").write(b"x")
        if "ton" in r:  # WAV wie echtes ffmpeg: -t bestimmt die Länge, die Verkettung summiert; "ton" verkürzt um so viele Sekunden
            import re, wave
            lang = lambda p: (lambda w: w.getnframes() / w.getframerate())(wave.open(p))
            if "-t" in args: sek = float(args[args.index("-t") + 1])
            else:
                liste = args[args.index("-i") + 1]
                sek = sum(lang(os.path.join(os.path.dirname(liste), n)) for n in re.findall(r"file '(.*)'", open(liste).read()))
            with wave.open(args[-1], "wb") as w:
                w.setnchannels(1), w.setsampwidth(2), w.setframerate(48000)
                w.writeframes(b"\0\0" * round(48000 * (sek - r["ton"])))
        if "roh" in r: sys.stdout.buffer.write(open(r["roh"], "rb").read())
        sys.stdout.write(r.get("out", "")); sys.stderr.write(r.get("err", ""))
        sys.exit(r.get("exit", 0))
sys.stderr.write("FAKE: keine Regel fuer " + name + " " + " ".join(args)); sys.exit(97)
'''


class Fall(unittest.TestCase):
    def setUp(self):
        basis = REPO / "tests" / ".tmp"
        basis.mkdir(exist_ok=True)
        self.tmp = Path(tempfile.mkdtemp(dir=basis))
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.env = {**os.environ, "STRICHERMITTLER_TMP": str(self.tmp / "zwischen"), "FAKE_LOG": str(self.tmp / "aufrufe.log")}

    def datei(self, name, inhalt):
        p = self.tmp / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(inhalt if isinstance(inhalt, str) else json.dumps(inhalt, ensure_ascii=False), encoding="utf-8")
        return p

    def wav(self, name, sekunden):
        p = self.datei(name, "")
        with wave.open(str(p), "wb") as w:
            w.setnchannels(1), w.setsampwidth(2), w.setframerate(8000)
            w.writeframes(b"\0\0" * round(8000 * sekunden))
        return p

    def worte(self, *paare, name="untertitel.json"):
        """worte(("Hallo", 0), ("Welt", 0.5)) → untertitel.json, jedes Wort 0,3 s lang"""
        return self.datei(name, [{"text": t, "startMs": s * 1000, "endMs": s * 1000 + 300} for t, s in paare])

    def fake(self, **regeln):
        """fake(ffmpeg=[{...}], ffprobe=[...]) legt gefälschte Programme vorn in den PATH."""
        b = self.tmp / "bin"
        b.mkdir(exist_ok=True)
        for name, r in regeln.items():
            p = b / name
            p.write_text(FAKE)
            p.chmod(p.stat().st_mode | stat.S_IXUSR)
            self.env["FAKE_" + name.upper()] = json.dumps(r)
        self.env["PATH"] = f"{b}{os.pathsep}{os.environ['PATH']}"

    def aufrufe(self, name):
        log = Path(self.env["FAKE_LOG"])
        return [a for n, a in map(json.loads, log.read_text().splitlines()) if n == name] if log.exists() else []

    def lauf(self, *cmd, py=sys.executable):
        cmd = [str(c) for c in cmd]
        if cmd[0].endswith(".py"):
            cmd = [str(py), *cmd]
        r = subprocess.run(cmd, capture_output=True, text=True, env=self.env, timeout=120)
        r.aus = r.stdout + r.stderr
        return r

    def erwarte(self, r, code, *texte):
        self.assertEqual(r.returncode, code, r.aus)
        for t in texte:
            self.assertIn(t, r.aus)
