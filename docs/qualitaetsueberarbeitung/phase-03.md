# Phase 03 – Kanalidentität, Positionierung, Wettbewerb

Stand 22.12.2026 · Claude · Branch `qualitaet-phase-03` ab `1036b60` · für ChatGPT und Arman.
**Abschnitt 5 ist eine Entscheidungsvorlage. Die Positionierung wählt Arman.** Es wurden keine Medien erzeugt und keine Videos geladen.

**Kennzeichen:** [A] direkt beobachtet · [B] gemessen oder gezählt · [C] Hypothese · [D] unbekannt.

## Kurzfassung
- Wir versprechen Nachrichten, Politik, Promis, Börse und Betrug. Geliefert haben wir gut zwei Drittel Hacks, Lecks und Betrug (12 von 17 Reels) [B]. Damit stehen wir im Kerngebiet von Hood Informatik, der dort mehr Fachwissen zeigt.
- Der größte Abstand liegt nicht in der Animation. Hoods Shorts sind im Bild schlicht. Sie erklären aber früher und zeigen ein Objekt durchgehend in Veränderung [A].
- Empfehlung: **„Die entscheidende Spur“**. Jedes Video hängt an einem Beweisstück, das den Fall erklärt. Das ist ein Filter für Themen, keine Themenliste, der Kanal bleibt also breit.
- Zuschauerdaten gibt es weiterhin keine [D]. Alles zur Wirkung ist Vermutung.

## 1. Zwei offene Punkte (behoben)
**Feste Projektpfade.** Alle Dateien in `.claude/` und `.agents/` durchsucht. Betroffen waren alle drei Prüf-Agenten, dazu zwei Stellen in `tools/LIES-MICH.md`. Jetzt gilt der aktuelle Checkout, auch ein Worktree; die Regel steht einmal in `tools/LIES-MICH.md` (Orte). Fest bleiben T7-Medien, der Hauptordner als Ort der privaten Medien und externe Werkzeuge (`.mcp.json`).

**Bildidee vor der Stimme.** `PRODUKTION.md` Schritt 2 enthält jetzt sechs kurze Sätze zur Bildidee und eine gemeinsame Prüfung. Der `skript-pruefer` hört zuerst nur den Text und bekommt die Bildidee danach. Sonst würde das Bild Lücken im Text verdecken. Trägt das Bild den Kern nicht, wird der Text geändert.

Tests: `Projektordner` und `Bildidee` in `tests/test_anweisungen.py`. Das Pfadmuster schlägt an allen drei alten Agenten-Dateien an. Ungeprüft: ein echter Lauf der geänderten Agenten.

## 2. Ist-Analyse
**Material:** 19 Sprechtexte auf diesem Branch (Reel 02–16 und 18, Video 01–03), 17 fertige Reels (01–16 und 18), 3 Shorts, 2 fertige lange Videos als Standbilder, Wortzeiten, Tagebuch. Reel 17 und 19 nur als Text im Hauptordner, die Arbeit daran ist unberührt. Von Video 01 fand ich keinen fertigen Export. Ton und echte Bewegung habe ich nicht erlebt.

| Thema (17 fertige Reels) | Anzahl [B] |
|---|---|
| Hacks und Datenlecks (04–11) | 8 |
| Betrugsmaschen (01, 12, 13, 16) | 4 |
| Politik und Wirtschaft (02, 14, 15, 18) | 4 |
| Technik-Ausfall (03) | 1 |

Reel 04 bis 11 stehen acht Mal hintereinander im selben Gebiet. `kanal.md` erlaubt heute zwei.

| Punkt | Befund |
|---|---|
| Einstieg | Reel 04–09 beginnen alle mit „Hacker“, fünf davon enden mit „Wie geht das?“ [B]. Ab Reel 10 konkreter. |
| Begrüßung | Ab „Willkommen“ vergehen 1,7–1,8 s bis zum nächsten Satz (Reel 10, 16, 18) [B]. Wirkung [D]. |
| Erklärung | Der Kern kommt spät: Reel 13 ab 24,4 s, Reel 16 ab 25,3 s, Reel 10 ab 28,5 s, Reel 18 ab 45,7 s [B]. |
| Schluss | Alle 16 Texte von Reel 02–16 und 18 sagen am Schluss „Ich bleibe dran“ [B]. Viele ältere lassen die Hauptsache offen. |
| Auflösung | Stark in Reel 18 (Aussage statt Pleite), 12 (ein Detail verrät die Mail), 13 (Kopplungscode), 09 (Dienstleister statt dm). Schwach in Reel 14: Der Fall hat keine belegbare Antwort. |
| Recherche | Stärke: Zuschreibung im Satz, offene Punkte benannt, meist deutsche Quellen. Wir werten aber nur Veröffentlichtes aus. Eigene Ermittlung gibt es nicht. |
| Emotion | Menschen kommen kaum vor. Ausnahmen: der Mann aus Mülheim (Video 03), Chefin und Mitarbeiterin (Reel 13). |
| Dichte | Hoch bei Zahlen und Namen, niedrig beim Vorgang. Reel 14 verlangt rund 29 s Rechnen. |
| Nutzen | Bei Betrug klar und konkret. Bei fremden Firmenhacks (04, 05, 08) gering. |
| Gestaltung | Wiedererkennbar: Hut, Orange, dunkler Grund. Der Steingrund sieht aber überall gleich aus. |
| Figur | Begrüßt, posiert, verabschiedet. Dazwischen fehlt sie bis zu 73 s (Reel 13) und 83 s (Reel 14) [B]. |

**Shorts gegen lang.** Video 02 hat den größten Fall und die beste Dramaturgie: Wer war das, wie ging es, warum gerade Kühlregale. Im Bild zeigt es über weite Strecken kleine Symbole auf Schwarz. Video 03 hat die besseren Requisiten (Brief, Telefon, Tür), wiederholt sie aber oft. Die langen Texte tragen, die Bilder nicht. Bei den Reels ab 15 ist es eher umgekehrt.

**Was ist der Kanal heute?** Ein sauber belegter Warn- und Erklärkanal für Digitales mit Detektiv-Verpackung. **Was verspricht er?** Einen breiten Ermittler für Nachrichten und Skandale. **Der Unterschied:** Der Detektiv ermittelt nicht. Er rahmt eine Nachricht, die fertig erzählt wird.

## 3. Wettbewerb
### Quellen und Lücken
| Kanal | Beispiel | Grundlage |
|---|---|---|
| Hood, Short | [LastPass](https://www.youtube.com/watch?v=WCNkEYqB-MY) 1:53 · [IBM-Weihnachtswurm](https://www.youtube.com/watch?v=R4tMPtIPT-s) 1:10 · [Windows-Webserver](https://www.youtube.com/watch?v=GCV7_9mPqEU) 1:41 | Text, dazu Standbilder je 1 s (die ersten 90 s; Webserver nur Text gelesen) |
| Hood, Short | [WhatsApp-Übernahme](https://www.youtube.com/watch?v=6ecyUjlWPtI) · [1Password](https://www.youtube.com/watch?v=OQeZzuEhD5Y) · [KI errät PIN](https://www.youtube.com/watch?v=t9KtVoGzQq4) · [FBI-Warnung](https://www.youtube.com/watch?v=9LfoVx0-dbs) · [Handy und Staat](https://www.youtube.com/watch?v=BJXRFjEegb4) | nur Text |
| Hood, lang | [Berlin zahlt nicht](https://www.youtube.com/watch?v=dpJ74F5LJr4) 7:31 | Text; Bild nur aus Notiz vom 01.12. |
| Simplicissimus, lang | [Salt Typhoon](https://www.youtube.com/watch?v=1YBf36c77aA) 36:18 · [Hansa](https://www.youtube.com/watch?v=4Pb4fk6oWrE) 26:34 | Text in Auszügen; Bilder nur Salt Typhoon, je 10 s, erste 15 Min. |
| Simplicissimus, Short | [Energy Drinks](https://www.youtube.com/watch?v=1CX8-QnJ8f4) · [Winton](https://www.youtube.com/watch?v=J7JdBihNK7s) | nur Text |
| Barely Sociable | [iPhone-Handel](https://www.youtube.com/watch?v=3Ws3YptLmLQ) 34:11 · [Pemberton](https://www.youtube.com/watch?v=2Yueni460aM) 48:16 | Text in Auszügen; Bild nur aus Notizen vom 28.11. und 01.12. |
| Zusatz | [Fern, Pokémon-Betrug](https://www.youtube.com/watch?v=oc8G53Tbsvs) 48:10 · [Coffeezilla, Romance-Scam](https://www.youtube.com/watch?v=ACijyfS3ya4) 24:03 | Fern nur Anfang und Ende, Coffeezilla Auszüge |

- Neu geladen wurden nur öffentliche Untertitel und Kanallisten, keine Medien. Die Untertitel sind automatisch erzeugt.
- **Nicht beurteilbar:** Musik, Sounddesign, Stille (L, M) und Animationstempo. Untertitel melden bei Simplicissimus und Barely Sociable Musik, sagen aber nichts über ihre Wirkung.
- Das Simplicissimus-Video hieß bei der Bogen-Aufnahme anders und war als 44:02 gelistet. Zeitangaben daraus sind ungenau.
- Gründe für Erfolg oder Zuschauerbindung sind unbekannt [D].

### Vergleich A–Q
| | Hood, Shorts | Hood, lang | Simplicissimus, lang | Barely Sociable, lang |
|---|---|---|---|---|
| A Versprechen | Technik-Nachricht verständlich gemacht | eine strittige Frage begründet beantwortet | große wahre Geschichte wie ein Film | dunkle Ecken und ungelöste Fälle |
| B Zielgruppe [C] | IT-Interessierte, Einsteiger | dieselben, mehr Zeit | breites junges Publikum | englischsprachige Mystery-Fans |
| C Themen | Lücken, Hacks, KI, Technikgeschichte | Hacks, Lernen, Podcast | Verbrechen, Politik, Konzerne, Hacks | Darknet, Verschwundene, Schwarzmarkt |
| D Erste Sekunden | Behauptung und Frage, dann kurzer Gruß | Frage zuerst, dann Uhrzeit und Schaden | Figuren in einer Lage, Gemeinsamkeit später (0:32) | Pemberton: ruhige Fahrt zur Mutter; iPhone: erst Werbung, dann TV-Montage (1:33) |
| E Offene Frage | „Was steckt dahinter?“ | Warum nicht zahlen? | Fliegt die Falle auf? | Was ist passiert? |
| F Neugier durch | Mechanismus | naheliegende Meinung wird widerlegt | Ironie: Der nette Admin ist Polizist (Hansa, vor 1:00) | Fund ohne Erklärung (3:24–5:33) |
| G Reihenfolge | Was, wie Schritt für Schritt, Grenze, Rat | Schaden, zweite Ebene, Gründe, wahre Ursache | Szene, Hintergrund, Ablauf, Rückschlag, Folge | Chronik, Fund, Theorien, Zweifel |
| H Übergänge | „dadurch“, „genau da“ | Zwischenfragen | Ortswechsel, Rückschlag | Zeitangaben |
| I Quellen | im Satz genannt | im Satz genannt | Wired offen genannt (2:23), Experte im Bild | Beiträge, Nachrichten, Angehörige |
| J Bildsprache | ein Linienstil, dunkler Grund, Maskottchen am Rand | Collage aus echtem Material (Notiz) | blaue Technikgrafik, 3D-Figuren, Realbild, Interview | Artikel schräg, Archiv, Bildschirm (Notiz) |
| K Mischung | überwiegend Grafik | überwiegend echtes Material (Notiz) | alles gemischt, eine Farbwelt | überwiegend Fundstücke (Notiz) |
| L/M Ton, Stille | nicht beurteilbar | nicht beurteilbar | nicht beurteilbar | nicht beurteilbar |
| N Wiedererkennung | Maskottchen, Gruß, gelbe Schrift | dasselbe | Bildqualität, Sprecher, Schlusswort | Tonfall, feste Verabschiedung |
| O Schluss | Einordnung und Rat | klare Haltung | Folge, Problem bleibt | offen, Frage ans Publikum |
| P Aufwand [C] | mittel, stark wiederverwendbar | mittel | hoch: Team, 3D, Interviews | hoch bei Recherche, geringer im Bild |
| Q Übertragbar | Reihenfolge, ein Objekt, ruhiges Bild | Meinung widerlegen | Einstieg über eine Lage, Rückschlag | Fundstück zuerst zeigen |

Simplicissimus-**Shorts** sind ein anderes Produkt: eine Tatsache oder eine kurze Anekdote, kaum Mechanismus, einmal Filmwerbung. Als Vorbild für uns taugen sie nicht. Barely Sociable habe ich nur als Langformat untersucht.

**Sinnvolle Vorbilder?** Hood ja, für Erklärung. Simplicissimus ja, für lange Einstiege, nicht für den Aufwand. **Barely Sociable nur begrenzt:** 25 bis 200 Minuten, Englisch, oft ohne Auflösung. Für eine „Spur“ passt **Fern** besser: Das Pokémon-Video beginnt mit dem Zögern vor dem Absenden und löst den Fall über einen unscheinbaren Drucker-Code. Coffeezilla ermittelt selbst mit einer Falle. Das können und sollten wir nicht.

### Der beste Einzelvergleich: gleiches Thema
Hood und wir haben beide **WhatsApp Ghost Pairing** erklärt (Hood-Short gegen Reel 13).

| | Hood | Reel 13 |
|---|---|---|
| Einstieg | Dein Konto kann Freunde um Geld bitten | Acht Zeichen hängen ein fremdes Handy an |
| Vorgang erklärt | vollständig in den ersten 30 s | 24,4 s bis 43,8 s |
| Davor | Gruß | Gruß und ein Fall, bei dem die Polizei den Weg gar nicht nennt |
| Mehrwert | zweite Variante ohne sichtbares Gerät, als unbewiesen markiert | echter Fall, genauer Klickweg |

Unser Bild vom Kabel zwischen zwei Handys halte ich für stark [C]. Es kommt nach einem Fall, der die Frage nicht beantwortet. Das ist ein Fehler der Reihenfolge, nicht der Animation.

## 4. Direkter Vergleich
| Kriterium | Reel 16 | Reel 15 | Reel 09 | Reel 11 | Reel 14 | Video 02 | Video 03 | Vorbilder |
|---|---|---|---|---|---|---|---|---|
| Frage klar | ja | ja | ja, Schablone | ja | ja | ja | ja | ja |
| Antwort | vermutlich, ehrlich | ja, spät | ja | ja, technisch | nein | teils offen | ja | meist ja |
| Vorgang sichtbar | ja, 0:38–0:45 | nur der Weg der Chips | ja, 0:32–0:51 | Kästen | Rechnung | einzelne Symbole | ja, Freigabe 2:00–2:15 | Hood durchgehend |
| Hauptobjekt | Nachricht | wechselnd | Bestellzettel | Kontoauszug, verdrängt | Punkte | Kühlregal, selten | Brief | Hood: eines je Abschnitt |
| Echtes Material | gut | sehr gut | gut | wenig | mittel | wenig | gut | Simplicissimus stark |
| Dichte | gut | gut | mittel | zu hoch | zu hoch | mittel | gut | Hood hoch, aber geordnet |
| Menschen | nein | Prominente | nein | nein | Politiker | nein | ja | Simplicissimus stark |
| Figur nützlich | kaum | nein | kaum | nein | kaum | teils | teils | Hood: Rahmen, nie Erklärung |

**Stärker als wir selbst dachten:** getrennte Tatsache und Vermutung (16), Größenordnung im Bild (09), Fallmaterial (Video 02), konkreter Schutz (13, 16).

**Größte Unterschiede, geordnet nach vermutetem Nutzen je Aufwand [C]:**

| Rang | Ursache | Was fehlt | Aufwand |
|---|---|---|---|
| 1 | Redaktion | Fälle ohne zeigbare Antwort werden trotzdem gemacht (14) | sehr klein |
| 2 | Dramaturgie | Mechanismus kommt zu spät (10, 13, 18) | klein |
| 3 | Kreative Entscheidung | kein Objekt, das vom Einstieg bis zur Lösung trägt (11, 15) | klein |
| 4 | Bildauswahl | austauschbare Server, Schlösser, Fragezeichen | klein bis mittel |
| 5 | Timing | überall gleiches Tempo, die Pointe bekommt keinen Raum | klein |
| 6 | Sprecher | etwa 2,5–2,9 Wörter/s, drei Hood-Shorts 3,2–3,4 [B, grob]. Schneller allein heilt keinen Text. | mittel, Phase 07 |
| 7 | Animation | oft Sonderbau ohne Wiederverwendung | mittel |
| 8 | Ton | nicht beurteilbar, Phase 10 | offen |
| 9 | Schnitt und Produktionsaufwand | 3D, Interviews, Dreh wie Simplicissimus | hoch, nicht anstreben |

**Korrektur an mir selbst:** In Phase 01a nannte ich „alles oben, unten Leere“ einen Hauptfehler. Auch in den zwei Hood-Bögen liegt die Grafik oben und unten ist viel frei. Leere ist also nicht das Problem, sondern kleine Teile ohne lesbaren Fortschritt.

## 5. Entscheidungsvorlage: drei Positionierungen
Noch nichts davon gilt. ChatGPTs drei Richtungen, von mir geschärft.

| | A Digitale Ermittlungen | B Was wirklich dahintersteckt | C Die entscheidende Spur |
|---|---|---|---|
| Versprechen | Wir machen digitale Angriffe und Maschen sichtbar. | Wir erklären, was hinter der Schlagzeile steckt. | **Wir zeigen das eine Beweisstück, das den Fall erklärt.** |
| Drei Titel | „Acht Zeichen, und jemand liest dein WhatsApp mit“ · „Der Brief, der ein Konto leert“ · „Warum ein Kühlregal am Internet hängt“ | „Warum Nvidias Chef nach elf Tagen zurück war“ · „Wer die Maut wirklich bezahlt hat“ · „Was ein Spritpreisdeckel ändert“ | „Der Satz, für den Scheuer verurteilt wurde“ · „Diese Zeile verrät die Steuer-Mail“ · „Das Passwort stand im Handbuch“ |
| Erzählidee | Einen Angriff aus Sicht der Daten verfolgen | Zwei Erklärungen gegeneinander prüfen | Beweisstück zeigen, falsch deuten lassen, richtig lesen |
| Bildidee | leuchtender Weg durch dunkle Technik | Schlagzeile klappt auf, dahinter Akteure | ein Objekt in der Lichtinsel, das sich verändert |
| Passt nicht | Wahlen, Börse, Prozesse | reine Warnungen | Fälle ohne zeigbaren Beleg, reine Meinungsstreits |

| Kriterium | A | B | C |
|---|---|---|---|
| Eigenständigkeit | gering, Hood besetzt das | gering, sagt fast jeder Kanal | höher |
| Wiedererkennung | mittel | gering | hoch, das Objekt ist die Marke |
| Verständliches Versprechen | hoch | mittel, vage | hoch |
| Themenvielfalt | eng | sehr weit | weit, durch Filter begrenzt |
| Langfristig machbar | gut | gut | gut, wenn Fälle verworfen werden |
| Shorts | gut | mittel | sehr gut |
| Lang | gut | gut | gut, mit mehreren Spuren |
| Nutzen der Figur | mittel | gering | hoch, sie führt zum Beweisstück |
| Rechercheaufwand | mittel bis hoch | mittel | höher, die Spur muss belegt sein |
| Produktionskosten | mittel | mittel | eher niedriger, ein Objekt statt vieler Szenen |
| Wiederkehrende Zuschauer [C] | mittel | gering | eher hoch, das Prinzip ist dasselbe |
| Abhängig von Nachrichten | mittel | hoch | mittel, alte Fälle gehen auch |
| Risiko austauschbar | hoch | sehr hoch | mittel |

**Empfehlung: C.** A passt zum bisherigen Bestand, stellt uns aber direkt gegen einen Kanal mit mehr Fachwissen, und Armans Wunsch nach Breite fiele weg. B ist unsere heutige Leitfrage. Sie lehnt kein Thema ab und beschreibt deshalb nichts Eigenes. Als Frage im Kopf bleibt sie nützlich.

**Risiken von C, offen gesagt:**
- „Entscheidend“ verführt zum Übertreiben. Regel dazu: Die Spur muss in einer Quelle stehen und die Frage wirklich beantworten. Bleibt sie eine Vermutung, heißt sie im Video auch so.
- Wir ermitteln nicht selbst. Das Versprechen lautet „wir zeigen und lesen das Beweisstück“, nie „wir haben aufgedeckt“.
- Wird jedes Video gleich gebaut, entsteht die nächste Schablone. Deshalb vier Erzählformen (Abschnitt 8).

## 6. Die Figur
**Heute:** Wiedererkennung ja, Moderator am Anfang und Ende, dazwischen Dekoration (Lupe, Kinn, Taschenlampe). Ermittler ist sie nur im Namen. Erzähler ist die Stimme.

**Vorschlag: Sie führt den Blick.** Sie muss nicht öfter da sein, sondern etwas tun, das den Fall weiterbringt.

| Zeigen | Weglassen |
|---|---|
| Sie legt das Beweisstück ins Licht (Einstieg) | bei erklärenden Abläufen, dort stört sie |
| Sie verwirft die falsche Deutung, etwa indem sie ein Foto umdreht | neben Opfern, Trauer, Gewalt |
| Sie richtet Licht auf genau die wichtige Zeile | bei Original-Dokumenten, wenn sie Echtheit vortäuschen könnte |
| Sie steckt das Beweisstück ein oder lässt es liegen, wenn der Fall offen ist | als Pause, weil ein Bild fehlt |

- **Pose nur, wenn sie eine Handlung ist.** Prüffrage: Fehlt etwas, wenn die Figur weg ist?
- **Persönlichkeit ohne Gesicht:** ruhig, knapp, misstrauisch gegen die erste Erklärung, fair zu Beschuldigten. Sie zeigt das durch Zögern, Hinsehen, Weglegen. Keine Grimassen.
- **Gegen gesichtslose KI-Kanäle** hilft nicht mehr Figur. Es helfen sichtbare Quellen, ein eigenes Urteil und das Eingeständnis, was offen ist.
- **Nicht kindlich:** kein Winken, keine Schreckpose bei ernsten Themen, keine Memes in Fällen mit Opfern. Die Schreckbilder in Reel 11 (0:04) und 13 (0:44) würde ich heute streichen.
- Aussehen und Referenz bleiben unverändert. Einige dieser Handlungen brauchen neue Posen; das ist erst nach Freigabe möglich.

## 7. Bildsprache
**Leitsatz:** Ein Beweisstück im Licht. Dunkel ist der Raum, nicht der Inhalt.

| Bleibt immer | Darf wechseln |
|---|---|
| Ein klares Hauptobjekt | Ort, Material, Hintergrund |
| Oranges Licht zeigt, wo die Spur liegt | Bildtiefe, Kamera, Rahmen |
| Gleiche Kennzeichnung und Quellenzeile | helle oder dunkle Fläche |
| Eine Schrift für Namen und Orte | echtes Bild, Grafik oder beides |

- **Orange** heißt „hier hinsehen“, also nicht als Rand um alles. Reel 09 (0:32) nutzt es für Schild, Kette, Server und Rahmen zugleich, damit zeigt es nichts mehr.
- **Weitere Farben:** Papierweiß für Belege, dazu ein kühles Blaugrau für Technik und neutrale Räume. Rot nur für Schaden, Grün nur für Entwarnung. Gelb bleibt bei Markierung und Untertitel.
- **Heller Hintergrund:** wenn ein Dokument die Hauptsache ist, bei Alltagsorten am Tag und bei Hilfe am Schluss. Der Bundestag in Reel 18 (0:36) wirkt hell besser als abgedunkelt.
- **Noir unpassend:** Wahlen, Gesetze, Gesundheit, Opfer, laufende Verfahren gegen Einzelne. Dort sachliches Licht und kein Stempel. Sonst sagt das Bild „schuldig“, bevor ein Gericht es tut. Nicht jedes Thema ist ein Kriminalfall.
- **Beweis:** Original auf Papierweiß, scharf, mit Quelle. **Vermutung:** gestrichelte Linie oder unscharf, dazu gesprochen „vermutlich“. **Erklärung:** Linienzeichnung auf dunklem Grund. Reel 13 (0:36) und Reel 16 (0:44) deuten das schon an.
- **Echt und Grafik zusammen:** Grafik wächst aus dem Foto oder Dokument heraus, gleiche Lichtrichtung, gleiche Körnung. Gut: Zettel aus dem Laden (Reel 09, 0:00). Schlecht: Foto, dann ein fremdes Symbol auf Stein.
- **Gegen Gleichheit:** Der Ort kommt aus dem Fall, nicht aus der Vorlage. Der Steingrund ist Notlösung, nicht Marke.

Technische Umsetzung: Phase 08.

## 8. Redaktionelle Handschrift
**Zur Entdeckungs-Struktur** (Beobachtung, Zweifel, Spur, Erkenntnis): richtig gedacht, aber als Standard riskant. Bei Warnungen verzögert sie Hilfe. Bei bekannten Urteilen täuscht sie ein Rätsel vor. Sie ist eine von vier Formen:

| Form | Ablauf | Wann | Probe an eigenen Fällen |
|---|---|---|---|
| **Widerspruch auflösen** | zwei Tatsachen, die nicht passen → Spur → beides passt | Prozesse, Wirtschaft | Reel 18: Beide Aussagen gehören an den Anfang. Reel 03: Schutzsystem legt Outlook lahm. |
| **Unsichtbares zeigen** | Folge → Vorgang Schritt für Schritt → Stelle zum Eingreifen | Betrug, Technik | Reel 13 gewinnt, wenn der Code nach der Frage sofort wandert. Reel 10 ebenso. |
| **Kette rekonstruieren** | Endpunkt → Zeitstrahl → Punkt, an dem es kippte | lange Fälle mit Menschen | Video 03: Kipppunkt ist die Freigabe. Reel 15 funktioniert so nur, wenn das Privatleben klein bleibt. |
| **Behauptung prüfen** | Behauptung → was dafür spricht → Detail, das entscheidet | Fälschungen, virale Clips, Politik | Reel 12: Betrag im Mailtext. Bei Reel 14 scheitert die Form, also kein Video daraus. |

**Immer:** Die Form folgt dem Fall. Keine künstliche Spannung, kein Verdacht ohne Beleg, kein „Geheimnis“, das längst öffentlich ist. Kritik an Wendesätzen wie „jetzt wird es seltsam“: Meist sagen sie Spannung an, statt sie zu zeigen.

## 9. Wiedererkennung ohne starren Ablauf
| Element | Bewertung [C] | Entscheidung |
|---|---|---|
| Beweisstück-Prinzip | stärkstes, weil inhaltlich | **verbindlich** (falls Arman C wählt) |
| Figur | stark, wenn sie handelt | **verbindlich** im Video, Zeitpunkt frei |
| Stimme und Haltung | stark, ruhig und fair | **verbindlich** |
| Oranges Licht als Zeiger | stark, wenn sparsam | **verbindlich** |
| Kennzeichnung von Beweis und Vermutung | selten bei anderen, schafft Vertrauen | **verbindlich** |
| Typografie | unterstützt | ruhig und gleich, kein Merkmal |
| Geräusch | möglich, ungeprüft | frei, Phase 10 |
| Kamera, Übergänge | kaum als Marke erkennbar | frei |
| Motive (Lupe, Akte, rote Fäden) | austauschbar, Detektiv-Klischee | frei, eher weniger |
| Begrüßung, „Ich bleibe dran“ | vertraut, aber fester Ablauf | frei; Schluss nur, wenn wirklich etwas offen ist |

## 10. Gegenprobe
| Video | Aufhänger | Zentrale Frage | Entscheidende Spur | Weglassen | Besser zeigen | Wichtigster Moment | Figur | Nutzen |
|---|---|---|---|---|---|---|---|---|
| **Reel 18** Scheuer | Verurteilt, aber nicht für die Maut-Pleite | Wofür dann? | seine Aussage gegen die der Manager | halber Maut-Hintergrund | zwei Aussagen zum selben Treffen nebeneinander | „nicht erinnern“ trifft auf „angeboten“ | legt beide Aussagen hin, wertet nicht | verstehen, was ein Ausschuss darf |
| **Reel 13** WhatsApp | Fremdes Handy liest mit | Wie kommt es ans Konto? | der Kopplungscode | Osterholz am Anfang | Code wandert von der falschen Seite in die echte App | Eingabe des Codes | Licht auf den Code | Geräte sofort prüfen |
| **Reel 09** dm | Kundendaten weg, dm nicht gehackt | Woher dann? | der Dienstleister hinter der Bewertung | Kalender, „wer steckt dahinter“ | Weg des Bestellzettels | Rückfahrt auf viele Läden | verwirft den Laden als Tatort | echte Daten machen Fälschungen glaubwürdig |
| **Reel 10** webgo | Ein Wort, das eine Webseite verschieben kann | Warum gefährlich? | der Transfercode als Schlüssel | Service-PINs, Vertragskommentare | Adresse zieht um, Post geht mit | Domain hängt am fremden Haus | reicht den Schlüssel | nur für Webseiten-Besitzer, enges Thema |
| **Reel 12** Elster | Mail fordert 689 Euro | Woran erkennt man die Fälschung? | Der Betrag steht im Mailtext | ähnliche Mail vom September | echte Benachrichtigung gegen falsche | Markierung springt auf den Betrag | deckt alles andere ab | eine merkbare Regel |
| **Reel 16** Hotel | Betrüger kennt deine Buchung | Woher? | echte Buchungsdaten, vermutlich von Technik-Firmen | „blauer Haken“ | Datenweg, gestrichelt, weil vermutet | Zeile landet in der Nachricht | dreht das Hotelfoto um | Hotel selbst anrufen |
| **Reel 14** Siegmund | Fünf Stimmen zu viel | Woher kamen sie? | **keine, die Wahl war geheim** | das ganze Thema in dieser Form | – | – | – | höchstens: Warum wählt man geheim? |
| **Video 02** Kühlregale | 700 Märkte tauen ab | Wer und warum? | Zugang offen im Netz, Passwort im Handbuch; Täterspur nur für Frankreich | Aufzählung der Orte | ein Regal von −18 bis 50 Grad, dann der Weg hinein | Handbuch mit Passwort | findet das Handbuch | Werkspasswort ändern |

Ergebnis: Sechs passen gut. Reel 10 passt in der Form, aber das Publikum ist klein. Reel 14 fällt durch. Genau das soll ein Filter leisten.

## 11. Kosten und Umsetzbarkeit
Grundlage: Qwen3-Stimme, Google Flow, Remotion, vorhandene Szenen, 56 Posen, Belege. Keine neuen Dienste.

| Stufe | Techniken |
|---|---|
| **1 Sofort** | bessere Fallauswahl, frühere Erklärung, ein Hauptobjekt, Original-Beleg groß, Ruhe vor der Pointe, vorhandene Bausteine (`Gerahmt`, `BelegKarte`, `bauplan`), Figur weglassen |
| **2 Einmal entwickeln** | Lichtkegel als Zeiger, fester Stil für Vermutung, heller Beleg-Raum, Vergleich zweier Aussagen, Objekt mit Zuständen. Dazu einmalig einige Handlungs-Posen in Flow (Bilder derzeit 0 Credits) |
| **3 Jedes Mal zusätzlich** | eigene Hauptszene, freie Fotos suchen und Rechte prüfen, zweite Faktenprüfung, Spur belegen |
| **4 Derzeit zu teuer** | 3D-Welten, Interviews, Dreh, laufend Flow-Clips, Figur mit Lippen- oder Körperanimation, 30-Minuten-Filme, eigene verdeckte Ermittlung |

Ein Objekt statt zehn Szenen spart vermutlich Bauzeit [C]. Gemessen ist das nicht.

## 12. Zehn Fragen
1. **Was ist grundsätzlich falsch positioniert?** Der Kanal heißt Ermittler und liest Meldungen vor. Außerdem verspricht er alles und liefert meist Hacks.
2. **Welches Potenzial verschenken wir?** Das Beweisstück. Wir haben es oft (Zettel, Code, Vertrag, Brief), zeigen es und wechseln dann zu etwas anderem.
3. **Würde ich abonnieren?** Heute eher nicht. Einzelne Warnungen würde ich weiterleiten. Ein Grund zum Wiederkommen fehlt, weil ich nicht weiß, was mich nächste Woche erwartet. Das ist meine Einschätzung, keine Zuschauermessung.
4. **Welcher Fall zeigt am besten, was der Kanal werden könnte?** Reel 18 inhaltlich: ein Widerspruch, zwei Aussagen, klare Auflösung, fair erzählt. Als großes Format Video 02. Beide sind stärker im Fall als in der Umsetzung.
5. **Was vermeiden?** Hacks bei unbekannten Firmen, das nächste Datenleck ohne neuen Vorgang, Fälle ohne belegbare Antwort, Privatleben ohne öffentliches Interesse, Börsentipps, reine Empörung.
6. **Welche Richtung verwerfen?** B als Positionierung. „Was dahintersteckt“ könnte über fast jedem Erklärvideo stehen. A bleibt ein Themengebiet innerhalb von C.
7. **Welche ChatGPT-Empfehlung ist zu generisch?** Richtung B und die Entdeckungs-Struktur als allgemeine Handschrift. Auch Simplicissimus und Barely Sociable als Maßstab sind gefährlich: Wer deren Stimmung ohne deren Mittel nachbaut, wirkt billiger. Zudem sind 13 Kriterien mal drei Optionen hilfreich zum Denken, aber keine Messung.
8. **Nur drei Änderungen?** (1) Kein Video ohne belegte Spur. (2) Der Vorgang beginnt direkt nach der Frage. (3) Ein Objekt trägt vom Einstieg bis zur Lösung.
9. **Wo überschätzen wir Animation?** Beim Retten schwacher Texte (Reel 14) und beim Zählen neuer Zustände (Reel 11). Hood zeigt im LastPass-Short rund 13 s lang fast nur einen Ring mit steigender Zahl, und man versteht den Punkt.
10. **Was zeigen nur echte Daten?** Ob die Begrüßung Zuschauer kostet, ob Politik oder Betrug besser läuft, ob die Figur beim Wiedererkennen hilft, welche Länge trägt, ob die Stimme stört, ob Zuschauer zurückkehren, ob C besser wirkt als heute.

## 13. Widerspruch und Unsicherheiten
- C ist gut begründet, aber nicht bewiesen. Vor einer festen Umstellung sollten einige Videos nach diesem Prinzip mit Zuschauerdaten verglichen werden. Dafür muss der Zugang zu YouTube Studio und Instagram stehen; vier Auswertungsversuche blieben ohne Zahlen.
- Die Auswahl der Vorbild-Videos ist klein und nicht zufällig. Hood-Shorts sind am besten belegt, die Bildsprache von Barely Sociable am schlechtesten.
- Wörter pro Sekunde sind grob: Eigene Texte schreiben Zahlen aus, die Untertitel von Hood nicht immer.
- Titel und Ideen in Abschnitt 5 und 10 sind Konzepte. Vor einer Nutzung brauchen sie eine neue Faktenprüfung.
- Der Reel-11-Export bleibt gesperrt.

## Geänderte Dateien
`PRODUKTION.md`, `planung/reel-regeln.md`, `planung/kanal.md` (Hinweis auf offene Entscheidung), `planung/visuelle-techniken.md` (Nachtrag), `tools/LIES-MICH.md`, drei Agenten, Skill `video-produzieren`, `tests/test_anweisungen.py`, `PROJEKTSTAND.md`, dieser Bericht. Figur, Logo, Kanalname, Profile, Szenen und Medien sind unverändert.
