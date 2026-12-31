"""Anweisungen: Links gehen, jede Regel hat eine Fundstelle, abgeschaffte Formeln kommen nicht zurück."""
import re
import subprocess
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
AKTIV = [REPO / p for p in ("AGENTS.md", "CLAUDE.md", "PRODUKTION.md", "README.md", "tools/LIES-MICH.md", "animationen/README.md",
                            "animationen/src/szenen/LIES-MICH.md", "figur/MASTER.md", "planung/reel-regeln.md", "planung/regie-system.md",
                            "planung/langvideo-regeln.md", "planung/kanal.md", "planung/themen.md", "planung/kanal-lernen.md", "planung/stimme.md")]
AKTIV += sorted((REPO / ".claude").rglob("*.md")) + sorted((REPO / ".agents").rglob("SKILL.md"))
AKTIV = [p for p in AKTIV if not p.name.startswith("._")]


def lies(p):
    return Path(p).read_text(encoding="utf-8")


def alle_md():
    r = subprocess.run(["git", "ls-files", "-co", "--exclude-standard", "*.md"], cwd=REPO, capture_output=True, text=True, check=True)
    return [REPO / z for z in r.stdout.splitlines() if (REPO / z).exists() and not Path(z).name.startswith("._")]


class Links(unittest.TestCase):
    def test_interne_links(self):
        kaputt = []
        for p in alle_md():
            if "archiv" in p.relative_to(REPO).parts:
                continue  # alte Fassungen, Links stammen vom alten Ort
            for ziel in re.findall(r"\]\((?!https?:|mailto:|#)<?([^)>\s]+)>?\)", lies(p)):
                if not (p.parent / re.sub(r"(#.*|:\d+)$", "", ziel)).exists():
                    kaputt.append(f"{p.relative_to(REPO)} → {ziel}")
        self.assertEqual(kaputt, [])

    def test_genannte_dateien(self):
        """`planung/x.md`, `tools/y.py` … in aktiven Anweisungen müssen existieren."""
        fehlt = []
        for p in AKTIV:
            for ziel in re.findall(r"`((?:planung|tools|figur|docs|animationen/src|\.claude)/[\w./-]+\.(?:md|py|sh|mjs|tsx?|txt))", lies(p)):
                if not (REPO / ziel).exists():
                    fehlt.append(f"{p.relative_to(REPO)} → {ziel}")
        self.assertEqual(fehlt, [])

    def test_abschnitte(self):
        """Verweise auf benannte Abschnitte treffen eine Überschrift."""
        for datei, titel in (("planung/reel-regeln.md", "## Belege und Nachgestelltes"), ("planung/reel-regeln.md", "## Skript-Kopf"),
                             ("planung/reel-regeln.md", "## Bildidee"), ("planung/reel-regeln.md", "## Erzählen"), ("planung/reel-regeln.md", "## Hook"), ("planung/reel-regeln.md", "## Begrüßung"),
                             ("planung/regie-system.md", "## 3."), ("planung/regie-system.md", "## 4."), ("planung/regie-system.md", "## 5."),
                             ("planung/regie-system.md", "## 6."), ("AGENTS.md", "## 1."), ("AGENTS.md", "## 3.")):
            self.assertIn("\n" + titel, lies(REPO / datei), datei)


class Regeln(unittest.TestCase):
    ABGESCHAFFT = {
        "jedes Schlüsselwort animieren": r"jedes Schlüsselwort|Kein Satz ohne Zustand",
        "starre Standzeit": r"nie länger als \d|nichts über 3 s|kein Zustand länger als",
        "Prozent-Rahmung": r"55\s*[–-]\s*90\s*%|60\s*[–-]\s*80\s*%",
        "Wechselquote": r"4 von 6|vier von sechs",
        "ohne Grenzen": r"ohne Grenzen",
        # Bis 31.12.2026 stand hier „Begrüßung als Pflichtplatz“. Arman hat die Begrüßung in regulären Shorts wieder festgelegt.
        "Begrüßung freigestellt": r"vier erlaubte Formen|Direkt weiter:\*\* keine Begrüßung|optionale Signatur",
        "Text am Bild kürzen": r"einmal an ihr kürzen",
    }

    def test_abgeschaffte_formeln(self):
        funde = [f"{p.relative_to(REPO)}: {n}" for p in AKTIV for n, r in self.ABGESCHAFFT.items() if re.search(r, lies(p), re.I)]
        self.assertEqual(funde, [])

    def test_eine_fundstelle(self):
        """Diese Regeln stehen wortnah nur in ihrer maßgeblichen Datei."""
        for muster, datei in ((r"§ 51 UrhG", "PRODUKTION.md"), (r"hdiutil attach", "tools/LIES-MICH.md"), (r"Quality 100", "tools/LIES-MICH.md"),
                              (r"\*\*Unschuldsvermutung:", "planung/kanal.md"), (r"60 px Inter", "planung/regie-system.md"),
                              (r"\*\*Vier Tore\.\*\*", "planung/themen.md")):
            self.assertEqual([str(p.relative_to(REPO)) for p in AKTIV if re.search(muster, lies(p))], [datei], muster)

    def test_einstieg_bleibt_kurz(self):
        for datei, grenze in (("AGENTS.md", 600), ("CLAUDE.md", 200)):
            self.assertLessEqual(len(lies(REPO / datei).split()), grenze, datei)
        self.assertIn("AGENTS.md", lies(REPO / "CLAUDE.md"))


class Skills(unittest.TestCase):
    def test_kopf_und_verweise(self):
        ordner = {p.parent.name: lies(p) for p in AKTIV if p.name == "SKILL.md"}
        agenten = {p.stem: lies(p) for p in AKTIV if p.parent.name == "agents"}
        for name, t in {**ordner, **agenten}.items():
            self.assertRegex(t, rf"\A---\nname: {re.escape(name)}\ndescription: \S", name)
        claude = lies(REPO / "CLAUDE.md")
        for name in list(agenten) + [n for n in ordner if n != "strichermittler-video"]:
            self.assertIn(f"`{name}`", claude)

    def test_produktion_nur_mit_auftrag(self):
        for p in (".claude/skills/video-produzieren/SKILL.md", ".agents/skills/strichermittler-video/SKILL.md"):
            kopf, rest = lies(REPO / p).split("---")[1:3]
            self.assertRegex(kopf, r"[Nn]ur .*(beauftragt|Produktionsauftrag)", p)
            self.assertRegex(kopf, r"[Nn]icht für Analyse, Review", p)
            self.assertIn("PROJEKTSTAND.md", rest, p)

    def test_kritiker_ko_vor_note(self):
        t = lies(REPO / ".claude/agents/video-kritiker.md")
        self.assertLess(t.index("K.-o.-Punkte"), t.index("Note 1–10"))
        for w in ("Kontext fehlt", "Unklare Aussage", "Irreführender Beleg", "Unlesbar", "Überladen", "Bild und Aussage"):
            self.assertIn(w, t)
        self.assertIn("nicht beurteilbar", t)


class Projektordner(unittest.TestCase):
    """Anweisungen gelten im aktuellen Checkout. Fest sein dürfen nur T7-Medien und externe Werkzeuge."""
    FEST = re.compile(r"/Volumes/Mac-Projekte|/Users/|~/Strichermittler|Home/Strichvermittler")

    def test_skills_und_agenten_ohne_festen_projektpfad(self):
        dateien = [p for o in (".claude", ".agents") for p in (REPO / o).rglob("*")
                   if p.is_file() and p.suffix in (".md", ".sh", ".py", ".mjs", ".json", ".yaml", ".yml")
                   and not p.name.startswith("._") and p.name != "settings.local.json"]
        self.assertGreater(len(dateien), 6)
        self.assertEqual([f"{p.relative_to(REPO)}: {m}" for p in dateien for m in self.FEST.findall(lies(p))], [])

    def test_uebrige_anweisungen(self):
        """Der Hauptordner steht nur einmal, als Ort der privaten Medien."""
        funde = [(str(p.relative_to(REPO)), z) for p in AKTIV for z in lies(p).splitlines() if self.FEST.search(z)]
        self.assertEqual([d for d, _ in funde], ["tools/LIES-MICH.md"], funde)
        self.assertIn("privater Medienbestand", funde[0][1])
        self.assertIn("git rev-parse --show-toplevel", lies(REPO / "tools/LIES-MICH.md"))

    def test_t7_medien_bleiben_fest(self):
        self.assertIn("/Volumes/T7/strichermittler-tmp/", lies(REPO / "tools/LIES-MICH.md"))
        self.assertIn("ssd_dir=/Volumes/T7", lies(REPO / ".agents/skills/strichermittler-video/scripts/preflight.sh"))


class Bildidee(unittest.TestCase):
    """Skript und Bildidee werden zusammen geprüft, bevor die Stimme entsteht."""

    def test_reihenfolge(self):
        t = lies(REPO / "PRODUKTION.md")
        orte = [t.index(w) for w in ("## 1. Thema", "Quellen und Behauptungen", "Fließtext, dann die grobe Bildidee", "Text und Bildidee zusammen",
                                     "## 3. Stimme und Wortzeiten", "## 4. Szenenplan", "## 5. Bauen")]
        self.assertEqual(orte, sorted(orte))

    def test_kurz_und_ohne_technik(self):
        abschnitt = lies(REPO / "planung/reel-regeln.md").split("## Bildidee", 1)[1].split("\n## ", 1)[0]
        self.assertEqual(len(re.findall(r"^\d\. ", abschnitt, re.M)), 6)
        self.assertLessEqual(len(abschnitt.split()), 110)

    def test_pruefer_hoert_zuerst_nur_den_text(self):
        t = lies(REPO / ".claude/agents/skript-pruefer.md")
        self.assertLess(t.index("**Nacherzählen:**"), t.index("## Zweite Nachricht: Bildidee"))
        self.assertIn("Gemeinsames Urteil", t)

    def test_vier_urteile_stehen_an_beiden_stellen(self):
        """Ein guter Text mit schwacher Bildidee geht nicht zurück ins Skript."""
        pruefer, ablauf = lies(REPO / ".claude/agents/skript-pruefer.md"), lies(REPO / "PRODUKTION.md")
        for urteil in ("TEXT NACHBESSERN", "BILDIDEE NACHBESSERN", "THEMA ODER ERZÄHLWEISE PRÜFEN", "VERTONEN"):
            self.assertIn(f"„{urteil}“:", pruefer)
            self.assertIn(f"| {urteil} |", ablauf)
        self.assertRegex(ablauf, r"\| BILDIDEE NACHBESSERN \| Text bleibt")
        self.assertNotIn("NICHT VERTONEN", pruefer + ablauf)


class Skriptverfahren(unittest.TestCase):
    """Erst erzählen, dann schreiben. Kein Punktwert verdeckt ein Verständnisproblem."""

    def test_reihenfolge_in_reel_regeln(self):
        t = lies(REPO / "planung/reel-regeln.md").split("## Erzählen", 1)[1].split("\n## ", 1)[0]
        orte = [t.index(w) for w in ("**Frei erzählen.**", "**Erzählkette.**", "**Schreiben,**", "**Glätten nach dem Faktencheck.**")]
        self.assertEqual(orte, sorted(orte))
        ablauf = lies(REPO / "PRODUKTION.md")
        self.assertLess(ablauf.index("3. Agent `faktenpruefer`"), ablauf.index("4. **Glätten:**"))
        self.assertLess(ablauf.index("4. **Glätten:**"), ablauf.index("## 3. Stimme"))

    def test_uebergaenge_und_aufwand_bleiben_frei(self):
        regeln, pruefer = lies(REPO / "planung/reel-regeln.md"), lies(REPO / ".claude/agents/skript-pruefer.md")
        for t in (regeln, pruefer):
            self.assertNotRegex(t, r"Passt nur „außerdem“|beginnt mit seinem Verbindungswort")
        self.assertIn("chronologische Erzählung", regeln)
        for p in ("planung/reel-regeln.md", ".claude/agents/video-kritiker.md", ".claude/skills/szene-gestalten/SKILL.md"):
            self.assertRegex(lies(REPO / p), r"am meisten erklärt", p)
        self.assertRegex(regeln, r"ungefähr 60–90 Sekunden")
        self.assertIn("keine Voraussetzung", lies(REPO / "planung/kanal-lernen.md"))

    def test_begruessung_ueberall_gleich(self):
        satz = "Willkommen beim Strichermittler."
        self.assertIn(f"Hook → „{satz}“ → Geschichte", lies(REPO / "planung/reel-regeln.md"))
        self.assertIn(f'GRUSS = "{satz}"', lies(REPO / "tools/skriptcheck.py"))

    def test_pruefer_beantwortet_zehn_fragen_ohne_note(self):
        t = lies(REPO / ".claude/agents/skript-pruefer.md")
        fragen = t.split("zehn Fragen beantworten", 1)[1].split("\n## ", 1)[0]
        self.assertEqual([int(n) for n in re.findall(r"^(\d+)\. ", fragen, re.M)], list(range(1, 11)))
        self.assertNotRegex(t, r"Note 1|/10|unter 8")
        self.assertIn("gilt immer, wenn einer dieser Punkte zutrifft", t)


class Kennzeichnung(unittest.TestCase):
    """Nachgebaute Belege tragen ihre Marke im Bild, erfundene Behördenakten gibt es nicht."""
    SRC = REPO / "animationen" / "src"

    def test_bausteine_kennzeichnen_selbst(self):
        t = lies(self.SRC / "doku-bausteine2.tsx")
        for name in ("ChatVerlauf", "Terminal", "Fallakte"):
            start = re.search(rf"export const {name}\b", t).start()
            naechste = re.search(r"\nexport const ", t[start + 10:])
            block = t[start: start + 10 + naechste.start()] if naechste else t[start:]
            self.assertRegex(block, r"<Kennzeichnung|KENN_AKTE", name)

    def test_reel11_ohne_erfundene_akte(self):
        t = re.sub(r"/\*.*?\*/|//.*", "", lies(self.SRC / "szenen" / "reel11-verivox.tsx"))
        for w in ("ERMITTLUNGSAKTE", "St.A. Heidelberg", "Suche in Datenbanken", "Leak-Plattformen", "31. Oktober"):
            self.assertNotIn(w, t)
        self.assertIn("Kennzeichnung", t)
        self.assertIn("BEISPIEL", t)


if __name__ == "__main__":
    unittest.main()
