# Themen finden, auswählen, belegen

Maßgeblich für Themensuche, Auswahl, Recherche und Formatwahl. Bereiche und Haltung: [kanal.md](kanal.md).

## 1. Suchen
Gesucht wird, was **jetzt** viele interessiert oder gerade anfängt, sie zu interessieren.
1. **Interesse zuerst:** `python3 tools/themen.py trends` (Suchen, Wikipedia-Abrufe) und `ausreisser` (Videos weit über der üblichen Leistung ihres Kanals).
2. **Ereignisse:** `python3 tools/themen.py signale` zeigt Überschriften aus In- und Ausland, Recht, Recherche und Behörden. Ohne eigene Suchwörter beginnen, denn wer nach „Datenleck“ sucht, findet Datenlecks.
3. Je Fund fragen: **Was bleibt nach der Schlagzeile offen oder wird übersehen?** Ohne solche Frage weglassen.
4. Mindestens 20 Kandidaten aus vier Bereichen sichten, je eine Zeile. Beim Eil-Reel reicht das Ereignis selbst.
5. Für die besten acht: `python3 tools/themen.py messen "<suche>"` (Interesse und Konkurrenz dieser Woche) und `schon <wörter>` (hatten wir das?). Zwei deutsche Suchen je Thema, bei Weltthemen eine englische.
6. Arman die **fünf stärksten** vorlegen, mit eigenem Favoriten und Begründung.

| Fenster | Bedeutung | Neu prüfen nach |
|---|---|---|
| A | Ereignis der letzten 24–72 Stunden | 3 Tagen |
| B | letzte 7 Tage, oder ein fester Termin steht an | 14 Tagen |
| E | großes aktuelles Thema für ein Langvideo | 30 Tagen |

**Älteres nur mit neuem Anlass:** Urteil, Enthüllung, Inkrafttreten, Jahrestag mit neuer Erkenntnis. Die Karte nennt Datum und Anlass.

**Signale ehrlich lesen**
- Messbar ohne Anmeldung: Google Trends, Wikipedia, YouTube. **Nicht messbar:** Instagram, TikTok, Reddit. Dort nie Zahlen nennen. Sperren nie umgehen, Ausfälle nennen.
- Hohe Aufrufe zählen erst im Verhältnis zum Kanal. Wenige Videos heißen wenig Angebot, nicht viel Interesse. Englische Zahlen belegen kein deutsches Interesse.
- **Ein Thema darf fast ohne Signale gewinnen,** wenn es erst bekannt wird und viele betrifft. Dann steht dort `unbekannt`, nicht eine geschönte Zahl.
- Keine Reichweite versprechen.

## 2. Auswählen
**Vier Tore.** Ein „nein“ heißt: nicht machen oder anders erzählen.
- **Frage:** Ein Außenstehender versteht sie in einem Satz.
- **Antwort:** Wir können sie beantworten oder klar begründen, warum sie offen ist und was man trotzdem versteht.
- **Beleg:** Primärquelle oder zwei unabhängige Ursprünge.
- **Verantwortbar:** keine Privatperson, kein Gerücht, keine Vereinfachung, die in die Irre führt.

**Merkmale** und Signale, je `stark`, `mittel`, `schwach` oder `unbekannt`, immer mit Grundlage: `[Messwert]` gezählt, mit Datum · `[Indikator]` deutet auf Interesse · `[Einschätzung]` redaktionell · `[Hypothese]` unbewiesen. `unbekannt` ist nicht `schwach`.

**Rangfolge** in dieser Reihenfolge vergleichen, keine Punktsumme:
1. **Überraschung und Vorgang:** Gibt es etwas, das man nach der Schlagzeile nicht erwartet, und kann man es zeigen? Ist beides schwach, scheidet das Thema aus, auch wenn alle darüber reden.
2. **Publikum und Signale:** Wie viele betrifft es unmittelbar, wie viele sprechen darüber, kennt man die Beteiligten, steigt das Interesse?
3. **Anlass:** Warum heute und nicht in drei Wochen? Ist das Thema bei Abgabe noch aktuell?
4. **Lücke:** Welche Frage beantworten die vorhandenen deutschen Videos nicht oder schlecht?
5. **Aufwand** entscheidet nur bei Gleichstand.

**Material mitdenken** (Hilfe, keine Sperre, keine Mindestzahl): Welche echten Bilder, Dokumente, Orte oder Aufnahmen zeigen genau diesen Fall? Was verändert sich sichtbar? Vor dem Sprechtext klären, die Antwort darf die Erzählung ändern.

Die Wahl in zwei Sätzen begründen, auch gegen den Zweitplatzierten. Leicht zu bauen ist kein Grund. Die Rangfolge sagt keine Aufrufe voraus. Gute Verlierer bleiben mit Datum im Themenradar stehen.

## 3. Themenkarte
Für den Gewinner in `skripte/<video>.md`, für die übrigen reicht sie im Themenradar (privat, T7). `python3 tools/themen.py pruefen <datei>` meldet Lücken, doppelte Ursprünge und Veraltetes.
```text
## Themenkarte: <Arbeitstitel>
- Frage: <ein Satz>
- Bereich: <aus kanal.md>
- Fenster: A
- Ereignis: 2027-01-01
- Anlass: 2027-01-01 <was heute neu ist>
- Geprüft: 2027-01-02
- Tore: Frage ja; Antwort ja; Beleg ja; Verantwortbar ja
- Signale: mittel [Messwert] <Aufrufe, Suchen, Datum, Quelle>
- Publikum: mittel [Einschätzung] <Grund>
- Überraschung: stark [Einschätzung] <Grund>
- Vorgang: stark [Einschätzung] <was man sieht>
- Lücke: mittel [Messwert] <Begriffe, Datum, Befund>
- Aufwand: klein
- Erzählform: <aus kanal.md oder eigene>
- Format: Short
- Unsicher: <was offen ist, was zu viel wäre>
- Quelle: <Ursprung> | primär | 2027-01-01 | <Link>
```
Jedes Tor genau einmal, nur `ja`, `nein` oder `offen`. Nennt die Seite kein Datum: `abgerufen 2027-01-02`, nie schätzen. Schwankende Zahlen, offene Verfahren und nicht unterschriebene Gesetze gehören unter „Unsicher“, nicht als Tatsache in Arbeitstitel oder Frage.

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
