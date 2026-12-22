#!/usr/bin/env python3
"""Zentrale Prüfung vor der Produktion – ohne Rendern, ohne Netz, ohne Kosten, ohne Installation.

  python3 tools/pruefen.py                                  # öffentliche Prüfung (Code und Texte)
  python3 tools/pruefen.py --produktion                     # dazu: Medien, Stimme, Modelle, Werkzeuge auf der T7
  python3 tools/pruefen.py --produktion --komposition ReelX # Szenenplan und Dateien nur dieses Videos
  python3 tools/pruefen.py --nur schutz                     # einzelne Schritte (Komma-Liste), z. B. vor dem Commit
  Optionen: --medien <public-ordner> (Worktree: Medien des Haupt-Checkouts), --json <datei>

Fünf Ausgänge (JSON-Feld „ergebnisart“):
  TEILPRUEFUNG_BESTANDEN   Exit 0  nur ausgewählte Schritte (--nur, oder --komposition ohne --produktion)
  OEFFENTLICH_BESTANDEN    Exit 0  alle öffentlichen Schritte
  PRODUKTION_BESTANDEN     Exit 0  alle Schritte mit --produktion; mit --komposition gilt sie nur für dieses Video
  UNVOLLSTAENDIG           Exit 2  etwas lief nicht (Datei/Programm/Paket fehlt, Tests übersprungen, nichts zu prüfen)
  FEHLGESCHLAGEN           Exit 1  bestätigter Fehler
Eine Produktionsfreigabe gibt nur PRODUKTION_BESTANDEN. Skripte lesen dafür „freigabe“ aus der JSON-Datei,
nicht den Exit-Code: Auch eine bestandene Teilprüfung endet mit 0. Die Freigabe ist rein technisch.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import wave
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
    if leer := [d.name for d, aus in zip(dateien, ausgaben) if not re.search(r"Ran [1-9]\d* tests?", aus)]:
        raise NichtGeprueft(f"keine Tests gelaufen in: {', '.join(leer)}")
    if not n:
        raise NichtGeprueft("keine Python-Tests gefunden")
    if uebersprungen:
        raise NichtGeprueft(f"{uebersprungen} von {n} Tests übersprungen (Pillow/NumPy fehlt?)")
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
    if ausgelassen := sum(int(x) for x in re.findall(r"^# (?:skipped|todo|cancelled) (\d+)", aus, re.M)):
        raise NichtGeprueft(f"{ausgelassen} von {m[1]} Node-Tests übersprungen")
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
    if not n and e.status != FEHLER:
        raise NichtGeprueft("keine Zeitdatei gefunden")
    return f"{n} Zeitdateien gegen Markenlisten, {ton} davon gegen den Ton"


def ton_passt(e, liste, worte):
    """Die Wortliste darf nicht über den Ton hinausgehen; endet sie viel früher, fehlt vermutlich ein Teil."""
    ton = liste.with_name("audio.wav")
    if not ton.exists():
        return e.fehler(f"{ton} fehlt, Länge der Wortliste nicht vergleichbar")
    try:
        with wave.open(str(ton)) as w:
            dauer = w.getnframes() / w.getframerate()
    except (wave.Error, EOFError, ZeroDivisionError) as ex:
        return e.fehler(f"{ton} ist keine lesbare WAV-Datei: {ex}")
    ende = worte[-1]["endMs"] / 1000
    if ende > dauer + 0.1:
        e.fehler(f"{liste}: letztes Wort endet bei {ende:.2f} s, der Ton schon bei {dauer:.2f} s")
    elif dauer - ende > 2:
        e.hinweis(f"{liste}: letztes Wort endet bei {ende:.2f} s, der Ton läuft bis {dauer:.2f} s – fehlen Wörter?")


def json_dateien(e, a):
    pfade = [REPO / d for d in git_dateien() if d.endswith(".json")]
    wortlisten = [p for p in a.medien.glob("*/untertitel.json")] if a.produktion else []
    if a.produktion and not wortlisten:
        raise NichtGeprueft(f"keine Wortliste unter {a.medien}/*/untertitel.json")
    for p, lesen in [(p, json_lesen) for p in pfade] + [(p, lambda p: ton_passt(e, p, wortliste_lesen(p))) for p in wortlisten]:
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


# Steht auch nach einem Abbruch in der JSON-Datei: ohne ausdrückliches Ja nie eine Freigabe
BERICHT = {"ergebnisart": "UNVOLLSTAENDIG", "freigabe": False, "freigabe_fuer": None, "kurz": "Produktionsfreigabe: NEIN"}


def einordnen(a, ergebnisse, status):
    """Umfang und Freigabe aus dem, was wirklich gelaufen ist. ergebnisse: [(name, status, info, befunde)]"""
    gelaufen = {n: s for n, s, *_ in ergebnisse if s not in (NICHT_GEPRUEFT, "NUR_PRODUKTION")}
    warum = {n: "nicht ausgewählt (--nur)" for n in SCHRITTE} | {n: ("nur mit --produktion" if s == "NUR_PRODUKTION" else "lief nicht: " + i) for n, s, i, _ in ergebnisse if n not in gelaufen}
    ausgelassen = {n: warum[n] for n in SCHRITTE if n not in gelaufen}
    teil = {n for n, *_ in ergebnisse} != set(SCHRITTE) or bool(a.komposition and not a.produktion)
    if status == FEHLER:
        art = "FEHLGESCHLAGEN"
    elif status == NICHT_GEPRUEFT:
        art = "UNVOLLSTAENDIG"
    else:
        art = "TEILPRUEFUNG_BESTANDEN" if teil else "PRODUKTION_BESTANDEN" if a.produktion else "OEFFENTLICH_BESTANDEN"
    frei = art == "PRODUKTION_BESTANDEN" and not ausgelassen
    fuer = (a.komposition or "alle Kompositionen") if frei else None
    return {"ergebnisart": art, "freigabe": frei, "freigabe_fuer": fuer, "modus": "produktion" if a.produktion else "oeffentlich",
            "umfang": "teil" if teil else "vollstaendig", "komposition": a.komposition, "pflichtpruefungen": list(SCHRITTE),
            "ausgefuehrt": gelaufen, "ausgelassen": ausgelassen, "kurz": f"{art} · Produktionsfreigabe: {'JA (' + fuer + ')' if frei else 'NEIN'}"}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--produktion", action="store_true")
    ap.add_argument("--komposition")
    ap.add_argument("--medien", type=Path, default=ANIM / "public")
    ap.add_argument("--nur", help=f"Komma-Liste aus: {', '.join(SCHRITTE)}")
    a = ap.parse_args()
    a.medien = a.medien.resolve()
    namen = list(dict.fromkeys(a.nur.split(","))) if a.nur else list(SCHRITTE)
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
    if offen and e.status == FEHLER:
        e.fehler(f"außerdem nicht gelaufen: {', '.join(offen)}")
    elif offen:
        e.grund = f"nicht gelaufen: {', '.join(offen)}"
    elif all(s == "NUR_PRODUKTION" for _, s, *_ in ergebnisse):
        e.grund = "kein Schritt gelaufen, die Auswahl braucht --produktion"
    BERICHT.update(einordnen(a, ergebnisse, e.status))
    fehlt = ", ".join(BERICHT["ausgelassen"])
    print({"TEILPRUEFUNG_BESTANDEN": f"Teilprüfung in Ordnung: {', '.join(BERICHT['ausgefuehrt'])}" + (f" (Pläne nur {a.komposition})" if a.komposition else "")
                                     + (f". Nicht geprüft: {fehlt}" if fehlt else "") + ". KEINE Produktionsfreigabe.",
           "OEFFENTLICH_BESTANDEN": "Vollständige öffentliche Prüfung bestanden. KEINE Produktionsfreigabe (dafür --produktion).",
           "PRODUKTION_BESTANDEN": f"Vollständige Produktionsprüfung bestanden. Technische Produktionsfreigabe für: {BERICHT['freigabe_fuer']}.",
           "UNVOLLSTAENDIG": "Prüfung unvollständig. KEINE Produktionsfreigabe.",
           "FEHLGESCHLAGEN": "Prüfung fehlgeschlagen. KEINE Produktionsfreigabe."}[BERICHT["ergebnisart"]])
    return e


if __name__ == "__main__":
    ausfuehren("pruefen", main, BERICHT)
