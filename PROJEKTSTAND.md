# Der Strichermittler – Übergabe für ChatGPT, Codex und Claude

**23.12.2026 · Phase 07a (drei Korrekturen nach dem Review von Phase 07) umgesetzt, wartet auf das Review durch ChatGPT.** Branch `qualitaet-phase-07`, Bericht [phase-07.md](docs/qualitaetsueberarbeitung/phase-07.md). Kein Merge, nichts veröffentlicht. Reel 13 v2 und Short 03a v2 (`reels/2026-KW52/`) sind von Arman freigegeben, Upload durch Arman, noch nicht bestätigt. Alte Fassungen und Reel 11 bleiben gesperrt. Keine weitere Produktion ohne separate Freigabe.

## Armans Kanalziel vom 22.12.2026

Der Strichermittler erklärt einfach und anschaulich, was auf der Welt passiert und wie es dazu kommt. Themen offen halten – Politik, Skandale, neue Entwicklungen, KI, Wirtschaft, Gesellschaft und überraschende Nischengeschichten mit Reichweitenpotenzial. Zuerst Shorts, später auch längere YouTube-Videos. Hood Informatik ist Hauptvorbild für die Vermittlung. Weitere passende Vorbilder einbeziehen. „Die entscheidende Spur“ ist eine mögliche Erzählform. Ein einzelnes Beweisstück ist keine Voraussetzung für die Themenwahl.

**Wichtigster Qualitätswunsch** – Skript, Stimme, echte Bilder, Motion Graphics, Schnitt, Musik und Geräusche sollen denselben Gedanken im passenden Moment vermitteln. Vor der Vertonung an der Kernszene prüfen, was gesprochen wird, was sich sichtbar verändert und was dadurch verständlich wird.

**Nächster Schritt** – ChatGPT prüft Phase 07a ([Bericht, Abschnitt 9](docs/qualitaetsueberarbeitung/phase-07.md)) und die [Empfehlungen für Phase 08](docs/qualitaetsueberarbeitung/phase-08-empfehlungen.md). Phase 08 erst danach. Danach mögliche Entscheidung von Arman: Blindvergleich freigeben (etwa zwei Minuten neue Aufnahmen, lokal, kostenlos). Reel 17/19 unangetastet lassen.

## Armans Klarstellung vom 23.12.2026 – redaktionelle Arbeitsrichtung

Arman möchte aktuelle bedeutende Ereignisse verständlich aufbereiten, auch außerhalb der Informatik: insbesondere Skandale, politische Entscheidungen, ungewöhnliche Entwicklungen und ihre Folgen. Hood Informatik bleibt Vorbild für Verständlichkeit und Aktualität, nicht für Themenbeschränkung oder Kopie des Designs. Empfehlung zur Erprobung: aktueller Erklärkanal mit den Schwerpunkten Skandale und Kontroversen, Politik und Gesellschaft sowie Wirtschaft und Technik bei gesellschaftlich relevanten Ereignissen. Themen nach belegbarer Relevanz, überraschendem Zusammenhang, Aktualität, Erklärbarkeit im Bild und potenzieller Zuschauerfrage auswählen. Keine starre Quote, keine Parteirolle, keine unbelegten Zuspitzungen, keine Pflicht zu einem einzelnen Beweisstück. Denkwürfel kann zeitlose Erklärungen abdecken. Reichweitenwirkung ist zunächst eine Hypothese; keine endgültige Positionierung, Slogan oder Themenverteilung beschlossen.

**Begrüßung:** Empfehlung aus dem Gespräch: „Willkommen beim Strichermittler“ als optionale Signatur behalten, nicht erzwingen. Keine Neuproduktion bereits freigegebener Videos nur wegen fehlender Begrüßung. Wirkung anhand echter Zuschauerbindung prüfen.

## Hier weiterarbeiten

1. Zuerst diesen Stand auf main lesen. Dann aktuelle Branches, neue Commits und den Bericht `docs/qualitaetsueberarbeitung/phase-07.md` auf Claudes Arbeitsbranch prüfen. Bei älteren lokalen Kopien die GitHub-Fassung vergleichen. Laufende Arbeit nicht doppelt beginnen.
2. Claude setzt um, prüft Gegenargumente und liefert Branch, Commit, Tests, offene Risiken und begründete Einwände. Eigener Branch, kein automatischer Merge oder Force-Push. Arman vermittelt die Antworten.
3. ChatGPT prüft Diff und Testfälle unabhängig, reproduziert Fehler soweit möglich und schreibt den nächsten kopierbaren Prompt für Claude. Bei Lücken zuerst Korrekturauftrag. Phase 08 erst nach Review von 07.
4. Bei jeder Übergabe den Stand oben aktualisieren und unten einen Eintrag ergänzen. Datum, Phase, Branch und geprüften Code-Commit, Änderungen, Testresultate, ungeprüfte Punkte, nächste Aufgabe und Zuständigkeit festhalten. Claude dokumentiert auf seinem Branch, ChatGPT führt nach dem Review die Übersicht auf main fort. Keine automatische Synchronisierung.

## Kosten und Produktion

Während Phase 01–11 bleibt der Produktionsautopilot für diese Überarbeitung aus. Keine Shorts, Szenenrender, neuen Bilder, Voiceovers, Flow-Aufträge, kostenpflichtigen APIs oder Veröffentlichungen. Vorhandenes Material, synthetische Daten und lokale Tests verwenden. Private Medien und Stimme auf der T7 lassen. Erst nach den Korrekturen in Phase 12 ein einziges Test-Short gemeinsam auswerten. Bestehende Freigaben für kostenpflichtige Schritte beachten.

## Abnahme von Phase 01

- Zeitmarken atomar schreiben. Fehlende Pflichtmarke muss mit Fehlercode abbrechen und die alte Datei erhalten. Doppelte Namen, ungültige Zeiten, Präfixe und @ab testen.
- Szenenpläne vorab auf Lücken, Überlappungen, Dauer und fehlende Komponenten prüfen. Keine unbemerkte letzte oder leere Szene. Bildrate und beabsichtigte Übergänge berücksichtigen.
- Rand, Ton, Bewegung, Neuigkeit, Cover und Hook prüfen. Technische Fehler, Hinweise und ausgefallene Prüfungen getrennt melden. Wiederholte Wörter im Ton berücksichtigen.
- Im Produktionsmodus mindestens fünf unterschiedliche Hooks und Gewinner ab 8 Punkten verlangen (seit Phase 05 ersetzt: drei grundlegend verschiedene, begründete Wahl, keine Punkte). Diagnose einzelner Hooks erhalten.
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

- 22.12.2026 · Phase 04 · Claude · Branch `qualitaet-phase-04` ab ac8be74. Kanalziel in `planung/kanal.md`, Themenverfahren in `planung/themen.md` statt Punkteraster, vier eindeutige Urteile vor der Vertonung, `tools/themen.py` und `tools/zuschauer.py`, Gegenprobe an zehn Produktionen, zwölf aktuelle Kandidaten. 109 Python- und 14 Node-Tests, TypeScript, ESLint und 59 Kompositionen bestanden, Produktionsprüfung mit T7 ohne Fehler und mit 4 bekannten Hinweisen. Ungeprüft: echte Agentenläufe, Zuschauerwirkung, Bindungsdaten. Nächste Aufgabe: Review durch ChatGPT.

- 22.12.2026 · Review 04 · 19 Tests aus test_themen.py lokal bestanden. Erste Themenkarte mit „Frage nein; Frage ja“ bzw. „Frage jaaaa“ liefert jeweils OK (0 Fehler, 0 Hinweise). Nur Formprüfung, keine Produktionsfreigabe. 109 Python- und 14 Node-Tests laut Claude. Keine eigenen Zuschauerdaten. 

- 22.12.2026 · Phase 04a · Claude · Tore nur noch als genau eine vollständige Antwort, Doppelungen und Widersprüche sind Fehler; gleicher Fehlertyp bei Feldern, Fenster und Datum behoben. `zuschauer.py` sortiert nach verlorenen Punkten. Alle zwölf Karten nachgeprüft: Gewinnsumme und Gesetzesstand bei Kandidat 1 vorsichtig, Rundfunk-Karte war veraltet (Landtagsbeschluss 16.12.). 14 neue Tests, am alten Stand alle fehlgeschlagen. 123 Python- und 14 Node-Tests bestanden, Produktionsprüfung mit T7 0 Fehler und 4 bekannte Hinweise. Ungeprüft: Zuschauerwirkung, echte Bindungsdaten, Endfassungen der US-Gesetze.

- 22.12.2026 · Review 04a · 33 Tests in test_themen.py selbst bestanden. Beide früheren Fehlfälle abgelehnt, Kontrollkarte OK. 123 Python- und 14 Node-Tests laut Claude. Offene Quellenfragen in Karten dokumentiert. Keine Faktenfreigabe, keine gemessene Zuschauerwirkung. Hook-Prüfer gibt trotz redaktioneller Auswahlregel automatisch einen Gewinner aus.

- 22.12.2026 · Phase 05 · Claude · Branch `qualitaet-phase-05` ab cbc1075. 22 eigene Einstiege mit Wortzeiten ausgewertet, 12 Vorbild-Videos anhand der Untertitel. `tools/hook.py` trennt Sperren, Hinweise und begründete Wahl, kein automatischer Gewinner und keine Pflichtfrage mehr. `short_aus_video.py` stoppt Stücke mitten im Satz. 33 Konzepte ohne Medienproduktion. webgo-Hypothese: Die Erklärung beginnt bei 27,2 s, der Gruß kostet nur etwa 1,7 s, Wirkung auf Zuschauer unbekannt. Öffentliche Prüfung 0 Fehler (139 Python-, 14 Node-Tests, TypeScript, ESLint, 59 Kompositionen), Produktionsprüfung 0 Fehler, 4 bekannte Hinweise. Offen: Review, echte Zuschauerdaten.

- 23.12.2026 · Review 05 · 40 Hook-Tests lokal bestanden. Doppelter Antwortanfang ergibt fälschlich OK bei 0 s, eindeutige längere Wortfolge meldet 21,2 s. 139 Python- und 14 Node-Tests laut Claude. Keine gemessene Zuschauerwirkung.

- 23.12.2026 · Phase 05a · Claude · 996d4bd. Doppelte Teilantwort ist NICHT_GEPRUEFT mit Zeiten und Umgebung, Auswahl über längere Wortfolge oder `--antwort-nr`, Antwort im Hook erlaubt. 7 neue Tests.

- 23.12.2026 · Phase 06 · Claude · Branch `qualitaet-phase-06`. 19 Sprechtexte mit Wortzeiten ausgewertet, zwei direkte Themenvergleiche (Hood, MrWissen2go), Forschung nachgelesen. `skriptcheck.py` sperrt nur noch Objektives, `short_aus_video.py` prüft echte Satzgrenzen, Erzählformen als freiwilliges Nachschlagewerk, Bildidee kürzt den Text. Sechs Gegenproben, drei Textentwürfe, zwei Langvideo-Gliederungen. 158 Python- und 14 Node-Tests, TypeScript, ESLint und 59 Kompositionen bestanden, Produktionsprüfung mit T7 0 Fehler und 4 bekannte Hinweise. Ungeprüft: Zuschauerwirkung, echte Agentenläufe, Volltext der Seductive-Details-Studie. Nächste Aufgabe: Review durch ChatGPT.

- 23.12.2026 · Review 996d4bd und 0764096 · 51 Python-Tests selbst bestanden. Doppelte Wortfolge korrekt NICHT_GEPRUEFT, eindeutige Antwort 21,2 s. Fehler beim Schnitt mit Attrappe reproduziert. Claude meldet 158 Python- und 14 Node-Tests. Keine gemessene Zuschauerwirkung.

- 23.12.2026 · Phase 06a · Claude · Branch `qualitaet-phase-06`. `short_aus_video.py` prüft alles vor ffmpeg, schneidet im Arbeitsordner und ersetzt drei Dateien zusammen oder keine. Sichere Fehler, Hinweise zum Anhören und nicht prüfbare Fälle getrennt. 19 neue Tests, echter Lauf bytegleich zu Short 03b. Reel 13: Leitfrage, Merksatz und Gerät anhand von Gen, BSI und Polizeiberatung korrigiert, nur als Vorschlag. 177 Python- und 14 Node-Tests, TypeScript, ESLint und 59 Kompositionen bestanden, Produktionsprüfung mit T7 0 Fehler und 4 bekannte Hinweise. Ungeprüft: Zuschauerwirkung, WhatsApp-Hilfeseite zur Codelänge. Nächste Aufgabe: Review durch ChatGPT.

- 23.12.2026 · Review 06a bei 825621b · 70 Python-Tests (Schnitt, Wortlisten, Skript, Hook) unabhängig bestanden. Claude meldet 177 Python- und 14 Node-Tests sowie bytegleichen Probeschnitt. T7/gesamte Suite hier nicht unabhängig geprüft. Eigene synthetische WAV-Gegenprobe zeigt 0,4 s Drift bei zehn Schnitten mit Toleranz über Tonende. TTS-Cache mit Attrappen reproduziert fehlerhafte Wiederverwendung nach Textänderung. Beide Restfehler in Phase 07 aufnehmen. Keine reale Sprachgenerierung. Reel 11/13 bleiben gesperrt, Short 03a muss später neu geschnitten werden. Gen-Quelle selbst geprüft; BSI-Original nur laut Claude. Keine gemessene Zuschauerwirkung.

- 23.12.2026 · Korrektur Reel 13 und Short 03a · Claude · Branch `qualitaet-phase-06`. Reel 13 mit richtigem Ablauf (Seite zeigt Code, Opfer gibt ihn in WhatsApp ein), neuem Merksatz, neuer Stimme, neuen Szenen und neuem Cover. Short 03a an Satzgrenzen neu geschnitten, mit eigenem Rahmen und eigener Komposition. Alte Fassungen unverändert. Kritiker nach drei Runden und Nachprüfung je 8/10 (Short knapp), kein K.-o.-Punkt. 177 Python- und 15 Node-Tests, TypeScript, ESLint und 59 Kompositionen bestanden, Produktionsprüfung mit T7 0 Fehler und 4 bekannte Hinweise. Hörprobe beider Videos durch Arman am 23.12.2026 bestanden („Beide klingen gut“), iPhone-Menüweg in Reel 13 von Arman bestätigt, beide zur Veröffentlichung freigegeben. Offen: Zuschauerwirkung. Reel 11 bleibt gesperrt. Nächste Aufgabe: Review durch ChatGPT.

- 23.12.2026 · Review c7d5c6a · GitHub-Commit, Vergleich zu 825621b, Bericht Abschnitt 10, neuer Sprechtext, Short-Rahmen und ausgewählter Szenen-/Kompositionscode gelesen. Korrigierter Merksatz und Story im neuen Reel nachvollziehbar, neue Kurzfassung hat eigenen Schutzsatz. Alte Faktenrubrik im Reel-13-Skript noch nicht klar historisch markiert. Claude meldet 177 Python- und 15 Node-Tests und private Produktionsprüfung; hier weder diese neuen Tests ausgeführt noch finale MP4, Cover, Captions oder T7 unabhängig gesehen. Armans Hörprobe und Veröffentlichungsfreigabe dokumentiert; keine zusätzliche audiovisuelle Freigabe durch ChatGPT. Keine Neuproduktion nötig allein wegen Begrüßung. Phase 07 auf Basis c7d5c6a mit noch offenen technischen Gegenproben fortsetzen. Hör- und Ausspracheprüfung mit Zeitliste sowie Vergleich von Pegelabstand Stimme/Musik als sinnvolle Phase-07-Aufgaben aufnehmen.

- 23.12.2026 · Phase 07 · Claude · Branch `qualitaet-phase-07`. Stimmcache an Text, Aussprache, Vorlage, Modellstand und Einstellungen gebunden, Schnittdauer gegen Zeitdaten geprüft, bewusste Pausen überstehen die Kürzung, Aufteilung nach Sinn, Aussprachedatei, Hörliste und Blindvergleich. Alte Fakten von Reel 13 als historisch markiert. 31 neue Tests, 208 Python- und 15 Node-Tests, TypeScript, ESLint und 59 Kompositionen bestanden, Produktionsprüfung mit T7 0 Fehler und 4 bekannte Hinweise. Ungeprüft: echte Aufnahme mit dem neuen Werkzeug, Klangwirkung der Pausen. SSD T7 nach zwischenzeitlicher Fehlermeldung erneut vollständig geprüft, kein Fehler. Nächste Aufgabe: Review durch ChatGPT.

- 23.12.2026 · Review 07 bei 8f81333 · 50/50 Tests aus test_stimme.py, test_short.py, test_hoeren.py unabhängig im temporären Checkout bestanden (22,3 s). Claude meldet 208 Python- und 15 Node-Tests, TypeScript, ESLint, 59 Kompositionen und T7-Prüfung mit 4 bekannten Hinweisen. Eigene Gegenproben reproduzieren Mischstand bei Ausfall eines WAV-Austauschs, falsches Cache-Paar trotz gültiger WAV-Hashprüfung und nicht versetztes timestampMs beim Schnitt. Details und Korrekturauftrag 07a oben. Klangqualität, MLX-Lauf, private T7, vollständige Tests und SSD-Zustand hier nicht unabhängig geprüft. Kein echtes Audio erzeugt. Keine Produktionsfreigabe.

- 23.12.2026 · Phase 07a · Claude · Branch `qualitaet-phase-07` ab 8f81333. Ton, Wortliste und Nähte sowie Ton und Regie-Nachweis werden alle ersetzt oder keine, auch beim Speichern einzelner Stücke. Gespeicherte Aufnahmen gelten nur mit passendem Text, Einstellungen und Fingerabdruck. `timestampMs` wandert beim Schnitt mit, kein Untertitel war davon betroffen. Zusätzlich gefunden: alte Whisper-Abschrift nach stillem Whisper-Fehler. 10 neue Tests, 9 davon am alten Stand fehlgeschlagen, einer ist Kontrollfall. 218 Python- und 15 Node-Tests, TypeScript, ESLint und 59 Kompositionen bestanden, Produktionsprüfung mit T7 0 Fehler und 4 bekannte Hinweise. Ungeprüft: echter Sprachlauf, Stromausfall mitten im Tausch. Empfehlungen für Phase 08 liegen bei, nicht begonnen. Nächste Aufgabe: Review durch ChatGPT.
