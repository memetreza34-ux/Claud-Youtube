# Themen finden, auswählen, belegen

Maßgeblich für Themensuche, Auswahl, Recherche und Formatwahl. Bereiche und Haltung: [kanal.md](kanal.md). Richtwert: Suche 30 Minuten je Woche, Auswahl 15 Minuten, Recherche nur für den Gewinner.

## 1. Suchen
Zuerst ohne eigene Suchwörter, denn wer nach „Datenleck“ sucht, findet Datenlecks.
1. `python3 tools/themen.py signale` zeigt Überschriften aus In- und Ausland, nach Bereich gemischt. Fällt eine Quelle aus, steht das dabei. Sperren nie umgehen.
2. Je Überschrift fragen: **Welches „Warum?“ oder „Wie geht das?“ bleibt nach der Meldung offen?** Ohne solche Frage weglassen.
3. Fünf bis acht Kandidaten aus mindestens drei Bereichen notieren, höchstens zwei Hacks, Lecks oder Betrug, mindestens einer aus dem Ausland, mindestens einer aus C, D oder E.
4. `python3 tools/themen.py schon <wörter>`: Haben wir das behandelt?

| Fenster | Bedeutung | Neu prüfen nach |
|---|---|---|
| A | aktuelles Ereignis, kurzes Zeitfenster | 3 Tagen |
| B | wachsendes Interesse, Folgetermin steht an | 14 Tagen |
| C | zeitlose Erklärung | 90 Tagen |
| D | ungewöhnliche Nische mit allgemeiner Bedeutung | 90 Tagen |
| E | großes Thema für ein Langvideo | 30 Tagen |

**Viel Interesse, wenig Erklärung:** Interesse und Lücke getrennt belegen. Interesse: Berichte aus mehreren Ländern, viel gesehene Meldungen, Suchtrends. Lücke: `python3 tools/yt_liste.py "suche:…"` mit zwei deutschen Begriffen, dann ansehen, ob unter den Treffern jemand den **Zusammenhang** erklärt oder nur meldet. Begriffe und Datum notieren. Kein Treffer heißt zunächst nur: wenig Angebot. Übersetzte Titel sind keine deutschen Videos.

## 2. Auswählen
**Vier Tore.** Ein „nein“ heißt: nicht machen oder anders erzählen.
- **Frage:** Ein Außenstehender versteht sie in einem Satz.
- **Antwort:** Wir können sie beantworten oder klar begründen, warum sie offen ist und was man trotzdem versteht.
- **Beleg:** Primärquelle oder zwei unabhängige Ursprünge.
- **Verantwortbar:** keine Privatperson, kein Gerücht, keine Vereinfachung, die in die Irre führt.

**Merkmale**, je `stark`, `mittel`, `schwach` oder `unbekannt`, immer mit Grundlage: `[Messwert]` gezählt, mit Datum · `[Indikator]` deutet auf Interesse · `[Einschätzung]` redaktionell · `[Hypothese]` unbewiesen. `unbekannt` ist nicht `schwach`.

**Rangfolge** in dieser Reihenfolge vergleichen, keine Punktsumme:
1. **Überraschung und Vorgang:** Gibt es eine Geschichte, die man erzählen und verständlich zeigen kann? Ist beides schwach, scheidet das Thema aus, auch wenn alle darüber reden.
2. **Publikum:** Wie viele betrifft es **oder** wie viele wollen den Zusammenhang wissen? Ein kleiner Fall mit allgemeiner Bedeutung zählt voll.
3. **Lücke:** Was erklären wir, das andere auf Deutsch noch nicht erklären?
4. **Aufwand und Fenster** entscheiden nur bei Gleichstand.

**Material mitdenken** (Hilfe, keine Sperre, keine Mindestzahl): Welche echten Bilder, Dokumente, Orte oder Aufnahmen zeigen genau diesen Fall? Was verändert sich sichtbar? Vor dem Sprechtext klären, die Antwort darf die Erzählung ändern.

Die Wahl in zwei Sätzen begründen, auch gegen den Zweitplatzierten. Leicht zu bauen ist kein Grund. Die Rangfolge sagt keine Aufrufe voraus. Gute Verlierer aus B bis E bleiben mit Datum im Themenradar stehen.

## 3. Themenkarte
Für den Gewinner in `skripte/<video>.md`, für die übrigen reicht sie im Themenradar (privat, T7). `python3 tools/themen.py pruefen <datei>` meldet Lücken, doppelte Ursprünge und Veraltetes.
```text
## Themenkarte: <Arbeitstitel>
- Frage: <ein Satz>
- Bereich: <aus kanal.md>
- Fenster: A
- Ereignis: 2026-12-21
- Geprüft: 2026-12-22
- Tore: Frage ja; Antwort ja; Beleg ja; Verantwortbar ja
- Publikum: mittel [Einschätzung] <Grund>
- Überraschung: stark [Einschätzung] <Grund>
- Vorgang: stark [Einschätzung] <was man sieht>
- Lücke: mittel [Messwert] <Begriffe, Datum, Befund>
- Aufwand: klein
- Erzählform: <aus kanal.md oder eigene>
- Format: Short
- Unsicher: <was offen ist, was zu viel wäre>
- Quelle: <Ursprung> | primär | 2026-12-21 | <Link>
```
Jedes Tor genau einmal, nur `ja`, `nein` oder `offen`. Nennt die Seite kein Datum: `abgerufen 2026-12-22`, nie schätzen. Schwankende Zahlen, offene Verfahren und nicht unterschriebene Gesetze gehören unter „Unsicher“, nicht als Tatsache in Arbeitstitel oder Frage.

## 4. Belegen (verbindlich)
Quellenart: `primär` (Behörde, Gericht, Gesetz, Unternehmen über sich, Studie, Klageschrift), `eigen` (Medium hat selbst recherchiert), `übernimmt` (gibt andere wieder). **Ursprung** ist, wer die Information zuerst hatte, nicht wer sie druckt: Zehn Artikel nach einer dpa-Meldung sind **ein** Ursprung. Steht im Artikel „laut“, „wie … berichtet“ oder ein Agenturkürzel, dort weitersuchen. Eine Partei ist für ihre eigene Sicht primär, aber keine unabhängige Bestätigung.

Für die 5 bis 10 Behauptungen, an denen die Geschichte hängt:
```text
## Behauptungen
| Behauptung | Status | Ursprung | Unabhängig bestätigt | Geprüft | So darf es ins Bild | Das wäre zu viel |
```
- **Status:** `bestätigt` · `Vorwurf` · `Vermutung` · `Schätzung` · `unbekannt`.
- `bestätigt` braucht einen primären Ursprung mit `(primär)` dahinter, der nicht nur für sich selbst spricht, oder eine zweite, unabhängige Bestätigung.
- Alles andere trägt die Einschränkung („laut …“, „soll“, „geschätzt“, „offen“) auch im Bild, im Titel, auf dem Cover und in der Caption. **Kein Titel behauptet mehr als der Sprechtext.**
- Politik, Verfahren, Vorwürfe gegen Personen oder Firmen, Kriminalität, Geld, Gesundheit und laufende Ereignisse: am Tag der Vertonung und am Tag der Abgabe neu prüfen, Gegenseite nennen.

## 5. Short oder Langvideo
| | Short | Langvideo |
|---|---|---|
| Frage | eine, sofort verständlich | eine große mit mehreren Teilfragen |
| Ursachen | ein Vorgang | mehrere, die zusammenwirken |
| Belege | wenige, eindeutig | umfangreich oder umstritten, mehrere Sichtweisen |
| Zeit | keine Vorgeschichte nötig | Vorgeschichte erklärt den Fall |

Probe: Lässt sich die Antwort in drei Sätzen ehrlich geben, ist es ein Short. Fehlt dann eine wesentliche Ursache oder Gegenseite, ist es ein Langvideo. **Beides** nur, wenn der Short eine eigene Teilfrage vollständig beantwortet und das Langvideo etwas Neues erklärt.
