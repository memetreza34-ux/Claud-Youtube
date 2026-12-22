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
Steht vor dem Schreiben oben in `skripte/<video>.md` (nicht im Sprechtext). `tools/skriptcheck.py` prüft die letzten vier Felder.
```text
# Thema:       die Sache, die im ersten Satz fällt
# Regel:       der eine Satz, den der Zuschauer behalten soll
# Faden:       die Hook-Frage und ihre Auflösung in einem Satz
# Held:        das wiederkehrende Bildelement und seine Zustände, oder „keiner“
# Fallhöhe:    warum die Frage wichtig ist – fällt in den ersten 15 s
# Person:      die Hauptperson und wer sie ist, oder „keine“
# Bildwelt:    die eine Bildwelt des Videos
# Held-Momente: höchstens 4, mit Semikolon getrennt
```

## Bildidee (vor der Vertonung)
Sechs kurze Sätze unter `## Bildidee` in `skripte/<video>.md`. Keine Bilder erzeugen, keine Sekunden, keine Koordinaten. Held und Held-Momente aus dem Kopf reichen als Antwort auf 3 und 4.
1. Was ist der zentrale Vorgang?
2. Wie kann man ihn verständlich zeigen?
3. Was trägt die Erklärung: Beweisstück, Vorgang, Ort, Person oder nur die Stimme?
4. Was verändert sich sichtbar?
5. Welcher Moment trägt die Geschichte?
6. Welche Aussage ist kaum zeigbar? Kürzen, streichen oder bewusst der Stimme überlassen.

## Verständlichkeit (verbindlich)
1. In den ersten 15 s ist klar, worum es geht und warum es wichtig ist.
2. Eine Frage trägt alles. Was sie nicht weiterbringt, fliegt raus, auch wenn es spannend ist.
3. Jede Person und jedes Fachwort wird beim ersten Mal erklärt.
4. Man versteht den Text beim einmaligen Hören und kann ihn in drei Sätzen nacherzählen.
5. Der Schluss beantwortet die Hook-Frage oder sagt ehrlich, was offen ist.
6. Fragt das Video „Wie?“, wird der Vorgang wirklich erklärt, nicht nur sein Ergebnis genannt.

## Erzählen (Empfehlung)
- Erst Fließtext (Einleitung, Hauptteil, Schluss), dann mit `---` teilen. Ein Fall läuft durch, jeder Satz folgt aus dem vorigen („weil“, „deshalb“, „aber“).
- Höchstens drei Zahlen zum Merken und zwei Stimmen von außen.
- Die naheliegende Antwort früh ausschließen („dm wurde gar nicht gehackt“). Wendepunkte ansagen.
- Üblicher Weg: Hook, Fakten, Warum, Stand, was heißt das für dich, „Ich bleibe dran.“ Die Reihenfolge darf der Fall ändern.
- Kein Füllstoff, eigene Worte, nie Formulierungen von Vorbildern.

## Hook
- **Verbindlich:** wahr, nicht übertrieben, nennt die Sache selbst, gesprochen unter 7 s (lang 10 s) mit einer konkreten Frage. Keine gespielte Szene („Stell dir vor …“).
- Mindestens 5 verschiedene Varianten mit `tools/hook.py --varianten`, Gewinner ab 8 Punkten. Die Punkte prüfen **Form** (Länge, Frage, Schablonen), sie sagen keine Bindung voraus. Unter den Varianten ab 8 entscheidet, welche den Fall am klarsten macht.
- Shorts aus langen Videos beginnen nie mit „Und/Aber/Das …“.

## Begrüßung – vier erlaubte Formen
Die Noir-Identität ist Pflicht, ein fester Platz für die Begrüßung nicht. Welche Form Zuschauer hält, ist eine offene Hypothese.
1. **In der Handlung:** Figur oder Name taucht im Geschehen auf, die Erklärung läuft weiter.
2. **Kurze Signatur:** Hut, oranger Lichtstrich, Name, höchstens 1 s, ohne die Stimme zu unterbrechen.
3. **Klassisch:** „Willkommen beim Strichermittler.“ mit `NoirBegruessung`, wenn nach dem Hook eine Pause trägt.
4. **Direkt weiter:** keine Begrüßung, wenn die Antwort sofort folgen muss. Die Figur kommt dann später.

Wahl mit einem Satz in `skripte/<video>.md` begründen.
