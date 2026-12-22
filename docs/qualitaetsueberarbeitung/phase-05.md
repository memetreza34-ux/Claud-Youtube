# Phase 05: Hook, Bindung und Einstieg

Stand 22.12.2026, Branch `qualitaet-phase-05` ab cbc1075. Abschnitte 1 bis 3 wurden vor jeder Änderung festgehalten (Commit 0b5ebe2). Keine Medien erzeugt, keine Bindungsdaten vorhanden.

## 1. Altes Hook-Werkzeug (vor der Änderung)
- `tools/hook.py` rechnet 10 Punkte, je FEHLER −3, je HINWEIS −1, sortiert bei Gleichstand nach Kürze und nennt einen Gewinner. `reel-regeln.md` verlangt dagegen eine redaktionelle Wahl.
- Fehlende Frage = FEHLER. Kein „du“ und keine Zahl = je −1. Keine dieser Regeln beruht auf Zuschauerdaten.
- 7 s, fünf Varianten und acht Punkte sind Setzungen vom 30.11. und 04.12.2026. Belegt ist nur das Sprechtempo von etwa 2,7 Wörtern/s, daraus folgen rund 18 Wörter.
- `tools/short_aus_video.py` erzwingt zusätzlich eine Hook-Frage vor 7 s. Die Ausgabe von Short 03a und 03c verstößt gegen die eigenen Regeln („Und …“ am Anfang, keine Frage).

- **Gemessen:** nur das Sprechtempo. **Einzelbeobachtungen:** Kritik an einzelnen Videos. **Zuschauerdaten:** keine.
- **Bremsten gute Einstiege:** Pflichtfrage, Abzug für fehlendes „du“ und fehlende Zahl, Kürze als Entscheider, Bewegungspflicht für das erste Bild (benachteiligt Foto und Dokument).

## 2. Eigene Einstiege
Alle Zeitpunkte und Einzelurteile je Video: [phase-05-einstiege.md](phase-05-einstiege.md).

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

**Muster:** sechsmal „Hacker“ als erstes Wort (04–09), fünfmal mit exakt „Wie geht das?“. Fast immer Hook, Frage, Gruß, Datum. In den Reels 05–18 liegen zwischen Frage und Erklärung meist 14 bis 37 s.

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

**Forschung (Lernvideos):** Laut einer [Zusammenfassung zu Mayers Prinzipien](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf) hilft es, Unnötiges wegzulassen und Wichtiges zu markieren. Doppelter Text zur Stimme schadet dort nur wenig. Eine [Auswertung von 2020](https://doi.org/10.1007/s10648-020-09522-4) behandelt reizvolle, aber unwichtige Details. Beides kenne ich nur aus Suchergebnissen. Es geht um Lernen, nicht um Dranbleiben.

**Einordnung:** Die Tabelle zeigt beobachtete Techniken, keine Belege für Wirkung. Dass Johnny Harris vom Bild her plant, stammt aus Analysen anderer, nicht von ihm. Ich nutze es nicht als Beleg.

## 4. Reel 13 gegen Hood, dasselbe Thema
| | Hood | Reel 13 |
|---|---|---|
| Erster Satz | Folge für dich und Frage, 4 s | acht Zeichen und Frage, 5 s |
| Gruß | bei etwa 4 s | bei 5,0 s |
| Danach | sofort der Weg über die Abstimmung, etwa 6 s | Fall aus Osterholz, bei dem die Polizei den Weg nicht nennt |
| Code erklärt | etwa 18 s | 38,4 s |

Beide grüßen, beide fragen. Der Unterschied entsteht in den 18 Sekunden danach. Unser Bild ist nach meinem Eindruck stärker, es kommt nur vor einer Pause statt vor der Antwort.

## 5. Was geändert wurde
**`tools/hook.py`** trennt jetzt drei Bereiche:
- **A Sperren:** leer, (fast) gleich, auch umgestellt, weniger als drei Varianten, fehlende Angaben zur gewählten Variante, Short mitten im Gedanken, schwarzes erstes Bild. Widersprüchliche Wortzeiten ergeben NICHT_GEPRUEFT.
- **B Hinweise:** Länge, Satz über 20 Wörter, mehr als drei Zahlen, mehrere Fragen, Ankündigung, Formelfrage, gleicher Anfang wie frühere Videos, viele gleiche Wörter, nur Frage-Varianten, Pause, ruhiges Bild, späte Teilantwort. Kein Hinweis sperrt.
- **C Wahl:** `--wahl` mit `--grund`. Bild, Antwort und Beleg müssen eingetragen sein, geprüft wird nur, dass sie da sind. Keine Punkte, keine Rangliste.
- Neu: `--antwort "<Worte>"` misst aus den Wortzeiten, wann die erste Teilantwort beginnt.
- Bestehende Aufrufe laufen weiter. **Anders:** `--varianten` ohne Wahl nennt keinen Gewinner mehr. Fehlende Frage, Länge und Stillstand sind keine Fehler mehr.

**Nicht automatisiert,** weil nicht zuverlässig messbar: Verständlichkeit, unerklärte Begriffe, Bildpotenzial, Wahrheit. Das prüfen `skript-pruefer` und `faktenpruefer`, beide mit eigenem Punkt zum Einstieg.

**`tools/short_aus_video.py`:** Die Pflichtfrage entfällt. Neu ist eine Sperre für Stücke, die mitten im Satz beginnen. Sie hätte Short 03a gestoppt („erzählt, es gebe …“ bei 8,65 s).

**Regeln:** `reel-regeln.md` („Hook“) neu, `langvideo-regeln.md`, `kanal-lernen.md`, `PRODUKTION.md`, `LIES-MICH.md` angepasst. Formen, Mechanismen und Übergänge als freiwilliges Nachschlagewerk: [einstiege.md](../../planung/einstiege.md).

### Drei Fälle, in denen das alte System falsch lag
| Fall | Alt | Problem |
|---|---|---|
| Reel 14, echte Variantendatei | „Irgendwer im Landtag lügt. Aber wer?“ 10 Punkte, Platz 1. Der veröffentlichte, belegte Hook 9 | unbelegter Vorwurf vor belegtem Widerspruch |
| Künstlicher Test | „Drei Zahlen, zwei Banken, ein Konto: Wer kennt deine?“ 10 Punkte, Gewinner. „Einen Link … kannst du lesen … Einen QR-Code nicht“ 6 | sinnloser Satz mit Zahl, „deine“ und Frage schlägt eine Erklärung |
| Künstlicher Test | „Du zahlst weiter für einen Vertrag, den es nicht mehr gibt.“ 4 Punkte, gesperrt | direkte Folge galt als gespielte Szene |

**Fünf Varianten?** Bei Reel 16 waren es sieben, alle nach dem Muster Aussage plus „Woher …?“. Die Menge erzeugte keine Vielfalt. Jetzt gilt: mindestens drei, grundlegend verschieden, eine ohne Frage. Auch drei ist gesetzt, nicht gemessen.

## 6. Gegenprobe
33 Konzepte in [phase-05-konzepte.md](phase-05-konzepte.md). Zwei Originale bleiben vorn (Scheuer, Siegmund). Drei Vorher-Nachher:

| | Vorher | Nachher | Warum |
|---|---|---|---|
| webgo | „… sollte heute ein Wort kennen: Transfercode. Warum ist der so gefährlich?“ Erklärung ab 27,2 s | „Ein Code reicht, und deine Webadresse zieht um. Angreifer kamen beim Hoster webgo an solche Codes.“ | Erklärung statt Fremdwort, Bild bleibt |
| dm | „Hacker greifen auf Daten … zu … Wie geht das?“ | „dm wurde nicht gehackt. Trotzdem kamen Angreifer an Daten von dm-Kunden.“ | sagt, was das Bild schon zeigte |
| Verivox | „… flossen fünf Datenarten ab …“ | „Eine Bank prüft vorher nicht, ob du einer Lastschrift zugestimmt hast.“ | der Aha-Moment rückt von 42 s an den Anfang, vor Neuauflage neu belegen |

## 7. Zehn Antworten
1. **Stärkster Hook:** Short 03c. „Einen Link kannst du lesen. Einen QR-Code nicht.“ Widerspruch und Erklärung in 4,4 s, ohne Frage. Nach der alten Regel hätte er nicht erscheinen dürfen.
2. **Zu häufig:** „Hacker + Verb“, angehängte Formelfrage, nach dem Gruß sofort ein Datum.
3. **Von Hood unbedingt:** Der Satz nach dem Einstieg beginnt den Vorgang.
4. **Bewusst anders:** Hoods fester Gruß und die Formel „Was hat es damit auf sich?“. Außerdem zeigen wir den Vorgang stärker im Bild und erklären weniger Fachbegriffe auf einmal.
5. **Weiterer Creator:** Cleo Abram für Shorts. Sie erklärt El Niño zuerst und nennt den Namen erst bei etwa 38 s. Für Langvideos Fern.
6. **Detektiv im ersten Bild:** wenn er am Beweisstück etwas tut. Störend, wenn er daneben steht oder bei echten Personen und schweren Themen.
7. **Was am Auftrag schadet:** Drei Konzepte für jedes Thema erzwingen schwache Dritte, das sieht man in der Gegenprobe. Und 15 Formen laden zum Ausfüllen ein. Deshalb sind sie Nachschlagewerk, nicht Pflicht.
8. **Mindestanzahl:** nur als Schutz gegen die erste Idee. Drei verschiedene schlagen sieben ähnliche.
9. **Überschätzt:** Den ersten Satz überschätzen wir überall dort, wo danach 20 s nichts erklärt werden (10, 11, 13, 15). Der zweite Gedanke ist unser größeres Problem.
10. **Zuerst messen:** (a) Teilantwort vor 15 s gegen nach 25 s, (b) Folge oder Widerspruch gegen Frage, (c) Gruß in der Handlung gegen klassisch. Je an ähnlichen Themen, unter drei Videos nur Beobachtung.

## 8. Grenzen
- Keine Zuschauerdaten. Alle Richtwerte (7, 15, 20, 60 s) sind gesetzt.
- Meine Einstufung „stark“ und „schwach“ ist ein Urteil. Unabhängige Zuschauer haben nichts davon gesehen.
- Vorbilder: automatische Untertitel, einzelne Videos, nicht zufällig gewählt. Bild, Schnitt, Musik und Ton nicht beurteilt. Vox-Short „Aale“ nur übersetzt gelesen und deshalb nicht gewertet.
- „Erklärung ab“ habe ich von Hand bestimmt, eine andere Stelle wäre in einigen Fällen vertretbar.
- Ähnliche Wörter beweisen keine gleiche Idee, verschiedene Wörter keine neue.

## 9. Tests
139 Python-Tests (vorher 123), 14 Node-Tests, TypeScript, ESLint und 59 Kompositionen: 0 Fehler. Produktionsprüfung: 0 Fehler, 4 bekannte Hinweise zu Zeitmarken. Ersetzt wurden nur Tests, die Punkte, Gewinner und Pflichtfrage verlangten. Die Sperren für leere, doppelte und zu wenige Varianten, Aufruffehler und Diagnose sind weiter getestet.
