"""Anweisungen: Links gehen, jede Regel hat eine Fundstelle, abgeschaffte Formeln kommen nicht zurück."""
import re
import subprocess
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
AKTIV = [REPO / p for p in ("AGENTS.md", "CLAUDE.md", "PRODUKTION.md", "README.md", "tools/LIES-MICH.md", "animationen/README.md",
                            "animationen/src/szenen/LIES-MICH.md", "figur/MASTER.md", "planung/reel-regeln.md", "planung/regie-system.md",
                            "planung/langvideo-regeln.md", "planung/kanal.md", "planung/kanal-lernen.md", "planung/stimme.md")]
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
                             ("planung/reel-regeln.md", "## Hook"), ("planung/reel-regeln.md", "## Begrüßung"),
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
        "Begrüßung als Pflichtplatz": r"immer (?:direkt )?nach dem Hook",
    }

    def test_abgeschaffte_formeln(self):
        funde = [f"{p.relative_to(REPO)}: {n}" for p in AKTIV for n, r in self.ABGESCHAFFT.items() if re.search(r, lies(p), re.I)]
        self.assertEqual(funde, [])

    def test_eine_fundstelle(self):
        """Diese Regeln stehen wortnah nur in ihrer maßgeblichen Datei."""
        for muster, datei in ((r"§ 51 UrhG", "PRODUKTION.md"), (r"hdiutil attach", "tools/LIES-MICH.md"), (r"Quality 100", "tools/LIES-MICH.md"),
                              (r"\*\*Unschuldsvermutung:", "planung/kanal.md"), (r"60 px Inter", "planung/regie-system.md"),
                              (r"\| Bildbarkeit \|", "PRODUKTION.md")):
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
