#!/usr/bin/env python3
"""Hilft bei Themensuche und Recherche nach planung/themen.md. Meldet Lücken, wählt nie ein Thema aus.

  python3 tools/themen.py signale [--je 6]        Überschriften aus In- und Ausland (öffentliche RSS-Feeds, braucht Netz)
  python3 tools/themen.py trends                  Was wird gerade gesucht? Google Trends DE und Wikipedia-Abrufe mit Anstieg
  python3 tools/themen.py ausreisser [@kanal …]   Videos weit über der üblichen Leistung ihres Kanals
  python3 tools/themen.py messen "<suche>" […]    Meistgesehene YouTube-Videos dieser Woche je Suche: Interesse und Konkurrenz
  python3 tools/themen.py schon <wörter …>        Kommt das in skripte/ schon vor?
  python3 tools/themen.py pruefen <datei.md>      Themenkarten und Behauptungen: Vollständigkeit, Ursprünge, Alter
  python3 tools/themen.py liste <datei.md>        Karten nebeneinander, in der Reihenfolge der Datei, ohne Punkte

„pruefen“ sieht nur die Form. Ob eine Quelle das wirklich sagt und ob ein Thema gut ist, prüft es nicht.
Zahlen sind Momentaufnahmen mit Uhrzeit, nie eine Vorhersage. Instagram, TikTok und Reddit sind ohne Anmeldung nicht messbar.
"""
import argparse
import datetime as dt
import html
import json
import re
import statistics
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren  # noqa: E402

REPO = Path(__file__).resolve().parent.parent
# Alle am 22.12.2026 oder 01.01.2027 ohne Anmeldung abrufbar. Reddit und Guardian sperren Programme (403): nicht umgehen, im Browser lesen.
FEEDS = {
    "Welt": [("BBC", "https://feeds.bbci.co.uk/news/world/rss.xml"), ("NPR", "https://feeds.npr.org/1001/rss.xml"),
             ("Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml"),
             ("Rest of World", "https://restofworld.org/feed/latest")],
    "Deutschland": [("tagesschau", "https://www.tagesschau.de/index~rss2.xml"), ("Bundestag", "https://www.bundestag.de/static/appdata/includes/rss/hib.rss"),
                    ("Google News", "https://news.google.com/rss?hl=de&gl=DE&ceid=DE:de"), ("SPIEGEL", "https://www.spiegel.de/schlagzeilen/index.rss"),
                    ("ntv", "https://www.n-tv.de/rss"), ("LTO (Recht)", "https://www.lto.de/rss/feed.xml")],
    "Recherche": [("CORRECTIV", "https://correctiv.org/feed/"), ("ProPublica", "https://www.propublica.org/feeds/propublica/main")],
    "Technik und Wissenschaft": [("ScienceDaily", "https://www.sciencedaily.com/rss/top/science.xml"), ("Ars Technica", "https://feeds.arstechnica.com/arstechnica/index"),
                                 ("netzpolitik", "https://netzpolitik.org/feed/")],
    "Amtlich": [("EU-Kommission", "https://ec.europa.eu/commission/presscorner/api/rss?language=de&pagesize=20"),
                ("Destatis", "https://www.destatis.de/SiteGlobals/Functions/RSSFeed/DE/RSSNewsfeed/Aktuell.xml")],
}
TRENDS = "https://trends.google.com/trending/rss?geo=DE"
WIKI = "https://wikimedia.org/api/rest_v1/metrics/pageviews/top/de.wikipedia/all-access/"
# Vergleichbare Kanäle, am 01.01.2027 geprüft. Nur zum Messen, nicht als Themenliste zum Nachmachen.
KANAELE = ("hoodinformatik", "tagesschau", "ZDFheute", "BILD", "DERSPIEGEL", "Simplicissimus", "MrWissen2go", "STRG_F", "HerrAnwalt",
           "ParabelRitter", "zdfmagazinroyale", "Tomatolix", "ColdFusion", "johnnyharris")
NEUE_LINIE = dt.date(2027, 1, 1)  # ab hier braucht jede Karte Anlass und Signale, zeitlose Fenster gibt es nicht mehr
FRIST = {"A": 3, "B": 14, "C": 90, "D": 90, "E": 30}
TORE = ("Frage", "Antwort", "Beleg", "Verantwortbar")
MERKMALE = ("Publikum", "Überraschung", "Vorgang", "Lücke")
STUFEN, GRUNDLAGEN = ("stark", "mittel", "schwach", "unbekannt"), ("Messwert", "Indikator", "Einschätzung", "Hypothese")
PFLICHT = ("Frage", "Bereich", "Fenster", "Ereignis", "Geprüft", "Tore", *MERKMALE, "Aufwand", "Erzählform", "Format", "Unsicher")
PFLICHT_NEU = ("Anlass", "Signale")
ARTEN = ("primär", "eigen", "übernimmt")
STATUS = ("bestätigt", "vorwurf", "vermutung", "schätzung", "unbekannt")
_BEHAUPTET = r"\b(laut|soll|sollen|angeblich|vorwurf|vorgeworfen|wirft|werfen|nach angaben|vermut\w*|möglicherweise|könnte\w*)\b"
VORSICHT = {"vorwurf": _BEHAUPTET, "vermutung": _BEHAUPTET, "schätzung": r"\b(geschätzt\w*|schätz\w*|etwa|rund|laut|nach angaben)\b",
            "unbekannt": r"\b(offen|unklar|unbekannt|nicht bekannt|weiß niemand|ungeklärt)\b"}
FUELL = set("der die das und oder ein eine von vom für mit auf aus bei ist im in den dem des zu zur zum wie was wer nicht".split())


def text(datei):
    p = Path(datei)
    if not p.is_file():
        raise NichtGeprueft(f"Datei fehlt: {p}")
    return p.read_text(encoding="utf-8")


def datum(s):
    if not re.fullmatch(r"\d{4}-\d\d-\d\d", s.strip()):
        return None
    try:
        return dt.date.fromisoformat(s.strip())
    except ValueError:
        return None


def norm(s):
    return re.sub(r"\W+", " ", s).strip().lower()


def karten(t):
    for block in re.split(r"^## Themenkarte:", t, flags=re.M)[1:]:
        titel, _, rest = block.partition("\n")
        rest = re.split(r"^## ", rest, flags=re.M)[0]
        felder, quellen = {}, []
        for name, wert in re.findall(r"^- ([^:\n]+):[ \t]*(.*)$", rest, re.M):
            name = name.strip()
            if name == "Quelle":
                quellen.append([x.strip() for x in wert.split("|")])
            elif name in felder:
                felder.setdefault("_mehrfach", []).append(name)
            else:
                felder[name] = wert.strip()
        yield titel.strip(), felder, quellen


def lies_tore(zeile):
    """Gibt (eindeutige Antworten, Fehlertexte) zurück. Jede Pflichtfrage genau einmal: ja, nein oder offen."""
    antworten, fehler = {}, []
    for teil in filter(None, (x.strip() for x in zeile.split(";"))):
        tor, _, antwort = teil.partition(" ")
        if tor not in TORE:
            fehler.append(f"Unbekannter Teil in „Tore“: „{teil}“")
            continue
        antworten.setdefault(tor, []).append(antwort)
        if antwort not in ("ja", "nein", "offen"):
            fehler.append(f"Tor „{tor}“ hat keine gültige Antwort: „{antwort}“ (erlaubt ist nur ja, nein oder offen)")
    for tor in TORE:
        a = antworten.get(tor, [])
        if not a:
            fehler.append(f"Tor „{tor}“ nicht beantwortet")
        elif len(a) > 1:
            fehler.append(f"Tor „{tor}“ {'doppelt' if len(set(a)) == 1 else 'widersprüchlich'} beantwortet ({', '.join(a)})")
    return {tor: a[0] for tor, a in antworten.items() if len(a) == 1 and a[0] in ("ja", "nein", "offen")}, fehler


def pruefe_quellen(e, k, quellen):
    """Gibt (Ursprünge, hat_primär) zurück. Ursprünge zählen, nicht Artikel."""
    ursprung, primaer, links = {}, False, {}
    for q in quellen:
        if len(q) != 4 or not all(q):
            e.fehler(f"{k}: Quelle braucht Ursprung | Art | Datum | Link: {' | '.join(q)[:80]}")
            continue
        if q[1] not in ARTEN:
            e.fehler(f"{k}: Quellenart „{q[1]}“ unbekannt ({', '.join(ARTEN)})")
        if not datum(q[2].removeprefix("abgerufen ")):
            e.fehler(f"{k}: Quelle ohne gültiges Datum (JJJJ-MM-TT oder „abgerufen JJJJ-MM-TT“): {q[0]}")
        if not re.match(r"https?://\S+$", q[3]):
            e.fehler(f"{k}: Quelle ohne Link: {q[0]}")
        primaer |= q[1] == "primär"
        if q[3] in links and links[q[3]] != norm(q[0]):
            e.fehler(f"{k}: derselbe Link steht unter zwei Ursprüngen: {q[3][:70]}")
            continue
        links[q[3]] = norm(q[0])
        ursprung.setdefault(norm(q[0]), []).append(q)
    for gruppe in ursprung.values():
        if len(gruppe) > 1:
            e.hinweis(f"{k}: {len(gruppe)} Links, aber nur ein Ursprung ({gruppe[0][0]})")
    return ursprung, primaer


def pruefe_karte(e, titel, f, quellen, heute):
    k = f"„{titel}“"
    geprueft = datum(f.get("Geprüft", ""))
    neu = bool(geprueft and geprueft >= NEUE_LINIE)
    for name in PFLICHT + (PFLICHT_NEU if neu else ()):
        if not f.get(name) or f[name].startswith("<"):
            e.fehler(f"{k}: Feld „{name}“ fehlt")
    for name in f.get("_mehrfach", []):
        e.fehler(f"{k}: Feld „{name}“ steht mehrfach")
    tore, torfehler = lies_tore(f.get("Tore", ""))
    for x in torfehler:
        e.fehler(f"{k}: {x}")
    for t, antwort in tore.items():
        if antwort != "ja":
            e.hinweis(f"{k}: Tor „{t}“ steht auf {antwort}, so nicht produzieren")
    for m in MERKMALE + (("Signale",) if neu else ()):
        if not f.get(m):
            continue
        r = re.match(r"(\w+) \[(\w+)\] *(.*)", f[m])
        if not r or r[1] not in STUFEN or r[2] not in GRUNDLAGEN or not r[3]:
            e.fehler(f"{k}: „{m}“ braucht Stufe [Grundlage] Grund, z. B. „mittel [Einschätzung] …“")
        elif r[2] == "Messwert" and not (re.search(r"\d", re.sub(r"\d{1,4}[.-]\d{1,2}[.-]\d{0,4}", "", r[3])) and re.search(r"\d{1,2}\.\d{1,2}\.|\d{4}-\d\d-\d\d", r[3])):
            e.fehler(f"{k}: „{m}“ nennt sich Messwert, hat aber keine Zahl mit Datum")
    if f.get("Überraschung", "").startswith("schwach") and f.get("Vorgang", "").startswith("schwach"):
        e.hinweis(f"{k}: Überraschung und Vorgang schwach, keine Geschichte erkennbar")
    if f.get("Lücke", "").startswith("stark") and re.match("schwach|unbekannt", f.get("Publikum", "")):
        e.hinweis(f"{k}: wenig Konkurrenz ist kein Nachweis für Interesse")
    ursprung, primaer = pruefe_quellen(e, k, quellen)
    if tore.get("Beleg") == "ja" and not primaer and len(ursprung) < 2:
        e.fehler(f"{k}: Tor „Beleg“ ohne Primärquelle und ohne zweiten Ursprung")
    fenster = f.get("Fenster", "")
    if fenster and fenster not in FRIST:
        e.fehler(f"{k}: Fenster muss A bis E sein")
    if neu and fenster in ("C", "D"):
        e.fehler(f"{k}: Fenster {fenster} (zeitlos) gibt es seit 01.01.2027 nicht mehr, ein aktueller Anlass ist Pflicht")
    if neu and f.get("Anlass") and not f["Anlass"].startswith("<"):
        a = datum(f["Anlass"][:10])
        if not a:
            e.fehler(f"{k}: „Anlass“ beginnt mit dem Datum (JJJJ-MM-TT)")
        elif (geprueft - a).days > 7:
            e.hinweis(f"{k}: Anlass war {(geprueft - a).days} Tage alt, als geprüft wurde. Was ist daran jetzt neu?")
    for name in ("Ereignis", "Geprüft"):
        d = datum(f.get(name, ""))
        if f.get(name) and not d and not (name == "Ereignis" and f[name].startswith("zeitlos")):
            e.fehler(f"{k}: „{name}“ ist kein Datum (JJJJ-MM-TT)")
        if d and name == "Geprüft":
            if d > heute:
                e.fehler(f"{k}: „Geprüft“ liegt in der Zukunft")
            elif fenster in FRIST and (heute - d).days > FRIST[fenster]:
                e.hinweis(f"{k}: vor {(heute - d).days} Tagen geprüft, Fenster {fenster} erlaubt {FRIST[fenster]}: neu prüfen")


def pruefe_behauptungen(e, t, heute, frist):
    m = re.search(r"^## Behauptungen\s*\n(.*?)(?=^## |\Z)", t, re.M | re.S)
    if not m:
        return 0
    zeilen = [[z.strip() for z in x.strip().strip("|").split("|")] for x in m[1].splitlines() if x.strip().startswith("|")][2:]
    for z in zeilen:
        k = f"Behauptung „{z[0][:45]}“"
        if len(z) != 7:
            e.fehler(f"{k}: {len(z)} statt 7 Spalten")
            continue
        _, status, ursprung, zweite, geprueft, bild, zuviel = z
        if status.lower() not in STATUS:
            e.fehler(f"{k}: Status „{status}“ unbekannt ({', '.join(STATUS)})")
        if not ursprung or not bild or not zuviel:
            e.fehler(f"{k}: Ursprung, Bild oder „zu viel“ fehlt")
        selbst = lambda s: norm(re.sub(r"\(.*?\)|\[|\]|https?://\S+", "", s))
        zweit = zweite.strip("–- ") and selbst(zweite)
        if zweit and zweit == selbst(ursprung):
            e.fehler(f"{k}: „unabhängig bestätigt“ nennt denselben Ursprung")
            zweit = ""
        if status.lower() == "bestätigt" and "(primär)" not in ursprung and not zweit:
            e.fehler(f"{k}: „bestätigt“ ohne Primärquelle und ohne zweite, unabhängige Bestätigung")
        if status.lower() in VORSICHT and bild and not re.search(VORSICHT[status.lower()], bild, re.I):
            e.fehler(f"{k}: {status} steht ohne Einschränkung im Bild")
        d = datum(geprueft)
        if not d:
            e.fehler(f"{k}: Prüfdatum fehlt (JJJJ-MM-TT)")
        elif d > heute:
            e.fehler(f"{k}: Prüfdatum liegt in der Zukunft")
        elif (heute - d).days > frist:
            e.hinweis(f"{k}: zuletzt vor {(heute - d).days} Tagen geprüft")
    return len(zeilen)


def pruefen(a, e):
    t = text(a.datei)
    heute = datum(a.heute) if a.heute else dt.date.today()
    if not heute:
        raise NichtGeprueft("--heute braucht JJJJ-MM-TT")
    ks = list(karten(t))
    for k in ks:
        pruefe_karte(e, *k, heute)
    fristen = [FRIST[f["Fenster"]] for _, f, _ in ks if f.get("Fenster") in FRIST]
    n = pruefe_behauptungen(e, t, heute, min(fristen, default=14))
    if not ks and not n:
        raise NichtGeprueft("keine Themenkarte und keine Behauptungen (ältere Dateien haben dieses Format nicht)")
    print(f"{len(ks)} Themenkarten, {n} Behauptungen. Geprüft ist nur die Form, nicht der Inhalt und nicht die Auswahl.")


def liste(a, e):
    ks = list(karten(text(a.datei)))
    if not ks:
        raise NichtGeprueft("keine Themenkarte gefunden")
    stufe = lambda f, m: (f.get(m, "?").split() or ["?"])[0]

    def tore(f):
        a, fehler = lies_tore(f.get("Tore", ""))
        return "fehlerhaft" if fehler or "Tore" in f.get("_mehrfach", []) else ", ".join(f"{t} {x}" for t, x in a.items() if x != "ja") or "alle ja"
    print("Thema | Bereich | Fenster | Tore | " + " | ".join(MERKMALE) + " | Aufwand | Format | Ursprünge")
    for titel, f, q in ks:
        print(" | ".join([titel, f.get("Bereich", "?"), f.get("Fenster", "?"), tore(f), *(stufe(f, m) for m in MERKMALE), f.get("Aufwand", "?"), f.get("Format", "?"), str(len({norm(x[0]) for x in q}))]))


def behandelt():
    for p in sorted((REPO / "skripte").glob("*.md")):
        if not p.name.startswith("._"):
            t = p.read_text(encoding="utf-8")
            kopf = " ".join(re.findall(r"^# (.*)$", t, re.M)[:4])
            yield p.stem, norm(p.stem.replace("-", " ") + " " + kopf)


def treffer(worte, minimum):
    w = {x for x in norm(worte).split() if len(x) > 2 and x not in FUELL}
    for name, kopf in behandelt():
        gleich = {x for x in w if re.search(rf"\b{re.escape(x)}", kopf)}
        if w and len(gleich) >= min(minimum, len(w)):
            yield name, gleich


def schon(a, e):
    funde = sorted(treffer(" ".join(a.woerter), 1), key=lambda x: -len(x[1]))
    for name, g in funde:
        print(f"{name}: {', '.join(sorted(g))}")
        e.hinweis(f"ähnlich: {name}")
    if not funde:
        print("Kein Treffer in skripte/ (Wortvergleich, andere Wörter für dieselbe Sache werden nicht erkannt).")


# SOCS=CAI heißt bei YouTube „nicht notwendige Cookies abgelehnt“.
KOPF = {"User-Agent": "Mozilla/5.0", "Accept-Language": "de-DE,de;q=0.9", "Cookie": "SOCS=CAI"}


def lade(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=KOPF), timeout=20) as r:
        return r.read(3_000_000).decode("utf-8", "ignore")


def eintraege(xml):
    sauber = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<!\[CDATA\[|\]\]>|<[^>]+>", "", s))).strip()
    for x in re.split(r"<(?:item|entry)\b", xml)[1:]:
        g = lambda tag: sauber((re.search(rf"<{tag}\b[^>]*>(.*?)</{tag}>", x, re.S) or ["", ""])[1])
        if g("title"):
            yield g("title"), g("link")


def stand():
    return f"Stand {dt.datetime.now():%d.%m.%Y, %H:%M} Uhr"


def trendliste(xml):
    """(Suchbegriff, „1000+“, erste Meldung dazu) aus dem Trends-Feed."""
    for x in xml.split("<item>")[1:]:
        g = lambda tag: html.unescape((re.search(rf"<{tag}>(.*?)</{tag}>", x, re.S) or ["", ""])[1]).strip()
        yield g("title"), g("ht:approx_traffic") or "?", g("ht:news_item_title")


def anstieg(tage):
    """tage: [{Artikel: Abrufe}], neuester zuerst. Gibt (Abrufe, Faktor oder None, Artikel), stärkste zuerst. None = vorher nicht in den Top 1000."""
    neu, alt = tage[0], tage[1:]
    for name, n in sorted(neu.items(), key=lambda x: -x[1]):
        if ":" in name or name == "Hauptseite":
            continue
        frueher = [t[name] for t in alt if name in t]
        faktor = n / statistics.median(frueher) if len(frueher) > len(alt) / 2 else None
        if faktor is None or faktor >= 2:
            yield n, faktor, name.replace("_", " ")


def trends(a, e):
    gut = 0
    try:
        print(f"## Google Trends DE ({stand()}, Suchen laut Google, grob gerundet)")
        for begriff, n, meldung in trendliste(lade(TRENDS)):
            gut += 1
            print(f"- {n:>8}  {begriff}  |  {meldung[:110]}")
    except Exception as f:  # noqa: BLE001
        e.hinweis(f"Quelle ausgefallen: Google Trends ({type(f).__name__}: {f})"[:120])

    def tag(d):
        try:
            return {x["article"]: x["views"] for x in json.loads(lade(f"{WIKI}{d:%Y/%m/%d}"))["items"][0]["articles"]}
        except Exception:  # noqa: BLE001 – der jüngste Tag fehlt oft noch
            return {}
    heute = dt.date.today()
    daten = [heute - dt.timedelta(i) for i in range(1, 10)]
    with ThreadPoolExecutor(3) as pool:
        da = [(d, t) for d, t in zip(daten, pool.map(tag, daten)) if t]
    if len(da) < 4:
        e.hinweis(f"Wikipedia: nur {len(da)} Tage abrufbar, kein Anstieg berechnet")
    else:
        gut += 1
        print(f"\n## Wikipedia DE, Abrufe am {da[0][0]:%d.%m.%Y}, mindestens verdoppelt gegen die {len(da) - 1} Tage davor")
        for n, faktor, name in list(anstieg([t for _, t in da]))[:a.je]:
            print(f"- {n:>8}  {'neu  ' if faktor is None else f'x{faktor:.1f} '}  {name}")
    if not gut:
        raise NichtGeprueft("keine Trendquelle erreichbar")
    print("\nSport, Fernsehen und Todesfälle überwiegen oft. Ein Suchtrend zeigt Interesse, nicht dass es eine Geschichte gibt.")


def videos(xml):
    for x in xml.split("<entry>")[1:]:
        g = lambda muster: (re.search(muster, x, re.S) or ["", ""])[1]
        if g(r'views="(\d+)"'):
            yield {"aufrufe": int(g(r'views="(\d+)"')), "zeit": dt.datetime.fromisoformat(g(r"<published>(.*?)</published>")), "titel": html.unescape(g(r"<title>(.*?)</title>")),
                   "id": g(r"videoId>(.*?)<"), "art": "Short" if "/shorts/" in x else "Video"}


def ausreisser_finden(liste, jetzt, faktor=2.0):
    """Shorts nur mit Shorts, Videos nur mit Videos vergleichen. Der Median kommt nur aus Veröffentlichungen, die älter als ein Tag sind."""
    for art in ("Short", "Video"):
        gruppe = [v for v in liste if v["art"] == art]
        for v in gruppe:
            andere = [w["aufrufe"] for w in gruppe if w is not v and (jetzt - w["zeit"]).total_seconds() > 86400]
            if len(andere) >= 3 and statistics.median(andere) and v["aufrufe"] >= faktor * statistics.median(andere):
                yield {**v, "faktor": v["aufrufe"] / statistics.median(andere), "vergleich": len(andere)}


def ausreisser(a, e):
    namen = [k.lstrip("@") for k in a.kanaele] or KANAELE

    def hole(k):
        try:
            kennung = re.search(r'"externalId":"(UC[\w-]{22})"', lade(f"https://www.youtube.com/@{urllib.parse.quote(k)}"))[1]
            return list(videos(lade(f"https://www.youtube.com/feeds/videos.xml?channel_id={kennung}")))
        except Exception as f:  # noqa: BLE001
            return f"{type(f).__name__}: {f}"
    with ThreadPoolExecutor(6) as pool:
        alle = list(zip(namen, pool.map(hole, namen)))
    jetzt, funde, gut = dt.datetime.now(dt.timezone.utc), [], 0
    for k, r in alle:
        if isinstance(r, str) or not r:
            e.hinweis(f"Kanal nicht lesbar: @{k} ({str(r)[:60]})")
            continue
        gut += 1
        funde += [(v, k) for v in ausreisser_finden(r, jetzt) if (jetzt - v["zeit"]).days <= a.tage]
    if not gut:
        raise NichtGeprueft("kein Kanal lesbar")
    print(f"## Mindestens doppelt so viele Aufrufe wie üblich, höchstens {a.tage} Tage alt ({stand()}, {gut} Kanäle)")
    for v, k in sorted(funde, key=lambda x: -x[0]["faktor"]):
        print(f"- x{v['faktor']:.1f}  {v['aufrufe']:>8}  {v['zeit']:%d.%m.}  {v['art']}  @{k}: {v['titel'][:90]}  (Vergleich: {v['vergleich']})  https://youtu.be/{v['id']}")
    print("Grundlage sind nur die letzten 15 Veröffentlichungen je Kanal. Der Faktor sagt, dass etwas lief, nicht warum.")


def zahl(s):
    m = re.search(r"([\d.,]+)\s?(Mio|Mrd)?", s.replace("\xa0", " "))
    if not m:
        return 0
    return int(float(m[1].replace(".", "").replace(",", ".")) * {"Mio": 1e6, "Mrd": 1e9}[m[2]]) if m[2] else int(re.sub(r"\D", "", m[1]) or 0)


def suchtreffer(seite):
    m = re.search(r"ytInitialData\s*=\s*(\{.+?\});</script>", seite, re.S)
    if not m:
        raise ValueError("YouTube liefert keine Trefferliste")
    funde = {}

    def geh(x):
        if isinstance(x, dict):
            v = x.get("videoRenderer")
            if v and "videoId" in v:
                t = lambda n: v.get(n, {}).get("simpleText", "?")
                funde[v["videoId"]] = (zahl(t("viewCountText")), t("publishedTimeText"), t("lengthText"), (v.get("ownerText", {}).get("runs") or [{}])[0].get("text", "?"), v["title"]["runs"][0]["text"])
            for y in x.values():
                geh(y)
        elif isinstance(x, list):
            for y in x:
                geh(y)
    geh(json.loads(m[1]))
    return sorted(funde.values(), reverse=True)


def messen(a, e):
    def hole(q):
        try:
            return suchtreffer(lade("https://www.youtube.com/results?sp=CAMSAggD&search_query=" + urllib.parse.quote(q)))
        except Exception as f:  # noqa: BLE001
            return f"{type(f).__name__}: {f}"
    with ThreadPoolExecutor(4) as pool:
        alle = list(zip(a.suchen, pool.map(hole, a.suchen)))
    print(f"YouTube, diese Woche, nach Aufrufen ({stand()})")
    gut = 0
    for q, r in alle:
        if isinstance(r, str):
            e.hinweis(f"Suche fehlgeschlagen: {q} ({r[:80]})")
            continue
        gut += 1
        print(f"\n## {q}: {len(r)} Treffer auf der ersten Seite")
        for n, alter, laenge, kanal, titel in r[:a.je]:
            print(f"- {n:>8}  {alter}  {laenge}  {kanal}: {titel[:90]}")
    if not gut:
        raise NichtGeprueft("keine Suche gelungen")
    print("\nHohe Zahlen zeigen Interesse, wenige Treffer nur wenig Angebot. YouTube übersetzt Titel: Sprache am Video prüfen. Passt der Treffer überhaupt zum Thema?")


def signale(a, e):
    alle = [(b, n, u) for b, fs in FEEDS.items() for n, u in fs]

    def hole(x):
        try:
            return list(eintraege(lade(x[2])))[:a.je] or "leer"
        except Exception as f:  # noqa: BLE001 – jeder Ausfall wird gemeldet, keiner versteckt
            return f"{type(f).__name__}: {f}"
    with ThreadPoolExecutor(6) as pool:
        ergebnisse = list(pool.map(hole, alle))
    letzter, gut = None, 0
    for (bereich, name, _), r in zip(alle, ergebnisse):
        if bereich != letzter:
            print(f"\n## {bereich}")
            letzter = bereich
        if isinstance(r, str):
            e.hinweis(f"Quelle ausgefallen: {name} ({r[:80]})")
            continue
        gut += 1
        for titel, link in r:
            alt = [n for n, _ in treffer(titel, 2)]
            print(f"- [{name}] {titel[:140]}{'  (ähnlich: ' + alt[0] + ')' if alt else ''}\n    {link[:160]}")
    if not gut:
        raise NichtGeprueft("keine Quelle erreichbar")
    print(f"\n{gut} von {len(alle)} Quellen gelesen. Eine Überschrift ist ein Hinweis, kein Beleg und kein Messwert.")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest="was", required=True)
    s.add_parser("signale").add_argument("--je", type=int, default=6)
    s.add_parser("trends").add_argument("--je", type=int, default=25)
    x = s.add_parser("ausreisser")
    x.add_argument("kanaele", nargs="*")
    x.add_argument("--tage", type=int, default=7)
    x = s.add_parser("messen")
    x.add_argument("suchen", nargs="+")
    x.add_argument("--je", type=int, default=5)
    s.add_parser("schon").add_argument("woerter", nargs="+")
    x = s.add_parser("pruefen")
    x.add_argument("datei")
    x.add_argument("--heute", help="Stichtag JJJJ-MM-TT, sonst heute")
    s.add_parser("liste").add_argument("datei")
    a = p.parse_args()
    e = Ergebnis()
    {"signale": signale, "trends": trends, "ausreisser": ausreisser, "messen": messen, "schon": schon, "pruefen": pruefen, "liste": liste}[a.was](a, e)
    for b in e.befunde:
        print(f"{b['stufe']}: {b['text']}")
    return e


if __name__ == "__main__":
    ausfuehren("themen", main)
