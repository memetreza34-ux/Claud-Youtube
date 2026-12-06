# Was beim Publikum funktioniert

Regeln aus echten Zuschauerdaten (Skill `zuschauer-auswertung`). Nur Erkenntnisse, keine Zahlen – Zahlen liegen privat auf der SSD unter `/Volumes/T7/strichermittler-auswertung/`.

## Aus den Zuschauerdaten
_Noch keine Auswertung. Sobald Arman im eingebauten Browser bei YouTube Studio/Instagram angemeldet ist, hier ergänzen._

## Aus der Produktion
Fehler, die beim Bauen schon einmal passiert sind – nicht wiederholen:
- Langes Video 02: 5,8 s fast stehendes Bild ab 0:26 (Kapitel-Titel auf leerem Schwarz) → jedes Bild > 2 s braucht Bewegung oder ein neues Motiv (`tools/bewegung.py` meldet STILL).
- KI-Stimme sprach „Cloud“ wie „Klaufe“ (Reel 08) → englische Wörter lautgetreu schreiben („Klaud“), `tools/tonpruefung.py` nach jeder Vertonung.
- Reel 08 alt: komischer Einstieg, zu einfache Animation → Hook zeigt die Sache selbst, jedes Schlüsselwort ist ein sichtbares Ereignis.
- Reels 02–08 nachgemessen (30.11.2026): 5 von 7 Hooks lagen gesprochen über 7 s (bis fast 10 s), obwohl sie im Text kurz wirkten; Kassenhack stand im Einstieg über 2 s still, Video 02 stellt seine Frage erst nach rund 20 s → Hook höchstens ≈ 15–18 Wörter, jedes Skript mit `tools/hook.py` prüfen.
- Video 02: Belege zu stark gezoomt, mehrere Markierungen, englische Quellen → kaum zoomen, eine Markierung, deutsche Quellen.
- Reel 09: Belege von ComputerBase und WinFuture kamen nur als Cookie-Wand → bei Newsseiten mit Zustimm-Wand gleich die Primärquelle (Pressemitteilung, Behörde) aufnehmen.
- Reel 09: Bühnen-Szene mit Kamera-Zoom 1,0 wirkte im Hochformat leer und klein → Objekte so groß bauen, dass die Kamera meist bei Zoom 1,2–1,6 läuft; Rauszoomen nur als bewusste Pointe („Tausende Händler“).
- Reel 09: `interpolate` mit `Infinity` als Zeit bricht den Render ab → für „nie“ eine große Zahl (9999) oder vorher prüfen.
- Video 03: Ein Zähler im Hook („Kontostand stürzt“) zeigte unterwegs falsche Zwischenwerte (−56.000 €), obwohl der Fall „sechsstellig“ ist → bei unklaren Summen verdeckt zeigen (`1••.••• €`), Zählanimation nur, wenn der Endwert belegt ist und sie in < 1 s durchläuft.
- Video 03: `memeZwei` und andere Bausteine, die für 9:16 gebaut wurden, wirken im 16:9-Video winzig → vor dem Einsatz im Querformat ein Standbild in voller Größe prüfen; sonst `meme` (klassisch) nehmen.
- Video 03: Remotions `<Freeze>` springt nicht über die Länge der eigenen Komposition hinaus (Short zeigte überall dieselbe Szene) → für Shorts aus langen Videos `zeit` an `<Regie>` übergeben (`regie/ShortAusVideo.tsx`).
- Video 03: Whisper „verbessert“ beim Korrigieren leicht zu viel (aus „geht“ wurde überall „geh“) → Korrekturen in `untertitel.json` nur an einer Zeitstelle, nicht per Suchen-und-Ersetzen über alles.
- Video 03: Faktenprüfer fand 9 Stellen, darunter erfundene Details („mit Logo“, „freundlich, ruhig“) und „mehr als“ statt „mindestens“ → Ausschmückungen nie ohne Quelle, Schätzwörter („niedrige sechsstellige Summe“) wörtlich übersetzen („mindestens hunderttausend“).
- Video 03 (video-kritiker 6/10): Ab der Mitte wurden Erklärteile zu kleinen Kästen auf grauem Grund (Regeln, Fallen, Daten), die 5–10 s stillstanden → Merkteile (Regeln, Zusammenfassungen) bekommen je Punkt ein bildfüllendes Ereignis mit einem Helden aus dem Video; jeder Kapitelanfang bekommt ein neues Leitbild (z. B. Waage für „Wer zahlt?“), nie das Handy von vorher. Den `video-kritiker` schon nach der Vorschau laufen lassen, nicht erst nach dem finalen Render.
- Video 03: Aufgenommene Belege nicht vergessen (`beleg-vz-bindestrich` lag ungenutzt) → vor dem Rendern `grep` über den Plan: jedes `beleg-*.png` muss vorkommen.
- Prüfung aller Hooks (04.12.2026): 6 von 9 Reels begannen mit „Hacker …“, 5 endeten mit „Wie geht das?“; der stärkere „Wer bei dm bestellt hat …“-Hook aus dem Themenradar ging im Skript verloren; Short 03a begann mit „Und …“ → Hook-Wettbewerb mit ≥ 5 Varianten, `tools/hook.py` erkennt Schablonen, `short_aus_video.py` warnt bei Satzanschluss.
- dm-Cover (Reel 09) im Briefmarken-Test: Warnzeile unten in Shorts-Größe nicht lesbar, zwei Signalfarben (Rot + Orange) → nur Schlagzeile + eine Farbe, `tools/cover_test.py` vor jeder Abgabe.
- Video 03 bekam vom `video-kritiker` 6/10 und wurde trotzdem abgegeben → Mindestnote 8/10.
- Reel 10 webgo (video-kritiker 6,5 → 7,5 → 8/10): Eine durchgehende Bühne saß im oberen 60 %-Streifen und war zu weit weg; Belege waren kleine Kärtchen mit halben Zeilen; der Höhepunkt (Domain zieht um) war ein kleines Schild in der Ecke → Boden der Bühne auf ≈ 0,77 der Höhe (Kamera-Höhe aus dem Zoom berechnen), pro Satz ein Objekt nah, Halbtotale nur für Vorher-nachher; Belege 1 : 1 fast bildfüllend mit Quellenzeile oben, Ausschnitt an einer Absatzgrenze beginnen und vor Chat-/Cookie-Symbolen enden, drei Belege derselben Seite verschieden einsteigen (Liste / Abdunkeln bis auf die Zeile / Fahrt vom Kopf); Untertitel aus, solange ein Meme dasselbe sagt; Stempel nur mit dem, was auf dem Beleg wirklich steht.
- Reel 10: Nach einem Homebrew-Update lief `python3` als 3.15 ohne Whisper-Modul → `pausen_und_untertitel.py` und `tonpruefung.py` suchen jetzt selbst ein Python mit Whisper. Flow-Bilder fielen mit einem Oberflächenfehler aus → Cover aus der eigenen Bühne in Remotion (`CoverWebgo`).
- Reel 10, Armans Rückmeldung nach der Abgabe: „zu wenig echte Bilder; eigene Sachen verrutscht, Texte abgeschnitten“ → in jedem Video das betroffene Unternehmen mit eigenem Material zeigen (Logo, Startseite, Login-/Produktseite; keine Stockfotos), dort wo die Animation nicht sagt, um wen es geht. Vor Abgabe Standbilder alle 0,5 s ansehen und gezielt nach Rändern, Überlappungen und Text im Untertitelband suchen; Kamera-Zoom so wählen, dass die äußersten Objekte samt Breite in ±500 px passen.
- Reel 10, Überarbeitung dauerte zu lange (drei volle Vorschau- und Kritiker-Runden, Anschnitte erst am Ende gefunden, Tonprüfung ohne Tonänderung) → `tools/randpruefung.py` findet Anschnitte und Inhalte im Untertitelband automatisch (läuft in `szene.sh` mit); vor jedem Kritiker-Lauf ohne Meldung; nach Korrekturen nur die geänderten Abschnitte prüfen; Tonprüfung nur nach Ton-Änderungen.
