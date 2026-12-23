# Der Strichermittler – Übergabe für ChatGPT, Codex und Claude

**23.12.2026 · Phase 05a abgenommen. Phase 06 redaktionell angenommen, Korrektur 06a vor Phase 07.** [Stand 0764096](https://github.com/memetreza34-ux/Claud-Youtube/commit/0764096816387ec08122e2621d1f2b2d66601828) auf qualitaet-phase-06. Produktion ruht. Reel 11 und 13 in bisheriger Fassung nicht veröffentlichen.

## Armans Kanalziel vom 22.12.2026

Der Strichermittler erklärt einfach und anschaulich, was auf der Welt passiert und wie es dazu kommt. Themen offen halten – Politik, Skandale, neue Entwicklungen, KI, Wirtschaft, Gesellschaft und überraschende Nischengeschichten mit Reichweitenpotenzial. Zuerst Shorts, später auch längere YouTube-Videos. Hood Informatik ist Hauptvorbild für die Vermittlung. Weitere passende Vorbilder einbeziehen. „Die entscheidende Spur“ ist eine mögliche Erzählform. Ein einzelnes Beweisstück ist keine Voraussetzung für die Themenwahl.

**Wichtigster Qualitätswunsch** – Skript, Stimme, echte Bilder, Motion Graphics, Schnitt, Musik und Geräusche sollen denselben Gedanken im passenden Moment vermitteln. Vor der Vertonung an der Kernszene prüfen, was gesprochen wird, was sich sichtbar verändert und was dadurch verständlich wird.

**Auftrag 06a an Claude** – auf qualitaet-phase-06 weiterarbeiten. In tools/short_aus_video.py alle vorab feststellbaren Schnittfehler vor Zielordner, FFmpeg und Schreibzugriff prüfen. Der Test „Die Bank zahlt nicht.“ mit Schnitt 0–0,75 s meldet Fehler, überschreibt aber alle drei Zieldateien. Test mit Attrappe ergänzen, null Aufrufe, alte Dateien bytegleich. Auch spätes fehlerhaftes Stück, Teilschnitt ins nächste Wort, Abkürzungen und gültigen Kontrollfall testen. Bei FFmpeg-Fehlern Zwischenergebnisse im temporären Ordner halten und Altbestand schützen.

Reel 13 – [Gen Q4 2025](https://www.gendigital.com/blog/insights/reports/threat-report-q4-2025) beschreibt Eingabe in WhatsApp. In phase-06-gegenproben.md „sie brauchen nur meine Nummer“ und die Darstellung korrigieren. Nummer allein genügt nicht zum Mitlesen. Aussage zu bestimmter Codelänge und Gerät nur mit passendem Nachweis. Korrekturvorschläge für Merksatz, Caption und Cover separat festhalten, Originale erhalten. Kein Render, keine Medien, keine Stimme, kein Merge. Reel 17/19 schützen. Tests, Bericht und Stand aktualisieren, pushen und vor Phase 07 stoppen.

## Hier weiterarbeiten

1. Zuerst diesen Stand auf main lesen. Dann aktuelle Branches, neue Commits und den Bericht `docs/qualitaetsueberarbeitung/phase-06.md` auf Claudes Arbeitsbranch prüfen. Bei älteren lokalen Kopien die GitHub-Fassung vergleichen. Laufende Arbeit nicht doppelt beginnen.
2. Claude setzt um, prüft Gegenargumente und liefert Branch, Commit, Tests, offene Risiken und begründete Einwände. Eigener Branch, kein automatischer Merge oder Force-Push. Arman vermittelt die Antworten.
3. ChatGPT prüft Diff und Testfälle unabhängig, reproduziert Fehler soweit möglich und schreibt den nächsten kopierbaren Prompt für Claude. Bei Lücken zuerst Korrekturauftrag. Phase 07 erst nach Review von 06a.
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

- 22.12.2026 · Review 01 · Claude meldet 53 Python- und 14 Node-Tests bestanden. ChatGPT hat 24 Python-Tests für Hooks und Zeitmarken selbst ausgeführt, alle bestanden. Fehlende Marke schützt Altdatei. Vier eigene Szenenplanfälle korrekt (gültig, Lücke, Überlappung, unbekannte Komponente). Zwei weitere Gegenproben siehe Auftrag 01a. T7, vollständige Tests und Render hier nicht geprüft. Branch enthält zusätzliche ältere Arbeiten gegenüber main. Vor Integration gesondert prüfen.

- 22.12.2026 · Review 01a · 1faea20 bis 1a6e2be. ChatGPT hat 22 Python-Tests bestanden, Haus/Tür mit Exit 2 und erhaltener Altdatei sowie Teilprüfung mit Exit 0 ohne Freigabe bestätigt. Claude berichtet 68 Python- und 14 Node-Tests, 32 T7-Wortlisten. T7 und Render hier ungeprüft. 500 ms Überlappungsgrenze ist eine Annahme. Reel 17 fehlt laut Claude die Markenliste. Keine Veröffentlichung der bisherigen Reel-11-Fassung empfohlen.

- 22.12.2026 · Review 02 · ChatGPT hat 14 Hook- und Materialtests erfolgreich ausgeführt. Arbeitsmodi, zweite Faktenprüfung und Entfernung der Akte im Quellcode bestätigt. Der Video-Kritiker verweist noch auf einen festen lokalen Ordner. Vollständige Tests und T7 nur laut Claude. Geänderte Szenen ungeprüft im Bild, keine Aussage zur Zuschauerwirkung.

- 22.12.2026 · Review 03 · 12 Dateien im Vergleich zu 1036b60. Drei Bildidee-Tests selbst bestanden, Projektpfade der drei Agenten geprüft. 89 Python- und 14 Node-Tests laut Claude. Keine Aussage über echte Agentenläufe oder Zuschauerwirkung. Empfehlung C als eine von mehreren Erzählformen nutzen. Kein Slogan beschlossen.

- 22.12.2026 · Review 04 · 19 Tests aus test_themen.py lokal bestanden. Erste Themenkarte mit „Frage nein; Frage ja“ bzw. „Frage jaaaa“ liefert jeweils OK (0 Fehler, 0 Hinweise). Nur Formprüfung, keine Produktionsfreigabe. 109 Python- und 14 Node-Tests laut Claude. Keine eigenen Zuschauerdaten. 

- 22.12.2026 · Review 04a · 33 Tests in test_themen.py selbst bestanden. Beide früheren Fehlfälle abgelehnt, Kontrollkarte OK. 123 Python- und 14 Node-Tests laut Claude. Offene Quellenfragen in Karten dokumentiert. Keine Faktenfreigabe, keine gemessene Zuschauerwirkung. Hook-Prüfer gibt trotz redaktioneller Auswahlregel automatisch einen Gewinner aus.

- 23.12.2026 · Review 05 · 40 Hook-Tests lokal bestanden. Doppelter Antwortanfang ergibt fälschlich OK bei 0 s, eindeutige längere Wortfolge meldet 21,2 s. 139 Python- und 14 Node-Tests laut Claude. Keine gemessene Zuschauerwirkung.

- 23.12.2026 · Review 996d4bd und 0764096 · 51 Python-Tests selbst bestanden. Doppelte Wortfolge korrekt NICHT_GEPRUEFT, eindeutige Antwort 21,2 s. Fehler beim Schnitt mit Attrappe reproduziert. Claude meldet 158 Python- und 14 Node-Tests. Keine gemessene Zuschauerwirkung.
