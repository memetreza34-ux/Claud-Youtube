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

## Bildreview 30.12.2026 – Commit 3ff6b19, vier Screenshots

Arman hat die vier lokalen Standbilder als Screenshots geteilt. Sein aktuelles Urteil hat Vorrang: **Szene 1 und der 3D-Anschluss (Bild 3) wirken zu billig; er will eine Mischung aus einfachen, aber sehr gut gestalteten 2D-Animationen und gelegentlichen aufwendigeren 3D-/Dokument-Szenen.** Nicht jede einfache Szene benötigt Blender. Keine KI-Slop-Optik, keine ständig gleiche schwarze Tafel, keine neue komplette Stilrichtung.

- Szene 1: Zahl 44 gelb, 39 blau sofort erfassbar, markante Hausschrift; jedoch viel gleichförmiger dunkler Raum, kleine matte Kreise/Fragezeichen, wenig räumliche Komposition. Die 5 Fragezeichen könnten irreführend wirken, als wären exakt fünf konkrete Stimmen sichtbar zugeordnet. Als Idee behalten, visuell professionellere 2D-Motion-Gestaltung mit präziser Typografie, Hierarchie, Tiefenstaffelung/Masken, Mikrodetails und bewusster Choreographie statt Clipart-Punkten.
- Szene 4: 41 vor 42 und leere Position ist klarer und besser; trotzdem viel Leere und primitive Blöcke; in der Animation darf diese Reduktion funktionieren, wenn sich die Lücke erzählerisch verändert. Kleine gezielte Veredelung, nicht unnötig komplex.
- Übergang 4→5: Bild des abgedunkelten/desaturierten Saals mit isoliertem Zettel wirkt sehr dunkel und eher unfertig, nicht wie aufwendige 3D-Szene. Achtung: per Filter stark abgedunkeltes/entfärbtes reales Blender-Bild wirkt auf dem Standbild billiger als Original; Übergang muss nicht alles schwarz machen. Eine visuell motivierte Match-Cut-/Lichtpassage mit klarer Raum- und Objektlesbarkeit bevorzugen, ohne eine Partei als Herkunft der weißen Stimme zu zeigen.
- Szene 8: amtlicher Beleg mit großem gut lesbaren Zitat funktioniert grundsätzlich besser; visuelle Verbesserung: Auszug als Schwerpunkt und darunter nur so viel Erklärung wie nötig. Der große Text ist derzeit teils redundante Wiederholung des Untertitels und trägt kein eigenständiges Bildargument. Weiterhin tatsächliche Urkunde von gestalteter Typografie erkennbar unterscheiden.
- Allgemein: Hochwertige 2D-Animationssprache (Typography/Motion, animierte Ausschnitte, Linien und Datenvisualisierung, Bewegtbild-Fenster) ist Standard, echte Fotos überwiegend als variierende Querformatfenster. Hochwertige 3D-Animation/Blender nur bei entscheidender räumlicher Erklärung; grafisch einfache Szenen sollen dennoch premium statt grob und billig wirken. Keine feste Quote, kein neues Effektpaket, keine 50 Skills.
- Fotos/Querformat wie von Arman gewünscht, nicht routinemäßig auf Vollbild-Hochformat stretchen. Noir-Farbmarke und früherer Einstieg sollen erkennbar bleiben, aber der Hintergrund und Kameras können variieren; nicht jede Szene ist eine dunkle Texttafel.
- Bei nächstem Schritt gezielt Szene 1 und Anschluss 4→5 als hochwertige Bilder überarbeiten, Szene 4 nur moderat, Szene 8 lesbar halten. Optional zwei Varianten je schwieriger Szene, aber nicht wieder endlose Designstudie. Eine Bildprüfung auf dem tatsächlichen gerenderten Standbild ist erforderlich. Vor neuer Stimme, Video, Render oder Download Armans ausdrückliches OK. Bestehende MP4s und Reel 17/19 schützen. Commit 3ff6b19 nach 7f522cf mit 7 geänderten Dateien und privatem Standbildrender gelesen; Tests nicht unabhängig ausgeführt.

**Repo-Konsistenz:** In PROJEKTSTAND.md auf Arbeitsbranch steht gleichzeitig „Standbildproben ... lokal gerendert“ und unmittelbar „Nichts aufgenommen, gerendert oder heruntergeladen“. Das ist widersprüchlich; bei nächstem regulären Dokumentationsupdate berichtigen (es wurden lokale Standbilder gerendert, aber keine Sprachaufnahme/Video/Downloads). Keine neue Phase nur für diese Textkorrektur.

## Nachprüfung Phase 10c – 30.12.2026 · Commit `2c24ba4`

**Geprüft:** Ein Commit hinter 3ff6b19, sieben geänderte Dateien, vollständiger aktueller Szenenplan, neuer Remotion-Szenencode und Blender-Szene `blender/szene2_geheim.py` aus GitHub. Die privaten neuen PNGs/der Kontaktbogen lagen nicht in diesem Chat vor und wurden nicht unabhängig betrachtet, daher noch keine visuelle Abnahme. Keine unabhängigen Render- oder Testläufe.

**Vorläufige inhaltliche Einschätzung:** Szene 1 mit zwei Papierstößen vor einem echten Querformat-Saalfoto ist die bevorzugte Variante, das segmentierte Halbrund 1b bleibt die Reserve; Szene 4 mit 41 von 42 durch ein leeres Feld passt; der helle Blender-Anschluss ohne Parteifarbe ist gegenüber dem dunkel gefilterten Anschluss konzeptionell verbessert; Szene 8 reduziert doppelte Texte. Premium-2D statt primitiver Punkte bleibt das Ziel, Blender auf den entscheidenden erklärenden Moment begrenzen.

**Wichtigster Erzählpunkt:** Die Stöße in Szene 1 und der erneute 44/39-Stapel in Szene 6 dürfen sich nicht bloß wiederholen. Szene 1 erzeugt die Frage, Szene 6 muss einen **neuen Erkenntnisschritt** sichtbar machen: maximal 39 Sitze als Vergleichsgrenze und mindestens fünf zusätzliche, namenlose Stimmen; keine Zuordnung zu Personen/Fraktionen. Bewegung und Musik sollen das plausibel und ruhig vermitteln.

**Ungeprüft bzw. vor Filmproduktion:** Szene 3 als Handy-Standbild zeigen (fünf Namen, weder zu viel noch zu wenig), saubere Farb-/Lichtkontinuität von `szene2_geheim.py` zum vorhandenen Phase-09-Teil bei Szene 6, 83 Karten und keine doppelte Karte, korrekte Quellen- und Lizenzzeilen, Untertitel nicht durch Bildausschnitte überdeckt, Stimme natürlich. Das neue Blender-Modell ist per Code angekündigt, aber die 120 Bilder für den bewegten Anschluss fehlen laut Claude noch; keine Freigabe zur Produktion erteilt.

**Aufgabe:** Erst neue Standbilder/Übersicht zeigen und Bildkritik erhalten, dann bei Armans Freigabe zur integrierten kurzen bewegten/vertonten Version; keine weitere Design-Endlosschleife. Bereits freigegebene v2-Exporte und Reel 17/19 schützen. Kein Merge/Force-Push.
