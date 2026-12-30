# ChatGPT-Review zu Phase 10b – 30.12.2026

**Stand:** Arbeitsbranch `qualitaet-phase-08`, Commit `50265c8`. Text und Szenenplan gelesen; kein eigener Render oder Sprachlauf. Änderungen aus `90b7284..50265c8`: neun Dateien. Alte Videos schützen.

## Ergebnis

**Konzept grundsätzlich angenommen, Sprechertext mit zwei redaktionellen Korrekturen vor Aufnahme.** Armans Vorgabe ist jetzt im Repo abgebildet: vertrauter Noir-Einstieg, echte Fotos bevorzugt in variierenden Querformatfenstern, neue 3D-Kernszene gezielt statt permanent, konkrete Frage als bevorzugter Hook, durchgehender Erzählbogen. Ein neuer Render ist noch nicht freigegeben.

## Fakten und redaktionelle Gegenprobe

1. Landtag Sachsen-Anhalt, 08.12.2026 bestätigt 41 Stimmen im ersten, 44 im zweiten Wahlgang und erforderliche 42 im zweiten. Quellen: https://www.landtag.sachsen-anhalt.de/artikel/ulrich-siegmund-afd-ist-ministerpraesident
2. Die 39 Sitze sind auch im LTO-Liveblog ausdrücklich im Text genannt: https://www.lto.de/recht/nachrichten/n/ministerpraesident-wahl-landtag-sachsen-anhalt-siegmund-afd-wahlgang-live . Die amtliche Grafik bei der Landeswahlleiterin ist die primäre Quelle; deren textarme Grafik wurde hier nicht unabhängig als Bild ausgewertet.
3. **Mindestens fünf Stimmen außerhalb der AfD** folgen zwingend aus 44 Ja-Stimmen bei maximal 39 AfD-Abgeordneten, ohne Annahme. Anders als bei exakt fünf muss nicht unterstellt werden, dass alle AfD-Abgeordneten Siegmund wählten.
4. Schlusszeile „Ihren Wählern hat das bis heute keiner von ihnen öffentlich gesagt“ **vorerst streichen**. Die unbekannte Herkunft ist belegt; eine umfassende Negativbehauptung über alle öffentlichen Äußerungen und über den ganzen Zeitraum ist nicht hinreichend belegt. Sicherer Schluss: „Doch von welchen Fraktionen? Die Wahl war geheim. Aus dem Ergebnis lässt sich nicht erkennen, wer ihn zusätzlich gewählt hat.“ Vor späterer Veröffentlichung Aktualität erneut prüfen.
5. Die Zusagen der Fraktionen präzise wiedergeben: BSW hatte Enthaltung angekündigt; nicht alle anderen erklärten dasselbe oder hatten denselben Wahlplan. Wenn der Satz „alle anderen Fraktionen wollten ihn nicht wählen“ bleibt, im Quellenprotokoll je Fraktion ein Originalzitat oder einen verlässlichen Beleg erfassen und historische Ankündigung von tatsächlicher Stimmabgabe trennen. Keine Unterstellung eines bestimmten individuellen Abstimmungsverhaltens.
6. Freies Mandat/Geheimwahl korrekt beschreiben. Abweichung von einer Fraktionsankündigung ist nicht automatisch ein Rechtsverstoß.

## Inhaltliche Feinarbeit

- Der Frage-Hook funktioniert. Optional kürzer: „Wie bekommt Ulrich Siegmund 44 Stimmen, wenn seine AfD nur 39 Sitze hat?“ Nicht ohne Rücksicht auf Betroffenheit und Beleg künstlich dramatisieren.
- Erster Wahlgang mit 41 Stimmen ist als überraschender Zwischenstand sinnvoll. Keine weiteren Nebenzahlen in der Stimme.
- Die ca. 50-Sekunden-Fassung ist länger als die 29-Sekunden-Probe: Qualität und Zuschauerbindung sind ungeprüft.
- In Szene 1 keine fünf gelben Punkte so inszenieren, als wären sie bestimmten Parteien oder Personen zugeordnet.
- In Szene 5/6 exakt zwischen Sitzen und tatsächlich abgegebenen Stimmen unterscheiden; fünf namenlose Stimmen, nicht identifizierte Abgeordnete.
- Szene 8: Dokumentausschnitt nur als exakter amtlicher Text, mit Urheber- und Quellenkennzeichnung, gut lesbar. Keine nachgebaute Behördenurkunde ohne deutliche Kennzeichnung.
- Szene 9: Den emotional wertenden Schluss nicht durch Sound oder Figur überhöhen. Foto eines leeren Saals nicht als Aufnahme vom Wahltag ausgeben. Das Foto von Siegmund nur mit geprüften Rechten und gesondertem OK nutzen.
- Die mehrfachen Einzelfreigaben können effizient mit einer klaren Abnahme des korrigierten Texts und Storyboards gebündelt werden; keine neue Stimme oder Render ohne Armans OK.

## Technische Prüfung

Nur Diff, Quelltext und Berichte durch GitHub gelesen; keine unabhängigen Tests in dieser Prüfung. Laut Claude 234 Python- und 21 Node-Tests öffentlich bestanden; private Produktionsprüfung meldet weiterhin den erwarteten Fehler fehlender Phase-10a-Dateien im Hauptordner. Das ist keine Produktionsfreigabe. Alte MP4s und freie Medien auf T7 nicht verändert.

## Nächster Schritt

Claude soll **nur** Sprechertext, Quellenprotokoll und ggf. Szenenplan präzisieren, einmal gegen Fakten-/Skriptprüfer laufen lassen und den neuen Wortlaut vor einer Neuaufnahme zur Abnahme vorlegen. Keine weitere große Konzeptphase, kein neuer Toolstack, keine Installation, kein Merge/Force-Push. Danach nur gezielte kurze Bildproben, falls Arman sie ausdrücklich freigibt. 

## Nachprüfung – Commit 7f522cf (30.12.2026)

**Text und Neun-Szenen-Plan im Original auf `qualitaet-phase-08` gelesen; Diff zu 50265c8 umfasst vier Dateien.** Sprechertext nun 115 Wörter, ca. 45 Sekunden. Vorherigen umfassenden „bis heute“-Satz entfernt. Fraktionsankündigungen je Partei beleggestützt getrennt (CDU/SPD/Grüne/Linke: Gegenposition; BSW: angekündigte Enthaltung), sie werden nicht als echte individuelle Stimmabgabe dargestellt. Mindestdifferenz fünf aus 44 Ja-Stimmen minus höchstens 39 AfD-Sitzen mathematisch korrekt. Der Landtag bestätigt 41 im ersten und 44 im zweiten Wahlgang bei 42 erforderlichen Stimmen; Artikel 65 Abs. 1 die geheime Abstimmung. Quellen hierzu erneut über öffentliche amtliche Seiten, ZDFheute und LTO gegengeprüft.

**Ergebnis: Text inhaltlich weitgehend abgenommen, nur eine redaktionelle Präzisierung noch nötig**: „Aus welchen, lässt sich nicht nachweisen“ ist absoluter als der Beleg. Besser: „Aus welchen Fraktionen diese Stimmen kamen, zeigt das Wahlergebnis nicht. Denn die Wahl war geheim.“ Eine geheime Stimmabgabe schließt spätere Selbstauskünfte nicht aus. Keine erneute große Skriptrunde und kein neuer Prüfer-Score nötig. Der 45-s-Plan ist grundsätzlich angenommen. Szene 3 mit fünf beschrifteten Fraktionen vor dem Render als stilles Handy-Bild auf Lesbarkeit prüfen. Der Absatz „Sicher ist: Ohne Stimmen aus anderen Fraktionen ...“ ist belastbar und soll als sachliche Antwort auf die Hook erhalten bleiben. Die beschränkte Zahl an Blender-Szenen, der alte Noir-Einstieg und Querformatfenster entsprechen Armans Wunsch.

**Unverändert offen**: reale Hörprobe und mobile Untertitelkontrolle, Bildlizenz für Porträt und Archivaufnahmen, private Produktionsprüfung. Laut Claude 234 Python- und 21 Node-Tests öffentlich bestanden; hier in dieser Prüfung keine Tests oder Medienproduktion durchgeführt. Keine Freigabe zur eigenständigen Stimmaufnahme, zu neuen Rendern, Downloads, Merge oder Veröffentlichung. Nächster Schritt: den einen Satz korrigieren; dann auf ausdrückliche Freigabe Armans hin wenige lokale Standbilder (Szenen 1, 4 und 8) prüfen, bei Eignung Produktion nur nach gesondertem OK.
