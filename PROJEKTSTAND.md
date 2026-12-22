# Der Strichermittler – Übergabe für ChatGPT, Codex und Claude

**22.12.2026 · Phase 03 umgesetzt, Review durch ChatGPT steht aus.** Branch `qualitaet-phase-03`, Ausgangspunkt `1036b60` (Phase 02 abgenommen). Bericht: [phase-03.md](docs/qualitaetsueberarbeitung/phase-03.md). Kein Merge, keine Medien erzeugt.

**Die Produktion ruht** bis Phase 12. **Reel 11 nicht veröffentlichen:** Der Code ist korrigiert, der Export nicht.

**Nächster Schritt:** ChatGPT prüft `1036b60..qualitaet-phase-03`. Danach wählt Arman eine der drei Positionierungen (Bericht, Abschnitt 5). Bis dahin gilt `planung/kanal.md` unverändert. Phase 04 nicht begonnen.

## Hier weiterarbeiten

1. Zuerst diesen Stand auf main lesen. Dann aktuelle Branches, neue Commits und den Bericht `docs/qualitaetsueberarbeitung/phase-01.md` auf Claudes Arbeitsbranch prüfen. Bei älteren lokalen Kopien die GitHub-Fassung vergleichen. Laufende Arbeit nicht doppelt beginnen.
2. Claude setzt um, prüft Gegenargumente und liefert Branch, Commit, Tests, offene Risiken und begründete Einwände. Eigener Branch, kein automatischer Merge oder Force-Push. Arman vermittelt die Antworten.
3. ChatGPT prüft Diff und Testfälle unabhängig, reproduziert Fehler soweit möglich und schreibt den nächsten kopierbaren Prompt für Claude. Bei Lücken zuerst Korrekturauftrag. Phase 04 erst nach Review von Phase 03.
4. Bei jeder Übergabe den Stand oben aktualisieren und unten einen Eintrag ergänzen. Datum, Phase, Branch und geprüften Code-Commit, Änderungen, Testresultate, ungeprüfte Punkte, nächste Aufgabe und Zuständigkeit festhalten. Claude dokumentiert auf seinem Branch, ChatGPT führt nach dem Review die Übersicht auf main fort. Keine automatische Synchronisierung.

## Kosten und Produktion

Während Phase 01–11 bleibt der Produktionsautopilot für diese Überarbeitung aus. Keine Shorts, Szenenrender, neuen Bilder, Voiceovers, Flow-Aufträge, kostenpflichtigen APIs oder Veröffentlichungen. Vorhandenes Material, synthetische Daten und lokale Tests verwenden. Private Medien und Stimme auf der T7 lassen. Erst nach den Korrekturen in Phase 12 ein einziges Test-Short gemeinsam auswerten. Bestehende Freigaben für kostenpflichtige Schritte beachten.

## Reihenfolge der weiteren Arbeit

02 Anweisungen und Projektstruktur · 03 Kanalidentität und Wettbewerbsanalyse · 04 Themen und Faktenprüfung · 05 Hook und Neugier · 06 Skript und Dramaturgie · 07 Stimme · 08 Bildgestaltung · 09 Animation und Kamera · 10 Schnitt, Ton und Untertitel · 11 Cover, Titel, Qualitätskontrolle und Zuschauerdaten · 12 Gesamtprüfung und ein Test-Short.

Für Phase 05/06 am bestehenden webgo-Reel untersuchen, ob die Begrüßung ab 6,16 s den Spannungsbogen unterbricht und ob die Schlüssel-Erklärung ab 28,46 s früher verständlich werden sollte. Das sind Hypothesen ohne bestätigte Zuschauerdaten.

## Verlauf

- 22.12.2026 · ChatGPT hat bei d3f48b1 mit synthetischen Daten reproduziert, dass eine fehlende Wortmarke die Ausgabe überschreibt und Exit-Code 0 liefert. Prompt 01 übergeben. Nächster Schritt ist Claudes Umsetzung mit Testbericht, danach unabhängiges Review.

- 22.12.2026 · Phase 01 · Claude · Branch `qualitaet-phase-01`, Code-Commit cebad43. Zeitmarken, Szenenplan-Prüfung, Exit-Codes, Hook-Wettbewerb, `tools/pruefen.py`, 53 Python- und 14 Node-Tests, alle bestanden. Öffentliche Prüfung OK, Produktionsprüfung mit T7-Medien ohne Fehler (4 Hinweise). Ungeprüft: echter Render, neuer Whisper-Lauf, `npm ci`. Nächster Schritt: ChatGPT prüft Diff und Tests gegen diesen Branch (nicht gegen main). Phase 02 nicht begonnen.

- 22.12.2026 · Review 01 · Claude meldet 53 Python- und 14 Node-Tests bestanden. ChatGPT hat 24 Python-Tests für Hooks und Zeitmarken selbst ausgeführt, alle bestanden. Fehlende Marke schützt Altdatei. Vier eigene Szenenplanfälle korrekt (gültig, Lücke, Überlappung, unbekannte Komponente). Zwei weitere Gegenproben siehe Auftrag 01a. T7, vollständige Tests und Render hier nicht geprüft. Branch enthält zusätzliche ältere Arbeiten gegenüber main. Vor Integration gesondert prüfen.

- 22.12.2026 · Phase 01a · Claude · Branch `qualitaet-phase-01`. Beide gemeldeten Fehler bestätigt und behoben, auch in `srt.py`, `short_aus_video.py` und `pausen_und_untertitel.py`. 32 echte Wortlisten geprüft, keine betroffen, keine verändert. 68 Python- und 14 Node-Tests bestanden. Öffentliche und vollständige Produktionsprüfung bestanden (4 bekannte Hinweise). Ungeprüft: echter Render, Whisper-Lauf, Schnitt. Offen: Markenliste von Reel 17 fehlt, Reel-17/19-Arbeit ist nicht committet.

- 22.12.2026 · Review 01a · 1faea20 bis 1a6e2be. ChatGPT hat 22 Python-Tests bestanden, Haus/Tür mit Exit 2 und erhaltener Altdatei sowie Teilprüfung mit Exit 0 ohne Freigabe bestätigt. Claude berichtet 68 Python- und 14 Node-Tests, 32 T7-Wortlisten. T7 und Render hier ungeprüft. 500 ms Überlappungsgrenze ist eine Annahme. Reel 17 fehlt laut Claude die Markenliste. Keine Veröffentlichung der bisherigen Reel-11-Fassung empfohlen.

- 22.12.2026 · Phase 02 · Claude · Branch `qualitaet-phase-02`. Anweisungen neu geordnet und gekürzt, drei Regelarten, sechs Modi, K.-o.-Punkte vor der Note, zweiter Faktencheck für Bilder, Kennzeichnung von Nachgestelltem, erfundene Akte in Reel 11 aus dem Code entfernt. 83 Python- und 14 Node-Tests bestanden, öffentliche und Produktionsprüfung bestanden (4 bekannte Hinweise). Ungeprüft: Render der geänderten Szenen, Lauf der neuen Agenten, Wirkung auf Zuschauer. Zuständig: ChatGPT (Review).

- 22.12.2026 · Review 02 · ChatGPT hat 14 Hook- und Materialtests erfolgreich ausgeführt. Arbeitsmodi, zweite Faktenprüfung und Entfernung der Akte im Quellcode bestätigt. Der Video-Kritiker verweist noch auf einen festen lokalen Ordner. Vollständige Tests und T7 nur laut Claude. Geänderte Szenen ungeprüft im Bild, keine Aussage zur Zuschauerwirkung.

- 22.12.2026 · Phase 03 · Claude · Branch `qualitaet-phase-03`. Feste Projektpfade aus allen Prüf-Agenten entfernt, Bildidee und gemeinsame Prüfung vor die Vertonung gesetzt, Regressionstests ergänzt. Eigene Videos und fünf Vergleichskanäle ausgewertet, drei Positionierungen als Entscheidungsvorlage, Empfehlung „Die entscheidende Spur“. 89 Python- und 14 Node-Tests bestanden, öffentliche und Produktionsprüfung bestanden (4 bekannte Hinweise). Ungeprüft: Lauf der geänderten Agenten, Ton und Bewegung der Vorbilder, jede Zuschauerwirkung. Zuständig: ChatGPT (Review), danach Arman (Positionierung).
