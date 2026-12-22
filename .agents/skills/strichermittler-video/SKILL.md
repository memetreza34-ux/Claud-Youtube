---
name: strichermittler-video
description: Produziert Shorts, Reels und lange Videos für Der Strichermittler. Nur bei ausdrücklichem Produktionsauftrag verwenden, nicht für Analyse, Review, Reparatur oder Regeländerungen.
---

# Strichermittler-Videoproduktion (Codex, Antigravity)

1. Modus in [AGENTS.md](../../../AGENTS.md) bestimmen. Kein Produktionsauftrag, oder die Produktion ruht laut [PROJEKTSTAND.md](../../../PROJEKTSTAND.md): hier aufhören.
2. `bash .agents/skills/strichermittler-video/scripts/preflight.sh` im Projektordner, vor Flow `flow_status`.
3. Weiter wie [video-produzieren](../../../.claude/skills/video-produzieren/SKILL.md) mit dem Ablauf in [PRODUKTION.md](../../../PRODUKTION.md). Szenen nach [szene-gestalten](../../../.claude/skills/szene-gestalten/SKILL.md). Die Prüf-Agenten sind Textdateien in `.claude/agents/`, sie lassen sich als Anleitung für einen unabhängigen Durchgang nutzen.
4. Betrifft der Auftrag nur Bild oder Schnitt, bleibt die freigegebene Tonspur.
