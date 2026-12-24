# Phase 10 – Schnitt, Ton, Untertitel und audiovisuelle Regie

24.12.2026 · Claude · Branch `qualitaet-phase-08` ab f34df13. Nichts gerendert, vertont, heruntergeladen oder veröffentlicht. Die Phase-09-Probe und alle fertigen Videos sind unverändert.

**Kurzfassung:** Unsere Videos sind technisch sauber und gut zu verstehen, aber sie atmen nicht. In vier Videos gibt es keine einzige Sprechpause ab 0,6 s. Fast jeder Schnitt sitzt am Satzanfang, mit demselben orangen Lichtschein und oft einem Geräusch. Der größte Gewinn kommt aus Pausen am Kernbild, bildfüllendem echtem Material und weniger Automatik, nicht aus mehr Effekten.

## 1. Bestandsaufnahme

Ausgewertet: Reel 13 v2 (72 s), Reel 18 (88 s), Reel 14 (94 s), beim Ton und bei den Untertiteln auch Short 03a v2 (58 s). Grundlage: ein Bild je Sekunde, drei Stellen feiner, Szenenpläne, Stimme, Musik und fertiger Mix. **Ich kann nicht hören.** Alles zum Ton ist gemessen, ein Urteil über den Klang ist es nicht.

### Messwerte

| | Reel 13 v2 | Reel 18 | Reel 14 | Short 03a v2 |
|---|---|---|---|---|
| Wörter je Minute | 190 | 168 | 173 | 174 |
| Pausen ab 0,25 s, Mitte | 18, 0,35 s | 25, 0,30 s | 29, 0,30 s | 17, 0,35 s |
| **Pausen ab 0,6 s** | **0** | **0** | **0** | **0** |
| Lautheit in LUFS | −14,1 | −13,9 | −14,2 | −14,2 |
| Höchste Spitze (True Peak) in dBTP | **−0,2** | −0,6 | −0,7 | −1,3 |
| Musik unter der Stimme, Mitte | 23,5 dB leiser | 26,8 dB | 21,1 dB | 23,8 dB |
| Von Hand gesetzte Geräusche je Minute | 29 | 27 | 28 | – |
| Skriptwörter im Mix verstanden (Whisper) | 99,6 % | 99,2 % | 97,7 % | – |

### Reel 13 v2
- **Stark, 57,4–58,9 s:** „melde es sofort ab“, Kabel reißt, Laptop wird schwarz. Eine Bewegung, eine Bedeutung.
- **Zu wenig Zeit danach, 58,9 s:** Das nächste Wort beginnt etwa eine halbe Sekunde nach dem Riss. Dasselbe am Höhepunkt bei 32,1 s: „Das Gemeine“ folgt sofort auf „frei“.
- **Wiederholung:** Handy links, Laptop rechts füllt rund 30 der 72 Sekunden, immer frontal und gleich groß.
- **Stehendes Dokument, 42–47 s:** fünf Sekunden dieselbe Karte mitten auf dunkler Fläche.
- **Hören, 66,2 s:** „scannst“ ist in der Stimme allein klar, im Mix versteht Whisper es falsch. Dort liegt ein Tick.

### Reel 18
- **Stark, 0–6 s:** Vertrag, Summe, Riss, Person. Gegenstand mit Zustand statt Folie.
- **Schwach, 39–50 s:** elf Sekunden derselbe Saal als Karte, dazu Bauchbinde, Zettel und Untertitel. Hier liegt die zentrale Frage des Falls.
- **Beleg angeschnitten, 60–61,2 s:** oben und unten halbe Zeilen. Bei 61,2 s liegen Beleg und Zeitleiste kurz übereinander.
- **Doppelter Text, 61,7 s:** Stempel „ABGELEHNT“ zum Untertitel „abgelehnt“. Der Stempel macht aus der Aussage der Manager außerdem optisch eine Tatsache.
- **Hören:** 28,2 s „Die“, 55,9 s „das“, 83,3 s „die“, 85,2 s „Ich“: nur 1 bis 4 dB über Musik und Klängen.

### Reel 14
- **Gute Idee, zu lang:** Das Punkteraster trägt rund 50 der 94 Sekunden. Von 40,9 bis 64,1 s gibt es keinen großen Bildwechsel.
- **Zu viel gleichzeitig, 52,4–63 s:** Schild, Sitzplan, zwei Zeilen Rechnung, vier Stapel, Untertitel. Ab 54,9 s überdeckt die zweite Zeile die Spitze des 44er-Stapels.
- **Doppelter Text, 86–93 s:** „Die Wahl war geheim“, „Beweisen kann es niemand“, „Ich bleibe dran“ und die Schlussfrage stehen als Schild und als Untertitel da.
- **Untertitelfehler, 30–33 s:** „Vereidigt wird trotzdem im / Saal sitzen nur noch AfD und / BSW“. Das Komma aus dem Skript fehlt.
- **Tempo:** Kurze Sätze bei 62,7, 87,4 und 91,8 s sind laut `hoerliste.py` 20 bis 43 % schneller als der Rest. **Hören:** 62,7 s „möglich“, 83,7 s „und“.

### Muster über alle Videos
1. **Schnitt im Gleichschritt.** In Reel 18 liegen 10 von 11 Szenenwechseln höchstens eine Viertelsekunde vor dem Satzanfang, in Reel 13 sind es 8 von 13, in Reel 14 9 von 16. Bild, Satz und Geräusch wechseln zusammen. Das ist ordentlich, aber vorhersehbar.
2. **Automatik statt Entscheidung.** `Regie.tsx` legt über jeden Szenenwechsel denselben Lichtschein: 13-, 11- und 16-mal. Einen inhaltlichen Zweck hat er nicht.
3. **Alles ist eine Karte.** Fotos und Dokumente liegen klein auf derselben dunklen Wand. Ort und Größe gehen verloren.
4. **Der wichtigste Moment bekommt so viel Zeit wie jeder andere.**

## 2. Schnittregie

Grundsatz: Der harte Schnitt ist der Normalfall. Alles andere braucht einen Satz, der sagt, was dadurch verstanden wird.

| Methode | Wofür | Beispiel aus unseren Videos |
|---|---|---|
| Harter Schnitt | neuer Ort, neuer Gedanke, Widerspruch | Reel 18, 50,8 s: Frage → Scheuers Antwort, ohne Lichtschein |
| Match Cut | derselbe Gegenstand oder dieselbe Zahl in anderer Gestalt | „44“ im amtlichen Text → 44er-Stapel an derselben Bildstelle |
| J-Cut (Ton vor Bild) | Neugier auf das nächste Bild | Reel 14, 13–14 s: Papier fällt in die Urne, erst dann sieht man sie |
| L-Cut (Ton nach dem Schnitt) | Gesagtes am nächsten Bild prüfen | Reel 18, 53–55 s: „nicht erinnern“ läuft schon über dem Protokoll oder dem Saal |
| Räumlicher Übergang | Weg oder Zusammenhang erklären | Sitzplan → Urne → Stapel wie in der Probe |
| Kamerafahrt | Größe, Nähe oder etwas Verborgenes zeigen | auf eine Dokumentzeile zufahren, dann stehen bleiben |

**Material kombinieren:**
- **Echtes Foto oder Clip** für Ort und Person: bildfüllend, 2 bis 4 s, höchstens eine langsame Bewegung.
- **Dokument** für den Beweis: Zeile groß, eine Markierung, keine halben Zeilen. Danach zurück zur Geschichte.
- **Motion Graphics** für Ablauf, Menge und Vergleich. Zahlen direkt am Gegenstand, kein Schild darüber.
- **Blender** nur, wenn Raum, Gewicht oder Menge die Erklärung ist: höchstens eine Kernszene je Short. In Reel 14 der Stapelvergleich, in Reel 13 nichts.

| Vorher | Nachher |
|---|---|
| Reel 14, 40,9–64,1 s: eine Grafik mit fünf Textebenen | drei Bilder: Stapel, dann „BSW dafür“, dann „BSW enthält sich“. Je Bild nur die Punkte, die sich bewegen, keine Schilder |
| Reel 18, 39–50 s: elf Sekunden Saalkarte | Saal bildfüllend 3 s, harter Schnitt auf den Zettel in groß, 1 s Ruhe nach der Frage |
| Reel 18, 61,7 s: Stempel „ABGELEHNT“ | Zettel fällt, kein Stempel. „Aussage der Manager“ als kleine Quelle |
| Reel 13, 32 s: Kabel steckt, Text läuft weiter | `[Pause 0,9]`, nur das leuchtende Kabel, Musik weg |

## 3. Ton und Untertitel

**Stimme.** Unser Werkzeug kürzt jede ungeplante Pause auf 0,35 s. Das ist richtig für Atemlücken und falsch für Pointen. Geplante Pausen bleiben seit Phase 07 erhalten, Reel 13 v2 hat sie nur nicht genutzt. Neu in `regie-system.md`: Das Kernbild bekommt 2 bis 3 s, eingeplant im Sprechtext.

**Musik.** Der Abstand zur Stimme reicht im Mittel. Kritisch sind einzelne Geräusche auf kurzen Wörtern. Zuerst das Geräusch 0,1 bis 0,2 s neben das Wort legen, erst dann leiser machen. Musik darf auch enden: Stille vor der Kernaussage wirkt nur, wenn vorher etwas lief.

**Geräusche.** 27 bis 29 je Minute sind zu viele, um noch etwas zu betonen. Vorschlag für die Probe: vier bis sechs auf 26 s, jedes mit sichtbarer Ursache.

**Pegel.** Drei der vier Videos liegen über der üblichen Reserve von −1 dBTP. Mit `tools/lautheit.sh` käme Reel 13 v2 in einer Probedatei auf −1,2 dBTP bei −14,2 LUFS. Das Werkzeug ist in Ordnung und gehört an das Ende jeder neuen Abgabe. Die freigegebenen Dateien bleiben, wie sie sind.

**Untertitel, behoben.** Die alte Aufteilung wechselt nach festem Takt und an jedem Komma. Neu ist `ruhig: true`: ganze Wortgruppen, zusammengesetzte Wörter bleiben zusammen, zwei etwa gleich lange Zeilen. Alte Videos behalten die alte Aufteilung.

| Mit vorhandenen Wortzeiten berechnet | Seiten | Mitte Standzeit | unter 0,83 s | Einzelwörter |
|---|---|---|---|---|
| Reel 13 v2, vorher → nachher | 61 → 48 | 1,17 → 1,47 s | 9 → 1 | 10 → 0 |
| Reel 18 | 66 → 59 | 1,30 → 1,47 s | 9 → 2 | 7 → 1 |
| Reel 14 | 80 → 61 | 1,20 → 1,47 s | 12 → 0 | 12 → 0 |
| Short 03a v2 | 51 → 39 | 1,13 → 1,40 s | 9 → 2 | 10 → 2 |

Vorher: „wenn alle 39 AfD | -Abgeordneten für Siegmund | gestimmt haben,“ · nachher: „wenn alle 39 AfD-Abgeordneten | für Siegmund gestimmt haben,“.
Vorher: „44. Ulrich | Siegmund ist der erste Ministerpräsident“ · nachher: „Zweiter Wahlgang, 44. | Ulrich Siegmund ist der erste“.

0,83 s ist die Mindestdauer aus einem Leitfaden von Netflix. Dessen Lesetempo für Deutsch (17 Zeichen je Sekunde) überschreiten wir weiter mit etwa 18 bis 19. Das liegt am Sprechtempo, nicht an der Aufteilung.

**Untertitel, offen: die Höhe.** Unser Band sitzt um y 1650. Unser eigener freier Bereich aus Phase 08a endet bei y 1440. Vermutlich verdeckt die App dort einen Teil. Fremde Übersichten nennen für Anzeigen sogar 672 px Abstand von unten, eine amtliche Quelle der Plattformen habe ich nicht gefunden. `untertitel.top` ist jetzt einstellbar. Der Vorgabewert bleibt, bis die Probe auf einem echten Handy in der App angesehen wurde.

## 4. Technik

| Bestätigter Fehler | Behoben |
|---|---|
| `musik.py --start 99` schrieb eine leere Datei über den Altbestand und meldete Erfolg | Angaben werden vorher geprüft, der neue Ton entsteht daneben und ersetzt erst, wenn seine Länge stimmt |
| `musik.py` ersetzte vorhandene Musik ungefragt | nur noch mit `--ueberschreiben`, wie bei `klang.py` |
| `musik.py --pausen` wirkte in den letzten rund drei Sekunden nicht, also bei Schlusspointen | wirkt überall, mit weicher Rampe von 0,15 s |
| Musiknachweis stand nach jedem Lauf doppelt in `bildnachweise.txt` | jede Zeile nur einmal |
| `klang.py` schrieb direkt auf den Zielnamen, `--name ../x` verließ den Ordner | erst daneben schreiben, Name ohne Pfad |
| Blender-Fortsetzung prüfte nur, ob ein Bild existiert. Halbe Bilder oder Bilder anderer Einstellungen wären übernommen worden, `anker.json` wurde immer überschrieben | `blender/fortsetzen.py`: Kennung aus Code, Texturen, Profil, Startwert und Blender-Version, vollständige PNG-Prüfung. Passt der Ordner nicht, wird abgebrochen, bevor etwas geschrieben ist |

Gegenprobe in Blender **ohne ein Bild zu rechnen**: Ein Ordner mit Bildern der Probe ohne Nachweis wird abgelehnt. Ein anderes Profil im selben Ordner wird abgelehnt. Vorhandene vollständige Bilder werden übersprungen. Die berechneten Positionen gleichen der akzeptierten Probe exakt. Deren Ordner hat keine Kennung und kann deshalb nicht mehr versehentlich überschrieben werden.

Nicht geändert: Die Standbild-Skripte aus Phase 08a schreiben weiter direkt auf ihr Ziel.

## 5. Konzept der Vergleichsprobe „Fünf Stimmen“ (rund 26 s, 9:16)

Vergleich mit den ersten 24 Sekunden von Reel 14: gleiches Thema, gleiche Stimme, andere Regie. So zeigt sich, was die Regie bringt. Zeiten sind Planwerte, am Ende gelten die Wortzeiten.

| Zeit | Stimme | Bild | Schnitt und Bewegung | Ton |
|---|---|---|---|---|
| 0–3,2 | Neununddreißig Sitze hat die AfD im Landtag von Sachsen-Anhalt. | Landtag Magdeburg, bildfüllend, Tageslicht | sehr langsame Fahrt nach vorn | Musik leise ab dem ersten Wort |
| 3,2–6,0 | Ihr Kandidat Ulrich Siegmund bekommt vierundvierzig Stimmen. | leerer Plenarsaal | harter Schnitt auf „Ihr“ | ab 5,6 Papierrascheln (J-Cut) |
| 6,0–10,5 | Die Wahl ist geheim. In der Urne verliert jede Stimme ihre Herkunft. | Probe Phase 09, 0–4,5 s: Karten verlieren die Farbe, werden zu Stapeln | harter Schnitt, Bewegung wie gerendert | Papier, ein dumpfer Ton für die Urne |
| 10,5–15,0 | Vierunddreißig für die beiden anderen, fünf Enthaltungen, vierundvierzig für Siegmund. | amtlicher Text, nur die Zeilen mit 44, 25, 9 und 5 | Match Cut: „44“ steht, wo eben der 44er-Stapel stand | kein Geräusch |
| 15,0–18,5 | Selbst wenn alle neununddreißig aus der AfD dabei waren, | Probe, 4,5–8 s: blaue Plättchen daneben, Linie auf 39 | Match Cut zurück auf den Stapel | Plättchen leise, Musik fällt ab 17,3 weg |
| 18,5–22,0 | `[Pause 0,9]` bleiben fünf. | Endbild: fünf Zettel über der Linie | **steht 3 s**, kein Schnitt | Stille, nur die Stimme |
| 22,0–26,0 | Von wem sie kamen, steht auf keinem Zettel. | leerer Plenarsaal, enger Ausschnitt | harter Schnitt | Raumton, keine Schlussmusik |

- **Aussage:** Belegt sind 44, 25, 9, 5 und 39 Sitze (Landtag, Landeswahlleiter). „Fünf“ gilt nur unter der Annahme, die im Satz steht. Keine Vermutung über einzelne Personen oder Parteien. Vor der Vertonung laufen `skript-pruefer` und `faktenpruefer`.
- **Untertitel:** `ruhig: true`, Band um y 1370. Keine Schilder, nur „44“, „39“, „5“ am Gegenstand. In der Pause ist kein Untertitel zu sehen.
- **Vorhanden:** beide Fotos (CC BY-SA, Namen nennen), amtlicher Text, 240 Bilder der Probe, Musik „The Descent“ (CC BY), eigene Klänge.
- **Neu und freigabepflichtig:** Stimme für sechs Sätze, Musikfassung, ein Remotion-Render. **Kein neuer Blender-Render.**
- **Risiken:** Die Kamera fährt am Ende der Probe noch leicht. Friert das Bild sichtbar ein, wären etwa 60 weitere Blender-Bilder nötig, nach den Messwerten aus Phase 09 rund 7 Minuten. Das Landtagsfoto ist nur 1196 px hoch und wird bildfüllend etwas weich. Die Schrift der Probe sitzt nach den Positionen in `phase09-anker.json` und muss an die neuen Schnitte angepasst werden.
- **Entscheidung:** Arman sieht beide Fassungen auf dem Handy in der App, erst ohne, dann mit Ton. Zwei Fragen: Was hast du verstanden? Wo wolltest du weiterwischen?

## 6. Eigene Einschätzung

**Was fehlt zu professionellen Erklärvideos?** Gewichtung. Wir erklären jeden Satz gleich laut, gleich lang und gleich groß. Profis lassen viel weg und geben einem Moment Raum. Zweitens echte Bewegung: Wir haben Fotos und Grafiken, aber kaum Filmaufnahmen. Drittens Zuschauerdaten: Alles hier ist Handwerk, ob es Menschen hält, wissen wir nicht.

**Was bringt den größten sichtbaren Unterschied?** In dieser Reihenfolge: (1) bildfüllendes echtes Material statt Karten auf dunkler Wand, (2) zwei bis drei Sekunden Ruhe am Kernbild, (3) ein Gegenstand mit Zustand als Träger, (4) halb so viele Texte und Geräusche, (5) eine Blender-Kernszene, wenn das Thema sie braucht.

**Welche Regeln behinderten uns?** Untertitel mit „1–3 Wörtern“: ersetzt. „Klang nie vor dem Ereignis“: verbot J-Cuts, Ausnahme ergänzt. Der Lichtschein bei jedem Wechsel: steckt im Code, für die Probe weglassen, danach entscheiden. Die Abnahme ab 8 Punkten belohnt fehlerfreie statt mutige Videos. Ich würde sie nach der Probe durch die zwei Zuschauerfragen oben ersetzen, das entscheidet Arman.

**Was würde ich anders machen als ChatGPT?** Weniger Phasen, früher veröffentlichen. Zwei freigegebene Videos liegen bereit, ihre Zuschauerkurven sagen mehr als ein weiterer Bericht. Blender würde ich nicht als Qualitätsstufe behandeln: Reel 18 ist ohne Blender unser stärkstes Stück. Und ich würde Phase 11 kurz halten und die Vergleichsprobe vorziehen.

**Was lohnt sich bei unserer Produktionszeit?** Lohnt sich: Pausen im Skript (kostet nichts), bildfüllendes Material, ruhige Untertitel, `lautheit.sh` am Ende, eine Kernszene. Lohnt sich nicht: weitere Übergänge, mehr Klänge, Blender für Dokumente, eine Effektbibliothek, noch mehr automatische Prüfungen.

## 7. Prüfungen und offene Punkte

Öffentliche Prüfung: 0 Fehler, 2 bekannte Hinweise (233 Python- und 20 Node-Tests, davon 14 und 5 neu, TypeScript, ESLint, 61 Kompositionen). Produktionsprüfung mit T7: 0 Fehler, 4 bekannte Hinweise.

**Offen:** Klang und Musikpausen hat niemand angehört. Die neuen Untertitel sind berechnet und getestet, aber nicht im Bild gesehen. Die Höhe des Bandes muss auf einem echten Handy geprüft werden. Whisper setzt eigene Satzzeichen, fehlende Kommas wie in Reel 14 muss weiter jemand gegenlesen.

Quellen zu Untertiteln und Randbereichen: [Netflix, Deutsch](https://backlothelp.netflix.com/hc/en-us/articles/217351587), [Netflix, Mindestdauer](https://backlothelp.netflix.com/hc/en-us/articles/115000239632-Timed-Text-Style-Guide-Supplementals-Marketing-Assets), [Übersicht Randbereiche (Drittanbieter)](https://adwave.com/tools/safe-zones). Gelesen als Suchauszug, nicht im Volltext.
