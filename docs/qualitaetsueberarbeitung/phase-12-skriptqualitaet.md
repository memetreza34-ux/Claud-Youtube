# Phase 12 – Skriptqualität grundlegend überarbeitet

31.12.2026 · Claude · Branch `skriptqualitaet` ab `5977db3` · nur Texte, Regeln, Prüfwerkzeuge. Keine Stimme, kein Render, keine Kosten, kein Merge, kein Video geändert.
Textproben alt gegen neu und drei neue Themen: [phase-12-gegenproben.md](phase-12-gegenproben.md)

## 1. Warum unsere Regeln schwache Skripte durchließen
1. **Falscher Startpunkt.** Texte entstanden aus der Behauptungstabelle. Ein Satz war ein geprüfter Fakt, der Zusammenhang dazwischen blieb im Kopf des Schreibers.
2. **Die Prüfung suchte nur Mängel.** Ein flacher, aber richtiger Text bestand. „Will ich das weiterhören?“ war keine Sperre.
3. **Kürzen nahm das Bindegewebe mit.** Hinweise auf lange Sätze und Zahlen, dazu „einmal am Bild kürzen“, trafen zuerst „weil“, „deshalb“ und „aber“. Übrig blieb Telegrammstil („Sie fällt.“).
4. **Kausalität war nur empfohlen** und nirgends aufgeschrieben. Niemand konnte prüfen, ob es eine Kette gibt.
5. **Nach dem Faktencheck wurde nicht geglättet.** Eingesetzte Korrekturen häuften „laut …“.
6. **Listen statt Handwerk.** 15 Einstiegsarten, 12 Formen und 14 Mechanismen zum Nachschlagen, aber kein Beispiel für einen tragenden Übergang.
7. **Dieselbe Quelle schreibt und prüft.** Prüfer und Schreiber sind Sprachmodelle. Echte Zuschauerdaten fehlen.
8. **Wiederkehrendes Muster:** Reel 05, 08 bis 12, 14 und 15 beginnen direkt nach der Begrüßung mit Datum oder Datenliste.

## 2. Was jetzt gilt
| Thema | Vorher | Jetzt | Fundstelle |
|---|---|---|---|
| Entstehung | Behauptungen → Fließtext | frei erzählen → Erzählkette → Höhepunkt → Text mit Bildidee → Faktencheck → glätten | `planung/reel-regeln.md`, `PRODUKTION.md` Schritt 2 |
| Begrüßung | vier Formen, freiwillig | Hook → „Willkommen beim Strichermittler.“ → Geschichte, in regulären Shorts Pflicht | `planung/reel-regeln.md` |
| Übergänge | Tabelle fester Reihenfolgen | vier Verbindungen mit Vorher/Nachher aus eigenen Texten | `planung/erzaehlformen.md` |
| Kürzen am Bild | einmal kürzen | Bild ersetzt Beschreibungen, nie Gründe und Übergänge | `PRODUKTION.md`, `reel-regeln.md` |
| Skript-Prüfer | Note 1 bis 10 | zehn Fragen mit Zitat, keine Note, ein Verständnisproblem sperrt immer | `.claude/agents/skript-pruefer.md` |
| Faktenprüfer | Fakten | zusätzlich: „deshalb“ und „weil“ als Behauptung prüfen, Ersatzsätze müssen sprechbar sein | `.claude/agents/faktenpruefer.md` |
| Video-Kritiker | – | sitzt der größte Aufwand auf dem Höhepunkt, führt die Begrüßung weiter? | `.claude/agents/video-kritiker.md` |
| Nachschlagen | Mechanismen-Liste | gestrichen, ersetzt durch eine kurze Probe | `planung/einstiege.md` |

**Automatisch geprüft** (`tools/skriptcheck.py`): Wortlaut und Platz der Begrüßung, Ausnahme nur mit Grund, Kopfzeile `# Höhepunkt`, Abschnitt `## Erzählkette`. Als Hinweis: Geschichte beginnt mit Datum oder Ankündigung, Kette kurzer Sätze. **Nicht automatisch:** ob es spannend, klar und natürlich ist.

**Tests:** 242 Python (vorher 234), 21 Node. Ein alter Test wurde bewusst **umgedreht, nicht abgeschwächt**: Er verbot die Begrüßung als Pflichtplatz und widersprach damit Armans neuer Entscheidung. Jetzt verbietet er die alten Freistellungen. Kurze Testtexte ohne Begrüßung tragen im Kopf die erlaubte Ausnahme, die Regel selbst hat eigene Tests. Fertige Sprechtexte ohne die neuen Kopfzeilen melden seitdem Fehler, wenn man sie erneut prüft. Das ist gewollt, sie werden nicht nachgerüstet.

## 3. Begrüßung: was die alten Videos zeigen
Grundlage: Standbilder der ersten 14 Sekunden von Reel 06, 08, 09, 10, 12, 14, 16, 18, 20 und die vorhandenen Wortzeiten. Keine Zuschauerdaten.

- Gesprochen dauert der Satz 1,2 bis 1,4 s. Vom Ende des Hooks bis zum nächsten Inhalt vergehen 1,7 bis 2,4 s.
- **Am stärksten:** Figur im Lampenlicht, der orange Strich legt den Namen frei (Reel 09, 10, 14, 16, 18). Sofort wiedererkennbar.
- **Schwach:** harter Schnitt auf Schwarz, der Gegenstand aus dem Hook verschwindet, danach oft eine Belegseite mit Datum. Reel 06 zeigt fast nur Flackern.
- **Reel 20** hat die beste Figurenhandlung (die Taschenlampe findet den Melder), aber weder Name noch Begrüßung.

**Empfehlung:** beides verbinden. Der Gegenstand aus dem Hook bleibt stehen, die Taschenlampe des Ermittlers findet ihn, auf „Strichermittler“ legt der Strich den Namen frei, das Licht landet auf dem ersten Bild der Geschichte. Etwa zwei Sekunden, noch nicht gebaut.

## 4. Vorbilder
**Kein Video wurde als laufender Film angesehen.** T = Transkript, S = zusätzlich Standbilder. Zeitangaben aus den Untertiteln. Was Schnitt, Betonung und Musik leisten, ist damit nicht beurteilt.

| Kanal | Videos | Grundlage | Was dort passiert | Was wir übernehmen |
|---|---|---|---|---|
| Hood Informatik, Shorts | `xd7_tfPe7OQ` (T+S), `TOKbj1QvopM`, `aZKaD-qXtQ4`, `NrEQiqW-PVo`, `6ecyUjlWPtI`, `OQeZzuEhD5Y`, `TeuEzm0uL9A` (T) | T, S | ein Satz Hook, meist eine Aussage; Begrüßung; sofort der Vorgang. Fachwort im selben Satz erklärt. Figur und Produkt bleiben während der Begrüßung sichtbar | Begrüßung ohne Bruch, Verkettung mit „deshalb“, „aber“, „nämlich“ |
| Hood Informatik, lang | `dpJ74F5LJr4` | T | 2:34 stellt die eigentliche Frage erst nach der Vorgeschichte, 6:42 zurück zu den Betroffenen, Schluss bei der Ausgangsthese | Brückenfrage in der Mitte |
| Simplicissimus | `rOPAk0hD82o` | T+S | 0:02 Szene mit Fremden und Koffer, 0:33 Auflösung, 1:03 die Frage; 8:17 bis 8:49 Problem, Versuch, Scheitern, neuer Ansatz; 26:25 Ergebnis mit ernüchternder Einordnung | Problem → Versuch → Ergebnis; Schluss, der etwas hinzufügt |
| Simplicissimus, Shorts | `b2Sima3SOgM`, `1CX8-QnJ8f4`, `EIa5ibCnx1c`, `J7JdBihNK7s` | T | ein Fall, wenige Zahlen | ein Fall trägt |
| Fern | `qH-tc49m_hY` | T | 0:02 Mensch in Not, 0:33 sein Ruf, 1:03 der Bruch, 1:33 die Fragen | erst Normalzustand, dann Bruch |
| Cleo Abram, Shorts | `LmwPeAITfZU` (T+S), `3o_kTPZdTpA`, `dHW0eJA9cwA` (T) | T, S | Ergebnis zuerst, dann wenige Ursachen; der Fachbegriff kommt nach dem Vorgang. Die Karte zeigt, die Stimme sagt nur „hier“ | Begriff nach Beispiel, Bild trägt die Beschreibung |
| MrWissen2go | `VS6FnFNmjcg`, `KVKLnYXw2i0` (T), `WraMKpJsz9c` (T+S) | T, S | Politik über eine rätselhafte Einzelheit; bei der Landtagswahl erst die Regel, dann das Rätsel | Regel vor Rätsel |
| DIE DA OBEN! | `34KHyH918l0` (T+S), `qXY6hdOljEw`, `Le-XtBbSViM` (T) | T, S | Gesetz erst über das, was es Menschen ermöglicht, dann ein Fall, dann der Plan, es zu ändern | **bestes Vorbild für Gesetze** |
| Vox | `bajq5xBDj_8`, `VRtwUd0jwZA` (T), `qXLWOM8GtrY`, `rUc_e0wXJPA` (T+S) | T, S | erzählt eine schöne Erklärung und zerlegt sie dann | Behauptung → Prüfung → Erkenntnis |
| weiteres Video aus dem Simplicissimus-Umfeld | `0bYOsIvRGAs` | T | Bahn in Japan, nummerierte Gründe | für lange Videos, nicht für Shorts |

Nicht nachmachen: Auch gute Kanäle haben datumslastige Shorts (MrWissen2go, Vox).

## 5. Tutorials und Forschung
Nur Transkripte. Tutorials sind Erfahrung, kein Nachweis.

- **Jenny Hoyos** (`ZmNpeXTj2c4`, `As7abwNhG7Y`): schreibt nach dem Hook zuerst die letzte Zeile, dann den Weg dorthin. Daher „Höhepunkt vor dem Schreiben festlegen“.
- **Blackman** (`4_-emznzHSs`, `tfEx8wvNxio`, `R_yFud8E6Hs`): eine offene Frage zur Zeit; jede Teilantwort schafft eine neue Lage; der erste Abschnitt wiederholt den Hook nicht. Daher die Frage in Klammern hinter jedem Kettenglied.
- **Johnny Harris** (`zq4b96m1AvM`): spricht, bevor er schreibt. Daher „frei erzählen“.
- **Cleo-Abram-Workshop** (`B3GWnhwIDIw`): Die Bildfolge muss allein tragen, der Text liefert die Verbindung.
- **Kallaway** (`pcnrzBwoVUk`, `7I50PECz7SU`): Kontrast mit „aber“ übernommen. Sein Rat, Zweifelwörter zu streichen, ist **für uns falsch**: „laut“ und „vermutlich“ schützen die Wahrheit.
- Außerdem `2PaMZ6kTPWs`, `35i_DKPW6sc` (Analysen zu Fern) und `a5438jzwVnQ` (Film Booth).

Forschung, meist zu Lesetexten und Unterricht, nicht zu Shorts:
- „Weil“ und „aber“ verbessern das Verstehen, besonders bei schweren Texten; reine Aneinanderreihung hilft nicht ([Kleijn u. a. 2019](https://consensus.app/papers/details/w:cf67519b-54a7-488d-a7d9-ec8b5f5fe5e1/?utm_source=claude_code), 794 Jugendliche). Ohne Vorwissen sind solche Wörter besonders wichtig ([Zunino 2021](https://consensus.app/papers/details/w:55e9bb5e-3956-46b9-83c5-24c4c2b291ac/?utm_source=claude_code)).
- Geschichten werden besser verstanden und erinnert als Sachtexte ([Mar u. a. 2021](https://consensus.app/papers/details/w:b8a3cdcd-8238-4ad1-8f06-21aa46736195/?utm_source=claude_code)); eine zweite Auswertung findet nur einen kleinen Vorteil ([Tobler u. a. 2024](https://consensus.app/papers/details/w:00abbb13-228f-411e-98f3-316e0779a330/?utm_source=claude_code), Vorabdruck).
- Spannende, aber unwichtige Einzelheiten schaden leicht ([2025](https://link.springer.com/article/10.1007/s10648-025-10099-z)).

## 6. Skills und Werkzeuge
**Nichts installiert.** Geprüft über Beschreibung oder Anleitung auf GitHub:

| Fund | Urteil |
|---|---|
| `masje1/shorts-script` | beste Idee: Sammlung angenommener und abgelehnter Texte derselben Stimme. Keine Lizenz angegeben, verbietet Begrüßungen, will Endlosschleifen. Idee ja, Skill nein |
| `Jakeschincariol/youtube-agent-skill`, `AgriciDaniel/claude-youtube`, `mohitagw15856/pm-claude-skills` | Formeln, Punkte, Aufrufe. Genau das wollen wir loswerden |
| `milad-ahmd`, `valerymad/youtube-scripting-skill`, script-writer von ailabs, vorhandener Skill `youtube` | kein Vorteil gegenüber dem eigenen Verfahren |

Wirklich helfen würden: **die Bindungskurven aus YouTube Studio**, **ein bis drei Menschen, die den Text einmal hören und nacherzählen**, und eine eigene kleine Sammlung angenommener und abgelehnter Sätze. Deren Anfang sind die Gegenproben.

## 7. Rückmeldung an ChatGPT
**1. Warum trotz Verbesserungen noch schwache Skripte?** Weil wir Fehler entfernt haben, statt Erzählung einzubauen. Phase 05 und 06 machten Texte kürzer, sauberer und besser belegt. Keine Phase verlangte, den Fall zuerst zu erzählen. Das ist auch mein Fehler: Ich habe das Kürzen selbst umgesetzt und „Fünf Stimmen“ für gut gehalten, obwohl die Stimme dort nur Ergebnisse vorliest.

**2. Welche Regeln verschlechtern das Ergebnis?** Einmal am Bild kürzen. Zahlen- und Satzlängenhinweise, wenn man sie wie Befehle abarbeitet. Die Note des Prüfers, die ein Verständnisproblem ausgleichen konnte. Quellenangaben in jedem Satz.

**3. Welche ChatGPT-Vorgaben waren falsch oder zu starr?**
- Die Begrüßung nur als freiwillige Signatur. Dafür gab es keine Daten, und sie nahm dem Kanal sein Erkennungszeichen.
- Bild und Stimme so scharf zu trennen, dass die Stimme nur noch das Nötigste sagt.
- Zwölf Phasen mit immer neuen Berichten. Die Regeln wuchsen, geschrieben wurde kaum.
- Auch in diesem Auftrag: „bevorzugt eine starke Frage“. Hood, unser Hauptvorbild, beginnt meist mit einer Aussage. Bei uns wirken GPS und Hotel ohne Frage stärker. Ich habe die Form deshalb frei gelassen. Arman kann das anders entscheiden.

**4. Wie würde ich die Begrüßung einbinden?** Als Teil der Handlung: Die Taschenlampe findet den Gegenstand aus dem Hook, der Strich legt den Namen frei, das Licht führt ins erste Bild (Abschnitt 3). Risiko: Zwei Sekunden ohne neue Information können Zuschauer kosten. Das muss die Bindungskurve zeigen.

**5. Was machen die besten Vorbilder deutlich besser?** Sie sprechen den Zusammenhang aus. Sie erklären das Normale, bevor es bricht. Sie lassen Namen und Daten weg. Und ein Mensch spricht, der das Thema offensichtlich verstanden hat.

**6. Welche Fähigkeiten fehlen mir?** Ich höre nicht wie ein Mensch und langweile mich nicht. Ob ein Satz gut klingt, schließe ich aus dem Text. Ich halte eigene Texte leicht für gut. Videos kann ich hier nur als Text und Standbild untersuchen, nicht im Fluss.

**7. Welche Werkzeuge könnten wirklich helfen?** Siehe Abschnitt 6: Bindungskurven, echte Zuhörer, eigene Beispielsammlung. Kein weiterer Skript-Skill.

**8. Ist der Ablauf zu kompliziert?** Ja. Vor der Stimme liegen Kopf, Kette, Text, Bildidee, drei Prüfungen und das Glätten. Ich habe zwei Schritte ergänzt und dafür die Reihenfolgen- und Mechanismen-Listen gestrichen. Unterm Strich ist er **nicht einfacher** geworden, nur besser geordnet. Nach dem nächsten Short sollte jeder Schritt weg, der nichts gefunden hat.

**9. Was würde ich ganz abschaffen?** Noten für Texte (jetzt weg). Phasenberichte in dieser Länge. Lange Nachschlagelisten: `einstiege.md` kann nach dem nächsten Short vermutlich in `reel-regeln.md` aufgehen.

**10. Was muss vor dem nächsten Short besser werden?**
- Ein Mensch hört den Text einmal und erzählt ihn nach, am besten jemand, der das Thema nicht kennt.
- Die neue Begrüßungsszene wird einmal als Bild geplant, bevor sie gebaut wird.
- Bindungsdaten von mindestens einem veröffentlichten Short liegen vor, sonst bleibt alles hier eine begründete Vermutung.

## 8. Offene Schwächen
- **Keine Zuschauerdaten.** Ob die neuen Texte besser gehalten werden, ist unbekannt.
- **Prüfer und Schreiber sind verwandt.** Auch der Blindvergleich ersetzt keinen Menschen.
- **Flüssig erzählen macht ungenauer.** Die Faktenprüfung fand in allen drei neuen Entwürfen Fehler, die beim Hören gut klangen. Sie bleibt Pflicht.
- **Länge:** Die Entwürfe liegen bei etwa 75 bis 105 Sekunden. Ob das zu lang ist, ist offen.
- **Die Regeltexte sind nicht kürzer geworden:** `reel-regeln.md` wuchs von 1.338 auf rund 1.630 Wörter, `erzaehlformen.md` leicht, `einstiege.md` schrumpfte um rund 100.
- **Bildideen** der neuen Themen sind Entwürfe, nichts davon ist gebaut.
- **Agentendateien:** Der Hauptordner auf dem Mac nutzt noch die alten Prüfer, bis dieser Branch übernommen ist.

## 9. Anpassungen nach dem Review (31.12.2026)
Gelten statt der älteren Angaben oben: Verbindungswörter sind frei, auch chronologisch darf erzählt werden. Der größte Bildaufwand gehört dorthin, wo er am meisten erklärt. 60–90 Sekunden sind Orientierung. Zuschauerdaten und Testhörer helfen, sind aber keine Voraussetzung. Vereinfacht: „Frei erzählt“ wird nicht mehr abgelegt, „Held-Momente“ entfällt, die Hook-Planung ist ein Satz statt fünf Punkte, erneutes Hören nur bei neuem Aufbau, Einstieg oder Schluss, Berichte nur auf Wunsch.
