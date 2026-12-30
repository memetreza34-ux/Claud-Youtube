# Phase 10a – Restkorrektur und Vergleichsprobe „Fünf Stimmen“

30.12.2026 · Claude · Branch `qualitaet-phase-08` ab fd4bec0. Eine private Probe, 29,2 s, lokal erzeugt. Keine Downloads, kein neuer Blender-Render, keine Kosten, nichts veröffentlicht. Phase-09-Probe und freigegebene Videos sind unverändert.

**Kurzfassung:** Die neue Fassung erklärt den Kern mit einem Gegenstand statt mit viel Text und lässt vor der Auflösung knapp eine Sekunde Stille. Text, Bilder und Dauer unterscheiden sich von der alten Fassung. Verglichen wird deshalb der **Gesamteindruck**, nicht allein die Schnittregie.

## 1. Restkorrektur in `tools/musik.py`

Der Exit-Code von FFmpeg entscheidet jetzt unabhängig von der Dauer. Zusätzlich muss die Ausgabe eine endliche Länge über null haben und auf 0,1 s zur Stimme passen. Sonst bleibt die vorhandene Datei erhalten.

Test `test_kurze_stimme_verdeckt_keinen_fehler` mit 0,05 s Stimme: Exit 1 mit leerer Ausgabe, Exit 0 mit leerer Ausgabe, Exit 1 mit fertigem Ton und ein gewöhnlicher Kontrollfall mit echtem FFmpeg. Mit dem alten Code schlägt er fehl.

## 2. Fakten, am 24.12.2026 erneut geprüft

| Aussage | Quelle |
|---|---|
| Zweiter Wahlgang am 8.12.2026: 44 Siegmund, 25 Zieschang, 9 von Angern, 5 Enthaltungen, 83 Abgeordnete | [Landtag Sachsen-Anhalt](https://www.landtag.sachsen-anhalt.de/artikel/ulrich-siegmund-afd-ist-ministerpraesident) |
| 39 AfD-Abgeordnete, geheime Wahl, Herkunft der Stimmen unklar | [ZDFheute](https://www.zdfheute.de/politik/deutschland/sachsen-anhalt-wahl-ministerpraesident-siegmund-afd-100.html), [LTO](https://www.lto.de/recht/nachrichten/n/ministerpraesident-wahl-landtag-sachsen-anhalt-siegmund-afd-wahlgang-live) |

- **Mindestens fünf:** 44 − 39 = 5 gilt nur, wenn alle 39 aus der AfD für Siegmund gestimmt haben. Das ist gesprochen („Angenommen“) und im Bild („Annahme“) gekennzeichnet. Haben weniger von ihnen so gestimmt, kamen mehr Stimmen von anderen.
- Die fünf Stimmen werden niemandem zugeordnet. Die fünf Enthaltungen stehen getrennt, damit sie nicht verwechselt werden.
- **Korrigiert in Phase 10b:** Die 39 Sitze sind jetzt bei der Landeswahlleiterin selbst nachgelesen ([endgültiges Ergebnis](https://wahlergebnisse.sachsen-anhalt.de/wahlen/lt26/sitze.html)). Im vorliegenden Video steht noch „Landeswahlleiter“; im Code ist es berichtigt, neu gerendert wurde nicht.

## 3. Die Probe

Komposition `Phase10aProbe`, 1080 × 1920, 30 Bilder je Sekunde. Text: [probe-fuenf-stimmen.txt](../../skripte/sprechtexte/probe-fuenf-stimmen.txt). Länge 29,2 s statt rund 26 s: Die Pausen und die klar ausgesprochene Annahme brauchen die Zeit.

| Zeit | Bild | Ton |
|---|---|---|
| 0–6,3 s | 39 blaue Sitze wachsen neben 44 weißen Stimmen, Fahrt auf die Lücke | Gegensatz, dann die Frage |
| 6,3–10,4 s | Landtag, dann Plenarsaal, beide bildfüllend | Wer gewählt wurde |
| 10,4–15,5 s | Wahl im Modell, auf „geheim“ verlieren die Karten ihre Farbe | Papier |
| 15,5–18,15 s | Die „44“ wandert vom Stapel in den amtlichen Text | Ergebnis |
| 18,15–21,3 s | 39 Zettel färben sich heller blau: „Annahme“ | Musik blendet aus |
| 21,35–22,3 s | Untertitel weg, fünf Zettel heben sich | rund 0,95 s ohne Stimme und Musik |
| 22,3–26,1 s | „5“, danach „mindestens“ | Auflösung |
| 26,1–29,2 s | Kamera fährt an die fünf leeren Zettel heran, „Annahme“ bleibt stehen | Schlusssatz |

- **Stimme:** neue lokale Aufnahme mit unserer Stimme. Kein „Willkommen beim Strichermittler“.
- **Geräusche:** viermal Papier, sonst nichts. Kein Lichtschein.
- **Untertitel:** ruhige Aufteilung, 62 px. `Untertitel` kennt neu `stille`: An diesen Zeitpunkten endet der Nachlauf. Ohne Angabe bleiben alte Videos gleich, dafür gibt es einen Test.
- **Medien:** Landtag Torsten Maue, CC BY-SA 2.0. Plenarsaal Olaf Kosinsky, CC BY-SA 3.0 de. Musik „The Descent“, Kevin MacLeod, CC BY 4.0. Alles war vorhanden und bleibt lokal.

**Position der Untertitel:** Das Band beginnt bei y = 1200 und reicht bis 1500, der Text selbst liegt etwa zwischen 1279 und 1421. Mit einer nachgebauten App-Oberfläche (Annahme: oben 250 px, unten ab 1440, rechts 180 px) bleibt er frei. Das ist keine Bestätigung für die echte App.

## 4. Alt gegen neu

Alt: Reel 14, 0–29,9 s, als unveränderter Ausschnitt.

| | Alt | Neu |
|---|---|---|
| Verständlichkeit | Viele Zahlen, Schilder und Parteien gleichzeitig | Ein Gegenstand, eine Frage, ein Rechenweg |
| Spannung | Mehr Fallhöhe durch 42er-Mehrheit und ersten Wahlgang | Gegensatz sofort da, Stille vor der Auflösung, aber weniger Vorgeschichte |
| Bildqualität | Grafik und Karten | Räumliches Modell, echte Bilder bildfüllend; Landtagsfoto etwas weich |
| Bewegung | Mehr Bildwechsel | Jede Bewegung zeigt eine Aussage; Einstieg steht ab etwa 2 s ruhig |
| Stimme, Bild, Ton | Keine bewusste Pause, Lautheitsspanne 1,8 LU | Pause am Kern, Lautheitsspanne 3,6 LU |
| Lesbarkeit | Viel Schrift neben den Untertiteln | Wenige große Zahlen; amtlicher Text bleibt am Handy klein |
| Quellen, Sachlichkeit | Spricht von „den fünf“ | „mindestens fünf“, Annahme gekennzeichnet, Modell und Archiv benannt |

**Messwerte neu / alt:** −14,3 / −14,0 LUFS, höchste Spitze −1,4 / −0,8 dBTP. Whisper erkennt in der neuen Fassung alle 71 Wörter, im Mix wie in der Stimme allein.

## 5. Unabhängige Kritik und Nachbesserung

Erstes Urteil des `video-kritiker`: neu 6,5, alt 5 von 10, **nicht abgeben**. Er hatte recht. Danach geändert:

- Die blaue Einfärbung folgt jetzt den in jedem Bild gemessenen Stapelkanten, auch die Deckfläche ist blau. Vorher lief Farbe ins Holz.
- Die Annahme ist heller blau als die echten Sitze und heißt „Annahme“.
- Amtlicher Text heller und 2,65 statt 2,2 s zu sehen, die „44“ gibt die Fundstelle schneller frei.
- Landtagsfoto auf 2,1 s gekürzt, dazu eine zweite echte Aufnahme aus dem Saal.
- Quellenzeilen größer, „Modell“ ergänzt.
- Das Video endet auf den fünf leeren Zetteln statt auf einem leeren Saal.

Zweites und drittes Urteil: **7 von 10, weiter „nicht abgeben“** (unsere Schwelle ist 8). Der letzte Einwand war sachlich wichtig: Im Schlussbild fehlte das Wort „Annahme“. Es steht jetzt bis zum Ende. Dafür nannte der Kritiker 7,5, die korrigierte Fassung hat er nicht mehr gesehen. Als Probe ist sie vorzeigbar, veröffentlichungsreif ist sie nicht.

## 6. Was noch nicht gut genug ist

- **Hören:** Ich kann nicht hören. Bitte gezielt prüfen: 0:05 „Woher kommen die anderen?“ (45 % schneller als der Rest), 0:10,6 (25 % schneller) und 0:18,1 (Sprung um 6 Halbtöne und 7 dB).
- Der amtliche Text (15,5–18,15 s) ist die schwächste Stelle: kleine Schrift, abgedunkelt, unten leer.
- Im Schlussbild können die App-Knöpfe rechts „AfD-Sitze“ teilweise verdecken. „Annahme“, die Fünf und die Untertitel liegen nach der Annahme oben frei.
- Der Stapel kommt dreimal fast gleich ins Bild. Es gibt kein bewegtes Realmaterial und kein Bild von Siegmund. Ein erlaubtes Foto lag nicht vor, Downloads waren nicht freigegeben.
- Das Landtagsfoto ist nur 1196 px hoch und bildfüllend etwas weich.
- Unten ist der Tisch gespiegelt verlängert. Ein schwaches Winkelmuster ist zu sehen.
- Der Sprechtext bekam zuerst 7 von 10 und wurde danach überarbeitet, aber nicht neu benotet.
- Ob Zuschauer länger bleiben, ist nicht getestet.

## 7. Prüfungen

- `tools/pruefen.py` (öffentlich): 0 Fehler, 2 bekannte Hinweise. 234 Python- und 21 Node-Tests, TypeScript, ESLint, 62 Kompositionen.
- `tools/pruefen.py --produktion` mit dem Hauptordner: **1 Fehler.** Er betrifft nur die sechs privaten Dateien in `public/phase-10a`. Sie liegen im Arbeitsordner und wurden bewusst nicht in den Hauptordner kopiert. Alle übrigen Prüfungen ohne Fehler, 4 Hinweise.
- `tools/tonpruefung.py`: 0 Fehler, 1 Hinweis (Datum in Whisper als „8.“ statt „achten“).
- Phase-09-Dateien haben dieselbe Prüfsumme, Reel 13 v2 und Short 03a v2 dieselbe Größe und dasselbe Datum wie vorher.
- `skriptcheck.py`: 0 Fehler, 5 Hinweise (fehlende Angaben zu Bildwelt und Bildidee, dichte Zahlen, ähnlich lange Sätze).

## 8. Offen

Beide Fassungen am Handy ansehen, einmal mit und einmal ohne Ton. Danach bewerten Arman und ChatGPT die Probe. Kein Merge, keine Veröffentlichung.
