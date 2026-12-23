#!/usr/bin/env python3
"""Hook-Prüfer: trennt messbare Mängel, Hinweise und die kreative Entscheidung.

  python3 tools/hook.py <sprechtext.txt>                       # schon beim Skript
  python3 tools/hook.py <sprechtext.txt> --untertitel <json>   # nach der Vertonung (echte Wortzeiten)
  python3 tools/hook.py <sprechtext.txt> --untertitel <json> --video <video.mp4>   # fertiges Video
  python3 tools/hook.py --varianten <hooks.txt>                # Varianten prüfen, keine Rangliste
  python3 tools/hook.py --varianten <hooks.txt> --wahl 2 --grund "…"   # eigene Entscheidung festhalten
  Optionen: --lang     langes Video (Richtwert 20 s statt 7 s)
            --short    Short aus einem langen Video (darf nicht mitten im Gedanken beginnen)
            --antwort "drei Worte"   mit --untertitel: misst, wann die erste Teilantwort beginnt. Kommen die Worte mehrfach vor:
                       längere Wortfolge oder --antwort-nr 2
            --diagnose mit --varianten: einzelne Ideen ansehen, auch weniger als drei

A FEHLER   nur Technisches und Formales: leer, doppelt, zu wenige Varianten, fehlende Angaben zur gewählten
           Variante, Short mitten im Satz, schwarzes erstes Bild. Kaputte Wortzeiten: NICHT_GEPRUEFT.
B HINWEIS  messbare Auffälligkeiten zum Ansehen. Kein Hinweis sperrt, und wenige Hinweise machen keinen guten Hook.
C Wahl     trifft ein Mensch oder der Agent nach planung/reel-regeln.md („Hook“). Das Werkzeug vergibt keine
           Punkte, nennt keinen Gewinner und prüft nicht, ob ein Hook wahr ist.

Varianten-Datei: durch Leerzeilen getrennt. Unter dem Satz dürfen Angaben stehen, für die gewählte Variante müssen sie:
  Form: Widerspruch
  Bild: was man zuerst sieht und was sich verändert
  Antwort: erste Teilantwort nach dem Hook
  Beleg: Quelle, die genau diesen Satz trägt
"""
import argparse
import difflib
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren, wortliste_lesen  # noqa: E402

TEMPO = 2.7  # Wörter pro Sekunde, gemessen an den Reels 02–08 (2,5–2,8)
RICHTWERT = {False: 7.0, True: 20.0}  # gesetzt, nicht gemessen: Short / langes Video
ANTWORT_BIS = {False: 15.0, True: 60.0}  # gesetzt: bis dahin soll der Zuschauer etwas verstanden haben
MIN_VARIANTEN = 3
GLEICH_AB = 0.85  # so ähnlich (Wort für Wort, auch umgestellt) gelten zwei Varianten als dieselbe
VERWANDT_AB = 0.6  # so viele gemeinsame Inhaltswörter: wahrscheinlich nur umformuliert
ANGABEN = ("form", "bild", "antwort", "beleg")
PFLICHT_ANGABEN = ("bild", "antwort", "beleg")
FORMELN = ("wie geht das", "was steckt dahinter", "was ist passiert", "wie konnte das passieren", "aber was steckt dahinter")
ANKUENDIGUNG = re.compile(r"^(hallo|hi|hey|willkommen|na|leute|in diesem video|heute (zeige|erkläre|geht es)|okay,? jetzt|jetzt (das|kommt))\b")
MITTEN_IM_GEDANKEN = ("und", "aber", "doch", "denn", "also", "oder", "dann", "dabei", "deshalb")
UNKLARER_BEZUG = ("da", "das", "dieser", "diese", "dieses", "er", "sie", "es")
FUNKTIONSWOERTER = set("""der die das den dem des ein eine einen einem einer eines und oder aber doch denn wenn weil dass ob als wie wer was wo
wann warum wofür woher womit wieso wohin welche welcher welches ist sind war waren wird werden wurde wurden hat haben hatte hatten kann können
nicht kein keine nur noch schon auch jetzt gerade mit von vom zu zum zur bei beim in im an am auf aus für nach über unter ohne um es er sie wir
ihr du dich dir dein deine deinen deinem deiner sich so da dann dort hier man diese dieser dieses diesen diesem mehr sehr""".split())
SPRECHTEXTE = Path(__file__).resolve().parent.parent / "skripte" / "sprechtexte"
ZAHL = re.compile(r"\d|(million|milliard|prozent|tausend|hundert|ßig|zig)|^(zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)$")


def bloecke(text):
    return [b.strip() for b in re.split(r"^\s*---\s*$", text, flags=re.M) if b.strip()]


def woerter(s):
    return [w for w in re.split(r"\s+", s) if re.search(r"\w", w)]


def kern(s):
    return [k for k in (re.sub(r"\W", "", w.lower()) for w in woerter(s)) if k]


def saetze(s):
    return [x for x in re.split(r"(?<=[.!?])\s+", s) if woerter(x)]


# --- A Technisch und formal -------------------------------------------------------------------------------------

def anschluss_pruefen(erstes, befunde):
    """Bindewort oder Fürwort am Anfang eines Shorts: ansehen. „Und dann klingelt es.“ kann für sich stehen, deshalb nie FEHLER.
    Einen echten Schnitt mitten im Satz erkennt `short_aus_video.py` an den Wörtern davor."""
    w = erstes.strip().lower().strip(",.:;!?„“\"")
    if w in MITTEN_IM_GEDANKEN:
        befunde.append(("HINWEIS", f"Short beginnt mit „{erstes.strip()}“ – versteht man den Satz ohne den davor? Sonst Stück davor mitnehmen oder eigenen Hook-Satz vertonen"))
    elif w in UNKLARER_BEZUG:
        befunde.append(("HINWEIS", f"Short beginnt mit „{erstes.strip()}“ – ist ohne das lange Video klar, was gemeint ist?"))


def gleiche_variante(a, b):
    a, b = kern(a), kern(b)
    gleich = lambda x, y: difflib.SequenceMatcher(a=x, b=y, autojunk=False).ratio() >= GLEICH_AB
    return gleich(a, b) or gleich(sorted(a), sorted(b))


def varianten_lesen(roh):
    """-> [(Text, {angabe: wert})]. Getrennt durch Leerzeilen oder „---“, Zeilen mit # zählen nicht,
    eine Nummerierung „1.“, „2)“ … oder „-“ davor gehört nicht zum Hook."""
    roh = "\n".join(z for z in roh.splitlines() if not z.strip().startswith("#"))
    bl = [v.strip() for v in re.split(r"\n\s*\n|^\s*---\s*$", roh, flags=re.M) if v.strip()]
    nummern = [re.match(r"(\d+)[.):]\s*", v) for v in bl]
    if len(bl) > 1 and all(m and int(m[1]) == i for i, m in enumerate(nummern, 1)):
        bl = [v[m.end():].strip() for v, m in zip(bl, nummern)]
    aus = []
    for v in bl:
        text, angaben = [], {}
        for z in re.sub(r"^[-*•]\s+", "", v).splitlines():
            m = re.match(r"\s*(\w+):(.*)$", z)
            if m and m[1].lower() in ANGABEN:
                if m[1].lower() in angaben:
                    raise NichtGeprueft(f"Angabe „{m[1]}:“ steht doppelt bei „{' '.join(text)[:60]}“")
                angaben[m[1].lower()] = m[2].strip()
            else:
                text.append(z.strip())
        aus.append((" ".join(text).strip(), angaben))
    return aus


# --- B Hinweise -------------------------------------------------------------------------------------------------

def alte_hooks(ausser=None):
    """Hooks aller bisherigen Sprechtexte (erster Block), ohne den gerade geprüften."""
    hooks = []
    for f in sorted(SPRECHTEXTE.glob("*.txt")):
        if f.name.endswith("-marken.txt") or (ausser and f.resolve() == Path(ausser).resolve()):
            continue
        bl = bloecke(f.read_text(encoding="utf-8"))
        if bl:
            hooks.append((f.stem, bl[0]))
    return hooks


def frage_von(hook):
    fr = re.findall(r"[^.!?:]*\?", hook)
    return " ".join(kern(fr[-1])) if fr else ""


def anfang(hook):
    """Erstes Wort; ist es nur ein Artikel, „wer“ o. Ä., erst zusammen mit dem zweiten aussagekräftig."""
    k = kern(hook)
    return " ".join(k[:2] if k and k[0] in FUNKTIONSWOERTER else k[:1])


def wiederholung_pruefen(hook, befunde, ausser=None):
    alt = alte_hooks(ausser)
    a = anfang(hook)
    gleich = [n for n, h in alt if a and anfang(h) == a]
    if len(gleich) >= 2:
        befunde.append(("HINWEIS", f"beginnt mit „{a}“ wie schon {len(gleich)} Videos ({', '.join(gleich[:4])})"))
    f = frage_von(hook)
    gleich = [n for n, h in alt if f and frage_von(h) == f]
    if f in FORMELN:
        befunde.append(("HINWEIS", f"Formelfrage „{f}?“ passt zu jedem Fall ({len(gleich)}-mal benutzt) – konkreter fragen oder gleich antworten"))
    elif len(gleich) >= 2:
        befunde.append(("HINWEIS", f"Frage „{f}?“ gab es schon in {len(gleich)} Videos"))


def text_pruefen(hook, lang, befunde, gemessen=False):
    sek = len(woerter(hook)) / TEMPO
    if sek > RICHTWERT[lang] and not gemessen:  # mit Wortzeiten zählt die echte Dauer
        befunde.append(("HINWEIS", f"≈{sek:.1f} s, Richtwert {RICHTWERT[lang]:.0f} s – trägt jeder Satz etwas Neues?"))
    if ANKUENDIGUNG.match(hook.lower().lstrip("„\"")):
        befunde.append(("HINWEIS", "kündigt an, statt mit der Sache zu beginnen"))
    if re.match(r"^(stell dir vor|stellt euch vor)\b", hook.lower()):
        befunde.append(("HINWEIS", "gespielte Szene („Stell dir vor“) – der echte Fall ist meist stärker"))
    for s in saetze(hook):
        if len(woerter(s)) > 20:
            befunde.append(("HINWEIS", f"Satz mit {len(woerter(s))} Wörtern, beim Hören schwer: „{s[:60]}…“"))
    zahlen = [w for w in kern(hook) if ZAHL.search(w)]
    if len(zahlen) > 3:
        befunde.append(("HINWEIS", f"{len(zahlen)} Zahlen im Einstieg ({', '.join(zahlen)}) – welche muss man behalten?"))
    fragen = hook.count("?")
    if fragen > 1:
        befunde.append(("HINWEIS", f"{fragen} Fragen im Einstieg – welche trägt das Video?"))


def verwandt(a, b):
    """Anteil gemeinsamer Inhaltswörter (Wortanfänge), bezogen auf die kürzere Variante."""
    a, b = ({w[:6] for w in kern(x) if w not in FUNKTIONSWOERTER} for x in (a, b))
    return len(a & b) / min(len(a), len(b)) if min(len(a), len(b)) >= 3 else 0.0


# --- Zeiten und Bild --------------------------------------------------------------------------------------------

def antwort_finden(ws, antwort, nr=None):
    """Wort, mit dem die genannte Wortfolge beginnt. Mehrere Stellen: Der Mensch wählt, nie das Werkzeug."""
    ziel = kern(antwort)
    alle = [(k, w) for w in ws if (k := "".join(kern(w["text"])))]
    if not ziel:
        raise NichtGeprueft("--antwort ist leer")
    treffer = [i for i in range(len(alle)) if [k for k, _ in alle[i: i + len(ziel)]] == ziel]
    if not treffer:
        raise NichtGeprueft(f"--antwort „{antwort}“ kommt in den Wortzeiten nicht vor")
    if nr is not None and not 1 <= nr <= len(treffer):
        raise NichtGeprueft(f"--antwort-nr {nr} gibt es nicht, „{antwort}“ kommt {len(treffer)}-mal vor")
    if len(treffer) > 1 and nr is None:
        stellen = "; ".join(f"{n}. bei {alle[i][1]['startMs'] / 1000:.2f} s „{' '.join(w['text'].strip() for _, w in alle[i: i + len(ziel) + 3])} …“"
                            for n, i in enumerate(treffer, 1))
        raise NichtGeprueft(f"--antwort „{antwort}“ ist mehrdeutig ({stellen}) – längere Wortfolge nennen oder mit --antwort-nr wählen")
    return alle[treffer[(nr or 1) - 1]][1]


def wortzeiten_pruefen(pfad, hook, lang, befunde, antwort=None, antwort_nr=None):
    ws = wortliste_lesen(pfad)
    t = lambda x: x / 1000
    n = len(woerter(hook))
    start = t(ws[0]["startMs"])
    if start > 0.5:
        befunde.append(("HINWEIS", f"erstes Wort erst bei {start:.2f} s – trägt das Bild den Anfang allein?"))
    ende_i = min(n, len(ws)) - 1
    # Whisper zählt anders als der Sprechtext (Zahlen, Bindestriche): nächstes Satzende in der Nähe nehmen
    enden = [i for i, w in enumerate(ws[: n + 6]) if i >= n - 7 and re.search(r"[.!?]$", w["text"].strip())]
    if enden:
        ende_i = min(enden, key=lambda i: abs(i - ende_i))
    if hook.rstrip(" “\"").endswith("?"):
        fragen = [i for i, w in enumerate(ws[: n + 8]) if "?" in w["text"]]
        if fragen:
            ende_i = fragen[min(hook.count("?"), len(fragen)) - 1]
    hook_ende = t(ws[ende_i]["endMs"])
    print(f"Wortzeiten: erstes Wort {start:.2f} s, Hook endet bei {hook_ende:.2f} s")
    if hook_ende > RICHTWERT[lang]:
        befunde.append(("HINWEIS", f"Hook endet bei {hook_ende:.1f} s, Richtwert {RICHTWERT[lang]:.0f} s"))
    for a, b in zip(ws[:ende_i], ws[1: ende_i + 1]):
        if (p := t(b["startMs"]) - t(a["endMs"])) > 0.6:
            befunde.append(("HINWEIS", f"Pause von {p:.1f} s im Hook bei {t(a['endMs']):.1f} s – gewollt?"))
    gi = next((i for i, w in enumerate(ws[ende_i + 1: ende_i + 12], ende_i + 1) if "willkommen" in w["text"].lower()), None)
    if gi is not None:
        ei = next((i for i, w in enumerate(ws[gi: gi + 8], gi) if "ermittler" in w["text"].lower()), gi)
        weiter = t(ws[ei + 1]["startMs"]) if ei + 1 < len(ws) else t(ws[ei]["endMs"])
        print(f"Begrüßung: {t(ws[gi]['startMs']):.2f} s, Inhalt geht weiter bei {weiter:.2f} s")
        if weiter - hook_ende > 3:
            befunde.append(("HINWEIS", f"{weiter - hook_ende:.1f} s zwischen Hook und Inhalt – Begrüßung kürzen oder in die Handlung legen"))
    if antwort is not None:
        ab = t(antwort_finden(ws, antwort, antwort_nr)["startMs"])
        lage = f"{ab - hook_ende:.1f} s nach dem Hook" if ab >= hook_ende else f"noch im Hook, {hook_ende - ab:.1f} s vor dessen Ende"
        print(f"Erste Teilantwort (vom Aufrufer genannt, Inhalt nicht geprüft): {ab:.2f} s, {lage}")
        if ab > ANTWORT_BIS[lang]:
            befunde.append(("HINWEIS", f"erste Teilantwort erst bei {ab:.1f} s, Richtwert {ANTWORT_BIS[lang]:.0f} s – was davor braucht man wirklich?"))
    return hook_ende


def video_pruefen(pfad, hook_ende, befunde):
    import numpy as np
    from bewegung import KLEIN, SCHWELLE, frames, probe

    w, h, fps = probe(pfad)
    bis = max(hook_ende or 0, 3.0)
    f = frames(pfad, w, h, KLEIN, 0, bis, True).astype(np.int16)
    if len(f) < 3:
        raise NichtGeprueft(f"{pfad}: zu wenige Bilder ({len(f)})")
    hell0 = f[0].mean()
    if hell0 < 12:
        befunde.append(("FEHLER", f"Frame 1 ist fast schwarz (Helligkeit {hell0:.0f}) – ab dem ersten Bild die Sache zeigen"))
    # wie bewegung.py: bewegte Fläche über 1/6 s (macht langsame Kamerafahrten sichtbar)
    L = max(1, int(round(fps / 6)))
    f5 = (np.abs(f[L:] - f[:-L]) > SCHWELLE).mean(axis=(1, 2)) * 100
    erste = f5[: max(1, int(fps * 0.5))].mean()
    print(f"Video: {w}×{h}, {fps:.0f} fps, Bewegung in der ersten 0,5 s: {erste:.1f} % der Fläche")
    if erste < 1.5:
        befunde.append(("HINWEIS", "in der ersten 0,5 s bewegt sich fast nichts – gewollt ruhig (Foto, Dokument) oder leer?"))
    k = max(1, int(fps // 2))
    glatt = np.array([np.median(f5[max(0, i - k):i + k + 1]) for i in range(len(f5))])
    n = int(fps * 1.2)
    lauf = 0
    for i, g in enumerate(glatt):
        lauf = lauf + 1 if g < 1.5 else 0
        if lauf == n:
            befunde.append(("HINWEIS", f"ruhiges Bild ab {(i - n + 1 + L) / fps:.1f} s (über 1,2 s kaum Bewegung) – trägt es die Aussage?"))
            break


# --- C Entscheidung ---------------------------------------------------------------------------------------------

def varianten_pruefen(pfad, lang=False, short=False, diagnose=False, ausser=None, wahl=None, grund=None, zusatz=None):
    e = Ergebnis()
    melden = e.hinweis if diagnose else e.fehler
    alle = varianten_lesen(Path(pfad).read_text(encoding="utf-8"))
    gueltig = []
    for i, (v, angaben) in enumerate(alle, 1):
        if not woerter(v):
            melden(f"Variante {i} ist leer („{v}“)")
            continue
        if doppelt := next((n for n, w, _ in gueltig if gleiche_variante(v, w)), None):
            melden(f"Variante {i} ist (fast) gleich wie Variante {doppelt}: „{v}“")
            continue
        b = []
        text_pruefen(v, lang, b)
        if short:
            anschluss_pruefen(woerter(v)[0], b)
        else:
            wiederholung_pruefen(v, b, ausser)
        nah = [str(n) for n, w, _ in gueltig if verwandt(v, w) >= VERWANDT_AB]
        if nah:
            b.append(("HINWEIS", f"viele gleiche Wörter wie Variante {', '.join(nah)} – anderer Einstieg oder nur umformuliert?"))
        gueltig.append((i, v, angaben))
        print(f"{i}. {len(woerter(v))} Wörter ≈ {len(woerter(v)) / TEMPO:.1f} s" + (f" · {angaben['form']}" if angaben.get("form") else "") + f"\n   „{v}“")
        for st, t in b:
            print(f"     {st}: {t}")
            if st == "FEHLER":
                melden(f"Variante {i}: {t}")
    if len(gueltig) < MIN_VARIANTEN:
        melden(f"nur {len(gueltig)} verschiedene Varianten – mindestens {MIN_VARIANTEN} grundlegend verschiedene Einstiege vergleichen")
    if len(gueltig) >= MIN_VARIANTEN and all(v.rstrip(" “\"").endswith("?") for _, v, _ in gueltig):
        e.hinweis("alle Varianten enden mit einer Frage – auch einen Einstieg ohne Frage versuchen")
    if wahl is not None:
        gewaehlt = next(((v, a) for i, v, a in gueltig if i == wahl), None)
        if gewaehlt is None:
            e.fehler(f"Variante {wahl} gibt es nicht oder sie ist ungültig")
        else:
            fehlt = [f"{k.capitalize()}:" for k in PFLICHT_ANGABEN if not woerter(gewaehlt[1].get(k, ""))]
            if fehlt:
                e.fehler(f"gewählte Variante {wahl} ohne {', '.join(fehlt)}")
        if len(woerter(grund or "")) < 3:
            e.fehler("--grund fehlt: ein Satz, warum diese Variante den Fall am besten erklärt")
    print()
    for b in e.befunde:
        print(f"{b['stufe']:8s} {b['text']}")
    if diagnose:
        e.hinweis("nur Diagnose, keine Entscheidung")
        print("Diagnose: keine Entscheidung, zählt nicht als Vergleich.")
    elif e.status == "FEHLER":
        print("Keine gültige Entscheidung.")
    elif wahl is None:
        e.hinweis("Entscheidung offen: mit --wahl und --grund festhalten")
        print("Entscheidung offen. Reihenfolge wie in der Datei, keine Rangliste. Maßstab: planung/reel-regeln.md, „Hook“.")
    else:
        zusatz.update(entscheidung=wahl, grund_wahl=grund, kurz=f"Variante {wahl} gewählt")
        print(f"Gewählt: Variante {wahl} „{gewaehlt[0]}“\nGrund: {grund}\nBeleg laut Datei, hier nicht geprüft: {gewaehlt[1]['beleg']}")
    return e


ZUSATZ = {"entscheidung": None}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sprechtext", nargs="?")
    ap.add_argument("--varianten", help="Datei mit Hook-Varianten (durch Leerzeilen getrennt)")
    ap.add_argument("--diagnose", action="store_true", help="mit --varianten: beliebig viele nur ansehen")
    ap.add_argument("--wahl", type=int, help="mit --varianten: Nummer der gewählten Variante")
    ap.add_argument("--grund", help="mit --wahl: Begründung in einem Satz")
    ap.add_argument("--untertitel")
    ap.add_argument("--antwort", help="mit --untertitel: erste Worte der ersten Teilantwort")
    ap.add_argument("--antwort-nr", type=int, help="mit --antwort: welche Stelle gemeint ist, falls die Worte mehrfach vorkommen")
    ap.add_argument("--video")
    art = ap.add_mutually_exclusive_group()
    art.add_argument("--short", action="store_true", help="Short aus langem Video: Einstieg darf nicht an einen Satz davor anschließen")
    art.add_argument("--lang", action="store_true", help="langes Video")
    a = ap.parse_args()

    if a.video:
        from pyumgebung import brauche
        brauche("PIL", "numpy")
    if (a.diagnose or a.wahl is not None) and not a.varianten:
        ap.error("--diagnose und --wahl gehören zu --varianten")
    if a.diagnose and a.wahl is not None:
        ap.error("--diagnose trifft keine Wahl")
    if a.grund and a.wahl is None:
        ap.error("--grund gehört zu --wahl")
    if a.antwort is not None and not a.untertitel:
        ap.error("--antwort braucht --untertitel")
    if a.antwort_nr is not None and a.antwort is None:
        ap.error("--antwort-nr gehört zu --antwort")
    if a.varianten:
        return varianten_pruefen(a.varianten, a.lang, a.short, a.diagnose, a.sprechtext, a.wahl, a.grund, ZUSATZ)
    if not a.sprechtext:
        ap.error("Sprechtext fehlt")
    bl = bloecke(Path(a.sprechtext).read_text(encoding="utf-8"))
    if not bl or not woerter(bl[0]):
        raise NichtGeprueft(f"{a.sprechtext} enthält keinen Hook")
    hook, befunde = bl[0], []
    print(f"Hook: {len(woerter(hook))} Wörter ≈ {len(woerter(hook)) / TEMPO:.1f} s bei {TEMPO} W/s\n  „{hook}“")
    text_pruefen(hook, a.lang, befunde, bool(a.untertitel))
    if a.short:
        anschluss_pruefen(woerter(hook)[0], befunde)
    else:
        wiederholung_pruefen(hook, befunde, a.sprechtext)
    hook_ende = wortzeiten_pruefen(a.untertitel, hook, a.lang, befunde, a.antwort, a.antwort_nr) if a.untertitel else None
    if a.video:
        video_pruefen(a.video, hook_ende, befunde)

    print()
    e = Ergebnis()
    for stufe, text in befunde:
        print(f"{stufe:8s} {text}")
        (e.fehler if stufe == "FEHLER" else e.hinweis)(text)
    print("Nur Form und Zeiten. Ob der Hook stimmt und trägt, prüfen skript-pruefer und faktenpruefer.")
    return e


if __name__ == "__main__":
    ausfuehren("hook", main, ZUSATZ)
