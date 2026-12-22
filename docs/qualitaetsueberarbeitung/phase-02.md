# Phase 02 – Produktionssystem und kreative Entscheidungsfreiheit

22.12.2026 · Claude · Branch `qualitaet-phase-02`, Ausgangspunkt `1a6e2be`. Kein Merge, keine Medien erzeugt. **Die neuen Regeln sind noch an keinem neuen Video erprobt.** Alles zur Gestaltung ist eine begründete Annahme, keine gemessene Wirkung.

## 1. Kurzfassung
- Eine Regel, eine Fundstelle. Der regelmäßige Lesestoff sinkt je nach Aufgabe um 46 bis 81 %, insgesamt um 41 %.
- Verbindliches, Empfehlung und Hypothese sind getrennt. Die starren Vorgaben (Schlüsselwort, 3 Sekunden, 55–90 %, Begrüßungsplatz) sind weg.
- Ein K.-o.-Punkt sperrt die Abgabe bei jeder Note.
- Die erfundene Behördenakte in Reel 11 ist aus dem Code entfernt. **Der fertige Export zeigt sie noch** und bleibt gesperrt.
- Analyse und Wartung lösen keine Produktion mehr aus.

## 2. Aufwand vorher und nachher
Gemessen mit `wc -w` gegen `1a6e2be`. „Aktiv“ = alles außer `docs/` und `skripte/`.

| | Vorher | Nachher |
|---|---|---|
| Aktive Anweisungsdateien | 26 | 27 (neu: `tools/LIES-MICH.md`) |
| davon reine Nachschlagewerke | nicht getrennt | 3 (`visuelle-techniken`, `stil-register`, `video-ideen`) |
| Wörter aktiv | 20 831 | 12 348 (−41 %) |
| Wartung/Review (CLAUDE, AGENTS, PROJEKTSTAND) | 2 337 | 1 259 (−46 %) |
| Eine Szene gestalten | 9 941 | 1 850 (−81 %) |
| Ganzes Reel, ohne Nachschlagewerke | 13 397 | 5 104 (−62 %) |
| `video-kritiker` | 8 170 | 1 602 (−80 %) |

Die Lesemengen sind aus den Leseanweisungen zusammengezählt, nicht an echten Sitzungen gemessen. „Eine Szene“ und „Kritiker“ enthielten vorher auch `visuelle-techniken.md`, weil es dort Pflicht war. Beim Reel ist es auf beiden Seiten weggelassen; mit ihm wären es vorher 15 654.

**Verschoben statt gelöscht:** Befehle und technische Fallen (jetzt `tools/LIES-MICH.md`, abschnittsweise lesbar). **Archiviert:** drei alte Fassungen in `docs/archiv/`, mit Vermerk „nicht mehr gültig“. **Nicht gesunken:** die Zahl der Dateien und die Länge der Nachschlagewerke.

## 3. Was wirklich geladen wird
Der Arbeitsordner enthält nur Verweise auf den Hauptordner. Automatisch lädt Claude die globale und die Projekt-`CLAUDE.md`, die Beschreibungen der Skills und Agenten und das private Gedächtnis (rund 20 Einträge). Daraus folgt:
1. **Alle Änderungen hier wirken erst, wenn sie im Hauptordner ankommen.** Bis dahin arbeitet jede neue Sitzung nach den alten Regeln.
2. Im Gedächtnis stehen eigene Gestaltungsregeln, darunter „Regie ohne Grenzen“. Sie können den neuen widersprechen und liegen außerhalb des Repos. Nach der Integration abgleichen, vorher nicht, weil sonst alte Regeln und neues Gedächtnis nicht zusammenpassen.

## 4. Struktur
| Bereich | Maßgeblich |
|---|---|
| A Einstieg, Stand | `AGENTS.md`, `PROJEKTSTAND.md` (`CLAUDE.md` verweist nur) |
| B Identität | `planung/kanal.md`, `figur/MASTER.md` |
| C Ablauf · I Abnahme | `PRODUKTION.md`, `video-kritiker` |
| D Redaktion · E Skript | `planung/reel-regeln.md`, Abweichungen in `langvideo-regeln.md` |
| F Bild · G Ton und Untertitel | `planung/regie-system.md`, `planung/stimme.md` |
| H Technik | `tools/LIES-MICH.md` |
| J Zuschauer | `planung/kanal-lernen.md`, Skill `zuschauer-auswertung` |

## 5. Regeln im Einzelnen
Art: V = verbindlich, E = Empfehlung, H = Hypothese. „Orte“ = Dateien mit einer Fassung der Regel vorher (Stichwortsuche, daher ungefähr).

| Regel (alt) | Zweck, Herkunft | Orte | Nutzen belegt? | Schaden | Umgesetzt |
|---|---|---|---|---|---|
| Jedes Schlüsselwort animieren | gegen leere Bilder; Tutorial-Auswertung | 7 | nein | Wortillustration, viele Einzelteile (Reel 11, 14) | ersetzt: ein Gedanke trägt mehrere Sätze (E) |
| Nichts über 3 s, Zustand alle 2,5 s | gegen Stillstand; Messung an fremden Shorts | bis 11 | nein: Reel 11 und 14 erfüllten sie | Bewegung ohne Inhalt | Werkzeug fragt jetzt nach dem Grund (E), Wirkung H |
| Begrüßung direkt nach dem Hook | Marke | 6 | nein | unterbricht die Antwort (Reel 09, 15) | vier Formen (E), Noir-Identität V |
| 4 von 6 Merkmalen anders | gegen Schablonen | 1 | nein | verbietet gute Lösungen | Quote gestrichen, nur grundlose Wiederholung zählt |
| 55–90 % Breite, ganze Fläche | Armans Rückmeldung zu Reel 15/16 | 7 | teils: winzige Kästchen in Reel 06 waren schlecht | bestraft Menge, Detail, Pause | Rahmen nach Szenentyp (E) |
| „Ohne Grenzen“, alles eigens bauen | Ehrgeiz | 7 | teils, bei Höhepunkten | Zeit, uneinheitliche Technik | einfachste gute Lösung zuerst, 1–3 Eigenbauten (E) |
| Jeder Beleg muss vorkommen | Beleg in Video 03 vergessen | 1 Werkzeug | ja, gegen Vergessen | zwingt unpassende Belege hinein | bleibt FEHLER, außer mit schriftlichem Grund |
| Hook ab 8 Punkten | gegen Bauchgefühl | 5 | nur Form | Punktzahl gilt als Prognose | bleibt Pflicht, als Formprüfung benannt (V Form, H Wirkung) |
| Hook unter 7 s, konkrete Frage | Klarheit | 5 | plausibel | gering | bleibt V, eine Fundstelle |
| Kritiker ab 8/10 | Qualität | 7 | nein: Reel 11 bekam 8 | Note verdeckt Kernfehler | K.-o.-Liste vor der Note |
| Nachgestelltes kennzeichnen | Ehrlichkeit | 6, teils nur Caption | ja | – | V, im Bild, eigener Baustein, Test |
| Fakten im Sprechtext prüfen | Richtigkeit | 4 | ja, aber lückenhaft | Einblendungen ungeprüft (Reel 11) | zweiter Durchgang nur für Bilder |
| Deutsche Quellen, kaum zoomen, eine Markierung | Armans Rückmeldung | 8 | ja, wiederholt | gering | je eine Fundstelle |
| Figur nach Vorlage, nie menschlich | Marke | 5 | ja | – | V, nur `MASTER.md` beschreibt sie |
| Figur alle 25 s, 5–8 Darstellungsarten | Abwechslung | 2 | nein | Figur als Füllung | nur noch Rückfrage im Planprüfer |
| Held im ganzen Video | roter Faden | 3 | gut in Reel 09 | überstrapaziert in Reel 18 | höchstens 4 Momente, „keiner“ erlaubt |
| Autopilot | weniger Rückfragen | 5 | ja | startete auch bei Wartung | nur im Modus Videoproduktion |

## 6. Widersprüche
17 Gruppen gefunden, 15 im Repo gelöst.

| Widerspruch | Entscheidung |
|---|---|
| Autopilot an, aus, oder „Arman gibt frei“ | sechs Modi, `PROJEKTSTAND.md` geht vor |
| Schlüsselwörter animieren ↔ wenig Schrift, zwei Ebenen | ein Gedanke pro Bild |
| sieben verschiedene Standzeiten | keine Zielzahl mehr |
| ganze Fläche ↔ individuell rahmen | Szenentyp |
| kein Text ↔ Quellen, Bauchbinden, Stempel | kurze erlaubte Liste |
| Held überall ↔ höchstens 4 Auftritte | höchstens 4 |
| zwei Markierungen ↔ eine | eine |
| echte Bilder zuerst ↔ Flow-Bilder im Pflicht-Mix | Flow zuletzt, nie als Beleg |
| keine Gesichter ↔ echte Porträts | Figur nie menschlich, echte Porträts erlaubt |
| Kritiker 8 ↔ 7, 3 ↔ 2 Runden | Unterschied nur beim Eil-Reel |
| Figur alle 25 s ↔ gezielt; Memes regelmäßig ↔ seriös | gezielt |
| Kennzeichnung in der Caption ↔ im Bild | im Bild |
| Fotos nur Wikimedia ↔ drei Quellen | drei Quellen |
| immer anders ↔ Wiedererkennung | Bewährtes darf bleiben |
| jeder Beleg ↔ nur stützende | mit Grund weglassen |
| **offen:** Länge 7–10, 8–15 oder 10–15 Min. | 7–10 als Arbeitswert, ohne Daten nicht entscheidbar |
| **offen:** privates Gedächtnis ↔ neue Regeln | nach der Integration abgleichen |

## 7. Die zwei Commits aus `wochenrunde-2026-12-15`
Nicht integriert.
- **`f945afe`** (YouTube-Liste liest auch Shorts): reine Werkzeugverbesserung. Empfehlung: übernehmen.
- **`a13a037`** („Hood-Maßstab“): nicht als Ganzes übernehmen.
  - *Gut:* Mechanismus statt Ergebnis erklären, Fachwort sofort auflösen, echte Präzedenzfälle, Füllsätze erkennen. Die ersten beiden stehen sinngemäß schon in den neuen Regeln. Die Füllsatz-Erkennung passt zu Phase 06.
  - *Widerspricht Phase 02:* neuer Zustand alle 1,5 s, Bilder mindestens 70 % breit, Fotos höchstens 3 s.
  - *Falsch gerechnet:* Der Commit setzt 3,1 Wörter pro Sekunde an. Unsere Stimme misst rund 2,6 bis 2,95. Texte mit bis zu 290 Wörtern würden rund 100 s lang.

## 8. Belege und Nachgestelltes
**Reel 11, im Code korrigiert:**

| Zeit | Vorher | Jetzt |
|---|---|---|
| 0:56–0:59 | erfundene Akte „St.A. Heidelberg“ | Verivox → Strafanzeige → Staatsanwaltschaft, mit Quelle |
| 0:52–0:55 | erfundene „Suche in Datenbanken“, große „0“ | „Bislang keine“, Angabe des Unternehmens |
| 0:55 | „am 31. Oktober gestopft“ (unbelegt) | „laut Verivox inzwischen geschlossen“ |
| mehrere | Konto, Bankmaske, Formular ohne Marke | „BEISPIEL“ |
| Phishing | Warnmail ohne Marke | „NACHGESTELLT“ |

Neuer Baustein `kennzeichnung.tsx`. Chat, Terminal und Fallakte tragen ihre Marke jetzt selbst. Ergänzt wurden außerdem Reel 16 (Buchung), Reel 18 (Angebotszettel) und Video 03 (Marke größer).

**Status der Exporte:** Nichts wurde gerendert. Reel 11 ist gesperrt (`skripte/reel-11-verivox-iban.md`). Reel 16, 18 und Video 03 zeigen noch den alten, schwächer gekennzeichneten Stand. Dort ist nichts erfunden, das als Behördenbeleg gilt; ob ein Neu-Render nötig ist, entscheidet Arman.

**In Ordnung:** Fake-Mail Reel 09, Rechnung Reel 10, ELSTER-Mail Reel 12, Reel 13, Vertrag Reel 18, Symbolbilder.
**Rest ohne Marke:** Handy mit Beispiel-Passwörtern (Todoist-Reel), „ihre-bank.de“ in Video 03, Anmeldemaske in Video 02. Erkennbar erfunden, keine Behördenunterlagen. Beim nächsten Anfassen kennzeichnen.

## 9. Gegenprobe an sechs Videos
Grundlage: vorhandene Videos und Standbilder aus Phase 01a, Skripte, und heute erneut `skriptcheck.py` und `hook.py`. Zeitstempel stammen aus der Durchsicht in Phase 01a. Die Agenten wurden nicht gestartet; Urteile nach den neuen Regeln sind meine eigene Anwendung.

| Video | Alte Regel half | Alte Regel schadete | Neues System | Bewusst erhalten | Nicht beurteilbar |
|---|---|---|---|---|---|
| **Reel 16** Hotel | individuelle Rahmen, Beweisstück am Anfang | Takt brachte leere Übergänge (~0:08, 0:22) | Abgabe nach kleinen Korrekturen: englischer Beleg 0:34, kleiner Link 1:06 | 0:38–0:45 Datenzeile wandert in die Nachricht | ob „Technik-Firmen“ erst bei 28,7 s zu spät kommt |
| **Reel 15** Huang | echte Porträts | Begrüßung 7,9–9,3 s trennt Frage und Antwort; Belege 0:50/1:00 klein | Form 2 oder 4 der Begrüßung, Belege größer | 0:00–0:06 Gesicht, 1:14 halb graues Porträt | ob die Unterbrechung Zuschauer kostet |
| **Reel 09** dm | Beweisstück als Faden | Schablonen-Hook „Hacker … Wie geht das?“; leer 0:10–0:13 | Hook fällt durch (2 FEHLER), Bildteil bleibt | 0:44–0:51 Rückfahrt auf Hunderte Läden: einzeln winzig, zusammen die Aussage | ob ein anderer Hook besser hielte |
| **Reel 06** Kassen | – | Takt erfüllt, Kästchen winzig (0:14–0:21, 0:34–0:49), gleiche Pose 0:22–0:33 | zurück: „Wie geht das?“, aber der Vorgang wird nie gezeigt (K.-o. 8) | nichts Tragendes | – |
| **Reel 11** Verivox | Hook-Wettbewerb, Kontoauszug als Held | Takt füllte 0:22–0:54 mit Textkästen; Note 8 verdeckte den Fehler | zurück trotz 8/10: K.-o. 3 und 4 | Kontoauszug mit sichtbarer Veränderung bis „ZURÜCKGEHOLT“, laut Plan | Wirkung der korrigierten Szenen, nicht gerendert |
| **Reel 14** Siegmund | echte Belege | Zahlen und Zitate als Karten (0:34–1:03, 1:08–1:25), angeschnittener Beleg 1:05 | vor der Vertonung gestoppt | die sichtbare Sitzverteilung (Sitzplan mit 83 Plätzen, ein leerer Platz fehlt zur Mehrheit), mit weniger Zahlen | ob ein kürzeres Skript trägt |

**Fiele Reel 14 vor der Vertonung auf?** Ja. `skriptcheck.py` meldet heute 8 Fehler, darunter 10 verschiedene Zahlen, 5 Zitate und 265 Wörter. Allerdings gab es diese Prüfung schon vor Phase 02, als Folge von Reel 14. Neu ist, dass fehlende Fallhöhe oder eine unerklärte Hauptperson im `skript-pruefer` unabhängig von der Note stoppt. Ehrlich dazu: Das System wurde an diesem Fall gebaut, die Gegenprobe beweist also wenig für neue Fälle.

**Ginge Reel 11 zurück?** Ja, zweimal: beim zweiten Faktencheck vor dem Rendern und beim Kritiker. Der Skript-Check allein hätte den Fehler **nicht** gefunden, weil die Akte nie im Sprechtext stand.

**Bleiben starke Lösungen erlaubt?** Ja. Die Rückfahrt in Reel 09 und die Datenzeile in Reel 16 sind nun ausdrücklich gedeckt („viele kleine Teile, wenn die Menge die Aussage ist“; „ein Gedanke trägt mehrere Sätze“).

## 10. Antworten auf die acht Fragen
**1. Was ist an den Vorschlägen von ChatGPT falsch oder zu pauschal?**
- „Stimmt die Behauptung = Originalbeleg“ reicht nicht. In Reel 14 waren Belege da, und trotzdem verstand man nichts. Ergänzt: erst verstehen, dann beweisen, dann fühlen.
- „Emotion“ und „Orientierung“ sind keine Bildarten wie die anderen Zeilen, sondern Wirkungen. In der Tabelle stehen sie deshalb als letzte Wahl.
- Sechs Fragen vor jeder komplexen Szene werden schnell zum Formular. Sie gelten ohne schriftlichen Nachweis.
- „Nie länger als 3 s“ war im Prüfwerkzeug nie eine Sperre, sondern ein Hinweis. Schädlich war der Text dazu, der zu jedem Wort ein Bild verlangte.
- Die Begrüßung als Schwäche zu behandeln ist genauso unbewiesen wie ihre Pflicht. Deshalb steht sie als offene Hypothese.

**2. Was haben beide übersehen?** Die Reihenfolge. Fakten wurden vor der Vertonung geprüft, die Bildtexte entstehen aber erst danach. Genau in dieser Lücke entstand die Akte in Reel 11. Als kreative Einschränkung kommt hinzu: Die Stimme steht fest, bevor ein Bild geplant ist. So kann keine Pause für ein starkes Bild entstehen, und das Bild läuft dem Text hinterher. Das ist nicht gelöst und gehört in Phase 06/07.

**3. Die drei größten Verursacher unnötigen Aufwands?** Belegt durch Produktionstagebuch und Code, nicht durch Zeitmessung:
1. Eigenbau für fast jede Szene. Seit Reel 12 sind fast alle Szenen Einzelstücke.
2. Zu späte Kritik. Reel 10, 14, 18 und Video 03 brauchten mehrere Runden am fertigen Video.
3. Reparatur nach Messwerten: Szenen wurden ergänzt, damit „STEHT“ oder „KLEIN“ verschwindet.

**4. Die drei Verbesserungen mit dem größten Nutzen?**
1. Den Kernvorgang wirklich zeigen, mit der meisten Zeit. In Reel 06 fehlt er, in Reel 16 trägt er das Video.
2. Weniger gleichzeitig: ein Hauptobjekt, eine Beschriftung (Reel 11, 0:03–0:05).
3. Echtes Material groß genug zum Lesen (Reel 15, 0:50 und 1:00).

**5. Besteht die Gefahr, wieder zu viele Regeln zu schaffen?** Ja, die neun K.-o.-Punkte sind der wahrscheinlichste Anfang. Gegenmittel: neue Regeln nur nach zwei Videos oder auf Armans Wort und nur im Tausch gegen eine alte, dazu ein Test, der `AGENTS.md` auf 600 Wörter begrenzt. Gegen schleichendes Wachstum der anderen Dateien gibt es keinen Test.

**6. Was ganz abschaffen?** Abgeschafft: Schlüsselwort-Pflicht, Wechselquote, Prozent-Rahmen, fester Begrüßungsplatz, „ohne Grenzen“. Als Nächstes prüfen: die Zählung der Darstellungsarten und „Figur alle 25 s“ im Planprüfer sowie „keine Zahl im Hook“ als Punktabzug. Ich habe sie stehen lassen, weil sie zu Phase 05 und 08 gehören.

**7. Die visuelle Identität in einem Absatz:** Ein dunkler Raum, in dem ein einziges oranges Licht zeigt, worauf es ankommt. Ein gesichtsloser Detektiv mit Hut führt hinein, tritt zurück und lässt die Sache selbst sprechen: echte Orte, echte Dokumente, ein Beweisstück, das sich im Lauf des Falls verändert. Was im Verborgenen passiert, wird Schritt für Schritt sichtbar gemacht und als Nachbau gekennzeichnet. Wenig Schrift, ruhige Kamera, ein starker Moment pro Video.

**8. Abstand zwischen Ziel und unseren besten Videos?** Reel 09 und 16 haben je einen Moment auf Zielniveau, der Rest fällt ab.
- *Durchgängigkeit:* rund 7 starke Sekunden in Reel 16, daneben leere Übergänge.
- *Erklärung:* Vorgänge werden oft benannt statt gezeigt.
- *Lesbarkeit:* Belege sind da, aber oft klein.
- *Ton:* gehört habe ich nichts davon, dazu kein Urteil.
- *Wirkung:* ohne Zuschauerdaten weiß niemand, ob das angestrebte Niveau Zuschauer hält.

## 11. Prüfungen
| Prüfung | Ergebnis |
|---|---|
| Python-Tests | 83 bestanden (vorher 68) |
| Node-Tests | 14 bestanden |
| TypeScript, ESLint | ohne Fehler |
| Öffentliche Prüfung | OEFFENTLICH_BESTANDEN |
| Produktionsprüfung mit T7-Medien | PRODUKTION_BESTANDEN, 4 bekannte Hinweise |

Neue Tests: interne Links, genannte Dateien und Abschnitte, abgeschaffte Formeln, eine Fundstelle für sechs Beispielregeln, Skill-Köpfe, Produktion nur mit Auftrag, K.-o. vor Note, Kennzeichnung, begründetes Weglassen von Belegen. Sie prüfen Wortlaut, nicht ob eine Regel gut ist.

**Geänderte Prüfungen, offen benannt:** Eine fehlende Begrüßung ist im Hook-Prüfer kein Hinweis mehr. Ein ungenutzter Beleg ist mit schriftlichem Grund kein Fehler mehr. Grenzwerte von `neuigkeit.py` und `rahmung.py` sind gleich, nur die Texte neu. `validierung.ts` und alle technischen Sperren aus Phase 01 sind unverändert.

„Produktionsfreigabe: JA“ ist rein **technisch**. Sie hebt die Sperre von Reel 11 nicht auf.

## 12. Offen
1. Reel 11 neu rendern und abnehmen, erst mit Auftrag. Die korrigierten Szenen hat noch niemand als Bild gesehen.
2. Integration in den Hauptordner, danach Gedächtnis abgleichen.
3. Die überarbeiteten Agenten sind nicht gelaufen. Kalibrierung an bekannten Fällen steht aus.
4. Zuschauerdaten fehlen weiterhin.
5. Stimme vor Bild (Antwort 2).
6. Lokale Arbeit an Reel 17/19 im Hauptordner ist unverändert und nicht gesichert.
