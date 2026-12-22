#!/usr/bin/env python3
"""Prüft einen Sprechtext auf roten Faden und Hörbarkeit – vor dem Faktenprüfer und vor der Vertonung.

  python3 tools/skriptcheck.py skripte/sprechtexte/<video>.txt [--kopf skripte/<video>.md] [--lang]

Entstanden aus Reel 14 (Siegmund, 11.12.2026): Das Warum fehlte, die Hauptperson wurde nie vorgestellt,
17 Zahlen, Aufzählungen, vier Zitate hintereinander. Das Werkzeug fängt genau das ab.

Geprüft wird:
  Skript-Kopf  # Fallhöhe, # Person, # Bildwelt und # Held-Momente (höchstens 4) stehen in skripte/<video>.md
  Fallhöhe     Kernwörter des Fallhöhe-Satzes fallen in den ersten ~15 s (≈ 40 Wörter)
  Person       die Hauptperson wird früh genannt
  Zahlen       höchstens 3 verschiedene Zahlen (Reel), mehr = FEHLER ab 6
  Aufzählung   kein Satz mit 3 oder mehr Zahlen, kein Abschnitt mit 4 oder mehr
  Stimmen      höchstens 2 Stimmen von außen (sagt/wirft vor/nennt …), mehr als 3 = FEHLER
  Satzlänge    Sätze über 20 Wörter sind beim Hören schwer
  Länge        Reel höchstens ≈ 230 Wörter (≈ 85 s), über 250 = FEHLER
Ausgabe: FEHLER (muss geändert werden) und WARNUNG (prüfen). Exit-Code 1 bei Fehlern.
"""
import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren  # noqa: E402

EINER = ["ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"]
ZEHNER = ["zwanzig", "dreißig", "dreissig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"]
EINZELN = ["eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf",
           "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn", "hundert", "tausend"]
ZAHL_RE = re.compile(
    r"\b(?:\d+(?:[.,]\d+)?"
    r"|(?:" + "|".join(EINER) + r")und(?:" + "|".join(ZEHNER) + r")"
    r"|(?:" + "|".join(ZEHNER) + r")"
    r"|(?:" + "|".join(EINZELN) + r")"
    r"|\w*(?:hundert|tausend)\w*"
    r"|(?:millionen|million|milliarden|milliarde)"
    r")\b",
    re.IGNORECASE,
)
STIMME_RE = re.compile(
    r"\b(sagt|sagte|sagen|wirft|nennt|erklärt|betont|weist|schließt|vermutet|kritisiert|fordert|behauptet|spricht von)\b",
    re.IGNORECASE,
)
STOPP = {"nicht", "warum", "wichtig", "diese", "dieser", "dieses", "einen", "einem", "einer", "wenn", "wäre", "würde",
         "haben", "hätte", "werden", "worden", "durch", "gegen", "unter", "zwischen", "darum", "deshalb", "weil", "dass",
         "sind", "eine", "wird", "kann", "können", "ihre", "seine", "dann", "auch", "noch", "schon", "über", "nach", "oder"}


def kopf_feld(md: str, name: str):
    m = re.search(rf"^#\s*{name}\s*:\s*(.+)$", md, re.IGNORECASE | re.MULTILINE)
    return m.group(1).strip() if m else None


def saetze(text: str):
    flach = re.sub(r"\s*---\s*", " ", text)
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", flach) if s.strip()]


def woerter(s: str):
    return [w for w in re.findall(r"[\wÄÖÜäöüß-]+", s) if re.search(r"\w", w)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sprechtext")
    ap.add_argument("--kopf", help="skripte/<video>.md (Standard: aus dem Namen des Sprechtexts)")
    ap.add_argument("--lang", action="store_true", help="langes Video: großzügigere Grenzen")
    a = ap.parse_args()

    pfad = Path(a.sprechtext)
    text = pfad.read_text(encoding="utf-8")
    if not woerter(text):
        raise NichtGeprueft(f"{pfad} enthält keinen Text")
    kopf_pfad = Path(a.kopf) if a.kopf else pfad.parent.parent / (pfad.stem + ".md")
    md = kopf_pfad.read_text(encoding="utf-8") if kopf_pfad.exists() else ""

    fehler, warnungen = [], []
    alle_woerter = woerter(text)
    anfang = " ".join(alle_woerter[:40]).lower()

    # 1. Skript-Kopf
    if not md:
        fehler.append(f"Skript-Kopf fehlt: {kopf_pfad} nicht gefunden")
    fallhoehe = kopf_feld(md, "Fallhöhe")
    person = kopf_feld(md, "Person")
    bildwelt = kopf_feld(md, "Bildwelt")
    momente = kopf_feld(md, "Held-Momente")
    for name, wert in [("Fallhöhe", fallhoehe), ("Person", person), ("Bildwelt", bildwelt), ("Held-Momente", momente)]:
        if md and not wert:
            fehler.append(f"Skript-Kopf: Zeile „# {name}: …“ fehlt (planung/reel-regeln.md, Skript-Kopf)")
    if momente:
        n = len([m for m in re.split(r"[;,/]|\s→\s", momente) if m.strip()])
        if n > 4:
            fehler.append(f"Held-Momente: {n} – der Held kommt höchstens in 4 Schlüsselmomenten, nicht als Hintergrund für alles")

    # 2. Fallhöhe früh
    if fallhoehe:
        kern = [w.lower() for w in woerter(fallhoehe) if len(w) > 4 and w.lower() not in STOPP]
        treffer = [w for w in kern if w[:6] in anfang]
        if kern and not treffer:
            fehler.append(f"Fallhöhe nicht in den ersten ~15 s: keines von {', '.join(kern[:6])} fällt in den ersten 40 Wörtern – "
                          "warum ist die Frage wichtig?")

    # 3. Person früh
    if person and person.strip("–- ").lower() not in ("", "keine", "niemand"):
        nachname = woerter(person)[-1].lower() if woerter(person) else ""
        erste60 = " ".join(alle_woerter[:60]).lower()
        if nachname and nachname not in erste60:
            fehler.append(f"Hauptperson „{person}“ wird nicht in den ersten ~20 s genannt")
        elif nachname:
            # vorgestellt? Halbsatz mit Rolle in der Nähe des Namens
            if not re.search(rf"{re.escape(nachname)}[^.]*?(,|–|der|die|chef|politiker|abgeordnete|minister|sänger|unternehmer|jahre)",
                             text, re.IGNORECASE):
                warnungen.append(f"Hauptperson „{person}“: wird sie vorgestellt (wer ist das)? Einen Halbsatz mit Rolle ergänzen")

    # 4. Zahlen
    zahlen = [z.group(0).lower() for z in ZAHL_RE.finditer(text)]
    verschieden = sorted(set(zahlen))
    grenze_w, grenze_f = (5, 9) if a.lang else (3, 6)
    if len(verschieden) >= grenze_f:
        fehler.append(f"{len(verschieden)} verschiedene Zahlen ({', '.join(verschieden[:12])}{' …' if len(verschieden) > 12 else ''}) – "
                      f"höchstens {grenze_w}, die man sich merken muss; Rest weglassen oder als Ergebnis in einem Satz")
    elif len(verschieden) > grenze_w:
        warnungen.append(f"{len(verschieden)} verschiedene Zahlen ({', '.join(verschieden)}) – Ziel höchstens {grenze_w}")

    # 5. Aufzählungen und Satzlänge
    for s in saetze(text):
        nz = len(ZAHL_RE.findall(s))
        if nz >= 3:
            fehler.append(f"Aufzählung ({nz} Zahlen in einem Satz): „{s[:90]}“")
        nw = len(woerter(s))
        if nw > 20:
            warnungen.append(f"langer Satz ({nw} Wörter, beim Hören schwer): „{s[:90]}…“")

    for i, block in enumerate([b for b in text.split("---") if b.strip()]):
        nz = len(ZAHL_RE.findall(block))
        if nz >= 4:
            fehler.append(f"Abschnitt {i + 1} hat {nz} Zahlen – das ist eine Aufzählung, kein Erzählen: „{block.strip()[:70]}…“")

    # 5b. Länge (Reel 60–90 s bei ≈ 2,7 Wörtern/s)
    n_w = len(alle_woerter)
    if not a.lang:
        if n_w > 250:
            fehler.append(f"{n_w} Wörter ≈ {n_w / 2.7:.0f} s – Reel höchstens ≈ 90 s (230 Wörter); Nebenspuren streichen")
        elif n_w > 230:
            warnungen.append(f"{n_w} Wörter ≈ {n_w / 2.7:.0f} s – Ziel ≤ 230 Wörter")

    # 6. Stimmen von außen
    stimmen = [s for s in saetze(text) if STIMME_RE.search(s)]
    gw, gf = (3, 5) if a.lang else (2, 3)
    if len(stimmen) > gf:
        fehler.append(f"{len(stimmen)} Sätze mit Stimmen von außen – höchstens {gw} (Aussage + Gegenrede), keine Zitat-Liste:\n      "
                      + "\n      ".join(f"„{s[:80]}“" for s in stimmen))
    elif len(stimmen) > gw:
        warnungen.append(f"{len(stimmen)} Stimmen von außen – Ziel höchstens {gw}")

    for f in fehler:
        print("FEHLER  ", f)
    for w in warnungen:
        print("WARNUNG ", w)
    print(f"\n{len(fehler)} Fehler, {len(warnungen)} Warnungen")
    print("Danach: Agent `skript-pruefer` (Nacherzähl- und Hör-Test, Urteil „VERTONEN“), dann `faktenpruefer`.")
    e = Ergebnis()
    for f in fehler:
        e.fehler(f)
    for w in warnungen:
        e.hinweis(w)
    return e


if __name__ == "__main__":
    ausfuehren("skriptcheck", main)
