#!/usr/bin/env python3
"""Zentrale Prüfung vor der Produktion – ohne Rendern, ohne Netz, ohne Kosten, ohne Installation.

  python3 tools/pruefen.py                                  # öffentliche Prüfung (Code und Texte)
  python3 tools/pruefen.py --produktion                     # dazu: Medien, Stimme, Modelle, Werkzeuge auf der T7
  python3 tools/pruefen.py --produktion --komposition ReelX # Szenenplan und Dateien nur dieses Videos
  python3 tools/pruefen.py --nur schutz                     # einzelne Schritte (Komma-Liste), z. B. vor dem Commit
  Optionen: --medien <public-ordner> (Worktree: Medien des Haupt-Checkouts), --json <datei>

Die öffentliche Prüfung läuft in jedem Checkout. Sie ist KEINE Produktionsfreigabe: Was private Medien
braucht, steht dort als „nicht Teil dieser Prüfung“. Exit 0 = bestanden, 1 = Fehler, 2 = etwas lief nicht.
"""
import argparse
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import FEHLER, HINWEIS, NICHT_GEPRUEFT, OK, Ergebnis, NichtGeprueft, ausfuehren, json_lesen, wortliste_lesen  # noqa: E402
from zeitmarken import als_ts, marken_lesen, marken_suchen, ts_marken  # noqa: E402

REPO = Path(__file__).resolve().parent.parent
ANIM = REPO / "animationen"


class NurProduktion(Exception):
    """Schritt gehört nur zur Produktionsprüfung."""


def git(*args):
    r = subprocess.run(["git", *args], cwd=REPO, capture_output=True, text=True)
    if r.returncode:
        raise NichtGeprueft(f"git {args[0]}: {r.stderr.strip()}")
    return r.stdout


def git_dateien():
    """Alles, was im Repo ist oder mit `git add .` hineinkäme."""
    return sorted(d for d in git("ls-files", "-z", "--cached", "--others", "--exclude-standard").split("\0") if d and (REPO / d).is_file())


def befehl(e, cmd, cwd=REPO, nicht_geprueft=(2,)):
    """Externer Prüfer: Exit 0 gut, 1 Fehler, alles in nicht_geprueft (und Signale) = lief nicht."""
    if not Path(cmd[0]).exists() and os.sep in str(cmd[0]):
        raise NichtGeprueft(f"{cmd[0]} fehlt (Abhängigkeiten nicht installiert)")
    r = subprocess.run([str(c) for c in cmd], cwd=cwd, capture_output=True, text=True)
    aus = (r.stdout + r.stderr).strip()
    if r.returncode in nicht_geprueft or r.returncode < 0:
        raise NichtGeprueft(aus[-600:] or f"Exit {r.returncode}")
    if r.returncode:
        e.fehler(aus[-3000:])
    return aus


# ── Schritte ────────────────────────────────────────────────────────────────

def syntax(e, a):
    for d in git_dateien():
        if d.endswith(".py"):
            try:
                compile((REPO / d).read_text(encoding="utf-8"), d, "exec")
            except (SyntaxError, ValueError) as ex:
                e.fehler(f"{d}: {ex}")
        elif d.endswith(".sh"):
            r = subprocess.run(["bash", "-n", str(REPO / d)], capture_output=True, text=True)
            if r.returncode:
                e.fehler(f"{d}: {r.stderr.strip()}")
            # Die Bash von macOS (3.2) liest „$VON–“ als Variable „VON–“ und bricht ab → ${VON}– schreiben
            for n, zeile in enumerate((REPO / d).read_text(encoding="utf-8").splitlines(), 1):
                if not zeile.lstrip().startswith("#") and re.search(r"\$[A-Za-z_][A-Za-z0-9_]*[^\x00-\x7f]", zeile):
                    e.fehler(f"{d}:{n}: Variable direkt vor einem Sonderzeichen – ${{NAME}} schreiben")


def tests_python(e, a):
    dateien = sorted((REPO / "tests").glob("test_*.py"))
    lauf = lambda d: befehl(e, [sys.executable, "-m", "unittest", "discover", "-s", "tests", "-p", d.name], nicht_geprueft=(5,))
    with ThreadPoolExecutor(3) as pool:
        ausgaben = list(pool.map(lauf, dateien))
    zahl = lambda muster: sum(int(m) for aus in ausgaben for m in re.findall(muster, aus))
    n, uebersprungen = zahl(r"Ran (\d+) tests?"), zahl(r"skipped=(\d+)")
    if not n:
        raise NichtGeprueft("keine Python-Tests gefunden")
    if uebersprungen:
        e.hinweis(f"{uebersprungen} von {n} Tests übersprungen (Pillow/NumPy fehlt?)")
    return f"{n} Tests"


def tests_node(e, a):
    dateien = sorted((REPO / "tests").glob("[!.]*.test.mjs"))
    if not dateien:
        raise NichtGeprueft("keine Node-Tests gefunden")
    if not (ANIM / "node_modules").exists():
        raise NichtGeprueft("animationen/node_modules fehlt")
    aus = befehl(e, ["node", "--test", "--test-reporter=tap", *dateien])
    m = re.search(r"^# tests (\d+)", aus, re.M)
    if not m or m[1] == "0":
        raise NichtGeprueft("keine Node-Tests gelaufen")
    return f"{m[1]} Tests"


def typescript(e, a):
    befehl(e, [ANIM / "node_modules/.bin/tsc", "--noEmit"], ANIM, nicht_geprueft=())


def eslint(e, a):
    befehl(e, [ANIM / "node_modules/.bin/eslint", "src"], ANIM)


def kompositionen(e, a):
    if not (ANIM / "node_modules").exists():
        raise NichtGeprueft("animationen/node_modules fehlt")
    cmd = ["node", REPO / "tools/kompositionen-pruefen.mjs", "--medien", a.medien]
    if a.produktion:
        cmd.append("--produktion")
    if a.komposition:
        cmd += ["--komposition", a.komposition]
    aus = befehl(e, cmd)
    return "; ".join(z for z in aus.splitlines() if "mit Szenenplan" in z or z.startswith(("Dateien:", "NICHT GEPRÜFT")))


def zeitmarken(e, a):
    """Jede src/<video>-zeiten.ts passt zu ihrer Markenliste; mit Medien auch zum echten Ton."""
    n = ton = 0
    for ts in sorted((ANIM / "src").glob("[!.]*-zeiten.ts")):
        m = re.fullmatch(r"(reel|video)(\d+)-zeiten\.ts", ts.name)
        if not m:
            e.hinweis(f"{ts.name}: Name passt nicht zu reelNN-/videoNN-zeiten.ts, nicht zugeordnet")
            continue
        art, nr = m.groups()
        listen = [p for p in (REPO / "skripte/sprechtexte").glob(f"{art}-{nr}*-marken.txt") if re.match(rf"{art}-{nr}-", p.name)]
        if len(listen) != 1:
            e.fehler(f"{ts.name}: {len(listen)} Markenlisten {art}-{nr}-…-marken.txt gefunden, erwartet genau eine")
            continue
        n += 1
        text = ts.read_text(encoding="utf-8")
        zeilen = marken_lesen(listen[0].read_text(encoding="utf-8"))
        soll = {z.partition(":")[0].strip() for _, z in zeilen} | {"ende"}
        ist = set(ts_marken(text))
        if soll != ist:
            e.fehler(f"{ts.name} passt nicht zu {listen[0].name}: nur in der Liste {sorted(soll - ist) or '–'}, nur in der Datei {sorted(ist - soll) or '–'}")
            continue
        ordner = f"video-{nr}"
        if art == "reel":
            szenen = [re.search(r'export const R = "([^"]+)"', p.read_text(encoding="utf-8")) for p in (ANIM / "src/szenen").glob(f"reel{nr}-*.tsx")]
            ordner = next((s[1] for s in szenen if s), None)
        untertitel = a.medien / ordner / "untertitel.json" if ordner else None
        if not untertitel or not untertitel.exists():
            if a.produktion:
                e.fehler(f"{ts.name}: Wortliste {untertitel or '(Ordner R nicht gefunden)'} fehlt")
            continue
        ton += 1
        einzeln = Ergebnis()
        worte = wortliste_lesen(untertitel)
        neu = als_ts(marken_suchen(worte, zeilen, einzeln), round(worte[-1]["endMs"] / 1000, 2))
        for b in einzeln.befunde:
            (e.fehler if b["stufe"] == FEHLER else e.hinweis)(f"{ts.name}: {b['text']}")
        if einzeln.status != FEHLER and neu != text:
            e.fehler(f"{ts.name} ist veraltet oder von Hand geändert (tools/zeitmarken.py … --pruefen zeigt die Marken)")
    return f"{n} Zeitdateien gegen Markenlisten, {ton} davon gegen den Ton"


def json_dateien(e, a):
    pfade = [REPO / d for d in git_dateien() if d.endswith(".json")]
    wortlisten = [p for p in a.medien.glob("*/untertitel.json")] if a.produktion else []
    for p, lesen in [(p, json_lesen) for p in pfade] + [(p, wortliste_lesen) for p in wortlisten]:
        try:
            lesen(p)
        except NichtGeprueft as ex:  # hier ist die Datei selbst der Prüfgegenstand
            e.fehler(str(ex))
    return f"{len(pfade)} JSON-Dateien im Repo, {len(wortlisten)} Wortlisten"


def remotion(e, a, anim=None):
    """Alle Remotion-Pakete müssen exakt dieselbe Version haben (sonst brechen Renders schwer erklärbar)."""
    anim = anim or ANIM
    paket, lock = json_lesen(anim / "package.json"), json_lesen(anim / "package-lock.json")
    ist_remotion = lambda n: n == "remotion" or n.startswith("@remotion/")
    angaben = {n: v for t in ("dependencies", "devDependencies") for n, v in paket.get(t, {}).items()}
    for n, v in angaben.items():
        wurzel = {**lock["packages"][""].get("dependencies", {}), **lock["packages"][""].get("devDependencies", {})}
        if wurzel.get(n) != v:
            e.fehler(f"package-lock.json passt nicht zu package.json: {n} {wurzel.get(n)} statt {v}")
    rem = {n: v for n, v in angaben.items() if ist_remotion(n)}
    if not rem:
        raise NichtGeprueft("package.json nennt kein Remotion")
    for n, v in rem.items():
        if not re.fullmatch(r"\d+\.\d+\.\d+", v):
            e.fehler(f"{n}: „{v}“ ist nicht fest – bei Remotion exakte Version angeben")
    gesperrt = {n[len("node_modules/"):]: p["version"] for n, p in lock["packages"].items() if n.startswith("node_modules/") and ist_remotion(n[len("node_modules/"):])}
    if len(set(gesperrt.values())) != 1:
        e.fehler(f"package-lock.json mischt Remotion-Versionen: {sorted(set(gesperrt.values()))}")
    if angaben.get("react") != angaben.get("react-dom"):
        e.fehler(f"react {angaben.get('react')} und react-dom {angaben.get('react-dom')} sind verschieden")
    if not (anim / "node_modules").exists():
        raise NichtGeprueft("node_modules fehlt – installierte Versionen nicht prüfbar")
    for n in angaben:
        soll = lock["packages"].get(f"node_modules/{n}", {}).get("version")
        p = anim / "node_modules" / n / "package.json"
        ist = json_lesen(p)["version"] if p.exists() else "nicht installiert"
        if ist != soll:
            e.fehler(f"{n}: installiert {ist}, package-lock.json verlangt {soll}")
    return f"Remotion {next(iter(set(gesperrt.values())), '?')}, {len(angaben)} Pakete"


def werkzeuge(e, a):
    if not a.produktion:
        raise NurProduktion("Programme, Stimme, Modelle und SSD")
    projekt = a.medien.parent.parent
    skript = REPO / ".agents/skills/strichermittler-video/scripts/preflight.sh"
    r = subprocess.run(["bash", str(skript)], capture_output=True, text=True, env={**os.environ, "STRICHERMITTLER_PROJEKT": str(projekt)})
    for z in r.stderr.splitlines():
        if z.startswith("Fehlt:"):
            e.fehler(z)
    if r.returncode and not e.befunde:
        raise NichtGeprueft((r.stdout + r.stderr).strip()[-600:])


# Was nie ins öffentliche Repo darf – außer in den genannten Ordnern
MEDIEN_RE = re.compile(r"\.(wav|mp3|m4a|aac|flac|aiff?|mp4|mov|webm|mkv|png|jpe?g|webp|heic|gif|psd)$", re.I)
ERLAUBT = {"animationen/public/klang/": (".wav",), "animationen/public/figur/": (".jpg", ".png"), "figur/": (".jpg", ".png")}
VERBOTEN_RE = re.compile(r"(^|/)(\.env(\..*)?|.*\.(pem|key|p12|safetensors|pt|onnx)|credentials.*\.json|cookies?\.(txt|json))$", re.I)
GEHEIM_RE = re.compile(r"AIza[\w-]{35}|\bsk-[\w-]{20,}|\bgh[pousr]_\w{30,}|\bgithub_pat_\w{30,}|\bxox[abpr]-[\w-]{10,}|\bAKIA[A-Z0-9]{16}\b|-----BEGIN [A-Z ]*PRIVATE KEY-----")
MUSS_IGNORIERT_SEIN = ["animationen/public/reel-x/audio.wav", "animationen/public/neuer-ordner/bild.png", "animationen/public/lose.mp4",
                       "animationen/public/posen/x.jpg", "figur/posen/x.jpg", "reels/x/FINAL-VIDEO.mp4", "video-09/cover.png",
                       "tools/tts-qwen-mac/vorlage.wav", "tools/tts-qwen-mac/ergebnis/x.wav", ".env", "animationen/.env"]


def schutz_befunde(dateien, lesen):
    """dateien: Repo-Pfade, lesen(pfad) -> bytes. -> Liste von Fehlertexten"""
    out = []
    for d in dateien:
        endung = Path(d).suffix.lower()
        erlaubt = any(d.startswith(o) and "/" not in d[len(o):] and endung in e for o, e in ERLAUBT.items())
        if MEDIEN_RE.search(d) and not erlaubt:
            out.append(f"{d}: Mediendatei gehört nicht ins öffentliche Repo")
            continue
        if VERBOTEN_RE.search(d):
            out.append(f"{d}: Zugangsdaten/Modell gehört nicht ins öffentliche Repo")
            continue
        inhalt = lesen(d)
        if len(inhalt) > 5_000_000:
            out.append(f"{d}: {len(inhalt) / 1e6:.0f} MB – zu groß für das Repo")
        elif not MEDIEN_RE.search(d) and GEHEIM_RE.search(inhalt.decode("utf-8", "ignore")):
            out.append(f"{d}: sieht nach einem Zugangsschlüssel aus")  # Fundstelle nie ausgeben
    return out


def schutz(e, a):
    dateien = git_dateien()
    for t in schutz_befunde(dateien, lambda d: (REPO / d).read_bytes()):
        e.fehler(t)
    r = subprocess.run(["git", "check-ignore", "--no-index", "--stdin"], cwd=REPO, input="\n".join(MUSS_IGNORIERT_SEIN), capture_output=True, text=True)
    if r.returncode > 1:
        raise NichtGeprueft(f"git check-ignore: {r.stderr.strip()}")
    for p in set(MUSS_IGNORIERT_SEIN) - set(r.stdout.split()):
        e.fehler(f".gitignore schützt „{p}“ nicht")
    return f"{len(dateien)} Dateien"


SCHRITTE = {"syntax": syntax, "tests-python": tests_python, "tests-node": tests_node, "typescript": typescript, "eslint": eslint,
            "kompositionen": kompositionen, "zeitmarken": zeitmarken, "json": json_dateien, "remotion": remotion,
            "werkzeuge": werkzeuge, "schutz": schutz}


def schritt(name, a):
    e = Ergebnis()
    try:
        info = SCHRITTE[name](e, a) or ""
        return name, e.status, info, e.befunde
    except NurProduktion as ex:
        return name, "NUR_PRODUKTION", str(ex), []
    except NichtGeprueft as ex:
        grund = str(ex)
    except Exception as ex:
        grund = f"{type(ex).__name__}: {ex}"
    return name, FEHLER if e.status == FEHLER else NICHT_GEPRUEFT, grund, e.befunde


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--produktion", action="store_true")
    ap.add_argument("--komposition")
    ap.add_argument("--medien", type=Path, default=ANIM / "public")
    ap.add_argument("--nur", help=f"Komma-Liste aus: {', '.join(SCHRITTE)}")
    a = ap.parse_args()
    a.medien = a.medien.resolve()
    namen = a.nur.split(",") if a.nur else list(SCHRITTE)
    if unbekannt := [n for n in namen if n not in SCHRITTE]:
        ap.error(f"unbekannter Schritt: {', '.join(unbekannt)}")
    if a.produktion and not a.medien.is_dir():
        raise NichtGeprueft(f"Medienordner {a.medien} fehlt")

    with ThreadPoolExecutor(4) as pool:
        ergebnisse = list(pool.map(lambda n: schritt(n, a), namen))
    e = Ergebnis()
    zeichen = {OK: "✅", HINWEIS: "⚠️ ", FEHLER: "❌", NICHT_GEPRUEFT: "❓", "NUR_PRODUKTION": "–"}
    offen = []
    for name, status, info, befunde in ergebnisse:
        text = "nicht Teil dieser Prüfung: " + info if status == "NUR_PRODUKTION" else (f"{status}  {info}".rstrip())
        print(f"{zeichen[status]:3} {name:14} {text}")
        for b in befunde:
            print("      " + b["text"].replace("\n", "\n      "))
            (e.fehler if b["stufe"] == FEHLER else e.hinweis)(f"{name}: {b['text']}")
        if status == NICHT_GEPRUEFT:
            offen.append(name)
    print()
    if offen and e.status != FEHLER:
        raise NichtGeprueft(f"nicht gelaufen: {', '.join(offen)}")
    if offen:
        e.fehler(f"außerdem nicht gelaufen: {', '.join(offen)}")
    teil = f" (nur {a.nur})" if a.nur else ""
    if e.status != FEHLER:
        print(f"Produktionsprüfung bestanden{teil}." if a.produktion else f"Öffentliche Prüfung bestanden{teil} – das ist keine Produktionsfreigabe (dafür --produktion).")
    return e


if __name__ == "__main__":
    ausfuehren("pruefen", main)
