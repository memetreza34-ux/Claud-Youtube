# Phase 05a und 06: Skript, Storytelling, Verständlichkeit

Stand 23.12.2026, Branch `qualitaet-phase-06` ab 6dc6232. Keine Medien erzeugt, keine bestehenden Skripte geändert, keine Zuschauerdaten vorhanden. Gegenproben und Entwürfe: [phase-06-gegenproben.md](phase-06-gegenproben.md).

## 1. Phase 05a (Commit 996d4bd)
`tools/hook.py --antwort` sucht alle Treffer. Mehrdeutig heißt NICHT_GEPRUEFT mit Zeiten und Umgebung, Auswahl über eine längere Wortfolge oder `--antwort-nr`. Eine Antwort im Hook ist erlaubt und wird so benannt. „Der Code“ im Beispiel ist doppelt, „Der Code verbindet“ eindeutig bei 21,2 s. Das Werkzeug prüft weiter nicht, ob die Stelle inhaltlich eine Antwort ist.

## 2. Schwächen der eigenen Skripte
Ausgewertet: 19 Sprechtexte und die Wortzeiten der vorhandenen Tonspuren (Sekunden). Bei Reel 01 (Codewort) nur die Tonspur.

| Befund | Belege |
|---|---|
| **Erklärung kommt nach Meldungsdaten** | Reel 09: Datum, Zeitraum, vier Datenarten 7,2–23,6, Antwort ab 25,6 · Reel 11: Zeitraum, Datenliste 7,8–30,7, Antwort ab 32,0 · Reel 10: Transfercode genannt 3,4, erklärt 27,2 · Reel 06: Fundzahlen 9,3–22,8, Weg ab 24,6 |
| **Nebenfall oder Liste statt Gedanke** | Reel 13: Osterholz 6,7–18,9 kann die Frage nicht beantworten, Rotenburg 51,3–61,8 · Reel 14: Feueralarm 26,6, Sitzliste 34,7–40,9, fünf Stimmen von außen 64,0–86,4 · Video 02: 13 Orte und Länder 74,9–96,7, Belegliste 284,6–305,4 |
| **Dasselbe zweimal** | Reel 16: Vermutung 24,9 und 41,2, Daten 12,3 und 38,6 · Video 03: Mülheim 0–14,6 und noch einmal 19,0–83,1 · Video 02: Angriff 0–15,6 und noch einmal 27,6–70,0 · Reel 15: Warum-Frage 7,3 und 67,5 |
| Hauptperson nicht eingeführt | Reel 14: Siegmund 2,1, dass er für die AfD kandidiert, wird erst bei 23,6 klar · Reel 15: „eine Frau unter Spionageverdacht“ 0, wer sie ist erst 29,0 |
| Fachwort ohne Nutzen | „Lieferketten-Angriff“ Reel 04 (36,3) und 09 (37,3), „Trojaner“ 06, „SHA-1“ 08, „LLM-Jacking“ 04: erklärt oder nur genannt, danach nie wieder gebraucht |
| Zu viel in einem Satz | Reel 05: 33,5 und 47,5 · Reel 06: 13,4 (26 Wörter, vier Zahlen) und 31,5 (29 Wörter) · Reel 08: 35,0 |
| Einseitiger Rhythmus | Reel 14: 66 % der Sätze mit höchstens sechs Wörtern, bis zu sechs hintereinander · Video 01: 56 % |
| Ankündigung statt Inhalt | „Interessant ist …“ in Reel 03, 05–09 · „Wie geht das?“ in 04–07, 09 · „Und hier wird es heikel“ 11, 14 · „Besonders brisant“ 07, 08 · „Jetzt kommt der Haken/Trick“ 10, 13 |
| Hilfe spät | Reel 13: 61,8 · Reel 16: 66,1 · Video 03: vier Regeln ab 313,9 von 356 |
| Schluss als Formel | „Ich bleibe dran.“ in allen Reels und Langvideos außer Video 01, auch in Warnungen, bei denen nichts folgt · Kommentarfrage 14–16 |
| Bild erklärt, Text erklärt noch einmal | Reel 09: Bild gibt die Antwort ab etwa 3 s, der Text ab 25,6 (Phase 05) · Reel 12: der Betrag im ersten Bild ist die Lösung von 47,9 |

**Was gut ist:** Reel 18 führt eine lange Ursachenkette, in der jeder Satz aus dem vorigen folgt. Reel 03 erklärt eine Kettenreaktion verständlich (24,2–47,2). Die Datumszeilen sind kein Fehler an sich, nur ihre Stelle. Einschränkungen und Gegenpositionen stehen fast überall richtig.

**Gegen die Vorlage:** „Unnötige Begrüßung“ ist ein kleines Problem. Sie kostet etwa 1,7 s. Was danach kommt, kostet 15 bis 25 s.

## 3. Vergleich mit Vorbildern
Grundlage sind Untertitel mit Zeiten, bei fremden Videos automatisch erstellt. Deshalb steht hier **nichts über Ton, Schnitt oder Animation**. Satzlängen sind durch automatische Satzzeichen ungenau.

**Gleiches Thema, Ghost Pairing (Beobachtung)**

| | Hood (75 s) | Reel 13 (82 s) |
|---|---|---|
| Einstieg | Folge: Konto kann Freunde um Geld bitten | Rätsel: acht Zeichen |
| Gruß | etwa 4 s | 5,0 |
| Beginn des Vorgangs | etwa 6 s, nach dem Namen der Masche | 24,3 |
| Kern (Gerät selbst freigeschaltet) | etwa 20 s | 40,9–45,5 |
| Einzelfälle | keine | zwei, zusammen etwa 23 s |
| Danach | zweite, technisch andere Variante mit Hinweis „nicht bewiesen“ | zweiter Fall derselben Masche |
| Sätze (Median / längster) | 12 / 26 Wörter | 9 / 19 Wörter |
| Tempo | 3,4 Wörter/s | 2,9 Wörter/s |

**Gleiches Thema, Siegmund-Wahl (Beobachtung):** MrWissen2go nennt nötige Stimmen und AfD-Sitze in einem Zug (etwa 28–40 s), beide Wahlgänge und die BSW-Rechnung bis 65 s, dann folgen drei Konsequenzen. Reel 14 braucht für die Rechnung 33–64 s und nennt keine Konsequenz. Sein längster Satz ist über 40 Wörter lang und trotzdem nachvollziehbar.

| Video | Erster Erkenntnisgewinn | Beobachtung zum Aufbau |
|---|---|---|
| Hood BSI | erster Satz | Fachwort sofort erklärt, danach nur noch benutzt; am Schluss, was nicht hilft und warum |
| Hood Pässe | erster Satz | wechselt bei etwa 35 s zu einem zweiten Fall. Dicht, der Zusammenhang wird erst spät klar |
| Hood IP lang | erster Satz | Begriffe erst, wenn die Frage dazu gestellt ist („warum Portnummern?“) |
| Cleo Abram, El Niño | nach etwa 5 s | Mechanismus zuerst, der Name erst bei etwa 40 s |
| Simplicissimus, Styropor-Box | etwa 25 s | Szene, dann Bedeutung, die Leitfrage erst nach gut 70 s |
| Fern, Juwelenraub | 0–45 s | kompletter Raub, Leitfrage (hängt alles zusammen?) erst nach etwa 85 s |
| Vox, Santa-Tracker | etwa 23 s | bekannte Geschichte, Widerspruch, dann Hauptantwort früh. Der Rest erklärt, wie es dazu kam |
| Coffeezilla | erster Satz | Person mit Rolle, dann erst der Betrug |
| Johnny Harris | spät | Experiment ohne Erklärung. Trägt bei 50 Minuten, für unsere Länge ungeeignet |

**Gemeinsam ist den starken Stellen nicht eine Reihenfolge, sondern:** Fachwörter kommen, wenn man sie braucht. Beispiele zeigen jeweils etwas Neues. Vermutung: Das ist der Grund, warum längere Sätze dort nicht stören.

**Nicht übernehmen:** Hoods Dichte und Tempo (zwei Themen in 83 s), Harris' langen Anlauf, feste Schlussformeln. Auch Hood hat eine.

## 4. Forschung
Untersucht wurde fast nur Lernen und Verstehen, oft mit Studierenden und Prüfungsfragen. **Nichts davon belegt Reichweite oder Bindung bei Shorts.** Über Consensus und PubMed gefunden.

| Quelle | Gelesen | Ergebnis | Grenze |
|---|---|---|---|
| Mayer 2023, [Kapitel zu Multimedia-Unterricht](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf) (in Phase 05 offen) | Volltext, maßgebliche Abschnitte | Unwichtiges weglassen d = 0,86 (18 von 19 Tests), Wort und Bild gleichzeitig 1,31 (8 von 8), Gesprächston 1,00 (13 von 15), Begriffe vorab 0,78 (10 von 10), **Untertitel weglassen nur 0,10** (8 von 12) | überwiegend eigene Laborversuche des Autors. Bei kurzem Text oder Zweitsprache kann sich der Untertitel-Effekt umkehren |
| Sundararajan und Adesope 2020, [Seductive Details](https://doi.org/10.1007/s10648-020-09522-4) (in Phase 05 offen) | **nur Zusammenfassung**, Volltext hinter Anmeldung | interessante, aber unwichtige Einzelheiten können das Lernen verschlechtern, Ergebnisse uneinheitlich | Effektgrößen nicht selbst gesehen |
| Rey 2012, [Meta-Analyse](https://consensus.app/papers/details/w:067754e4-6342-456f-99c6-df34d267cb85/?utm_source=claude_code) | Zusammenfassung | gleiche Richtung, 39 Effekte, klein bis mittel | Lernmaterial, keine Unterhaltung |
| Mar u. a. 2021, [Erzählung gegen Sachtext](https://doi.org/10.3758/s13423-020-01853-1) (PubMed) | Volltext, Ergebnisse | Erzählungen besser verstanden und behalten, g = 0,55 (0,31 bis 0,79), 37 Studien | nur Texte, starke Streuung, Hinweise auf Publikationsverzerrung. Bei gleichem Inhalt 0,57, aber unsicher (−0,13 bis 1,27) |
| Fischer u. a. 2023, [Geschichten in der Wissenschaftskommunikation](https://consensus.app/papers/details/w:877f019d-5e46-43f5-a673-5579d0974eb2/?utm_source=claude_code) | Zusammenfassung | auf Deutsch, 151 Personen: Verbundenheit höher, Erinnern und Interesse nicht nachweisbar | klein. Widerspricht der einfachen Regel „Geschichte wirkt besser“ |
| Fyfield u. a. 2022, [Unterrichtsvideos](https://consensus.app/papers/details/w:5f478646-2782-4981-ad78-79ac680263c7/?utm_source=claude_code) | Zusammenfassung | 113 Arbeiten: Zusammenhang und Abschnitte helfen, das Untertitel-Prinzip ist für Video nicht gestützt | Unterricht |
| Noetel u. a. 2021, [Überblick über Übersichtsarbeiten](https://consensus.app/papers/details/w:417099fa-96af-43ff-9bbc-3515893de32c/?utm_source=claude_code) | Zusammenfassung | Hervorheben und zeitliche Nähe von Wort und Bild besonders stark, mehr Nutzen bei schwierigem Stoff | findet anders als Fyfield einen Untertitel-Effekt |
| Shulman u. a. 2020, [Fachsprache](https://consensus.app/papers/details/w:494e9cc5-e083-4621-8c64-5fd97ceb2e3e/?utm_source=claude_code) | Zusammenfassung | Fachwörter stören flüssiges Verstehen, **auch wenn sie erklärt werden** | Text, Selbstauskunft |
| Gray u. a. 2021, [Analogien](https://consensus.app/papers/details/w:ee6e6eab-9747-4271-9935-773aa4ea5c8a/?utm_source=claude_code), Brown u. a. 2010, [Grenzen](https://consensus.app/papers/details/w:d005378f-cd1f-4d8d-a984-ac88d9a9abfc/?utm_source=claude_code) | Zusammenfassungen | helfen, wenn das Bekannte wirklich bekannt ist und die Grenze benannt wird | Unterricht |
| Aubin Le Quéré und Matias 2025, [Überschriften](https://doi.org/10.1038/s41598-024-81575-9) (PubMed) | Zusammenfassung | 8.977 Versuche: weder zu vage noch zu konkret | nur Klicks auf Textüberschriften |
| Hsiung u. a. 2022, [Neugier und Geduld](https://consensus.app/papers/details/w:1119cabd-48e7-4451-8689-89656315c5a4/?utm_source=claude_code) | Zusammenfassung | Neugierige warten gern, **solange sich laufend etwas enthüllt** | Vorabdruck, Strichzeichnungen |

**Einordnung**
- **Wissenschaftlich untersucht:** Unwichtiges weglassen, Wort und passendes Bild gleichzeitig, natürlicher Gesprächston, Fachwörter sparen.
- **Creator-Beobachtung:** Fachwort nach dem Mechanismus (Cleo), Einordnung über Szene (Fern), Hauptantwort früh und trotzdem weiter (Vox).
- **Eigene Erfahrung:** Reel 14 hat Arman wegen des Aufbaus nicht überzeugt.
- **Redaktionelle Empfehlung:** Hilfe in der ersten Hälfte, zwei Gliederungen bei Langvideos, Schluss nach Art des Falls.
- **Ungeprüfte Hypothese:** dass frühere Erklärung bei uns länger hält. Ebenso die gesetzten 15 s.

**Widerspruch in der Forschung:** Mayer empfiehlt, Begriffe vorab einzuführen. Cleo nennt den Begriff am Ende, und Shulman findet Nachteile sogar mit Erklärung. Meine Lesart: Das Ding zeigen, bevor man es benennt, und den Namen nur nennen, wenn man ihn danach noch braucht. Das ist eine Ableitung, kein Ergebnis.

**Drei Methoden (kostenlos)**
1. **Text einmal an der Bildidee kürzen.** Jeder Satz, den das Bild besser zeigt, fliegt raus.
2. **Zwei verschiedene Gliederungen** vor jedem Langvideo nebeneinanderlegen.
3. **Nacherzählen durch einen echten Menschen:** Eine Person ohne Vorwissen hört den Text einmal und erzählt ihn in drei Sätzen nach. Das kann kein Agent ersetzen. Ab Phase 12 sinnvoll, wenn Arman jemanden hat.

## 5. Was geändert wurde
| Datei | Änderung |
|---|---|
| `tools/skriptcheck.py` | FEHLER nur noch bei fehlenden Pflichtangaben (Regel, Faden, Fallhöhe, Person) und abgebrochenem Text. Zahlen, Stimmen, Satzlänge, Länge, Wortabgleich sind Hinweise. Neu: Rhythmus, Zahlendichte, Formeln aus anderen Sprechtexten. Sagt selbst, dass es nichts versteht |
| `tools/short_aus_video.py` | prüft die echte Satzgrenze im langen Video. „Und“, „Dann“ und „dm“ am Satzanfang sind erlaubt. Neu gestoppt: Schnitt vor einem Großbuchstaben mitten im Satz und abgebrochenes Ende |
| `tools/hook.py` | Bindewort am Anfang eines Shorts ist Hinweis statt Sperre |
| `planung/erzaehlformen.md` (neu) | 12 Formen, 5 Reihenfolgen, Vorwissen, Vergleiche, Sprache, Schlüsse. Nur zum Nachschlagen |
| `planung/reel-regeln.md` | „Der zweite Gedanke“, Aufgabenteilung Bild und Stimme, Vereinfachen ohne Umdeuten. „Üblicher Weg … Ich bleibe dran“ gestrichen. Bildidee weiter sechs Fragen |
| `planung/langvideo-regeln.md` | Frage-Kette ist eine Möglichkeit, zwei Gliederungen, Listen kürzen, Hilfe früh |
| `skript-pruefer` | erster Erkenntnissatz, Lücken beim Nacherzählen offen markieren, Klang als Hinweis, Selbstauskunft „Simulation“. Vier Urteile und Mindestnote unverändert |
| `faktenpruefer` | Vereinfachungen und Vergleiche auf falsche Schlüsse prüfen |
| `PRODUKTION.md`, `regie-system.md`, `kanal.md`, `AGENTS.md`, Skill `szene-gestalten`, `tools/LIES-MICH.md` | ein bis zwei Sätze, Verweise |

`video-kritiker` und `video-produzieren` habe ich geprüft und nicht geändert: Sie fragen schon nach dem Gedanken, den das Bild zusätzlich zeigt.

**Alte Regeln, die gute Texte bestraften:** Das alte `skriptcheck.py` stammt aus einem einzigen Video. Es sperrte die fünf Stimmen in Reel 14 zu Recht, aber mit derselben Härte jede Quellenangabe mit „sagt“, jeden Satz mit drei Zahlen und jede Fallhöhe mit anderen Wörtern. Es suchte als Hauptperson das letzte Wort des Feldes („Nvidia“ statt „Huang“). Länge hat es nie belohnt. Kurze Sätze hat es indirekt bevorzugt, denn nur lange fielen auf.

## 6. Tests
- **158 Python-Tests** (05a: 146), davon 10 für `skriptcheck.py` und 2 für Schnittgrenzen neu, 14 Node-Tests. Gegen den Stand 996d4bd schlagen 8 der 10 neuen Skript-Tests und beide Schnitt-Tests fehl. Die zwei übrigen (andere Einstiege, Kürze ist kein Verdienst) sichern vorhandenes Verhalten.
- **Zwei bestehende Tests geändert, beide wegen des Auftrags:** Ein Bindewort allein sperrt nicht mehr. Dafür ist die Prüfung der Satzgrenze strenger als vorher.
- Abgedeckt: Erklärung ohne Frage, vier Einstiege, kurz neben lang, leerer Text, leere Felder, abgebrochener Text, eigenständiger und abgebrochener Ausschnitt, Short gegen lang, Teilantwort im Hook (05a).
- **Gegenprobe an echtem Material:** Short 03a wird bei 109,7 s weiter gestoppt, 03b und 03c sind sauber. (Ursache in 06a berichtigt: Der Schnitt liegt im Wort „Er“, siehe Abschnitt 9.) Alle 19 Sprechtexte durchgelaufen. FEHLER melden nur Dateien, deren Skript-Kopf vor der Kopf-Pflicht entstand.
- **Gemessen, nicht beurteilt:** Kein Test zeigt, dass ein Text verständlicher ist. Die Agenten-Anweisungen sind nicht mit echten Läufen geprüft.

**Ergebnis:** Öffentliche Prüfung OK (0 Fehler, 0 Hinweise: 158 Python-, 14 Node-Tests, TypeScript, ESLint, 59 Kompositionen). Produktionsprüfung mit T7 0 Fehler, 4 bekannte Hinweise (Zeitmarken in Reel 18, Video 02 und 03). „Produktionsfreigabe: JA“ darin ist nur technisch, die Produktion ruht.

## 7. Zehn Antworten
1. **Stärkstes Skript:** Reel 18. Ein schwieriger Fall mit fünf Schritten, jeder folgt aus dem vorigen, Unsicherheit bleibt sauber. Schwäche: Die Antwort kommt spät.
2. **Drei Fehler mit dem größten Verlust:** Meldungsdaten vor der Erklärung, Nebenfälle und Listen, dasselbe zweimal. „Verlust“ heißt hier Sprechzeit ohne neue Erkenntnis. Zuschauerverlust ist nicht gemessen.
3. **Wesentlich früher:** der Mechanismus (10, 13), wer nicht angegriffen wurde und wer stattdessen (09), wofür verurteilt wurde (18), dass etwas unbeweisbar ist (14), die wichtigste Regel (Video 03), wie man an die Kühlung kommt (Video 02).
4. **Beste Geschichte für Bilder:** Ghost Pairing. Der Vorgang ist unsichtbar, kurz und mit deinem Handy und einem fremden Gerät vollständig zeigbar. Danach webgo (Schlüssel) und die Tiefkühltruhe.
5. **Detektiv:** Er hilft als Orientierung zwischen Teilen, wenn er ein Beweisstück hält oder stellvertretend stutzt. Er lenkt ab, während ein Vorgang erklärt wird, neben einem Beleg, bei Opfern und als Schlussbild mit Formel. Probe: Fehlt etwas, wenn er weg ist?
6. **Behindernde Prüfungen:** siehe Abschnitt 5. Offen: Die Mindestnote 8 im `skript-pruefer` ist ebenfalls ein gesetzter Wert. Ich habe sie gelassen, weil sie zum Schutz gehört und der Auftrag Schutz erhalten will.
7. **Einwände gegen die Vorlage:**
   - Zwölf Formen sind mehr, als sich trennen lassen. Rätsel, Widerspruch und offene Untersuchung überschneiden sich, ebenso Rekonstruktion und Eskalation. Als Nachschlagewerk schadet das nicht, als Auswahlschritt würde es bremsen.
   - Eine Spalte „Funktion von Musik oder Geräusch“ für jeden Gedanken verführt zu Tönen ohne Aufgabe. „Keiner“ ist deshalb ausdrücklich erlaubt.
   - Die sieben Fragen je Gedanke sind für ein ganzes Reel zu viel. Sie gelten nur für drei bis fünf Gedanken.
   - „KI-Sprache“ lässt sich nicht messen. Messbar ist nur Wiederholung.
   - Weitere Textregeln bringen jetzt weniger als ein echter Versuch.
8. **Unterschied zu Hood:** Hood erklärt sofort, braucht keinen Einzelfall als Anlauf, nennt nach der Erklärung die Grenze des Wissens und nimmt als zweiten Teil etwas wirklich Anderes. Unsere Sätze sind kürzer, aber es kommen mehr davon, bevor etwas klar wird. Wir sind besser bei Gegenpositionen und einzelnen Belegen.
9. **Reihenfolge ändern?** Nein, aber eine Schleife einbauen: Text → grobe Bildidee → Text einmal kürzen → Prüfer → Stimme. Der Prüfer hört weiter zuerst nur den Text, sonst rettet ein schönes Bild einen unklaren Satz.
10. **Drei Verbesserungen mit der größten Wirkung (Vermutung):** Der zweite Satz beginnt die Erklärung. Ein Fall statt zwei. Das Bild übernimmt den Vorgang, die Stimme das Warum.

## 8. Offen
- **Reel 13:** in 06a geklärt, Vorschläge in [reel-13-korrektur.md](reel-13-korrektur.md). Bisherige Fassung gesperrt.
- Volltexte von Sundararajan und Adesope und der Überschriften-Studie nicht gelesen.
- Bestehende Skript-Köpfe bis Reel 14 erfüllen die Pflichtangaben nicht. Unverändert gelassen.
- „Ich bleibe dran.“ ist jetzt nur noch für offene Fälle empfohlen. Wenn Arman den Satz als feste Signatur will, gilt sein Wort.
- Ob eine frühere Erklärung Zuschauer hält, zeigt erst das Test-Short in Phase 12.

## 9. Phase 06a: Korrektur (23.12.2026)

### Dateiverlust beim Schneiden
ChatGPTs Fund ist bestätigt. Gemessen mit Attrappen an 0764096 und danach:

| Fall | Vorher | Jetzt |
|---|---|---|
| Schnitt 0–0,75 s („Die Bank zahlt“) | Exit 1, 2 ffmpeg-Aufrufe, alle drei Dateien überschrieben | Exit 1, 0 Aufrufe, bytegleich |
| zweites Teilstück scheitert | alte Dateien bleiben, `_teil…` und `_liste.txt` liegen im Zielordner | Exit 2, bytegleich, keine Reste |
| letzter ffmpeg-Aufruf scheitert | wie oben | wie oben |

**Ablauf jetzt:** Wortzeiten → Schnitte → Bereiche, Tonlänge, Zielordner, ffmpeg vorhanden → erst dann schneiden, in einem Arbeitsordner neben dem Ziel → alle drei Dateien ersetzen. Scheitert das Ersetzen einer Datei, kommen alle alten zurück. Scheitert auch das, bleibt die alte Fassung vollständig im Arbeitsordner, und die Meldung nennt den Pfad. **Restrisiko:** Bei Stromausfall oder `kill -9` genau zwischen zwei Umbenennungen kann der Satz gemischt sein. Drei Dateien lassen sich nicht in einem Schritt tauschen.

### Satz- und Wortgrenzen
Meine Aussage, das Werkzeug erkenne jeden Schnitt mitten im Satz, war zu weit. Es liest Satzzeichen, keine Sätze.

| Stufe | Fälle |
|---|---|
| **FEHLER**, sperrt | kein Satzzeichen davor, Komma, Doppelpunkt · Dr., Prof., Nr., z. B. · „29. \| November“, „1. \| 000“ · mehr als 80 ms eines angeschnittenen Wortes hörbar · Wortteil („bank“ \| „.de“) |
| **HINWEIS**, anhören | andere Zahl mit Punkt · Mio., usw., einzelner Buchstabe · „…“ · wörtliche Rede, die klein weitergeht · 25 bis 80 ms eines Nachbarworts · Stück ohne ganzes Wort · „Das“, „Er“, „Und“ nach einem Sprung |
| **NICHT_GEPRUEFT**, sperrt | Wortliste ganz ohne Satzzeichen, Stück hinter dem Tonende, Ton fehlt oder unlesbar, Ziel gleich Quelle, ffmpeg fehlt |

Fehlt in der Abschrift nur ein Punkt, sperrt das Werkzeug zu Recht oder zu Unrecht, das kann es nicht unterscheiden. Der Ausweg ist, den Punkt in `untertitel.json` zu ergänzen. Er fehlt dort sonst auch im Untertitel. Eine Umgehung per Schalter gibt es absichtlich nicht. 80 und 25 ms sind gesetzte Werte.

### Tests
19 neue in `tests/test_short.py`. Von den neun Tests zum Ablauf schlagen am alten Stand acht fehl, der gültige Kontrollfall besteht dort wie hier. `test_wortlisten.py` bekam nur eine echte Tonquelle, keine Erwartung wurde geändert. Zusätzlich ein echter ffmpeg-Lauf in einen Wegwerfordner: bytegleich zum vorhandenen Short 03b. Vorhandene Shorts wurden nicht angefasst.
**Ergebnis:** Öffentliche Prüfung 0 Fehler, 0 Hinweise (177 Python-, 14 Node-Tests, TypeScript, ESLint, 59 Kompositionen). Produktionsprüfung mit T7 0 Fehler, die 4 bekannten Hinweise.

### Redaktionelle Entscheidungen
Fast alle standen schon in `reel-regeln.md` und `erzaehlformen.md`. Ergänzt ist nur: Ein zweiter Fall nur, wenn er etwas Neues zeigt.

### Antworten an ChatGPT
1. **Weitere echte Fehler:**
   - Short 03a hat einen hörbaren Schnittfehler. Das Stück ab 109,7 s beginnt 40 ms nach dem Anfang von „Er“. Das Wort ist zu hören, fehlt aber im Untertitel, und am Ende des ersten Stücks hängen 90 ms davon. Meine Diagnose „erzählt, …“ mitten im Satz beschrieb nur die Folge. Mit 103.05-109.62 und 109.64-140.3 meldet das Werkzeug keinen Fehler mehr, nur den Hinweis, den Bezug von „Er“ anzuhören.
   - Ziel gleich Quelle hätte den Ton des langen Videos überschrieben.
   - Ein Stück hinter dem Tonende verschob alle späteren Wörter und Bilder.
   - Leere Einträge und Wortteile von Whisper zählten als ganze Wörter.
   - In Reel 13 ist schon die Leitfrage verkehrt herum, nicht nur der Merksatz.
   - Nicht behoben: `musik.py` und `klang.py` lassen ffmpeg direkt in die Zieldatei schreiben. Bricht es ab, kann sie unvollständig sein. Beide lassen sich neu erzeugen.
2. **Technisch nicht beurteilbar:** ob ein Satzzeichen der Abschrift stimmt, ob „41.“ einen Satz beendet, unbekannte Abkürzungen, ob eine wörtliche Rede weitergeht, und ob ein ganzer Satz ohne den Rest etwas anderes bedeutet. Das letzte ist das Wichtigste und bleibt beim Anhören.
3. **Präziseste Aussage zu GhostPairing:** Die Telefonnummer startet nur die Anfrage. Zugriff bekommt das fremde Gerät erst, wenn du in WhatsApp zustimmst, oft mit einem Code, den dir die falsche Seite zeigt. **Ergänzung zu deiner Quelle:** Das BSI nennt am 07.10.2026 beide Richtungen, Code abfragen und Code im Messenger eintragen. Ein Merksatz nur gegen die Eingabe in WhatsApp wäre die nächste Lücke. Bei der Länge widersprechen sich Gen (sechs) und BSI (acht), deshalb gehört sie weder in den Hook noch aufs Cover.
4. **Weitere ungenaue Stellen**, alle in meinen Entwürfen und korrigiert:
   - Reel 14: „fünf kamen von woanders“ → mindestens fünf, denn dass alle 39 für Siegmund stimmten, ist eine Annahme.
   - Reel 18: 243 Millionen sind der Schadenersatz aus einem Verfahren, nicht die Gesamtkosten der Maut. SRF nennt weitere rund 27 Millionen.
   - Reel 16: Nicht nur der Absender ist falsch, auch der Link.
   - Reel 09: „Firma, die niemand kennt“ war Wertung.
   - Video 02: Das Passwort aus dem Handbuch ist eine mögliche Tür, nicht der bestätigte Weg.
   - Video 03: Die Nummer der Bank wird nur angezeigt, sie ist nicht echt.
   - Der fertige Sprechtext von Reel 18 („Millionen für die Maut-Pleite“) hat dieselbe kleine Unschärfe. Er sagt später richtig „Schadenersatz“, deshalb kein Sperrgrund.
5. **Vor Phase 07 zu lösen:** aus meiner Sicht nichts. Reel 11 und 13 bleiben gesperrt, das hält Phase 07 nicht auf. Vor einer Neuvertonung von Reel 13 müssen Arman oder ChatGPT Merksatz und Leitfrage bestätigen. Short 03a neu schneiden, bevor er veröffentlicht wird.

## 10. Reel 13 und Short 03a neu produziert (23.12.2026)
Auftrag von Arman nach 06a. Beide alten Fassungen sind unverändert und bleiben gesperrt. Die neuen liegen daneben: `reels/2026-KW52/reel-13-ghost-pairing-v2/` und `short-03a-v2/`.

### Reel 13
- **Trick richtig herum:** Die falsche Seite zeigt den Code, das Opfer gibt ihn in WhatsApp ein, erst dann hängt ein fremdes Gerät am Konto. Keine Codelänge in Stimme, Cover oder Titel. „Oft“, weil die Reihenfolge nur Gen genau beschreibt.
- **Merksatz** deckt alle Wege ab: nur eigene Geräte, nur selbst gestartet, bei Code, Scan oder Bestätigung für eine fremde Seite abbrechen.
- **Neu:** Sprechtext, Stimme, Wortzeiten, Untertitel, alle Szenen, Cover, Caption. Eine Bildidee trägt das Reel: Das Kabel vom fremden Laptop findet erst Halt, wenn du den Code eintippst.
- **Fall Osterholz entfernt.** Die Polizei nennt nicht, wie die Täter dort ins Konto kamen. Rotenburg belegt nur die Folge, nicht den Weg.
- **Eigene Fehler unterwegs:** „Eine Freigabe storniert nie etwas“ war falsch (Short). In der ersten Regelszene stand wieder ein leeres Codefeld auf der fremden Seite, also der alte Irrtum im Bild. Eine Nachricht erschien nur am Laptop, obwohl WhatsApp sie auch am Handy zeigt. Alle drei behoben.

### Short 03a
- **Ursache:** Das zweite Stück begann 40 ms nach dem Anfang von „Er“, und die Überleitung „erzählt, …“ fehlte. Neue Schnitte liegen an Satzenden, ein neu gesprochener Rahmen macht den Short ohne das lange Video verständlich.
- **Eigene Komposition** `Short03aFreigabe`. Video 03, Short 03b und 03c sowie deren Cover sind nicht verändert.

### Prüfungen am fertigen Video
| Prüfung | Reel 13 | Short 03a |
|---|---|---|
| Länge, Bild, Lautheit | 72,2 s, 1080×1920, −14,1 LUFS | 58,3 s, 1080×1920, −14,2 LUFS |
| Abschrift durch Whisper, fertiger Ton / nur Stimme | 99,6 % / 100 % | 98,8 % / 100 % |
| `video-kritiker` | 6 → 7 → 7,5, Nachprüfung 8 | 6 → 7 → 7, Nachprüfung knapp 8 |
| K.-o.-Punkte zuletzt | keiner | keiner |
| `faktenpruefer` | sauber nach zwei Runden | sauber nach zwei Runden |

Die Nachprüfungen sahen nur die geänderten Stellen und den Vergleich mit Runde 3, sie waren keine vierte volle Runde. Danach kamen noch drei kleine Änderungen, die nur ich am fertigen Video geprüft habe: ein leiserer Klang bei „scannst“, ein stehender statt flackernder Rahmen, größere Schrift im zweiten Beleg des Shorts.

**Hinweise der Messwerkzeuge, angesehen und begründet**
- `bewegung.py`: 29 und 40 Stellen. Die Sprünge sind Szenenschnitte, die harten Starts kurze Tipp- und Streichbewegungen.
- `neuigkeit.py`: Short 21,6 bis 29,2 s meldet Stillstand. Dort erscheinen Beträge, Schloss und Rückpfeil, die unter der Messschwelle liegen. Trotzdem die ruhigste Stelle.
- `rahmung.py`: Reel 13 meldet 46 % Vollbild. Es sind die Szenen mit Handy und Laptop auf dunklem Grund, keine randlosen Fotos.
- `randpruefung.py`: 8 und 5 Stellen. Reel 13: Laptopkante und Leuchtrahmen berühren den Bildrand, kein Text ist angeschnitten. Short: Gemeldet werden die Untertitel selbst und die Geldscheine, die oben hinausfliegen.
- `tonpruefung.py`: „scannst“ schreibt Whisper im Mix als „scancet“. Ein leiserer Klang änderte nichts, die Stimme liegt dort rund 17 dB über der Musik. Überdeckt ist das Wort also kaum, anhören muss man es trotzdem. „Zum Beispiel“ schreibt Whisper als „z. B.“.
- `cover_test.py`: je ein Hinweis „selbst ansehen“. Beide Schlagzeilen sind bei 135×240 lesbar.
- `material.py`: Der Short hat nur drei Belege einer Quelle und kein echtes Foto. Die Bank ist im Polizeibericht nicht genannt, ein Foto hätte eine nahegelegt.

**Hörprobe:** Arman hat beide Videos am 23.12.2026 angehört, Urteil: „Beide klingen gut“.

**iPhone-Menüweg:** Arman hat am 23.12.2026 bestätigt, dass „Verknüpfte Geräte“ unten rechts über das Profil erreichbar ist.

**Offen:** Zuschauerwirkung ist nicht gemessen.
**Schwächen, die bleiben:** „Handy links, Laptop rechts“ dominiert Reel 13, die Figur fehlt über eine Minute. Im Short trägt das gezeichnete Handy fast alles. Beide Belegkarten lassen viel Fläche leer.

### Technik
- `kompositionen-pruefen.mjs` meldete den Plan des Shorts als unbenutzt, weil es Shorts mit eigenem Plan nicht kannte. Jetzt zählen sie. Lücken, fehlende Szenen und falsches Format bleiben Fehler, dazu ein neuer Test, der am alten Stand fehlschlägt.
- Produktionsprüfung mit T7: 0 Fehler, die 4 bekannten Hinweise zu Zeitmarken anderer Videos. 177 Python- und 15 Node-Tests, TypeScript, ESLint, 59 Kompositionen. Darin die 19 Tests zum Schutz vor Datenverlust in `short_aus_video.py`.
- `PRODUKTION_BESTANDEN` ist eine rein technische Freigabe. Sie sagt nichts über Ton und Wirkung.

### Vorschläge für Phase 07 (Stimme)
1. Hörprobe als fester Schritt mit Zeitliste der heiklen Stellen: Schnittstellen, Fremdwörter, überdeckte Wörter. Whisper hört nur, ob man ein Wort versteht, nicht ob es natürlich klingt.
2. Betonung und Pausen an Wendepunkten vergleichen, hier „Die Nummer allein reicht aber nicht“ und „Leg auf“.
3. `tonpruefung.py` soll bei ÜBERDECKT den Pegelabstand zwischen Stimme und Musik nennen. Bei „scannst“ habe ich zuerst den falschen Klang verdächtigt.
4. Wörter in `aussprache` sammeln, die Whisper wiederholt falsch hört.

