---
name: szene-gestalten
description: Plant, baut oder verbessert eine einzelne Szene eines Strichermittler-Videos (9:16 oder 16:9), sodass der Gedanke sofort klar wird. Verwenden bei „mach die Szene besser“, „wie zeigen wir …“, „die Animation ist zu einfach“ oder beim Bauen eines Szenenplans.
---

# Szene gestalten

Lies `planung/regie-system.md`. Belege oder Nachbauten in der Szene: zusätzlich „Belege und Nachgestelltes“ in `planung/reel-regeln.md`. Nur zum Nachschlagen: `planung/visuelle-techniken.md` (Machart), `tools/LIES-MICH.md` (Befehle).

**Umfang:** Reine Planung oder Kritik braucht keinen Render. Rendern, Flow und neue Downloads nur, wenn der Modus es erlaubt (`AGENTS.md`, Abschnitt 1).

1. **Gedanke:** ein Satz, was der Zuschauer danach verstanden hat. Steht er schon in der Zeile „Stimme sagt … | man sieht …“ der Bildidee, die nehmen. Zeile in der Tabelle „Was braucht der Gedanke?“ wählen. Komplexe Szene: die sechs Fragen.
2. **Zwei Ideen**, eine davon die einfachste (echtes Material oder vorhandener Baustein). Die klarere nehmen, nicht die aufwendigere.
3. **Eine Veränderung** festlegen, die den Gedanken trägt, und auf ihr Wort legen (`<video>-zeiten.ts`). Alles andere bleibt ruhig. Der größte Aufwand gehört in die Szene, in der er am meisten erklärt, oft der Höhepunkt.
4. **Bauen:** Baustein anpassen oder Komponente in `animationen/src/szenen/` (`useFlaeche()`, Eintrag `{ typ: "eigen", … }`, `eigeneSzenen`). Weiche Anläufe (`ausholen`, `schwung`, `nachziehen`), eine helle Stelle. Nachbau mit `<Kennzeichnung>`. Remotion-Fragen (Übergänge, Schrift messen, Zuschnitt): Skill `remotion-markup`, falls vorhanden.
5. **Ansehen:** `tools/szene.sh <Id> <von> <bis>`, Bögen mit Read öffnen. Fehler beheben, Hinweise beurteilen.
6. **Weglassen:** Was kann raus, ohne dass der Gedanke leidet? Erst danach über Zusätze nachdenken.
7. Überzeugt sie nach zwei Runden nicht, die Idee wechseln statt weiter zu polieren. Für diese Szene lohnt ein Vergleich mit einem Vorbild (`tools/yt_storyboard.py`, nur Machart).
