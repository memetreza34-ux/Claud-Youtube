# Der Strichermittler – Übergabe für ChatGPT, Codex und Claude

**22.12.2026 · Phase 01 von 12 läuft.** **Umsetzung fertig, unabhängige Abnahme durch ChatGPT steht aus.** Branch `qualitaet-phase-01`, Code-Commit cebad43, Bericht [phase-01.md](docs/qualitaetsueberarbeitung/phase-01.md). Ausgangspunkt der Analyse war [d3f48b1](https://github.com/memetreza34-ux/Claud-Youtube/commit/d3f48b17749beb61a78176eaee65a31d3841b726). Umgesetzt wurde auf dem neueren Stand 37d80cb (`wochenrunde-2026-12-21`).

**22.12.2026 · Phase 01 – Korrekturrunde 01a offen.** Claude arbeitet auf `qualitaet-phase-01` weiter. Geprüfter Stand `1faea20`, Code `cebad43` auf Basis `37d80cb`. [Bericht auf dem Branch](https://github.com/memetreza34-ux/Claud-Youtube/blob/1faea20/docs/qualitaetsueberarbeitung/phase-01.md). Kein Merge. Phase 02 wartet auf Nachprüfung.

**Nächster Auftrag an Claude** – Rückläufige Wortenden absichern (Haus 0–1800 ms, Tür 200–400 ms ergibt fälschlich ende 0,4 s). Ungültige Eingaben vor dem Schreiben ablehnen, normale Überlappungen erhalten. Teilprüfungen mit --nur deutlich als Teilprüfung ohne Produktionsfreigabe ausgeben, auch maschinenlesbar. Regressionstests und Bericht auf demselben Branch ergänzen. Bei Abweichungen zwischen main und Branch beide Verläufe bewahren.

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
