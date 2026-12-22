# Phase 04 – Themenfindung, Recherche, Zuschauerinteresse

**Nachtrag 04a in Abschnitt 12:** Prüfung der Tore korrigiert, zwölf Karten redaktionell nachgeprüft.

Stand 22.12.2026 · Claude · Branch `qualitaet-phase-04` ab `ac8be74` · für ChatGPT und Arman. Keine Medien erzeugt, nichts veröffentlicht, nichts installiert.

**Kennzeichen:** [B] gezählt oder gemessen · [E] Einschätzung · [H] Hypothese.

## Kurzfassung
- Die Einseitigkeit entstand **vor** der Auswahl. 22 von 36 bewerteten Kandidaten waren schon Hacks, Lecks, Betrug oder verwandte Digitalthemen [B].
- Das alte Raster filterte kaum: 30 von 36 Kandidaten erreichten die Schwelle 7, alle zehn Gewinner bekamen 9 oder 10 [B].
- Neu: Suche ohne eigene Suchwörter, vier Ja/Nein-Tore, begründete Rangfolge ohne Punktsumme, Ursprünge statt Artikel zählen.
- Zwölf aktuelle Kandidaten aus fünf Bereichen, kein Hack, kein Datenleck, keine Verbraucherfalle: [phase-04-themen.md](phase-04-themen.md).
- Ob die neuen Themen mehr Zuschauer bringen, ist unbewiesen. Bindungsdaten fehlen weiter.

## 1. Korrektur aus Phase 03
Der `skript-pruefer` gibt jetzt genau eines von vier gemeinsamen Urteilen: TEXT NACHBESSERN, BILDIDEE NACHBESSERN (Text bleibt), THEMA ODER ERZÄHLWEISE PRÜFEN, VERTONEN. Ruhige Bilder und lesbare Dokumente zählen ausdrücklich als Bildstrategie. Der Zwang in `PRODUKTION.md`, bei schwachem Bild den Text zu ändern, ist gestrichen. Freigabe weiterhin nur nach sauberem `faktenpruefer`. Getestet ist der Wortlaut, nicht ein echter Agentenlauf.

## 2. Warum bisher so viel Digitales?
| Frage | Befund |
|---|---|
| Warum 12 von 17? | Kandidatenpool: Reel 10, 12, 13 und 16 hatten nur solche Kandidaten. In den ersten beiden Ausgaben des Themenradars waren es 9 von 10 [B] |
| Bevorzugen Werkzeuge Quellen? | Ja. Der Auftrag der Wochenrunde nennt „KI- und Tech-Skandale, Betrug, Politik“ und verlangt Deutschland-Bezug, deutsche Quellen zuerst, 7 bis 14 Tage. Internationale Ereignisse im Radar: 0 von 20 [B] |
| Nur leicht gefunden? | Überwiegend [E]. Polizei und Verbraucherzentralen liefern Meldung, Primärquelle und Tipp fertig |
| Leicht Produzierbares bevorzugt? | Ja, indirekt. „Bildbarkeit“ und „Belegbarkeit“ machten 4 von 10 Punkten aus |
| Nur Aktualität? | Das Raster gab nach 30 Tagen 0 Punkte. Zeitloses konnte kaum gewinnen |
| Wirklich relevant? | Teils. Hotel-WhatsApp und Ghost Pairing ja. webgo, Verivox und dm interessieren vor allem Kunden [E] |
| Zu früh verworfen? | Der US-Soldat mit der Maduro-Wette (20.12., 8 Punkte), Begründung „nur englische Quellen“. Einen Tag später beschloss der US-Kongress ein Verbot solcher Wetten |
| Punkte nach Wunsch? | Scheuer stieg in einem Tag von 8 auf 10, Elster in zwei Tagen von 8 auf 10. Rolex bekam 9 und wurde am selben Tag im Radar verworfen |

## 3. Was geändert wurde
| Datei | Änderung |
|---|---|
| `planung/kanal.md` | Armans Ausrichtung, offene Themenbereiche, vier Erzählformen, Beweisstück keine Voraussetzung, Quellen in jeder Sprache |
| `planung/themen.md` (neu) | eine Fundstelle für Suche, Auswahl, Belegen und Formatwahl; ersetzt das Raster in `PRODUKTION.md` |
| `tools/themen.py` (neu) | liest 14 öffentliche Feeds, erkennt behandelte Themen, prüft Themenkarten und Behauptungen auf Lücken, doppelte Ursprünge und Alter. Entscheidet nichts |
| `tools/zuschauer.py` (neu) | findet in einer abgelesenen Bindungskurve die größten Verluste (Punkte und pro Sekunde) und das Wort dort |
| Prüfer, Skills, `reel-regeln.md`, `langvideo-regeln.md` | an die Regeln oben angepasst; Titel, Cover und Caption werden mitgeprüft |

**Verkleinert gegenüber dem Auftrag:** Aus 14 Kriterien wurden vier Tore und fünf Merkmale. Diskussionspotenzial, Haltbarkeit und persönliche Relevanz stecken in „Publikum“ und „Fenster“. Einzeln wären es drei weitere Bauchwerte ohne Messung.

## 4. Quellen und Methoden
Am 22.12.2026 ohne Konto getestet. **Brauchbar:** BBC, NPR, Rest of World, tagesschau, Bundestag, CORRECTIV, ProPublica, ScienceDaily, Ars Technica, netzpolitik, EU-Kommission, Destatis, Google News. **Schwach:** Google Trends (zehn Einträge, meist Sport und Fernsehen), Wikipedia-Aufrufe. **Gesperrt, nicht umgangen:** Reddit und Guardian (403), GDELT (429).

Höchstens drei Empfehlungen:

| | Auslandsvergleich | YouTube Studio, Trends | YouTube Data API v3 |
|---|---|---|---|
| Quelle | eigener Test 22.12.2026 | [Google-Hilfe](https://support.google.com/youtube/answer/9072033?hl=de), Stand 2026 | [Kontingent](https://developers.google.com/youtube/v3/determine_quota_cost), gelesen 22.12.2026 |
| Funktion | Meldungen im Ausland gegen deutsche Erklärvideos halten | zeigt, was das eigene Publikum sucht | Suche mit Datum, Sprache und Aufrufen |
| Vorteil | findet Themen, die deutsche Medien noch nicht erklären | einzige Quelle für **unser** Publikum | sauberer als das Auslesen der Suchseite |
| Kosten, Grenzen | keine; Handarbeit; Lücke ist keine Nachfrage | keine; braucht Armans Anmeldung | kostenlos, 10.000 Einheiten am Tag, eine Suche kostet 100; braucht Schlüssel |
| Integration | umgesetzt | Skill `zuschauer-auswertung` | erst nach Armans Zustimmung |
| Aussagekraft | mittel | hoch bei genug Aufrufen | mittel |

Nicht empfohlen: Google Trends API (nur [Alpha mit Zulassung](https://developers.google.com/search/apis/trends)), NotebookLM (kein erkennbarer Zusatznutzen neben dem jetzigen Ablauf), bezahlte Keyword-Dienste (Zahlen nicht nachprüfbar).

`tools/yt_liste.py` liest die öffentliche Suchseite. YouTube übersetzt dort Titel automatisch, englische Videos wirken dadurch deutsch.

## 5. Gegenprobe an zehn Produktionen
Aufrufe fremder Videos am 22.12.2026 [B], Urteil [E]. Heute weiß ich mehr als damals. Die Probe zeigt, ob das Verfahren anders **trennt**, nicht dass es richtig liegt.

| Produktion | Begründung damals | Zielgruppe, Relevanz für Außenstehende | Stärkste Frage | Bild | Aufwand | Aktuell damals / heute | Entscheidung |
|---|---|---|---|---|---|---|---|
| Ghost Pairing | 10: fast jeder nutzt WhatsApp | sehr breit (ARD Marktcheck 187.404) | Wie liest jemand mit, ohne mein Handy zu haben? | stark | klein | ja / zeitlos | überarbeiten: gut erklärt gibt es schon, eigener Mehrwert nötig. Short |
| Hotel-WhatsApp | 10: echte Buchungsdaten | breit (heise 299.551) | Woher kennt der Betrüger meine Buchung? | stark | klein | ja / zeitlos | **produzieren**, Short |
| webgo | 9: Primärquelle, Neuigkeit | Firmenkunden; Suche fast leer | Wie stiehlt man eine Internetadresse? | stark | mittel | ja / nein | überarbeiten: ohne webgo als zeitlose Erklärung. Short |
| Verivox | 10: Millionen vergleichen dort | Kunden; Videos unter 500 | Was kann jemand mit meiner IBAN? | mittel | klein | teils / nein | verwerfen |
| dm | kein Raster | Kunden; Videos unter 50 | Warum lagen dm-Daten bei einer fremden Firma? | mittel | klein | ja / nein | verwerfen |
| Elster | 10: Frist ist heute | breit, aber nur am Fristtag (heise 7.530) | Woran erkenne ich die falsche Mail? | mittel | klein | letzter Tag / nein | verwerfen |
| Huang | 9 von 10, anderes Raster | international (euronews 27.654) | Warum kehrt ein Chef nach elf Tagen zurück? | stark | mittel | ja / teils | **produzieren**, eher lang |
| Scheuer | 10, am Vortag 8 | breit (tagesschau 189.942) | Warum verurteilt, aber nicht wegen der Maut? | stark | mittel | ja / Berufungsfolgen | **produzieren**, Short |
| Siegmund | 10: Top-Schlagzeile | sehr breit (phoenix 757.624) | Wie bekommt man mehr Stimmen als Sitze? | stark | mittel | ja / teils | überarbeiten: „Wer waren die fünf?“ ist nicht beantwortbar, die geheime Wahl schon. Short |
| Kühlregale | kein Raster | breit (ZDF-Short 212.388) | Wie schaltet jemand Tausende Kühlregale aus der Ferne um? | stark | hoch | ja / zeitlos | **produzieren**, lang. Erklärende Videos lagen unter 1.000 |

**Ergebnis:** viermal produzieren, dreimal überarbeiten, dreimal verwerfen. Das alte Raster hätte die acht bewerteten Fälle alle freigegeben. Am meisten bewirkt haben das Tor „Antwort“ (Siegmund) und die Trennung von Lücke und Interesse (webgo, Verivox, dm): Wenig Konkurrenz hieß dort wohl wenig Interesse.

## 6. Recherche
Je wesentlicher Behauptung stehen Status, Ursprung, unabhängige Bestätigung, Prüfdatum, erlaubte Bildaussage und Übertreibung in einer Zeile. Die Probe an Platz 1 half sofort: Meine eigene Notiz sagte noch „angeklagt“. Tatsächlich wurde der Soldat am 18.12. in einem Punkt schuldig gesprochen und in vier freigesprochen. „Wegen Geheimnisverrats verurteilt“ wäre falsch gewesen.

Zwei weitere eigene Fehler: Bei zwei Themen hatte ich denselben Link als zwei Ursprünge eingetragen, und einige Quellendaten waren geschätzt. Das Werkzeug meldet doppelte Links jetzt als Fehler. Fehlt ein Datum, steht „abgerufen …“. Geschätzte Daten kann es nicht erkennen.

## 7. Zuschauerdaten
- **Zugang:** Vier frühere Auswertungen blieben ohne Bindungsdaten, weil YouTube Studio abgemeldet war. Der Kanal heißt auf YouTube `@Strichvermittler`, in den Unterlagen stand `@Strichermittler` (404).
- **Veröffentlicht oder nur produziert:** Der öffentliche Feed zeigt sieben Videos: Reel 05 bis 09, Reel 18 und Video 03. Reel 10 bis 16 stehen dort nicht. Auf Instagram nicht geprüft. Aufrufe liegen privat auf der T7.
- **Folgerung:** Zu wenige Videos mit zu verschiedenem Alter. Es wird keine Themenregel abgeleitet.
- **Test:** `zuschauer.py` mit gekennzeichneten **synthetischen** Kurven. Fehlende Messpunkte heißen „nicht gemessen“, zu kurze oder widersprüchliche Kurven NICHT_GEPRUEFT.
- **Künftig nötig je Video:** Kurve der Zuschauerbindung · „angesehen oder weggewischt“ · Traffic-Quelle · neue Abonnenten · Veröffentlichungsdatum und Länge.

## 8. Die drei besten Themen
1. **Der Soldat und die Maduro-Wette** (Short). Überraschung und Vorgang stark, es gibt ein Indiz für Interesse, Urteil und Kongressbeschluss sind frisch. Das Gesetz gilt noch nicht, die Gewinnsumme schwankt je nach Quelle. Vor Platz 2, weil eine einzige Frage trägt und die Unterschrift des Präsidenten einen Folgetermin liefert.
2. **Die Fregatten, die nie fertig wurden** (Langvideo). Mehrere Ursachen, zwei Parteien, viel Geld aus Steuern. Braucht die meiste Recherche.
3. **Mücken gegen Mücken** (Short, zeitlos). Hier weiche ich von der Rangfolge ab: Beim Eisbohrkern gibt es ein Indiz für Interesse, bei den Mücken nicht. Dafür stützen zwei Studien das Thema, allerdings beide unter Beteiligung des World Mosquito Program. Vom Fachartikel zum Eisbohrkern habe ich nur die Zusammenfassung gelesen.

**Bewusst nicht dabei:** der Spritpreisdeckel. Er hat das größte Publikum, aber BILD beantwortet dieselbe Frage bereits in 1:12 Minuten. Wer nur schnelle Reichweite will, würde ihn vor dem 6.1. machen.

## 9. Fragen von ChatGPT
1. **Warum überwiegend digitale Betrugsfälle?** Der Suchauftrag war eng und die Quellen lieferten fertige Meldungen. Das Raster bestätigte nur, was hereinkam.
2. **Drei vernachlässigte Bereiche:** Internationales, Wissenschaft und Technik ohne Skandal, Staat und Geld (Beschaffung, Pflege, Gerichte).
3. **Hohe Reichweite, vertretbarer Aufwand:** Alltagspreise und neue Gesetze mit einem zerlegbaren Vorgang, etwa der Spritpreis; große Politikmeldungen, bei denen das Verfahren unklar bleibt; Technik, die jeder in der Hand hat. Das folgt aus Aufrufen großer Kanäle. Für uns ist es eine Hypothese.
4. **Trotz Interesse vermeiden:** laufende Verbrechen mit Privatpersonen, Gerüchte über Prominente, Panik um Bargeld oder Krieg, Heilversprechen, Fälle, deren Hauptfrage niemand beantworten kann.
5. **Unnötige oder unzuverlässige Kriterien:** Diskussionspotenzial (belohnt Empörung), „Potenzial für hohe Aufrufe“ (nicht messbar), 14 Einzelfelder (zu viel für eine Person). Auch „wenig deutsche Konkurrenz“ ist allein kein gutes Zeichen, siehe webgo.
6. **Nicht mehr produzieren:** dm, Verivox und Elster in der damaligen Form.
7. **Starke Konkurrenz:** tagesschau, ZDF, BILD und WELT bei Politik und Preisen, ARD Marktcheck bei Betrug, heise und Hood Informatik bei Hacks. Gegen sie hilft nur eine bessere Erklärung, nicht Tempo.
8. **Fehlende Daten:** Bindungskurven, Weggewischt-Rate, Traffic-Quellen und jede Angabe zu Instagram.
9. **Größter Fortschritt:** der Auslandsvergleich. Er änderte den Kandidatenpool, also die eigentliche Ursache.
10. **Noch effizient?** Ja, wenn die volle Karte nur für den Gewinner entsteht. Richtwert für einen Menschen: 45 Minuten je Woche für Suche und Auswahl, noch nicht im Alltag erprobt. Zwölf Karten wie hier wären im Alltag zu viel.

**Widerspruch:** Meine Empfehlung aus Phase 03, jedes Video brauche eine belegte Spur, war als Filter zu eng. Mücken und Spritpreis hätten sie nicht bestanden. Ebenso widerspreche ich der Annahme, eine bessere Themenwahl löse das Reichweitenproblem: Reel 10 bis 16 sind auf YouTube gar nicht öffentlich.

## 10. Offen
- **Wochenrunde:** Die geplante Aufgabe läuft montags (nächster Lauf 28.12.2026), eine Donnerstagsaufgabe gibt es nicht. Ihr Text liegt außerhalb des Repos. Mit Armans Zustimmung sucht sie jetzt nach `planung/themen.md`. Änderungen am Repo und Render pausieren bis Phase 12, ein Lauf damit steht noch aus.
- Bei vier der zwölf Kandidaten steht das Tor „Beleg“ auf offen. Bei Platz 1 ist die Senatsfassung des Gesetzes gelesen, die Endfassung nicht.
- Kandidaten und Konkurrenz stammen aus je ein bis zwei Suchen. Das ist eine Stichprobe.
- `themen.py` prüft die Form. Falsche Inhalte in richtiger Form erkennt es nicht, und Ähnlichkeit findet es nur bei gleichen Wörtern.
- Vier Agenten- und Skill-Texte sind geändert, aber nicht in einem echten Durchlauf erprobt.
- Reel 17 und 19 unangetastet, Export von Reel 11 bleibt gesperrt.

## 11. Tests
- `python3 tools/pruefen.py`: 109 Python-Tests (vorher 89), 14 Node-Tests, TypeScript, ESLint, 59 Kompositionen, Schutzprüfung: 0 Fehler, 0 Hinweise.
- Mit `--produktion` und privatem Medienbestand: 0 Fehler, dieselben 4 bekannten Hinweise zu Wortmarken wie in Phase 03.
- Zwei bestehende Tests wurden umgestellt, weil sie Wörter des alten Rasters suchten. Sie prüfen dasselbe an der neuen Fundstelle.
- `themen.py signale` einmal live: 14 von 14 Quellen gelesen. In den Tests läuft es ohne Netz.

## 12. Nachtrag 04a: Korrektur der Themenprüfung
Anlass: ChatGPT zeigte, dass „Frage nein; Frage ja“ und „Frage jaaaa“ als OK durchgingen. Beides nachgestellt und bestätigt. Ursache: Die Prüfung suchte Textstücke und behielt bei Doppelungen die letzte Antwort.

**Tore, vorher (8a455a0) und nachher:**

| Eingabe | vorher | nachher |
|---|---|---|
| Frage jaaaa | OK | FEHLER |
| Frage nein; Frage ja | OK | FEHLER, widersprüchlich |
| Frage ja; Frage nein | HINWEIS | FEHLER, widersprüchlich |
| Frage ja; Frage ja | OK | FEHLER, doppelt |
| Beleg offen; Beleg ja | OK | FEHLER, widersprüchlich |
| Verantwortbar vielleicht | FEHLER | FEHLER, mit genauer Meldung |
| Pflichtfrage fehlt | FEHLER | FEHLER |
| zusätzliche Frage „Spannung ja“ | OK | FEHLER, unbekannter Teil |
| korrekte Karte | OK | OK |

`nein` und `offen` bleiben zulässig, ergeben HINWEIS „so nicht produzieren“ und stehen jetzt auch in `themen.py liste`.

**Gleicher Fehlertyp an anderen Stellen, ebenfalls behoben:** Ein doppeltes Feld überschrieb still das erste. „Fenster: Aktuell“ galt als A. „2026-12-2199“ galt als Datum. Ein Prüfdatum in der Zukunft blieb bei Behauptungen unbemerkt.

**`zuschauer.py`:** Die Liste war nur nach Verlust pro Sekunde sortiert. In einer synthetischen Kurve stand deshalb ein Punkt Verlust in 0,1 Sekunden vor 38 Punkten in 20 Sekunden. Jetzt wird nach verlorenen Punkten sortiert, pro Sekunde steht daneben. Die steilste Stelle wird zusätzlich genannt, wenn sie sonst herausfiele. Dazu: „keine Verluste“ statt leerer Liste, fehlender Anfang und geschätzte Zwischenwerte werden benannt, „letzter Messpunkt“ statt „am Ende“. Grenze: Lange Messabstände sammeln mehr Verlust, deshalb möglichst gleichmäßig ablesen. Alles nur mit synthetischen Daten geprüft.

**Redaktionell geändert:**

| Karte | Korrektur |
|---|---|
| Soldat | Summe aus der Frage entfernt: AP 400.000, BBC über 400.000, CNBC fast 410.000 Dollar. Gesetz beschlossen, aber nicht in Kraft. Senatsfassung jetzt [im Original gelesen](https://www.govinfo.gov/content/pkg/BILLS-119s4035es/html/BILLS-119s4035es.htm). Der Boston Globe druckte AP, Ursprung berichtigt |
| Rundfunk | **Karte war veraltet:** Der Landtag stimmte schon am 16.12. zu. Gekündigt ist noch nichts, Frage im Konjunktiv |
| USA und Chipmaschinen | Kongressbeschluss laut EU-Kommission ergänzt, noch nicht in Kraft, ASML als zweiter Ursprung. Abstimmungstag und offene Unterschrift nur aus Suchergebnissen, „bestimmen mit“ → „wollen mitbestimmen“ |
| Fregatten | „kein Schiff“ → „nie fertig“: Teile waren gebaut. Schuldfrage offen |
| Mücken | „Millionen“ und „stoppen“ waren nicht belegt. Gemeinsame Beteiligung an beiden Studien vermerkt |
| Eisbasis | „Klimabeweis“, „Zukunft“ und „geheime Basis“ zu stark. Messspanne ± 3,2 Grad ergänzt |
| App-Entwickler | „Darf Google“ war eine Rechtsfrage ohne Beleg |
| Pflegeanträge | „geplante Verschärfung“ war falsch, sie ist beschlossen. Grund ist die Deutung des Medizinischen Dienstes |
| Kanada, Rechenzentren, Spritpreis, Elternunterhalt | Zuspitzung entfernt, Startdatum 6.1.2027 ergänzt, „Städte“ → „Städte und Kreise“ |

**Tests:** 14 neue Tests, alle 14 schlugen am alten Stand fehl und bestehen jetzt. Die vorhandenen 19 Tests dieser Datei blieben unverändert. Gesamt: 123 Python- und 14 Node-Tests, TypeScript, ESLint, 59 Kompositionen und Schutzprüfung ohne Fehler. Produktionsprüfung mit privaten Medien: 0 Fehler, dieselben 4 bekannten Hinweise.

**Bleibt unsicher:** Die Prüfung erkennt falsche Form, keine falschen Inhalte: Die veraltete Rundfunk-Karte war formal fehlerfrei. Nicht gelesen sind die Endfassungen beider US-Gesetze und der Beschluss zum Elternunterhalt im Original. Strafmaß und Rechtskraft beim Soldaten sind offen. Vor jeder Vertonung ist deshalb eine neue Prüfung am selben Tag nötig, wie in `planung/themen.md` verlangt.
