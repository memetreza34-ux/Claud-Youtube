# Phase 05: Hook und Einstieg (ZWISCHENSTAND, unfertig)

Stand 22.12.2026. Fertig: Bestandsaufnahme, eigene Einstiege, Rohbefunde der Recherche. **Noch nichts an Regeln oder Werkzeugen geändert.** Offen: siehe Ende.

## 1. Altes Hook-Werkzeug (vor der Änderung)
- `tools/hook.py` rechnet 10 Punkte, je FEHLER −3, je HINWEIS −1, sortiert bei Gleichstand nach Kürze und nennt einen Gewinner. `reel-regeln.md` verlangt dagegen eine redaktionelle Wahl.
- Fehlende Frage = FEHLER. Kein „du“ und keine Zahl = je −1. Keine dieser Regeln beruht auf Zuschauerdaten.
- 7 s, fünf Varianten und acht Punkte sind Setzungen vom 30.11. und 04.12.2026. Belegt ist nur das Sprechtempo von etwa 2,7 Wörtern/s, daraus folgen rund 18 Wörter.
- `tools/short_aus_video.py` erzwingt zusätzlich eine Hook-Frage vor 7 s. Die Ausgabe von Short 03a und 03c verstößt gegen die eigenen Regeln („Und …“ am Anfang, keine Frage).

## 2. Eigene Einstiege
Grundlage: Wortzeiten, Standbilder und Bewegungsmessung der ersten 15 s aus vorhandenen Exporten. Der Pegel wurde gemessen, Musik und Geräusche wurden nicht angehört. Zeiten in Sekunden. „Erklärung“ = Beginn des Mechanismus oder der ersten echten Antwort.

| Video | Einstieg | Frage endet | Gruß | Erklärung ab | Auffällig |
|---|---|---|---|---|---|
| 01 Codewort | Ankündigung „das Wichtigste“ | 4,1 | keiner | 7,3 | erstes Bild leer, danach Figur und Titel |
| 02 Nvidia | Geständnis, dann Memo | keine | 10,9 | 14,6 | stärkster Stoff, Bild fast starr |
| 03 Outlook | Datum zuerst | 10,0 | 10,0 | 24,2 | Schutzsystem als Ursache ist stark, kommt nach dem Datum |
| 04 Fireworks | „Hacker brechen …“ | 6,7 | 6,7 | 11,0 | „Wie geht das?“ |
| 05 Optimizely | „Hacker schleusen …“ | 7,6 | 7,6 | 25,4 | gleiche Schablone |
| 06 Kassen | „Hacker infizieren …“ | 7,4 | 7,4 | 24,6 | gleiche Schablone, erstes Bild gekachelt |
| 07 KI-Chats | „Hacker lesen …“ | 5,9 | 5,9 | 19,3 | Überschrift wiederholt den Satz |
| 08 Todoist | „Hacker brechen …“ | 8,0 | 8,0 | 23,2 | Bild zeigt den Vorgang: Suche in der Liste |
| 09 dm | „Hacker greifen …“ | 5,5 | 5,5 | 25,6 | Bild gibt die Antwort schon ab etwa 3 s |
| 10 webgo | ein Wort: Transfercode | 6,2 | 6,2 | 27,2 | Haus und Schlüssel stark, Erklärung 21 s später |
| 11 Verivox | fünf Datenarten | 6,2 | 6,2 | 32,0 | viele Kästen zugleich |
| 12 Elster | gefälschte Forderung | 6,8 | 6,8 | 36,8 | Betrag im Bild ist schon die Lösung (47,9) |
| 13 Ghost Pairing | acht Zeichen | 5,0 | 5,0 | 24,3 | Fall davor beantwortet die Frage nicht |
| 14 Siegmund | 39 Sitze, 44 Stimmen | 5,4 | 5,4 | 33,2 | klarster Widerspruch, Antwort bleibt offen |
| 15 Huang | Sturz und Rückkehr | 7,9 | 7,9 | 44,5 | echtes Foto, Antwort erst 69,3 |
| 16 Hotel | „Verbraucherschützer warnen“ | 7,2 | 7,2 | 24,9 | Absender vor der Sache |
| 18 Scheuer | 243 Mio., dann Wendung | 7,1 | 7,1 | 36,8 | Vertrag reißt: Bild erzählt mit |
| Short 03a | „Und auf dem Display …“ | keine | 6,8 | 25,5 | nach dem Gruß fehlt das Subjekt („erzählt, es gebe …“) |
| Short 03b | Fremder an der Tür | 10,3 | 10,3 | 14,1 | stark sichtbar, Zusammenhang „einen Tag später“ fehlt |
| Short 03c | Link lesbar, QR-Code nicht | keine | 4,4 | 5,9 | Widerspruch und Erklärung in einem, erstes Bild leer |
| Video 02 | Kühlregale statt Kassen | 22,3 | 22,3 | 41,9 | großer Fall, kleine Symbole, kaum Bewegung |
| Video 03 | Brief, Tür, Konto | 17,4 | 17,4 | 24,6 | nach dem Gruß beginnt derselbe Ablauf von vorn |

Video 01 ist nur als Text vorhanden. Reel 17 und 19 wurden nicht angefasst und hier nicht bewertet.

**Muster:** sechsmal „Hacker“ als erstes Wort (04–09), viermal mit exakt „Wie geht das?“. Fast immer Hook, Frage, Gruß, Datum. In den Reels 05–18 liegen zwischen Frage und Erklärung meist 14 bis 37 s.

**Stärkste (Urteil, keine Messung):** Short 03c (Widerspruch wird sofort erklärt), Reel 14 (Rätsel aus zwei Zahlen, sofort sichtbar), Reel 18 (Wendung, die das Bild mitträgt).
**Schwächste:** Short 03a (beginnt mitten im Gedanken, bricht nach dem Gruß), Reel 06 (Schablone, starres Bild, Erklärung nach 24,6 s), Reel 01 (kündigt an, statt zu sagen).

**Der Gruß allein ist nicht das Problem.** Er dauert etwa 1,7 s. Teurer sind Datum, Datenliste und Nebenfall danach. Die Hypothese „webgo erklärt zu spät“ stützt der Text (27,2 s). Ob Zuschauer deshalb gehen, ist unbekannt.

## 3. Recherche (Text aus öffentlichen Untertiteln, Bild und Ton nicht beurteilt)
| Video | Datum | Beobachtung |
|---|---|---|
| Hood, Short: [WhatsApp](https://www.youtube.com/watch?v=6ecyUjlWPtI) | 10.12.2026 | Folge und Frage bis 4 s, Gruß, ab etwa 6 s der Vorgang |
| Hood, Short: [BSI-Warnung](https://www.youtube.com/watch?v=TeuEzm0uL9A) | 17.12.2026 | Widerspruch: Behörde nutzt die Hintertür, um vor ihr zu warnen. Begriff ab 8,8 s erklärt |
| Hood, Short: [Pässe](https://www.youtube.com/watch?v=oDMgX4xz1hQ) | 13.12.2026 | bekannte Namen und Fund, **keine Frage** |
| Hood, lang: [IP-Speicherung](https://www.youtube.com/watch?v=nlefuj9RHK0) | 20.12.2026 | direkte Folge für jeden, **keine Frage**, Gruß bei etwa 12 s |
| Simplicissimus, lang: [McDonald's](https://www.youtube.com/watch?v=rOPAk0hD82o) | 10.12.2026 | Szene mit Koffer, Teilauflösung ab 28,7 s, Hauptfrage erst 74 s |
| Simplicissimus, Short: [Bibliothek](https://www.youtube.com/watch?v=b2Sima3SOgM) | 30.11.2024 | überraschende Tatsache, Erklärung ab etwa 13 s |
| Fern, lang: [Juwelendiebe](https://www.youtube.com/watch?v=03PJMQ5b2PE) | 09.12.2026 | mitten im Raub, Einordnung nach etwa 47 s |
| Vox, lang: [Santa-Tracker](https://www.youtube.com/watch?v=NpH9iAxD3gk) | 21.12.2026 | bekannte Geschichte wird als falsch entlarvt (24 s), Antwort ab 50 s |
| Johnny Harris, lang: [China](https://www.youtube.com/watch?v=axRhjqd-rus) | 15.10.2026 | Aufgabe mit Papierformen vor jeder Erklärung |
| Coffeezilla, lang: [UFC](https://www.youtube.com/watch?v=OBJZw3bF0dg) | 29.09.2026 | Person und Ausgang im ersten Satz |
| Cleo Abram, Short: [El Niño](https://www.youtube.com/watch?v=LmwPeAITfZU) | 16.12.2026 | Folge, dann sofort Ursache. Der Fachbegriff kommt erst bei 38 s |
| MrWissen2go, Short: [Siegmund](https://www.youtube.com/watch?v=WraMKpJsz9c) | 08.12.2026 | gleiches Thema wie Reel 14: Ergebnis zuerst, die 39 Sitze erst ab etwa 33 s. Unser Rätsel ist als Einstieg stärker, seine Einordnung klarer |

**Offiziell:** YouTube zählt bei Shorts den Anteil, der [über die ersten Sekunden hinaus](https://support.google.com/youtube/answer/12220281?hl=en) bleibt, nennt aber keine Grenze. Bei Videos misst „Intro“ den Anteil [nach 30 Sekunden](https://support.google.com/youtube/answer/9314415?hl=en). „Drei Sekunden entscheiden“ steht dort nicht.

**Forschung (Überschriften, nicht Videos):** Eine Auswertung von [8.977 Experimenten](https://doi.org/10.1038/s41598-024-81575-9) spricht für ein mittleres Maß: zu vage schadet, zu konkret auch. Eine [Studie von 2019](https://doi.org/10.1177/1461444819863408) fand auf neun Lokalseiten Vorteile für zusammenfassende Überschriften. Das stützt weder „immer Frage“ noch „immer Rätsel“.

## Offen
1. Psychologie, 15 Einstiegsformen, audiovisuelle Methode, Übergänge; danach Regeln und Prüf-Agenten anpassen
2. `tools/hook.py` und `short_aus_video.py` umbauen (technisch, Hinweise, Entscheidung getrennt), Tests mit drei fragwürdigen Alt-Urteilen
3. 24 Konzepte, drei Themen aus 04a, zehn Fragen, PROJEKTSTAND, alle Prüfungen, Push
