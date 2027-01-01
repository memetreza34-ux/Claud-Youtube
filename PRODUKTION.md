# Produktionsablauf

Gilt nur im Modus **Videoproduktion** ([AGENTS.md](AGENTS.md), Abschnitt 1). Dann läuft alles bis zur Ablage ohne Zwischenfragen; Arman sieht das fertige Video. Stopp nur bei Kosten, fremden Downloads und Veröffentlichen, oder wenn ein K.-o.-Punkt nach 3 Runden bleibt. Befehle: [tools/LIES-MICH.md](tools/LIES-MICH.md).

## 1. Thema und Recherche
Suchen, vergleichen und belegen nach [planung/themen.md](planung/themen.md): aktueller Anlass, mindestens 20 gesichtete Kandidaten, gemessene Signale, vier Tore, begründete Rangfolge ohne Punktsumme, die fünf stärksten an Arman. Hat Arman das Thema vorgegeben, gelten nur Tore und Anlass. Bei einem Eil-Reel entfällt die Kandidatensuche, nie die Faktenprüfung. Vor der Vertonung prüfen, ob sich der Stand seit der Themenwahl geändert hat. Themenkarte, Quellen und Behauptungen stehen in `skripte/<video>.md`; `python3 tools/themen.py pruefen <datei>` meldet Lücken, entscheidet aber nichts.

## 2. Skript und Bildidee
Nach [planung/reel-regeln.md](planung/reel-regeln.md): frei erzählen, Erzählkette, Skript-Kopf, Einstieg mit Begrüßung, Fließtext, dann die grobe Bildidee. Text und Bild **aufeinander abstimmen**: Das Bild nimmt der Stimme Beschreibungen ab, nie Gründe, Bezüge und Übergänge. Dann in dieser Reihenfolge, bevor etwas vertont wird:
1. `tools/skriptcheck.py` ohne FEHLER (Hinweise ansehen, nicht abarbeiten), Wahl des Einstiegs mit `tools/hook.py --wahl` festgehalten
2. Agent `skript-pruefer`, erst nur der Sprechtext, danach Text und Bildidee zusammen. Er gibt genau eines von vier Urteilen, weiter geht es nur mit „VERTONEN“:

| Urteil | Was jetzt passiert |
|---|---|
| TEXT NACHBESSERN | Skript ändern, neu prüfen |
| BILDIDEE NACHBESSERN | Text bleibt, nur die Bildidee ändern. Ruhiges Bild oder lesbares Dokument ist erlaubt |
| THEMA ODER ERZÄHLWEISE PRÜFEN | andere Erzählform wählen oder zurück zu Schritt 1 |
| VERTONEN | Schritt 3, sobald auch der `faktenpruefer` sauber ist |

3. Agent `faktenpruefer`: nichts FALSCH/UNGENAU offen, auch nicht bei geplanten Belegen und Nachbauten
4. **Glätten:** den korrigierten Text am Stück laut lesen, Fluss reparieren. Nur geänderte Aussagen gehen zurück an den `faktenpruefer`. Der `skript-pruefer` hört noch einmal, wenn Aufbau, Einstieg oder Schluss neu sind, nicht wegen einzelner Wörter

## 3. Stimme und Wortzeiten
Stimme erzeugen ([planung/stimme.md](planung/stimme.md)), Abschrift auf Hörfehler prüfen, einmal ganz anhören und dann die Stellen aus `tools/hoerliste.py`, Zeitmarken schreiben. Betrifft der Auftrag nur Bild oder Schnitt, bleibt die vorhandene Tonspur.

## 4. Szenenplan und Material
Aus der Bildidee und den echten Wortzeiten wird der Plan nach [planung/regie-system.md](planung/regie-system.md), zuerst `tools/regie-pruefen.mjs`, dann erst Material holen und bauen: vorhandene Posen und Bausteine, echte Fotos und Belege, zuletzt Flow. Jedes erzeugte Bild ansehen; weicht die Figur von [figur/MASTER.md](figur/MASTER.md) ab, verwerfen.

## 5. Bauen und prüfen
Szenen einzeln mit `tools/szene.sh`. Nach Korrekturen nur die geänderten Abschnitte prüfen. Texte, Zahlen und Nachbauten im Bild entstehen erst hier: Deshalb läuft der `faktenpruefer` **ein zweites Mal, nur für die Bilder** (Plan, Szenencode, Kontaktbogen), bevor final gerendert wird. Vor dem Rendern muss `python3 tools/pruefen.py --produktion --komposition <Id>` mit „Produktionsfreigabe: JA (<Id>)“ enden. Exit 0 allein reicht nicht, Exit 2 heißt „nicht geprüft“.

## 6. Cover und Caption
- **Genau ein Cover**, das die Story in 2 Sekunden erklärt: Figur mit klarer Pose oder das Beweisstück, Schlagzeile, ein Themen-Objekt, eine Signalfarbe. In der kleinsten Größe von `tools/cover_test.py` lesbar. Zeilen, die dort nicht lesbar sind, weglassen.
- **Caption:** Titel, was passiert ist, was es für dich heißt mit Tipp, Frage, Quellen, Bild- und Musiknachweise, Hinweis auf Nachgestelltes, Hashtags.

## 7. Abnahme
Ergebnis in `_intern/abnahme.txt`. Die Ebenen werden **getrennt** bewertet und nie verrechnet: gute Technik gleicht keinen Fehler in B oder C aus.

| Ebene | Nachweis |
|---|---|
| A Technik | Produktionsfreigabe JA; `endkontrolle.sh`, `tonpruefung.py`, `randpruefung.py` ohne offene Stelle |
| B Richtigkeit | `faktenpruefer` sauber, auch für Titel, Cover und Caption; jeder Beleg stützt genau den gesprochenen Satz; Nachgestelltes im Bild gekennzeichnet |
| C Verständlichkeit | `skript-pruefer`: gemeinsames Urteil „VERTONEN“; kein K.-o.-Punkt im `video-kritiker` |
| D Gestaltung | `video-kritiker` ab 8/10, Eil-Reel ab 7/10 |
| E Vermutete Wirkung | als Vermutung notieren, entscheidet nichts |
| F Gemessene Wirkung | erst nach Veröffentlichung, Skill `zuschauer-auswertung` |

**Abgabe:** A, B und C vollständig **und** D erreicht. Ein K.-o.-Punkt (Liste in [.claude/agents/video-kritiker.md](.claude/agents/video-kritiker.md)) sperrt die Abgabe bei jeder Note. Meldungen von `bewegung.py`, `neuigkeit.py`, `rahmung.py` und `material.py` sind Stellen zum Ansehen: beheben oder in einem Satz begründen. Höchstens 3 Kritiker-Runden (Eil-Reel 2), dann Arman die Gründe nennen.

## 8. Ablage
Nur lokal, `reels/<Jahr>-KW<WW>/<name>/` oder `video-<n>/`:
```text
FINAL-VIDEO.mp4   cover.png   caption.txt   untertitel.srt   _intern/
```
Zeile in [planung/stil-register.md](planung/stil-register.md) ergänzen. Technische Falle zum zweiten Mal erlebt: [tools/LIES-MICH.md](tools/LIES-MICH.md). Medien-Sicherung: Google Drive, `Meine Ablage/Der Strichermittler/`.

## Rechtliches (verbindlich, keine Rechtsberatung)
- Screenshots von News nur als Zitat (§ 51 UrhG): besprochen, mit Quelle, so wenig wie nötig. Private Daten verpixeln.
- Fotos nur mit freier Lizenz, Urheber und Lizenz in die Caption. Logos nur zur Kennzeichnung der Firma.
- Keine fremden Videos, TV-Clips oder Meme-Bilder.
- Opfer und verdächtige Privatpersonen nie erkennbar.
