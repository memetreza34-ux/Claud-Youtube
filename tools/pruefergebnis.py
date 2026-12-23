"""Gemeinsames Ergebnis aller Prüfwerkzeuge: ein Exit-Code, eine Schlusszeile, auf Wunsch JSON.

  Exit 0  OK             geprüft, nichts gefunden
  Exit 0  HINWEIS        geprüft, Stellen zum Ansehen (Heuristik, blockiert nicht)
  Exit 1  FEHLER         geprüft, bestätigter Fehler
  Exit 2  NICHT_GEPRUEFT Prüfung konnte nicht laufen (Datei/Programm fehlt, Absturz, leeres Video)

OK und HINWEIS unterscheiden sich in der Zeile „ERGEBNIS …“ und in der JSON-Datei (`--json <datei>`,
geht bei jedem Werkzeug). Eine alte JSON-Datei wird zu Beginn gelöscht, damit nie ein früherer Lauf
als aktueller gilt.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import traceback
from pathlib import Path

# Zwei Wörter einer Stimme dürfen sich in der Abschrift kurz überschneiden. Mehr ist kein Messrauschen, sondern
# ein falsch gesetztes Wort. Gesetzter Wert: die 32 vorhandenen Wortlisten haben gar keine Überschneidung.
MAX_UEBERLAPPUNG_MS = 500

OK, HINWEIS, FEHLER, NICHT_GEPRUEFT = "OK", "HINWEIS", "FEHLER", "NICHT_GEPRUEFT"
EXIT = {OK: 0, HINWEIS: 0, FEHLER: 1, NICHT_GEPRUEFT: 2}


class NichtGeprueft(Exception):
    """Die Prüfung konnte nicht durchgeführt werden."""


def tmp_ordner():
    """Zwischendateien: SSD T7 (oder STRICHERMITTLER_TMP, z. B. in Tests). Nie still auf den Mac ausweichen."""
    eigen = os.environ.get("STRICHERMITTLER_TMP")
    if eigen:
        return Path(eigen)
    if not Path("/Volumes/T7").is_dir():
        raise NichtGeprueft("SSD T7 ist nicht eingehängt (/Volumes/T7 fehlt)")
    return Path("/Volumes/T7/strichermittler-tmp")


class Ergebnis:
    def __init__(self):
        self.befunde = []
        self.grund = None  # gesetzt: Prüfung unvollständig

    def _dazu(self, stufe, text, zeit):
        self.befunde.append({"stufe": stufe, "text": text, **({} if zeit is None else {"zeit": round(float(zeit), 3)})})

    def hinweis(self, text, zeit=None):
        self._dazu(HINWEIS, text, zeit)

    def fehler(self, text, zeit=None):
        self._dazu(FEHLER, text, zeit)

    @property
    def status(self):
        stufen = {b["stufe"] for b in self.befunde}
        return FEHLER if FEHLER in stufen else NICHT_GEPRUEFT if self.grund else HINWEIS if HINWEIS in stufen else OK


def _json_ziel(argv):
    """--json <datei> herausnehmen, damit die einzelnen Werkzeuge es nicht kennen müssen."""
    for i, a in enumerate(argv):
        if a == "--json":
            if i + 1 >= len(argv):
                return argv[:i], None, "--json braucht einen Dateinamen"
            return argv[:i] + argv[i + 2:], Path(argv[i + 1]), None
        if a.startswith("--json="):
            return argv[:i] + argv[i + 1:], Path(a[7:]), None
    return argv, None, None


def _melden(werkzeug, status, befunde, ziel, grund=None, zusatz=None):
    nf = sum(b["stufe"] == FEHLER for b in befunde)
    nh = sum(b["stufe"] == HINWEIS for b in befunde)
    print(f"ERGEBNIS {werkzeug}: {status}" + (f" – {grund}" if grund else f" ({nf} Fehler, {nh} Hinweise)") + (f" · {zusatz['kurz']}" if zusatz and zusatz.get("kurz") else ""), flush=True)
    if ziel:
        ziel.parent.mkdir(parents=True, exist_ok=True)
        daten = {"werkzeug": werkzeug, "status": status, "exit": EXIT[status], "befunde": befunde, **(zusatz or {})}
        if grund:
            daten["grund"] = grund
        ziel.write_text(json.dumps(daten, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def ausfuehren(werkzeug, main, zusatz=None):
    """Führt main() aus und beendet das Programm mit dem passenden Code.

    main gibt ein Ergebnis zurück. Jede Ausnahme und jedes sys.exit("Text") heißt NICHT_GEPRUEFT –
    ein Absturz (Python: Exit 1) darf nicht wie ein bestätigter Fehler aussehen und schon gar nicht wie OK.
    zusatz: dict, das main() ergänzen darf. Es steht immer in der JSON-Datei, auch nach einem Abbruch;
    darum mit dem vorsichtigen Wert vorbelegen. „kurz“ kommt zusätzlich in die Schlusszeile."""
    argv, ziel, falsch = _json_ziel(sys.argv[1:])
    sys.argv[1:] = argv
    befunde = []
    try:
        if falsch:
            raise NichtGeprueft(falsch)
        if ziel:
            ziel.unlink(missing_ok=True)
        e = main()
        if not isinstance(e, Ergebnis):
            raise NichtGeprueft("Werkzeug lieferte kein Ergebnis")
        status, befunde, grund = e.status, e.befunde, e.grund if e.status == NICHT_GEPRUEFT else None
    except SystemExit as ex:
        if ex.code in (0, None):  # --help
            raise
        status, grund = NICHT_GEPRUEFT, ex.code if isinstance(ex.code, str) else "falscher Aufruf (siehe oben)"
    except NichtGeprueft as ex:
        status, grund = NICHT_GEPRUEFT, str(ex)
    except subprocess.CalledProcessError as ex:
        aus = ex.stderr or ex.stdout or b""
        aus = aus.decode("utf-8", "replace") if isinstance(aus, bytes) else aus
        if aus.strip():
            print(aus.strip()[-1500:], file=sys.stderr)
        prog = ex.cmd[0] if isinstance(ex.cmd, (list, tuple)) else ex.cmd
        status, grund = NICHT_GEPRUEFT, f"{Path(str(prog)).name} brach mit Exit {ex.returncode} ab"
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as ex:
        status, grund = NICHT_GEPRUEFT, f"{type(ex).__name__}: {ex}"
    except Exception as ex:  # Programmfehler im Werkzeug
        traceback.print_exc()
        status, grund = NICHT_GEPRUEFT, f"Absturz {type(ex).__name__}: {ex}"
    _melden(werkzeug, status, befunde, ziel, grund, zusatz)
    sys.exit(EXIT[status])


def sprechtext_lesen(pfad):
    """Sprechtext ohne Regieanweisungen in [ ], z. B. [Pause 0,9]. Die gelten nur für die Stimme."""
    return re.sub(r"[ \t]*\[[^\]\n]*\]", "", Path(pfad).read_text(encoding="utf-8"))


def json_lesen(pfad):
    """JSON-Datei lesen; leer, beschädigt oder mit NaN/Infinity → NichtGeprueft mit klarer Meldung."""
    def unzulaessig(x):
        raise NichtGeprueft(f"{pfad}: ungültiger Zahlenwert {x}")
    try:
        text = Path(pfad).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as ex:
        raise NichtGeprueft(f"{pfad} nicht lesbar: {ex}") from ex
    if not text.strip():
        raise NichtGeprueft(f"{pfad} ist leer")
    try:
        return json.loads(text, parse_constant=unzulaessig)
    except json.JSONDecodeError as ex:
        raise NichtGeprueft(f"{pfad} ist kein gültiges JSON: {ex}") from ex


def wortliste_pruefen(worte, name):
    """[{text, startMs, endMs}, …] prüfen: endliche Zeiten, Anfänge UND Enden nie rückwärts, höchstens kurze Überlappung.

    Weil auch die Enden nie zurücklaufen, ist worte[-1]["endMs"] danach sicher das Ende des Tons.
    Es wird nichts repariert: welches der beiden Wörter falsch liegt, lässt sich aus der Liste nicht erkennen."""
    if not isinstance(worte, list) or not worte:
        raise NichtGeprueft(f"{name}: keine Wortliste (leer oder falsches Format)")
    anfang = ende = 0
    for i, w in enumerate(worte):
        wo = f"{name}: Wort {i + 1}"
        if not isinstance(w, dict) or not isinstance(w.get("text"), str):
            raise NichtGeprueft(f"{wo} hat keinen Text")
        wo += f" („{w['text'].strip()}“)"
        for k in ("startMs", "endMs"):
            v = w.get(k)
            if isinstance(v, bool) or not isinstance(v, (int, float)) or not abs(v) < 1e12:
                raise NichtGeprueft(f"{wo}: {k} fehlt oder ist keine gültige Zahl ({v!r})")
        if w["startMs"] < 0 or w["endMs"] < w["startMs"]:
            raise NichtGeprueft(f"{wo}: ungültige Zeit {w['startMs']}–{w['endMs']} ms")
        if w["startMs"] < anfang:
            raise NichtGeprueft(f"{wo} beginnt vor dem vorigen Wort ({w['startMs']} < {anfang} ms)")
        if w["endMs"] < ende:
            raise NichtGeprueft(f"{wo} endet vor dem vorigen Wort ({w['endMs']} < {ende} ms) – Wortzeiten widersprechen sich")
        if ende - w["startMs"] > MAX_UEBERLAPPUNG_MS:
            raise NichtGeprueft(f"{wo} überlappt das vorige Wort um {ende - w['startMs']:.0f} ms (erlaubt {MAX_UEBERLAPPUNG_MS}) – Wortzeiten widersprechen sich")
        anfang, ende = w["startMs"], w["endMs"]
    if ende <= 0:
        raise NichtGeprueft(f"{name}: alle Wörter liegen bei 0 ms, keine Wortzeiten")
    return worte


def wortliste_lesen(pfad):
    """untertitel.json lesen und prüfen (siehe wortliste_pruefen)."""
    return wortliste_pruefen(json_lesen(pfad), pfad)


def atomar_schreiben(ziel, text):
    """Erst vollständig in eine Nachbardatei, dann umbenennen: nie eine halbe Datei."""
    ziel = Path(ziel)
    fd, tmp = tempfile.mkstemp(prefix=f".{ziel.name}.", dir=ziel.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(text)
        os.chmod(tmp, ziel.stat().st_mode & 0o777 if ziel.exists() else 0o644)
        os.replace(tmp, ziel)
    except BaseException:
        Path(tmp).unlink(missing_ok=True)
        raise
