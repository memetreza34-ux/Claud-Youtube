---
name: video-produzieren
description: Produziert ein komplettes Video für Der Strichermittler bis zur fertigen Ablage – Reel/Short (9:16) oder langes Video (16:9). Nur verwenden, wenn Arman ausdrücklich ein neues Video oder die Neufassung eines Videos beauftragt („mach ein Reel über …“, „produzier das Video neu“). Nicht für Analyse, Review, Kritik, Ideen, Skript allein, Reparaturen am Code oder Änderungen an Regeln.
---

# Video produzieren

**Vor dem ersten Schritt:** Hat Arman eine Produktion beauftragt, und ruht sie laut `PROJEKTSTAND.md` nicht? Sonst stoppen und nur den kleineren Modus aus `AGENTS.md` ausführen. Neue Stimme, Flow-Bilder und Render nur im beauftragten Umfang.

Ablauf und Abnahme stehen in `PRODUKTION.md` (Schritte 1–8), hier nur, was je Schritt zu lesen ist:

| Schritt | Lesen | Ergebnis |
|---|---|---|
| 1 Thema und Recherche | `planung/themen.md`, `planung/kanal.md`, `planung/kanal-lernen.md` | `skripte/<video>.md` mit Themenkarte, Quellen und Behauptungen |
| 2 Skript und Bildidee | `planung/reel-regeln.md`, `planung/erzaehlformen.md` (Übergänge, Sprechsprache), lang auch `planung/langvideo-regeln.md` | `skripte/sprechtexte/<video>.txt`, Bildidee in `skripte/<video>.md`, beide Prüf-Agenten sauber |
| 3 Stimme | `planung/stimme.md` | `audio.wav`, `untertitel.json`, `<video>-zeiten.ts` |
| 4–5 Szenen | Skill `szene-gestalten`, `figur/MASTER.md` nur für neue Posen | Plan, Komposition in `Root.tsx`, geprüfte Vorschau |
| 6–8 Abgabe | `PRODUKTION.md` | Video, Cover, Caption, `_intern/abnahme.txt`, Ablage |

- **Schritt 2 nicht abkürzen:** frei erzählen → Erzählkette → Höhepunkt → Text. Wer mit der Behauptungstabelle beginnt, schreibt eine Meldung. Zwei bis drei Shorts eines Vorbilds zum selben Themenbereich vorher als Text lesen (`tools/yt_text.py`), nur für Tempo und Übergänge.
- Befehle: `tools/LIES-MICH.md`, nur den passenden Abschnitt. Prüf-Agenten immer mit dem absoluten Pfad des aktuellen Projektordners beauftragen.
- `video-kritiker` über die **Vorschau**, mit Sprechtext, bevor final gerendert wird. K.-o.-Punkte zuerst beheben.
- Lang: danach 2–3 Shorts nach `planung/langvideo-regeln.md`.
- Zum Schluss Ordner öffnen und Arman zeigen. Eine Zeile ins Tagebuch `/Volumes/T7/strichermittler-auswertung/tagebuch.md`. Neue Regel nur nach `AGENTS.md`, Abschnitt 3.
