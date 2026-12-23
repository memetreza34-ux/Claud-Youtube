# Der Strichermittler – Übergabe für ChatGPT, Codex und Claude

**23.12.2026 · Phase 07a technisch abgenommen. Phase 08 – visuelle Qualität ist als Nächstes dran.** [Stand d0adb6e](https://github.com/memetreza34-ux/Claud-Youtube/commit/d0adb6e) auf `qualitaet-phase-07`. Arman hat Reel 13 v2 und Short 03a v2 ausdrücklich zur Veröffentlichung freigegeben; Upload durch Arman, Status noch nicht bestätigt. Alte Fassungen und Reel 11 bleiben gesperrt. Keine weitere Produktion im Rahmen der Überarbeitung ohne separate Freigabe.

## Armans Kanalziel vom 22.12.2026

Der Strichermittler erklärt einfach und anschaulich, was auf der Welt passiert und wie es dazu kommt. Themen offen halten – Politik, Skandale, neue Entwicklungen, KI, Wirtschaft, Gesellschaft und überraschende Nischengeschichten mit Reichweitenpotenzial. Zuerst Shorts, später auch längere YouTube-Videos. Hood Informatik ist Hauptvorbild für die Vermittlung. Weitere passende Vorbilder einbeziehen. „Die entscheidende Spur“ ist eine mögliche Erzählform. Ein einzelnes Beweisstück ist keine Voraussetzung für die Themenwahl.

**Wichtigster Qualitätswunsch** – Skript, Stimme, echte Bilder, Motion Graphics, Schnitt, Musik und Geräusche sollen denselben Gedanken im passenden Moment vermitteln. Vor der Vertonung an der Kernszene prüfen, was gesprochen wird, was sich sichtbar verändert und was dadurch verständlich wird.

## Armans Klarstellung vom 23.12.2026 – redaktionelle Arbeitsrichtung

Arman möchte aktuelle bedeutende Ereignisse verständlich aufbereiten, auch außerhalb der Informatik: insbesondere Skandale, politische Entscheidungen, ungewöhnliche Entwicklungen und ihre Folgen. Hood Informatik bleibt Vorbild für Verständlichkeit und Aktualität, nicht für Themenbeschränkung oder Kopie des Designs. Empfehlung zur Erprobung: aktueller Erklärkanal mit den Schwerpunkten Skandale und Kontroversen, Politik und Gesellschaft sowie Wirtschaft und Technik bei gesellschaftlich relevanten Ereignissen. Themen nach belegbarer Relevanz, überraschendem Zusammenhang, Aktualität, Erklärbarkeit im Bild und potenzieller Zuschauerfrage auswählen. Keine starre Quote, keine Parteirolle, keine unbelegten Zuspitzungen, keine Pflicht zu einem einzelnen Beweisstück. Denkwürfel kann zeitlose Erklärungen abdecken. Reichweitenwirkung ist zunächst eine Hypothese; keine endgültige Positionierung, Slogan oder Themenverteilung beschlossen.

**Begrüßung:** Empfehlung aus dem Gespräch: „Willkommen beim Strichermittler“ als optionale Signatur behalten, nicht erzwingen. Keine Neuproduktion bereits freigegebener Videos nur wegen fehlender Begrüßung. Wirkung anhand echter Zuschauerbindung prüfen.

## Abgeschlossener Auftrag 06a

**Auftrag 06a an Claude** – auf qualitaet-phase-06 weiterarbeiten. In tools/short_aus_video.py alle vorab feststellbaren Schnittfehler vor Zielordner, FFmpeg und Schreibzugriff prüfen. Der Test „Die Bank zahlt nicht.“ mit Schnitt 0–0,75 s meldet Fehler, überschreibt aber alle drei Zieldateien. Test mit Attrappe ergänzen, null Aufrufe, alte Dateien bytegleich. Auch spätes fehlerhaftes Stück, Teilschnitt ins nächste Wort, Abkürzungen und gültigen Kontrollfall testen. Bei FFmpeg-Fehlern Zwischenergebnisse im temporären Ordner halten und Altbestand schützen.

Reel 13 – [Gen Q4 2025](https://www.gendigital.com/blog/insights/reports/threat-report-q4-2025) beschreibt Eingabe in WhatsApp. In phase-06-gegenproben.md „sie brauchen nur meine Nummer“ und die Darstellung korrigieren. Nummer allein genügt nicht zum Mitlesen. Aussage zu bestimmter Codelänge und Gerät nur mit passendem Nachweis. Korrekturvorschläge für Merksatz, Caption und Cover separat festhalten, Originale erhalten. Kein Render, keine Medien, keine Stimme, kein Merge. Reel 17/19 schützen. Tests, Bericht und Stand aktualisieren, pushen und vor Phase 07 stoppen.

## Abgeschlossener Auftrag – Phase 07: Stimme und Zeitmarken

Auf Basis des aktuellen Arbeitsbranch-Stands c7d5c6a (oder neuerer bestätigter Folgecommits nach Abgleich) im eigenen Branch weiterarbeiten. Nicht auf 825621b zurücksetzen. Erst laufende Arbeit und Stand abgleichen. Claude prüft tatsächliche installierte Qwen-/MLX-Versionen und unterstützte Parameter; vorhandene Aufnahmen für Befund nutzen. Ziel: natürliche Sinnabschnitte, Betonung, bewusste Pausen, verständliche Aussprache und zuverlässig passende Wortzeiten. Keine neuen Stimmen, Render, Modelle, Downloads oder Credits ohne ausdrückliche Freigabe. Mit Attrappen und vorhandenen Daten testen. Keine Änderung der bestehenden Skripte oder Medien.

- Restfehler 06a: Zehn Schnitte 0–1,04 s bei 1 s echter WAV-Dauer ergeben 10 s Ton, aber 10,4 s summierte Schnittzeit. Vor Schreibzugriff ablehnen oder konsistent auf tatsächliche Samples begrenzen und Wortzeiten entsprechend behandeln; final Dauer gegen Zeitdaten prüfen. Altbestand bei Fehler erhalten.
- Cache-Fehler reproduziert: qwen_mlx.py verwendet vorhandene nummerierte WAVs auch nach Textänderung (z. B. „Die Bank zahlt.“ → „Die Bank zahlt nicht.“). Cache an gesprochenen Text, Aussprache, Stimmvorlage (Hash), Modell/Version und effektive Parameter binden, WAVs validieren, bei Fehler sicher neu verarbeiten. Regressionstests mit Attrappen.
- Sinnabschnitte statt starrer Zeichenlänge erproben; Pausen nach Sinn und Satzzeichen vorsehen. qwen_teile.py und pausen_und_untertitel.py gemeinsam betrachten, damit bewusste Abschnittspausen nicht automatisch gekürzt werden. Zeitmarkenformat und bestehende Verbraucher kompatibel halten. Ungeprüfte Klangbehauptungen als Hypothese kennzeichnen. Plan für einen später ausdrücklich freigegebenen Blindvergleich mit wenigen Hörproben erstellen.
- Publikationssperren Reel 11 und alte Fassungen von Reel 13 und Short 03a halten. Freigegebene v2-Exporte unverändert lassen. Instagram-Caption für Reel 13 separat verwenden (laut Claude 1.691 Zeichen); beim Short den Verweis aufs Langvideo nur behalten, wenn veröffentlicht. Die alte Rubrik „Gesicherte Fakten“ in skripte/reel-13-ghost-pairing.md ausdrücklich als historische Fassung markieren, damit widersprüchliche alte Formulierungen nicht erneut verwendet werden. Keine Medienänderung. Bestehende Reel-17/19-Arbeit schützen. Kein Merge, kein Force-Push. Tests, Gegenprobe, Bericht und PROJEKTSTAND auf Arbeitsbranch aktualisieren; danach stoppen und ChatGPT-Review abwarten.

## Abgeschlossener Auftrag – Phase 07a (gezielte Korrektur, keine neue Sprachproduktion)

Ausgehend vom aktuellen Stand auf `qualitaet-phase-07` (8f81333 oder später nach Abgleich) folgende Gegenproben vor Änderung nachstellen:

1. `pausen_und_untertitel.py`: simuliertes Scheitern von os.replace(neu_wav, ziel_wav) nach Austausch der Untertitel ergibt alte WAV, neue JSON, gelöschte naehte.json. Gesamten Satz aus WAV, Wortliste und Nähten zunächst im Arbeitsordner erstellen, bei gewöhnlichen Fehlern vollständig zurückrollen; falls Rollback fehlschlägt, alten Satz erhalten und Pfad melden. Auch `qwen_teile.zusammensetzen` mit WAV und Regie-Nachweis sowie unterbrochene Cache-Schreibvorgänge prüfen. Bestehende Exportdateien bei Fehler schützen, eindeutige temporäre Pfade nutzen. Keine Behauptung absoluter Atomarität über mehrere Dateien bei Stromausfall.
2. `qwen_teile.verwendbar`: kopiert man ein anderes gültiges Cache-Paar (WAV und JSON) auf den erwarteten Dateinamen, wird es akzeptiert, obwohl Nachweistext und Identität nicht passen. Erwarteten Text, Modell/Parameter und Fingerabdruck gegen Nachweis prüfen. Test vertauschter Paare und fehlender Pflichtfelder. Normale Textänderung ist bereits korrekt abgesichert.
3. `short_aus_video.worte_umrechnen`: Wort mit startMs=2000, endMs=2400, timestampMs=2000 bei Schnitt 2–2,5 s wird zu startMs=0, endMs=400, timestampMs=2000. Zeitfelder konsistent verschieben/begrenzen, Confidence unverändert. Auch mehrere Stücke und Altlisten ohne optionales Feld testen; Verbraucher prüfen.

Sinnabschnitt-/Pausenlogik und bestehende Schutzmaßnahmen beibehalten, keinen zusätzlichen Regelapparat bauen. Neue gezielte Regressionstests und vorhandene Tests ausführen, Bericht Phase 07 ergänzen, pushen, Review abwarten. Kein Merge, keine neue Stimme, Downloads, Render oder Medienänderung. Reel 17/19 und freigegebene v2-Exporte schützen. Ein Blindvergleich (lokal, kostenlos) bleibt optional und benötigt Armans ausdrückliches OK; bis dahin keine Klangverbesserung behaupten. Phase 08 soll danach die visuelle Qualität mit bestehenden Videos, Referenzen, konkreten Szenenideen und einer eigenständigen Bildsprache priorisieren.

## Nächster Auftrag – Phase 08: Bildgestaltung und visuelle Identität

Ausgehend von d0adb6e (oder neuerem bestätigtem Stand), eigener Branch `qualitaet-phase-08`. Claude liest zuerst `docs/qualitaetsueberarbeitung/phase-08-empfehlungen.md`, `planung/regie-system.md`, `planung/visuelle-techniken.md`, `figur/MASTER.md`. Redaktionelle Richtung beibehalten, nicht auf IT beschränken.

- Vor Skript und Vertonung bei der Themenwahl prüfen: Welche echten Quellenbilder, Dokumente, Orte, Filmaufnahmen oder visualisierbaren Zusammenhänge tragen die Erklärung? Materialfrage als Hilfe, nicht als Ausschlussregel oder feste Fotoquote.
- Die fünf analysierten eigenen Videos als Vergleich nutzen. Aktuelle passende Vorbilder (Hood Informatik, Fern, Simplicissimus und ggf. weitere) an konkreten Szenen untersuchen, wenn wirklich zugänglich. Nur Methoden lernen, eigenständige Bildsprache; nicht behaupten, Videos angesehen zu haben, wenn nur Standbilder/Untertitel vorliegen.
- Vier Kernideen entwerfen: politische Entscheidung (Reel 14), echte Menschen/Unternehmen (Reel 15), dokumentierter Skandal (Reel 18), zusätzlich ein aktuelles Thema nur nach Quellenprüfung. Jeweils klarer sichtbarer Vorgang, echte Materialien und funktionale Overlays, sinnvolle Bildgrößen und Ruhe. Nicht jedes Video braucht Leitobjekt oder Figur in jeder Szene. Fakten, Vorwürfe und Nachstellungen eindeutig unterscheiden.
- Zwei visuell unterschiedliche Varianten pro Kernidee als Entwurf, 9:16 und am Handy lesbar; die bestehenden Bausteine nutzen, keine neue Effektbibliothek. Erst Konzept, dann nach ausdrücklicher Freigabe wenige lokale Standbilder als Vergleich zum Original. Kein kompletter Short. Stummtest: erkennbare Handlung/Beziehung ohne Sprecher; keine Pflicht, jeden komplexen Fakt ohne Ton zu vermitteln. Nur nach zusätzlichem OK eine beste Szene als kurze Animationsprobe in Phase 09. Keine neuen KI-Bilder, Stimmen, Flow-Aufträge oder Credits. Keine Kopie fremder Designs, Medienrechte und Quellenangaben prüfen.
- Bestehende Noir-Figur und Markenfarben erhalten; echte Fotos/Clips können bildfüllend sein und müssen nicht immer in dunklem Kartenrahmen erscheinen. Keine künstliche Dramatisierung bei Politik/Opfern. Kein pauschales Umstyling aller alten Videos.
- Phase 08 mit konkreten Bildentscheidungen, Vergleichsskizzen, Quellen und offenen Hypothesen dokumentieren. Keine zusätzlichen Pflichtfelder oder Score-Systeme. Keine Produktion ohne Armans expliziten Auftrag; private Bilder und Videos bleiben auf T7, kein Push dieser Medien. Reel 17/19 und freigegebene Exporte unverändert. Kein Merge/Force-Push. Bericht und Projektstand pushen, Review abwarten.

## Hier weiterarbeiten

1. Zuerst diesen Stand auf main lesen. Dann aktuelle Branches, neue Commits und den Bericht `docs/qualitaetsueberarbeitung/phase-06.md` auf Claudes Arbeitsbranch prüfen. Bei älteren lokalen Kopien die GitHub-Fassung vergleichen. Laufende Arbeit nicht doppelt beginnen.
2. Claude setzt um, prüft Gegenargumente und liefert Branch, Commit, Tests, offene Risiken und begründete Einwände. Eigener Branch, kein automatischer Merge oder Force-Push. Arman vermittelt die Antworten.
3. ChatGPT prüft Diff und Testfälle unabhängig, reproduziert Fehler soweit möglich und schreibt den nächsten kopierbaren Prompt für Claude. Bei Lücken zuerst Korrekturauftrag. Phase 07a ist technisch abgenommen; Phase 08 ist der nächste Auftrag.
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

- 23.12.2026 · Review 06a bei 825621b · 70 Python-Tests (Schnitt, Wortlisten, Skript, Hook) unabhängig bestanden. Claude meldet 177 Python- und 14 Node-Tests sowie bytegleichen Probeschnitt. T7/gesamte Suite hier nicht unabhängig geprüft. Eigene synthetische WAV-Gegenprobe zeigt 0,4 s Drift bei zehn Schnitten mit Toleranz über Tonende. TTS-Cache mit Attrappen reproduziert fehlerhafte Wiederverwendung nach Textänderung. Beide Restfehler in Phase 07 aufnehmen. Keine reale Sprachgenerierung. Reel 11/13 bleiben gesperrt, Short 03a muss später neu geschnitten werden. Gen-Quelle selbst geprüft; BSI-Original nur laut Claude. Keine gemessene Zuschauerwirkung.

- 23.12.2026 · Review c7d5c6a · GitHub-Commit, Vergleich zu 825621b, Bericht Abschnitt 10, neuer Sprechtext, Short-Rahmen und ausgewählter Szenen-/Kompositionscode gelesen. Korrigierter Merksatz und Story im neuen Reel nachvollziehbar, neue Kurzfassung hat eigenen Schutzsatz. Alte Faktenrubrik im Reel-13-Skript noch nicht klar historisch markiert. Claude meldet 177 Python- und 15 Node-Tests und private Produktionsprüfung; hier weder diese neuen Tests ausgeführt noch finale MP4, Cover, Captions oder T7 unabhängig gesehen. Armans Hörprobe und Veröffentlichungsfreigabe dokumentiert; keine zusätzliche audiovisuelle Freigabe durch ChatGPT. Keine Neuproduktion nötig allein wegen Begrüßung. Phase 07 auf Basis c7d5c6a mit noch offenen technischen Gegenproben fortsetzen. Hör- und Ausspracheprüfung mit Zeitliste sowie Vergleich von Pegelabstand Stimme/Musik als sinnvolle Phase-07-Aufgaben aufnehmen.

- 23.12.2026 · Review 07 bei 8f81333 · 50/50 Tests aus test_stimme.py, test_short.py, test_hoeren.py unabhängig im temporären Checkout bestanden (22,3 s). Claude meldet 208 Python- und 15 Node-Tests, TypeScript, ESLint, 59 Kompositionen und T7-Prüfung mit 4 bekannten Hinweisen. Eigene Gegenproben reproduzieren Mischstand bei Ausfall eines WAV-Austauschs, falsches Cache-Paar trotz gültiger WAV-Hashprüfung und nicht versetztes timestampMs beim Schnitt. Details und Korrekturauftrag 07a oben. Klangqualität, MLX-Lauf, private T7, vollständige Tests und SSD-Zustand hier nicht unabhängig geprüft. Kein echtes Audio erzeugt. Keine Produktionsfreigabe.

- 23.12.2026 · Review 07a bei d0adb6e · 68/68 Tests aus test_stimme.py, test_short.py, test_hoeren.py und test_wortlisten.py unabhängig bestanden (42,7 s). Die vertauschte Cache-Paar-Gegenprobe wird abgelehnt, timestampMs korrekt verschoben. Tests zu Rollback und alter Whisper-Abschrift grün. Claude meldet 218 Python- und 15 Node-Tests, vollständige Produktionsprüfung mit 4 bekannten Hinweisen und unveränderte private Exporte. Hier keine private T7, echten Sprachlauf, Klangqualität oder gesamte Suite unabhängig geprüft. Restrisiko bei Stromausfall bleibt. Phase 07a technisch angenommen, ohne Produktionsfreigabe. Phase 08 priorisiert sichtbare Bildqualität, Material und Verständlichkeit, wenige gezielte Proben nur mit ausdrücklicher Freigabe.
