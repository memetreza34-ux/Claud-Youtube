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
Steht vor dem Schreiben oben in `skripte/<video>.md` (nicht im Sprechtext). `tools/skriptcheck.py` verlangt Regel, Faden, Fallhöhe, Person, Höhepunkt und die Erzählkette.
```text
# Thema:       die Sache, die im ersten Satz fällt
# Regel:       der eine Satz, den der Zuschauer behalten soll
# Faden:       Frage oder Versprechen des Einstiegs und die Auflösung
# Held:        das wiederkehrende Bildelement und seine Zustände, oder „keiner“
# Fallhöhe:    warum die Frage wichtig ist – fällt in den ersten 15 s
# Person:      die Hauptperson und wer sie ist, oder „keine“
# Höhepunkt:   der stärkste Erkenntnismoment: was man dort plötzlich versteht
# Bildwelt:    die Bildwelt des Videos
# Held-Momente: die Momente, in denen er etwas erklärt, oder „keine“
```

## Bildidee (vor der Vertonung)
Sechs kurze Antworten unter `## Bildidee` in `skripte/<video>.md`. Keine Bilder erzeugen, keine Sekunden, keine Koordinaten.
1. Welcher Vorgang ist der Kern, und wie kann man ihn zeigen?
2. Was trägt die Erklärung: Beweisstück, Vorgang, Ort, Person oder nur die Stimme?
3. Welcher Moment trägt die Geschichte, und was verändert sich dabei sichtbar?
4. Welche Beschreibung macht das Bild überflüssig? Streichen, aber nie den Grund oder Übergang.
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

## Erzählen: so entsteht der Text
Die Schritte sind verbindlich, die Form ist frei. Formen, Übergänge und Sprechsprache mit Beispielen: [erzaehlformen.md](erzaehlformen.md). Der Text entsteht **aus der Erzählung, nie aus der Behauptungstabelle**. Die Tabelle prüft ihn danach.

1. **Frei erzählen.** Recherche zu. Unter `## Frei erzählt` in `skripte/<video>.md` steht der Fall so, wie man ihn einem klugen Freund erzählt, der nichts davon weiß: ganze Sätze, keine Quellen, nur Zahlen, die man im Kopf behält. Was dabei nicht vorkommt, fehlt wahrscheinlich niemandem.
2. **Erzählkette.** Unter `## Erzählkette` vier bis sieben Glieder, jedes beginnt mit seinem Verbindungswort: „deshalb“, „aber“, „denn“, „und trotzdem“. Passt nur „außerdem“ oder „und dann“, ist das Glied eine Nebengeschichte oder steht falsch. Dahinter in Klammern die Frage, die der Zuschauer jetzt hat. Das nächste Glied beantwortet sie.
3. **Höhepunkt festlegen,** bevor geschrieben wird. Alles davor macht ihn verständlich, danach kommt nur noch, was er bedeutet. Dort treffen der einfachste Satz, das aufwendigste Bild, Ton und oft eine Pause zusammen. Er liegt meist im letzten Drittel, darf aber früher kommen, wenn danach eine stärkere Frage entsteht.
4. **Schreiben,** Abschnitt für Abschnitt, jeweils mit der Bildidee dazu:
   - **Einleitung:** Nach der Begrüßung beginnt die Geschichte. Erst, was normal ist oder wer handelt, dann, was diesmal anders ist. Kein Datum, kein Firmenporträt, keine Namensliste, solange man sie nicht braucht.
   - **Hauptteil:** Der Zusammenhang wird ausgesprochen, nicht vorausgesetzt. Neue Begriffe erklärt der Fall selbst („Der Code, der sonst deinen Laptop verbindet, …“). Ein Fall läuft durch, ein zweiter nur, wenn er etwas Neues zeigt. Gegenstimmen kommen dort, wo der Zuschauer selbst zweifelt.
   - **Schluss:** Er beantwortet die Frage in einem klaren Satz und fügt etwas hinzu, das man erst jetzt verstehen kann: eine Folge, eine Einordnung, den genauen Rest, der offen bleibt. Die Frage nicht wörtlich wiederholen, nichts zusammenfassen, keine Moral, kein Aufruf.
5. **Glätten nach dem Faktencheck.** Korrekturen machen Sätze steif. Deshalb den ganzen Text danach noch einmal am Stück laut lesen und Übergänge, Bezüge und Rhythmus reparieren. Wer dabei eine Aussage ändert, lässt genau diese Sätze erneut prüfen.

**Sprache:** wie ein kluger Mensch, der einem Freund etwas Spannendes erklärt. Vollständige Sätze, konkrete Verben, dieselbe Sache immer mit demselben Wort. Kurze Sätze sind ein Akzent, kein Stil: Mehrere hintereinander klingen nach Telegramm. Zahlen und Stimmen nur, soweit man sie zum Folgen braucht. Eine Quelle einmal klar nennen, danach reicht der Bezug. Keine Wendung von Vorbildern.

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

**Als Paket beurteilen:** Einstieg, erstes Bild, Begrüßung und den ersten Satz der Geschichte hintereinander laut lesen. Ein starker Satz, dem nichts folgt, verliert. Austauschbar ist ein Einstieg, wenn er auch über einem anderen Video stehen könnte.

## Begrüßung (verbindlich, Armans Entscheidung vom 31.12.2026)
Jeder reguläre Short hat die Reihenfolge **Hook → „Willkommen beim Strichermittler.“ → Geschichte.** Der Satz wird gesprochen, genau so, ohne Zusatz („zurück“, „heute schauen wir“). `tools/skriptcheck.py` prüft Wortlaut und Platz.

- **Bild:** die bekannte Anfangsanimation, also Figur, Lampe oder Taschenlampe, oranger Strich, Name. Bevorzugt führt sie die Handlung weiter: Das Objekt aus dem Hook bleibt im Bild, die Lampe des Ermittlers findet es, der Strich legt kurz den Namen frei, und das Licht wandert auf das erste Bild der Geschichte. `NoirBegruessung` allein geht, wenn sich beides nicht verbinden lässt.
- **Tempo:** Der Satz dauert etwa 1,3 s. Kein Schwarzbild davor, kein Stehenbleiben danach.
- **Text:** Der Hook lässt eine Frage offen, die über die Begrüßung trägt. Der Satz danach bringt sofort Neues und wiederholt den Hook nicht.
- **Ausnahmen:** lange Videos dürfen sie nutzen, müssen nicht. Shorts aus langen Videos und Sonderfälle, etwa Todesopfer, nur mit `# Begrüßung: ohne – <Grund>` im Skript-Kopf. Fertige Videos werden dafür nicht geändert.

Ob die Begrüßung Zuschauer kostet oder bindet, ist nicht gemessen ([kanal-lernen.md](kanal-lernen.md)).
