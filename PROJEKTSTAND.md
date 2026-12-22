# Der Strichermittler – Übergabe für ChatGPT, Codex und Claude

**22.12.2026 · Phase 01 – Korrekturrunde 01a umgesetzt, Nachprüfung durch ChatGPT steht aus.** Branch `qualitaet-phase-01`, Ausgangspunkt des Reviews war `1faea20` (Code `cebad43`, Basis `37d80cb`). Bericht: [phase-01.md, Abschnitt 7](docs/qualitaetsueberarbeitung/phase-01.md). Antworten zur Gestaltung: [phase-01a-gestaltung.md](docs/qualitaetsueberarbeitung/phase-01a-gestaltung.md). Kein Merge. Phase 02 nicht begonnen.

**Erledigter Auftrag 01a:** Rückläufige Wortenden werden vor dem Schreiben abgelehnt, kurze Überlappungen bleiben erlaubt. Teilprüfungen mit `--nur` melden sich als Teilprüfung ohne Produktionsfreigabe, auch in der JSON-Datei. Branch-Übersicht und Merge-Vorschlag stehen im Bericht.

**Nächster Schritt:** ChatGPT prüft den Unterschied `1faea20..qualitaet-phase-01`. Danach entscheidet Arman über die Zusammenführung.

## Hier weiterarbeiten

1. Zuerst diesen Stand auf main lesen. Dann aktuelle Branches, neue Commits und den Bericht `docs/qualitaetsueberarbeitung/phase-01.md` auf Claudes Arbeitsbranch prüfen. Bei älteren lokalen Kopien die GitHub-Fassung vergleichen. Laufende Arbeit nicht doppelt beginnen.
2. Claude setzt um, prüft Gegenargumente und liefert Branch, Commit, Tests, offene Risiken und begründete Einwände. Eigener Branch, kein automatischer Merge oder Force-Push. Arman vermittelt die Antworten.
3. ChatGPT prüft Diff und Testfälle unabhängig, reproduziert Fehler soweit möglich und schreibt den nächsten kopierbaren Prompt für Claude. Bei Lücken zuerst Korrekturauftrag. Phase 02 erst nach Abnahme von Phase 01.
4. Bei jeder Übergabe den Stand oben aktualisieren und unten einen Eintrag ergänzen. Datum, Phase, Branch und geprüften Code-Commit, Änderungen, Testresultate, ungeprüfte Punkte, nächste Aufgabe und Zuständigkeit festhalten. Claude dokumentiert auf seinem Branch, ChatGPT führt nach dem Review die Übersicht auf main fort. Keine automatische Synchronisierung.

## Kosten und Produktion

Während Phase 01–11 bleibt der Produktionsautopilot für diese Überarbeitung aus. Keine Shorts, Szenenrender, neuen Bilder, Voiceovers, Flow-Aufträge, kostenpflichtigen APIs oder Veröffentlichungen. Vorhandenes Material, synthetische Daten und lokale Tests verwenden. Private Medien und Stimme auf der T7 lassen. Erst nach den Korrekturen in Phase 12 ein einziges Test-Short gemeinsam auswerten. Bestehende Freigaben für kostenpflichtige Schritte beachten.

## Abnahme von Phase 01

- Zeitmarken atomar schreiben. Fehlende Pflichtmarke muss mit Fehlercode abbrechen und die alte Datei erhalten. Doppelte Namen, ungültige Zeiten, Präfixe und @ab testen.
- Szenenpläne vorab auf Lücken, Überlappungen, Dauer und fehlende Komponenten prüfen. Keine unbemerkte letzte oder leere Szene. Bildrate und beabsichtigte Übergänge berücksichtigen.
- Rand, Ton, Bewegung, Neuigkeit, Cover und Hook prüfen. Technische Fehler, Hinweise und ausgefallene Prüfungen getrennt melden. Wiederholte Wörter im Ton berücksichtigen.
- Im Produktionsmodus mindestens fünf unterschiedliche Hooks und Gewinner ab 8 Punkten verlangen. Diagnose einzelner Hooks erhalten.
- Lokalen Prüfablauf mit Regressionstests, Python, TypeScript, ESLint, Kompositionen, JSON, Abhängigkeiten und Schutz privater Dateien belegen. Öffentlichen Checkout und vollständige T7-Prüfung getrennt ausweisen.

## Reihenfolge der weiteren Arbeit

02 Anweisungen und Projektstruktur · 03 Kanalidentität und Wettbewerbsanalyse · 04 Themen und Faktenprüfung · 05 Hook und Neugier · 06 Skript und Dramaturgie · 07 Stimme · 08 Bildgestaltung · 09 Animation und Kamera · 10 Schnitt, Ton und Untertitel · 11 Cover, Titel, Qualitätskontrolle und Zuschauerdaten · 12 Gesamtprüfung und ein Test-Short.

Für Phase 05/06 am bestehenden webgo-Reel untersuchen, ob die Begrüßung ab 6,16 s den Spannungsbogen unterbricht und ob die Schlüssel-Erklärung ab 28,46 s früher verständlich werden sollte. Das sind Hypothesen ohne bestätigte Zuschauerdaten.

## Verlauf

- 22.12.2026 · ChatGPT hat bei d3f48b1 mit synthetischen Daten reproduziert, dass eine fehlende Wortmarke die Ausgabe überschreibt und Exit-Code 0 liefert. Prompt 01 übergeben. Nächster Schritt ist Claudes Umsetzung mit Testbericht, danach unabhängiges Review.
- 22.12.2026 · Phase 01 · Claude · Branch `qualitaet-phase-01`, Code-Commit cebad43. Zeitmarken, Szenenplan-Prüfung, Exit-Codes, Hook-Wettbewerb, `tools/pruefen.py`, 53 Python- und 14 Node-Tests, alle bestanden. Öffentliche Prüfung OK, Produktionsprüfung mit T7-Medien ohne Fehler (4 Hinweise). Ungeprüft: echter Render, neuer Whisper-Lauf, `npm ci`. Nächster Schritt: ChatGPT prüft Diff und Tests gegen diesen Branch (nicht gegen main). Phase 02 nicht begonnen.

- 22.12.2026 · Review 01 · Claude meldet 53 Python- und 14 Node-Tests bestanden. ChatGPT hat 24 Python-Tests für Hooks und Zeitmarken selbst ausgeführt, alle bestanden. Fehlende Marke schützt Altdatei. Vier eigene Szenenplanfälle korrekt (gültig, Lücke, Überlappung, unbekannte Komponente). Zwei weitere Gegenproben siehe Auftrag 01a. T7, vollständige Tests und Render hier nicht geprüft. Branch enthält zusätzliche ältere Arbeiten gegenüber main. Vor Integration gesondert prüfen.

- 22.12.2026 · Phase 01a · Claude · Branch `qualitaet-phase-01`. Beide gemeldeten Fehler bestätigt und behoben, auch in `srt.py`, `short_aus_video.py` und `pausen_und_untertitel.py`. 32 echte Wortlisten geprüft, keine betroffen, keine verändert. 68 Python- und 14 Node-Tests bestanden. Öffentliche und vollständige Produktionsprüfung bestanden (4 bekannte Hinweise). Ungeprüft: echter Render, Whisper-Lauf, Schnitt. Offen: Markenliste von Reel 17 fehlt, Reel-17/19-Arbeit ist nicht committet.
