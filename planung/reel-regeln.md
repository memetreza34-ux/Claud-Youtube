# Redaktion und Skript

Maßgeblich für Belege, Nachgestelltes, Skript und Dramaturgie, für Reels und lange Videos. Bild und Ton: [regie-system.md](regie-system.md). Frühere Fassung mit allen Einzelrückmeldungen: `docs/archiv/`.

## Belege und Nachgestelltes (verbindlich)
Alles, was wie ein Original aussieht, gehört in genau eine Zeile:

| Art | Beispiel | Im Bild |
|---|---|---|
| **Echte Quelle** | Artikel, Urteil, Behördenseite | Quelle klein am Beleg |
| **Vereinfachte Darstellung** | Urteil in eigenen Stichpunkten | „VEREINFACHT DARGESTELLT“ und Quelle |
| **Nachgestellt** | Fake-Mail, Chat, Anruf nach echtem Vorbild | „NACHGESTELLT“ |
| **Beispiel** | Musterkonto, Formular mit Max Mustermann | „BEISPIEL“ |
| **Symbolbild** | Foto, das nicht den Fall zeigt | „Symbolbild“ oder „Archivbild“ |
| **Symbol** | Schloss, Pfeil, Waage | nichts |

- Kennzeichnung mit `<Kennzeichnung>` (`animationen/src/kennzeichnung.tsx`), **in derselben Szene** und so lange sichtbar wie das Objekt. Ein Hinweis nur in der Caption reicht nicht.
- **Nie nachbauen:** Behörden- und Gerichtsakten, Haftbefehle, Aktenzeichen, Ermittlungsschritte oder Zitate, die es so nicht gibt. Ermittlungsstand sachlich zeigen: wer, bei wem, was, Quelle.
- „Keine Hinweise bekannt“ ist nicht „0 Fälle“. Kein Zähler, Datum oder Zwischenstand, den die Quelle nicht hergibt.
- Der gezeigte Beleg stützt genau den gesprochenen Satz. Ein aufgenommener Beleg, der das nicht tut, bleibt draußen.
- Zahlen, Namen und Vorwürfe nur mit Quelle. Unbestätigtes „laut …“ oder „soll“. Quelle im Satz nennen.
- **Recherche** am Ursprung, egal in welcher Sprache ([themen.md](themen.md), Abschnitt 4). **Im Bild** deutsche Belege zuerst, fremdsprachige mit kurzer Übersetzung.
- Titel, Cover, Untertitel und Caption behaupten nie mehr, als belegt ist.

## Skript-Kopf
Steht vor dem Schreiben oben in `skripte/<video>.md` (nicht im Sprechtext). `tools/skriptcheck.py` verlangt Regel, Faden, Fallhöhe und Person.
```text
# Thema:       die Sache, die im ersten Satz fällt
# Regel:       der eine Satz, den der Zuschauer behalten soll
# Faden:       Frage oder Versprechen des Einstiegs und die Auflösung
# Held:        das wiederkehrende Bildelement und seine Zustände, oder „keiner“
# Fallhöhe:    warum die Frage wichtig ist – fällt in den ersten 15 s
# Person:      die Hauptperson und wer sie ist, oder „keine“
# Bildwelt:    die Bildwelt des Videos
# Held-Momente: die Momente, in denen er etwas erklärt, oder „keine“
```

## Bildidee (vor der Vertonung)
Sechs kurze Antworten unter `## Bildidee` in `skripte/<video>.md`. Keine Bilder erzeugen, keine Sekunden, keine Koordinaten.
1. Welcher Vorgang ist der Kern, und wie kann man ihn zeigen?
2. Was trägt die Erklärung: Beweisstück, Vorgang, Ort, Person oder nur die Stimme?
3. Welcher Moment trägt die Geschichte, und was verändert sich dabei sichtbar?
4. Welchen Satz macht das Bild überflüssig? Streichen.
5. Welcher Satz braucht ein Bild, damit man ihn versteht?
6. Welche Aussage ist kaum zeigbar? Kürzen, streichen oder bewusst der Stimme überlassen.

## Bild und Stimme teilen sich die Arbeit (Empfehlung)
Für die **drei bis fünf wichtigsten Gedanken** je eine Zeile unter der Bildidee, nicht für jeden Satz:
`Stimme sagt … | man sieht … | es verändert sich … | dadurch versteht man … | Ton … | weiter mit …`

- Das Bild zeigt, was Worte nur umständlich können: Weg, Menge, Reihenfolge, Unterschied, „gleichzeitig“. Die Stimme sagt, was Bilder nicht können: warum, wer, seit wann, wie sicher.
- Sagen Bild und Stimme dasselbe, wird eins davon einfacher. Untertitel wiederholen die Stimme, das ist ihre Aufgabe. Weiterer Text im Bild tut es nicht.
- Dasselbe Objekt weiterbenutzen, solange es um dieselbe Sache geht. Neues Objekt heißt: neuer Gedanke.
- Echte Aufnahme für „das gibt es wirklich“, Grafik für „so läuft es ab“, Beleg für „stimmt das?“, Ruhe, wenn der Satz allein wirken soll.
- Ton „keiner“ ist eine vollwertige Antwort.
- Ohne Bild muss der Text trotzdem richtig bleiben: Einschränkungen („vermutlich“, „laut“) stehen nie nur im Bild.

## Verständlichkeit (verbindlich)
1. In den ersten 15 s ist klar, worum es geht und warum es wichtig ist.
2. Ein Gedanke trägt alles, als Frage, Aussage oder Vorgang. Was ihn nicht weiterbringt, fliegt raus, auch wenn es spannend ist.
3. Jede Person und jedes Fachwort wird erklärt, wenn man es zum ersten Mal braucht. Ein Fachwort, das danach nicht mehr vorkommt, weglassen.
4. Man versteht den Text beim einmaligen Hören und kann ihn in drei Sätzen nacherzählen: **wer tut was, wodurch, mit welcher Folge.**
5. Der Schluss löst den Einstieg ein oder sagt ehrlich, was offen ist.
6. Fragt das Video „Wie?“, wird der Vorgang wirklich erklärt, nicht nur sein Ergebnis genannt.
7. Vereinfachen heißt weglassen, nicht umdeuten. Wer, wie sicher und wie weit bleiben erhalten.

## Erzählen (Empfehlung)
Formen, Reihenfolgen, Sprechsprache und Schlüsse zum Nachschlagen: [erzaehlformen.md](erzaehlformen.md).

- **Roter Faden:** Frage → nötiger Kontext → Entwicklung → entscheidender Moment → Erklärung → Auflösung. Kontext nur, wenn der nächste Satz ohne ihn unverständlich ist. Die Auflösung sagt etwas Neues, sie wiederholt die Erklärung nicht.
- Erst Fließtext, dann mit `---` teilen. Ein Fall läuft durch, ein zweiter nur, wenn er etwas Neues zeigt. Jeder Satz folgt aus dem vorigen („weil“, „deshalb“, „aber“).
- **Der zweite Gedanke:** Nach dem Einstieg kommt das, was man jetzt wissen will. Oft ist das der Mechanismus oder „wer war es nicht“. Datum, Zeitraum und Datenliste dort, wo sie etwas erklären, sonst in die Caption.
- Eine Warnung nennt früh, woran man die Falle erkennt. Ein komplizierter Fall darf zuerst einordnen, aber nur so viel, wie der nächste Satz braucht.
- Zahlen und Stimmen von außen: so viele, wie man zum Folgen braucht. Drei Zahlen zum Merken und zwei Stimmen sind ein guter Richtwert, kein Grenzwert.
- Jeder Abschnitt klärt etwas. Keine Ankündigung, wo gleich die Sache stehen kann.
- Kurze und längere Sätze mischen. Lang ist gut, wenn man ihn in einem Atemzug versteht.
- Kein Füllstoff, eigene Worte, nie Formulierungen von Vorbildern.

## Hook
Erster Satz, erstes Bild und erste Teilantwort werden **zusammen** geplant. Formen, Beispiele und Übergänge zum Nachschlagen: [einstiege.md](einstiege.md).

**Verbindlich**
- Wahr und einlösbar: nie mehr behaupten, als Quelle und Video hergeben. Verdacht bleibt Verdacht, Plan bleibt Plan, eine Zahl behält ihren Bezug. Das gilt auch für das Bild.
- Nennt oder zeigt die Sache selbst. Keine Ankündigung („Heute geht es um …“).
- Mindestens drei **grundlegend verschiedene** Einstiege vergleichen, davon einer ohne Frage. Wahl mit Grund festhalten: `tools/hook.py --varianten <datei> --wahl <nr> --grund "…"`.
- Shorts aus langen Videos beginnen nicht mitten im Gedanken.

**Wahl** (redaktionell, keine Punkte): Welcher Einstieg macht den Fall ohne Vorwissen am schnellsten verständlich? Welcher hat ein Bild, das etwas zeigt? Welcher löst sein Versprechen am frühesten ein? Bei Gleichstand gewinnt der, den wir so noch nicht hatten.

**Richtwerte** (gesetzt, nicht gemessen): Short etwa 7 s, langes Video etwa 20 s. Erste Teilantwort im Short bis 15 s, lang in der ersten Minute. Bevorzugt beginnt ein Short direkt mit einer konkreten Frage, in der ein echter Widerspruch, ein Rätsel oder eine überraschende Entwicklung steckt und die das Video beantwortet. Keine Pflicht: Ist ein Einstieg ohne Frage stärker, gewinnt er.

**Gemeinsam planen,** je ein Halbsatz in `skripte/<video>.md`:
1. Erstes Bild: das eine Ding, das man zuerst ansieht
2. Erster Satz: was er sagt, das man **nicht** schon sieht
3. Erste Veränderung im Bild und das Wort, auf das sie fällt
4. Ton: welche Aufgabe er hat, sonst Stille
5. Erste Teilantwort und der Satz danach

Gegenprobe: Was versteht man ohne Ton, was ohne Bild, was erst zusammen? Sagen Stimme, Untertitel und Überschrift dreimal dasselbe, fliegt die Überschrift.

**Danach:** Nach dem Einstieg kommt der Vorgang oder das Beweisstück. Datum, Datenliste und Vorgeschichte erst, wenn man sie braucht. Die Frage nicht wiederholen, einen Nebenfall nur nehmen, wenn er sie beantwortet.

## Begrüßung – vier erlaubte Formen
Die Noir-Identität ist Pflicht, ein fester Platz für die Begrüßung nicht. Welche Form Zuschauer hält, ist eine offene Hypothese.
1. **In der Handlung:** Figur oder Name taucht im Geschehen auf, die Erklärung läuft weiter.
2. **Kurze Signatur:** Hut, oranger Lichtstrich, Name, höchstens 1 s, ohne die Stimme zu unterbrechen.
3. **Klassisch:** „Willkommen beim Strichermittler.“ mit `NoirBegruessung`, wenn nach dem Hook eine Pause trägt.
4. **Direkt weiter:** keine Begrüßung. Standard nach einer Frage, damit nichts zwischen Frage und Antwort steht. Die Figur kommt dann später.

Wahl mit einem Satz in `skripte/<video>.md` begründen.
