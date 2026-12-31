#!/usr/bin/env python3
"""Zählt an einem Sprechtext, was sich zuverlässig zählen lässt – vor `skript-pruefer`, `faktenpruefer` und Vertonung.

  python3 tools/skriptcheck.py skripte/sprechtexte/<video>.txt [--kopf skripte/<video>.md] [--lang]

FEHLER (objektiv, muss behoben werden):
  Skript-Kopf   Datei fehlt, oder Regel, Faden, Fallhöhe, Person, Höhepunkt sind leer
  Erzählkette   „## Erzählkette“ fehlt oder ist leer
  Begrüßung     Short ohne „Willkommen beim Strichermittler.“ direkt nach dem Hook. Ausnahme im Kopf: „# Begrüßung: ohne – <Grund>“
  Textende      der Text bricht ohne Satzzeichen ab
HINWEIS (Stelle ansehen, ändern oder so lassen – der Fall entscheidet):
  Kopf          Bildwelt oder „## Bildidee“ fehlen noch
  Wortabgleich  Fallhöhe oder Hauptperson kommen am Anfang nicht wörtlich vor
  Zahlen        viele verschiedene Zahlen (Reel) oder dicht hintereinander (auch lang)
  Sätze         sehr lang oder lang und verschachtelt; viele sehr kurze oder fast gleich lange Sätze
  Stimmen       viele Aussagen von außen. Quellenangaben sind gewollt und werden nicht gezählt („laut …“)
  Nach Begrüßung  die Geschichte beginnt mit einem Datum oder einer Ankündigung
  Formeln       Sätze oder Satzanfänge, die auch in mehreren anderen Sprechtexten stehen
  Länge         Reel über 230 Wörter (≈ 85 s). Ein kurzer Text ist nie ein Vorteil und nie ein Mangel

Das Werkzeug versteht den Text nicht. Ob er verständlich, spannend oder wahr ist, sagt es nicht. „OK“ ist keine Freigabe.
Bis Phase 06 waren die Hinweise zum großen Teil FEHLER, abgeleitet aus einem einzigen Video (Reel 14).
"""
import argparse
import re
import statistics
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren, sprechtext_lesen  # noqa: E402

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
    r"\b(?:sagt|sagte|sagen|wirft|erklärt|betont|weist|schließt|vermutet|kritisiert|fordert|behauptet|spricht von"
    r"|nennt(?! man\b| sich\b))\b",  # „das nennt man …“ erklärt einen Begriff
    re.IGNORECASE,
)
PFLICHT = ("Regel", "Faden", "Fallhöhe", "Person", "Höhepunkt")
GRUSS = "Willkommen beim Strichermittler."
MONAT = r"(?:Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)"
DATUM_VORN = re.compile(rf"^(?:\w+,?\s+){{0,3}}(?:\d{{1,2}}\.|\w+(?:ten|ter|te)|Anfang|Mitte|Ende)\s+(?:(?:und|bis zum)\s+\S+\s+)?{MONAT}\b", re.IGNORECASE)
ANKUENDIGUNG = re.compile(r"^(?:schauen wir|fangen wir|heute (?:geht|zeige|erkläre)|in diesem video|beginnen wir)", re.IGNORECASE)
SATZENDE = re.compile(r"[.!?…][“”\"’)]*$")
SPRECHTEXTE = Path(__file__).resolve().parent.parent / "skripte" / "sprechtexte"
FORMEL_AB = 3  # so viele andere Sprechtexte, dann Hinweis
STOPP = {"nicht", "warum", "wichtig", "diese", "dieser", "dieses", "einen", "einem", "einer", "wenn", "wäre", "würde",
         "haben", "hätte", "werden", "worden", "durch", "gegen", "unter", "zwischen", "darum", "deshalb", "weil", "dass",
         "sind", "eine", "wird", "kann", "können", "ihre", "seine", "dann", "auch", "noch", "schon", "über", "nach", "oder"}


def kopf_feld(md: str, name: str):
    m = re.search(rf"^#[ \t]*{name}[ \t]*:[ \t]*(.*)$", md, re.IGNORECASE | re.MULTILINE)
    wert = m.group(1).strip() if m else ""
    return wert if re.search(r"\w", wert) else None  # „…“ und „–“ sind leer


def saetze(text: str):
    flach = re.sub(r"\s*---\s*", " ", text)
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", flach) if s.strip()]


def woerter(s: str):
    return [w for w in re.findall(r"[\wÄÖÜäöüß-]+", s) if re.search(r"\w", w)]


def anfaenge(text: str):
    """Ganze kurze Sätze und die ersten drei Wörter längerer, ohne die feste Begrüßung."""
    aus = {}
    for s in saetze(text):
        w = woerter(s)
        if len(w) >= 3 and "willkommen beim" not in s.lower():
            aus.setdefault(" ".join(w[:3]).lower(), " ".join(w[:3]))
    return aus


def formeln(text: str, ausser: Path):
    frueher = [set(anfaenge(sprechtext_lesen(f))) for f in sorted(SPRECHTEXTE.glob("*.txt"))
               if not f.name.endswith("-marken.txt") and f.resolve() != ausser.resolve() and f.name != ausser.name]
    zaehler = {anzeige: sum(k in f for f in frueher) for k, anzeige in anfaenge(text).items()}
    return [f"„{a} …“ ({n}×)" for a, n in zaehler.items() if n >= FORMEL_AB]


def abschnitt_gefuellt(md: str, titel: str):
    m = re.search(rf"^##\s*{titel}\b[^\n]*\n(.*?)(?=^##?\s|\Z)", md, re.MULTILINE | re.DOTALL)
    return bool(m and len(woerter(m.group(1))) >= 5)


def begruessung(text: str, e):
    """Wortlaut und Platz: Hook, Begrüßung, Geschichte. Ob sie gut eingebunden ist, zeigt erst das Bild."""
    ss = [re.sub(r"^(?:\[[^\]]*\]\s*)+", "", s) for s in saetze(text)]
    orte = [i for i, s in enumerate(ss) if "willkommen" in s.lower()]
    if not orte:
        e.fehler(f"Begrüßung fehlt: „{GRUSS}“ gehört direkt nach dem Hook (Ausnahme im Kopf: „# Begrüßung: ohne – <Grund>“)")
        return
    if len(orte) > 1:
        e.fehler("Begrüßung kommt mehrfach vor")
    i = orte[0]
    if ss[i] != GRUSS:
        e.fehler(f"Begrüßung weicht ab: „{ss[i]}“ statt „{GRUSS}“")
    if i == 0:
        e.fehler("Begrüßung steht vor dem Hook")
    if i == len(ss) - 1:
        e.fehler("nach der Begrüßung kommt keine Geschichte")
        return
    if (n := sum(len(woerter(s)) for s in ss[:i])) > 30:
        e.hinweis(f"{n} Wörter vor der Begrüßung (≈ {n / 2.7:.0f} s) – noch der Hook, oder schon die Geschichte?")
    folge = " ".join(ss[i + 1:])  # „Am 3. Dezember“ zerfällt sonst nach „3.“
    if DATUM_VORN.search(folge) or ANKUENDIGUNG.search(folge):
        e.hinweis(f"nach der Begrüßung beginnt die Geschichte mit Datum oder Ankündigung: „{folge[:70]}“ – was will man hier wirklich wissen?")


def zahlendichte(ss):
    """Stellen mit mindestens 4 Zahlen in vier Sätzen hintereinander, überlappende zusammengefasst."""
    n = [len(ZAHL_RE.findall(s)) for s in ss]
    stellen, frei_ab = [], 0
    for i in range(len(ss)):
        if i >= frei_ab and n[i] and sum(n[i:i + 4]) >= 4:
            stellen.append(f"{sum(n[i:i + 4])} Zahlen dicht hintereinander ab „{ss[i][:70]}“ – welche muss man sich merken?")
            frei_ab = i + 4
    return stellen


def rhythmus(ss):
    laengen = [len(woerter(s)) for s in ss]
    if len(laengen) < 10:
        return []
    kurz = sum(x <= 6 for x in laengen) / len(laengen)
    kette = max(len(k) for k in "".join("k" if x <= 6 else " " for x in laengen).split(" "))
    if kette >= 4 and kurz >= 0.3:  # kurz im Wechsel mit lang ist gut, erst eine Kette klingt abgehackt
        return [f"{kurz:.0%} der Sätze haben höchstens 6 Wörter – bis zu {kette} hintereinander, klingt schnell abgehackt. Gehören Gedanken zusammen, die man in einem Atemzug sagen würde?"]
    if statistics.pstdev(laengen) < 2.5:
        return [f"fast alle Sätze sind gleich lang (im Mittel {statistics.mean(laengen):.0f} Wörter) – beim Hören eintönig?"]
    return []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sprechtext")
    ap.add_argument("--kopf", help="skripte/<video>.md (Standard: aus dem Namen des Sprechtexts)")
    ap.add_argument("--lang", action="store_true", help="langes Video: keine Längen- und keine Gesamtzahl-Grenze")
    a = ap.parse_args()

    pfad = Path(a.sprechtext)
    text = sprechtext_lesen(pfad)
    alle_woerter = woerter(text)
    if not alle_woerter:
        raise NichtGeprueft(f"{pfad} enthält keinen Text")
    kopf_pfad = Path(a.kopf) if a.kopf else pfad.parent.parent / (pfad.stem + ".md")
    md = kopf_pfad.read_text(encoding="utf-8") if kopf_pfad.exists() else None
    ss = saetze(text)
    e = Ergebnis()

    # Objektiv: Pflichtangaben und vollständiger Text
    if md is None:
        e.fehler(f"Skript-Kopf fehlt: {kopf_pfad} nicht gefunden")
    else:
        for name in PFLICHT:
            if not kopf_feld(md, name):
                e.fehler(f"Skript-Kopf: „# {name}: …“ fehlt oder ist leer (planung/reel-regeln.md, Skript-Kopf)")
        if not kopf_feld(md, "Bildwelt"):
            e.hinweis("Skript-Kopf: „# Bildwelt: …“ fehlt oder ist leer")
        if not abschnitt_gefuellt(md, "Erzählkette"):
            e.fehler("„## Erzählkette“ fehlt oder ist leer (planung/reel-regeln.md, Erzählen)")
        if not re.search(r"^##\s*Bildidee\b", md, re.MULTILINE):
            e.hinweis("„## Bildidee“ fehlt noch – vor der Vertonung nötig")
    bloecke = [b.strip() for b in re.split(r"^\s*---\s*$", text, flags=re.MULTILINE) if woerter(b)]
    if not SATZENDE.search(bloecke[-1]):
        e.fehler(f"Text bricht ab: „… {bloecke[-1][-60:]}“")
    for b in bloecke[:-1]:
        if not SATZENDE.search(b) and not b.endswith(":"):
            e.hinweis(f"Abschnitt endet ohne Satzzeichen: „… {b[-50:]}“")

    ohne = re.match(r"ohne\s*[–-]\s*\w", kopf_feld(md or "", "Begrüßung") or "", re.IGNORECASE)
    if not a.lang and not ohne:
        begruessung(text, e)

    # Wortabgleich: findet nur dieselben Wörter, kein Verständnis
    fallhoehe, person = kopf_feld(md or "", "Fallhöhe"), kopf_feld(md or "", "Person")
    if fallhoehe:
        kern = [w.lower() for w in woerter(fallhoehe) if len(w) > 4 and w.lower() not in STOPP]
        anfang = " ".join(alle_woerter[:40]).lower()
        if kern and not any(w[:6] in anfang for w in kern):
            e.hinweis(f"Fallhöhe: keines von {', '.join(kern[:6])} fällt in den ersten 40 Wörtern. Wird mit anderen Worten klar, warum es wichtig ist?")
    if person and person.split()[0].strip(",.–-").lower() not in ("keine", "keiner", "niemand"):
        # „Jensen Huang, Gründer von Nvidia“: der Name steht vor dem ersten Trennzeichen
        name = woerter(re.split(r"[,;(–]| - ", person)[0])
        if name and name[-1].lower() not in " ".join(alle_woerter[:60]).lower():
            e.hinweis(f"Hauptperson „{' '.join(name)}“ fällt nicht in den ersten 60 Wörtern – Absicht?")

    # Zahlen
    if not a.lang and len(v := sorted({z.group(0).lower() for z in ZAHL_RE.finditer(text)})) > 3:
        e.hinweis(f"{len(v)} verschiedene Zahlen ({', '.join(v[:12])}{' …' if len(v) > 12 else ''}) – welche braucht man, um zu folgen?")
    for stelle in zahlendichte(ss):
        e.hinweis(stelle)

    # Sätze
    for s in ss:
        n = len(woerter(s))
        if n > 25:
            e.hinweis(f"sehr langer Satz ({n} Wörter): „{s[:90]}…“ – laut lesen")
        elif n > 18 and s.count(",") >= 2:
            e.hinweis(f"langer Satz mit {s.count(',')} Kommas ({n} Wörter): „{s[:90]}…“ – verschachtelt oder Aufzählung?")
    for h in rhythmus(ss):
        e.hinweis(h)

    if not a.lang and len(alle_woerter) > 250:  # rund 90 s, Orientierung
        e.hinweis(f"{len(alle_woerter)} Wörter ≈ {len(alle_woerter) / 2.7:.0f} s, Orientierung sind 60–90 s – ist eine Nebenspur drin? Erklärungen und Übergänge nicht kürzen")
    stimmen = [s for s in ss if STIMME_RE.search(s)]
    if len(stimmen) > (5 if a.lang else 3):
        e.hinweis(f"{len(stimmen)} Sätze mit Stimmen von außen – braucht es alle, und weiß man, wer spricht?\n         "
                  + "\n         ".join(f"„{s[:80]}“" for s in stimmen))
    if alt := formeln(text, pfad):
        e.hinweis(f"steht auch in mehreren anderen Sprechtexten: {', '.join(alt)} – bewusst, oder Gewohnheit?")

    for b in sorted(e.befunde, key=lambda b: b["stufe"]):  # FEHLER vor HINWEIS
        print(f"{b['stufe']:8s} {b['text']}")
    print("\nGezählt, nicht verstanden. Weiter mit Agent `skript-pruefer`, dann `faktenpruefer`.")
    return e


if __name__ == "__main__":
    ausfuehren("skriptcheck", main)
