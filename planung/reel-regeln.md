# Regeln für Reels (und Erklärteile in langen Videos)

Der technische Ablauf steht in `PRODUKTION.md`, diese Datei regelt Stil und Inhalt. **Jede Szene so gut wie möglich, ohne Grenzen (`planung/regie-system.md`)**: Bausteine sind Startpunkte, eigens gebaute Lösungen erwünscht; Plan technisch mit `tools/regie-pruefen.mjs` prüfen. Belege für Reels im Hochformat aufnehmen (`shot.py … --breite 540 --hoehe 960`).

Gelernt aus dem Feedback zu Reel 02–04 und der Analyse von Hood Informatik (Outlook- und Nvidia-Short, 14.11.2026). Diese Datei gilt; ältere Notizen in den Reel-Dateien sind Geschichte.

## Skript-Kopf (06.12.2026)
Bevor der Sprechtext geschrieben wird, stehen oben in `skripte/<video>.md` vier Zeilen (nicht im Sprechtext, sonst liest die Stimme sie vor):
```text
# Thema:  die Sache, die im ersten Satz fällt (z. B. „QR-Code im Bankbrief“)
# Regel:  der eine Satz, den der Zuschauer behalten soll – die Stimme sagt ihn wörtlich
# Faden:  die Hook-Frage und ihre Auflösung in einem Satz
# Held:   das Beweisstück, das durch den ganzen Fall läuft, und seine Zustände (z. B. Karte: neu → PIN → kopiert → gesperrt)
# Fallhöhe: warum die Frage wichtig ist, in einem Satz – fällt in den ersten 15 s
# Person: die Hauptperson und wer sie ist (oder „keine“)
# Bildwelt: die eine Bildwelt des Videos (z. B. echte Fotos vom Ort + Belege), die Metapher wechselt nicht
# Held-Momente: höchstens 4 Schlüsselmomente, in denen der Held groß kommt, mit Semikolon getrennt
```
- **Ein Fall läuft durch** (ein Mann, ein Brief, ein Betrag) – wie eine Ermittlungsakte, nicht eine Liste von Beispielen.
- **Erzählen statt aufzählen:** jeder Satz knüpft an den vorigen an, Ursache → Folge, ein Schritt pro Satz.
- **Wendepunkte ansagen** („Und hier wird es teuer.“) – das ist zugleich ein neuer Zustand im Bild.
- **Ein Satz = ein Gedanke = ein sichtbarer Zustand.** Zwei Aktionen im Satz → zwei Zustände.
- **Prüfen (Pflicht, seit Reel 14):** `python3 tools/skriptcheck.py skripte/sprechtexte/<video>.txt` ohne FEHLER, dann Agent `skript-pruefer` (nur der Sprechtext, Nacherzähl- und Hör-Test) mit ≥ 8/10 – erst dann `faktenpruefer` und Vertonung.
- Probe: Zeile für Zeile aufschreiben, welcher Zustand des Helden dazu sichtbar ist. Findet sich keiner, Satz umschreiben oder streichen.

## Aufbau
1. **Hook (unter 7 s):** Neuigkeit + Grund in einem Satz, dann eine Frage. Keine gespielte Szene („Du öffnest Outlook …“). **Bild:** ab Frame 1 Bewegung und die Sache selbst (App, Gerät, Logo), nie ein stehendes Figur-Bild mit Titel. Die Figur kommt erst zur Frage als Reaktion (siehe „Motion-Standard 2.0“). **Prüfen:** `python3 tools/hook.py` misst die echte Hook-Dauer aus den Wortzeiten und die Bewegung im Hook. 7 s heißt gesprochen ≈ 18 Wörter (Tempo der Stimme ≈ 2,7 Wörter/s) – lieber 15.
   **Hook-Wettbewerb statt Zufall (04.12.2026):** Für jedes Video und jeden Short mindestens **5 Hook-Varianten** schreiben (verschiedene Einstiege: Betroffenheit „Wer … hat“, Zahl, Widerspruch, Ort/Person, Folge für dich) und mit `python3 tools/hook.py --varianten <datei>` bewerten. Ins Skript kommt die Variante mit den meisten Punkten, mindestens 8 von 10. Erreicht keine 8: neue schreiben. **Verboten**, weil schon zur Schablone geworden: Einstieg mit „Hacker …“ und die Frage „Wie geht das?“ (Reels 04–09). Die Frage ist konkret zum Fall („Wie kommen die an deine Bestellnummer?“). Der Prüfer vergleicht automatisch mit allen früheren Hooks.
   **Shorts aus langen Videos:** nie mit „Und/Aber/Das …“ beginnen, Hook-Frage vor 7 s (`tools/short_aus_video.py` und `tools/hook.py --short` melden das). Passt kein Stück, einen eigenen Hook-Satz vertonen.
2. **Begrüßung:** „Willkommen beim Strichermittler.“ mit der Noir-Intro (`animationen/src/intro-noir.tsx`): Lampe flackert an, orangefarbener Strich legt den Namen frei. Die Ballon-Animation ist abgelöst.
3. **Fakten:** wann, wer, was betroffen ist.
4. **Das Warum:** Überleitung mit Neugier („Interessant ist …“), Fachwörter sofort im Satz erklären („Das nennt man …“, „also …“), Ursache als Kette.
5. **Stand:** was bestätigt ist, was offen ist.
6. **Was heißt das für dich:** ein Satz direkt an den Zuschauer.
7. **Schluss:** „Ich bleibe dran.“

## Ein Text im Fluss (Armans Feedback zu Reel 14, 11.12.2026)
Reel 14 (Siegmund) war schlecht geschrieben: Zahlenaufzählung, Rechenvarianten und vier Zitate hintereinander, und dazu „komische“ abstrakte Grafiken. Deshalb gilt ab jetzt:
- **Erst als Fließtext schreiben**, in drei Teilen: **Einleitung** (was ist passiert, warum spannend), **Hauptteil** (ein Gedanke folgt aus dem vorigen), **Schluss** (was heißt das, offene Frage). Erst danach in Abschnitte mit `---` teilen.
- **Laut-Lese-Test:** Der Text muss sich wie eine Erzählung anhören, die man einem Freund erzählt, nicht wie eine Liste. Übergänge mit „weil“, „deshalb“, „aber“, „und genau da …“.
- **Höchstens drei Zahlen**, die man sich merken muss. Keine Aufzählung von Sitzen, Wahlgängen oder Rechenwegen; lieber das Ergebnis in einem Satz.
- **Höchstens zwei Stimmen von außen** (Zitat und Gegenrede), nicht vier hintereinander.
- **Bilder:** lieber echte Fotos, Videos und Belege als abstrakte Punkte-, Balken- oder Textkarten-Grafiken. Motion Graphics nur, wenn sie etwas klarer machen als ein Foto, dann einfach, groß, eine Idee pro Bild. Der `video-kritiker` prüft das ab sofort mit: „Wirkt eine Grafik künstlich oder schwer verständlich?“

### Selbstkritik Reel 14 – was genau schiefging (11.12.2026)
**Skript (roter Faden gerissen):**
- Es fehlte der Grund, **warum die Frage wichtig ist** (kamen die fünf Stimmen aus der CDU, wäre die Brandmauer gefallen). Ohne Fallhöhe ist „woher kamen die fünf?“ nur ein Rätsel.
- Siegmund wurde **nie vorgestellt** (wer ist das?).
- **Rund 17 Zahlen** (39, 44, 83, 42, 41, 90, 15, 8, 5, 34 …) – niemand kann folgen.
- Der **Feueralarm** ist eine Nebengeschichte ohne Bezug zur Frage und reißt den Faden.
- Die Rechnung kam **zweimal** (Sitze aufzählen, dann Stimmen aufzählen), die Varianten-Sätze waren nur mit Lesen verständlich, nicht mit Hören.
- **Vier Zitate** als Liste, der Schluss ohne Antwort und ohne „was heißt das“.
**Bilder und Motion Graphics:**
- Derselbe Sitzplan **acht Mal** in anderer Größe und Lage (Hook, Ort, Wahlgang 1 und 2, Alarm, Rechnung, Varianten, Cover) – eintönig, das Auge findet keinen Halt.
- **Metapher gewechselt** (Sitzplan → Balkenstapel → Karten) – der Zuschauer muss jedes Mal neu lernen, was ein Punkt bedeutet.
- **Zu viele Ebenen gleichzeitig** (Varianten: Titel + kleiner Sitzplan + Chips + Stapel + Flieger).
- **Falsche Zwischenstände** (Hook zeigt kurz „39 Sitze / 39 Stimmen“), unerklärte Zeichen (? -Punkte und roter Kreis im 1. Wahlgang, „EID“-Kasten).
- **Größen ohne Maß:** Belege und Tabelle winzig mit leerem Rest, Porträt-Kreise riesig, „INFAM“ über dem Gesicht, leere Bilder nur mit fünf Punkten (1:08).
- **Zu viele Farben** (sechs Parteifarben + Gelb + Orange + Rot).

**Daraus ab sofort:**
1. **Fallhöhe-Satz zuerst:** Vor dem Skript ein Satz „Worum geht es und warum ist das wichtig?“. Er muss in den ersten 15 s gesagt werden.
2. **Eine Frage trägt alles:** Jeder Absatz bringt die Hook-Frage einen Schritt weiter. Was die Frage nicht beantwortet, fliegt raus, auch wenn es spannend ist.
3. **Hauptperson vorstellen** (ein Halbsatz: wer ist das).
4. **Hör-Test:** Den Sprechtext einmal nur hören (`say` oder TTS). Was man beim Hören nicht versteht, umschreiben.
5. **Nacherzähl-Test:** Ein Agent bekommt nur den Sprechtext und erzählt ihn in drei Sätzen nach. Gelingt das nicht oder fehlt das Warum, ist das Skript nicht fertig.
6. **Eine Bildwelt, ein Held:** Der Held kommt nur in den 3–4 Schlüsselmomenten, nicht als Hintergrund für alles. Die Metapher wechselt nicht.
7. **Höchstens zwei Ebenen pro Bild:** ein Hauptobjekt + ein Text. Hauptobjekt 60–80 % der Breite, Text 48–90 px, nichts über Gesichtern.
8. **Keine irreführenden Zwischenstände und keine unerklärten Zeichen.** Jedes Symbol wird beim ersten Auftauchen gesagt oder beschriftet.
9. **Farben:** Grund + eine Signalfarbe + höchstens zwei Hilfsfarben.
10. **Stumm-Test:** Den Kontaktbogen ohne Ton ansehen – kann man der Geschichte folgen? Sonst Bilder umbauen.

## Hood-Maßstab (Armans Kritik 21.12.2026: „Skripte und Visuals nicht gut genug, Hood macht es viel besser“)
Vergleich in `planung/visuelle-techniken.md` (Nachtrag 21.12.2026). Ab sofort vor jedem Skript **zwei aktuelle Hood-Shorts als Text lesen** (`tools/yt_liste.py @HoodInformatik/shorts`, `tools/yt_text.py`), am liebsten zu einem ähnlichen Thema, und das eigene Skript daneben legen.

**Skript:**
- **Mechanismus statt Ergebnis:** Der Hauptteil erklärt, *wie genau* es funktioniert – Schritt für Schritt, jeder Schritt eine Ursache für den nächsten. Test: Kann der Zuschauer danach jemand anderem erklären, *warum* es gefährlich ist (nicht nur *dass*)?
- **Ein echter Präzedenzfall** mit Folge („Bei Firma X lief genau das so ab – danach …“), mit Quelle. Er macht aus „könnte“ ein „ist schon passiert“.
- **Eine Gegenposition oder Einschränkung** („Trotzdem …“, „Technisch war das kein Hack“). Das macht den Text klug statt alarmistisch.
- **Keine Füllsätze:** „Klingt harmlos.“, „Aber genau hier wird es gefährlich.“, „Und es wird noch schlimmer.“, „Bleibt die Frage …“ – die Wendung („genau da liegt der Knackpunkt“) nur direkt nach dem Satz, der sie trägt. `tools/skriptcheck.py` meldet Füllsätze.
- **Dichte:** 210–260 Wörter für 70–85 s; Stimme dafür etwas schneller (Ziel ≈ 3,1 Wörter/s). Die Regel „höchstens drei Zahlen zum Merken“ bleibt – zusätzliche Zahlen dürfen vorkommen, wenn sie im Bild als Vorgang laufen.
- Fachwort **sofort** erklären („…, also …“), auch englische Begriffe – Hood scheut sie nicht.

**Bild:**
- **Eine Bühne pro Video:** ein Mechanismus-Objekt im Noir-Bauplan-Stil, das sich verwandelt (Datensatz → Liste → Mail …). Echte Fotos und Belege sind kurze Einschübe (≤ 3 s) und kehren zur Bühne zurück.
- **Neuer Zustand pro ≤ 1,5 s** (`tools/neuigkeit.py`), am selben Objekt.
- Zahlen **laufen** (Zähler, Ring, wachsende Liste).
- Hauptobjekt mittig, ≥ 70 % Breite, nie leere untere Hälfte.

## Spannungsbogen im Skript (Shorts-Skript-Analyse, 04.12.2026)
- In den ersten 5 s ist klar, **worum es geht** (Firma/Masche/Ort im Hook), ein Reizwort wie „Betrug“, „Datenleck“ früh.
- **Die naheliegende Antwort ausschließen** („dm wurde gar nicht gehackt“) → der Zuschauer weiß, dass er etwas Neues erfährt.
- **Neugier in Fallhöhe verwandeln:** nicht nur „warum?“, sondern was auf dem Spiel steht (dein Konto, Millionen Kunden).
- Satz 3–4: **Ort und Zeit** setzen, dann Kette bis zur Auflösung; unterwegs kleine Hinweise streuen.
- Die **Auflösung beantwortet genau die Hook-Frage** – erst dann Tipp und „Ich bleibe dran.“

## Sprache
- Jeder Satz bringt eine neue Info. Kein Füllstoff („Und es wird schnell mehr“, „Bleibt die Frage …“).
- Quelle im Satz nennen („Laut Microsoft …“), nicht im Bild.
- Eigene Worte – Aufbau von Hood übernehmen, nie seine Formulierungen.
- Zahlen und Namen nur mit Beleg. Unbestätigtes als Bericht oder Vorwurf kennzeichnen.

## Bilder
- **Immer Bilder, kein eigener Text im Bild:** keine Quellen-Chips, keine Titelkarten („12. November“, „WELTWEIT GESTÖRT“). Kleine Beschriftungen in Erklärgrafiken sind okay.
- **Standzeit pro Bild & Wort-/Satz-Synchronität (Feedback 24.11.2026):** Reels 2,5–5 s (höchstens 5–7 s für eine dichte Erklärgrafik). **Jeden Satz und jedes wichtige Schlüsselwort sichtbar animieren oder direkt als Bild zeigen:** Keine Szene darf statisch durchlaufen – sobald im Sprechtext ein Land, ein Objekt, eine Zahl oder eine Aktion fällt, wird es **exakt auf das Wort** eingeblendet, hervorgehoben oder als eigenes Bild/Objekt animiert (z. B. Flaggen bei Ländernamen, nachgebaute Kreditkarte/Kasse in Remotion, aufleuchtende Felder, individuelle Flow-Szenen). **Keine langen Text-Kasten-Wände:** Nie 3–4 reine Text-Box-Szenen hintereinander schalten. Nach jeder Grafik folgt ein echtes Foto, ein Beleg, ein animiertes Objekt/Flagge oder eine passende Flow-Szene mit unserer Figur (`figur/master.jpg` als Referenz).
- **Kein AI-Slop, volle Themen-Treue & „Strichermittler 2.0“-Stil (gelernt aus der direkten Video-Analyse von @HoodInformatik, 22.11.2026 & Feedback 24.11.2026):**
  - **0 % generische KI-Szenenbilder („AI-Slop“):** Keine willkürlichen KI-Bilder von „Hackern am Leuchtwürfel“ oder „aufgebrochenen Türen“, wenn es das Thema nicht real abbildet.
  - **Mix aus echten Bildern, Google Flow & lebendiger Animation (Feedback 25.11.2026):**
    - **Keine leeren Text-Box-Diagramme:** Reine Text-Kasten-Ketten wirken langweilig. Stattdessen immer ein Mix aus **echten Fotos**, **echten Beleg-Screenshots**, **individuellen Google-Flow-Szenen (0 Credits, mit `figur/master.jpg`)** und **lebendigen Remotion-Animationen** (Bewegung, Überlagerungen, knackige Einzelzahlen, Pfeile, Soundeffekte) darüber.
    - **Kein 2D-Cartoon-Design** anderer Kanäle kopieren – die **Bewegungsdynamik** und der **Bild-Animation-Mix** werden im eigenen Noir-Stil umgesetzt.
  - **Echte Belege & echte Motive (ca. 30 %):** Echte Meldungen, echte Tool-/Firmen-Webseiten, echte Personen-Portraits (z. B. Forscher/CEO), echte Marken-Logos, echte Fotos. Bei Artikeln: knackige Headline + den einen entscheidenden Satz gelb/rot markieren – keine grauen Fließtextwüsten.
  - **Eigene Signatur („Der Strichermittler“ besser als Hood):** Unsere 3D-Noir-Figur + `NoirBegruessung` als hochwertiges Markenzeichen einsetzen (Hook-Einbindung, Intro, pointierte Reaktion mit Requisite, Schluss) – **nie** als alleinstehenden Lückenfüller vor leerem Grau.
  - **Sauberer Bildaufbau & Animationen:**
    - **Nie die abgeschnittene Hintergrund-Figur (`FigurStill`) hinter Animationen oder Motion Graphics legen!** Erklär-Animationen laufen auf eigenem sauberem dunklen Grund; die Figur erscheint nur gezielt (Hook, `NoirBegruessung`, Schluss oder eigene Pose).
    - **Exaktes Start- und End-Timing:** Jede Animation beginnt exakt zum passenden Satz/Wort und schließt sauber vor dem Szenenwechsel ab (nie mitten im Flug abbrechen oder leer nachlaufen).
    - Oben im Bild nur wenig Schutz-Luft (~140–150 px) lassen und die **komplette Fläche bis direkt über die Untertitel** (~1.200 px Höhe) für Animationen und Belege nutzen – nie alles tief unten auf einen schmalen Streifen quetschen.
- **Motion-Standard 2.0 (Reel 08 neu gebaut, 28.11.2026 – gilt ab jetzt, Vorlage: `animationen/src/ProbeTodoist.tsx` + `probe-todoist-teil2.tsx`):** Gelernt aus Armans Kritik an Reel 08 („Einstieg komisch, Animation zu einfach, KI-Slop“) und den Vorbildern des Denkwürfel-Kanals (schraffuren, scroll.engineer).
  - **Ein Held pro Abschnitt, der sich verwandelt:** z. B. das Handy mit der App (Riss → Scanner → Funde springen heraus) oder ein Schlüssel, der durchs Bild reist (gestohlen → Code-Abläufe → Admin → Cloud). Lieber eine Bühne mit Verwandlung als fünf Kästen nacheinander.
  - **Jedes Schlüsselwort = ein sichtbares Ereignis, genau auf dem Wort** (Wortzeiten aus `untertitel.json`, ±3 Frames).
  - **Zustand über Farbe, Größe, Lage zeigen, nicht über Text:** Rot = betroffen, Grün = gesichert, Gold = Admin; Unwichtiges wird dunkel, das Wichtige springt heraus.
  - **Keine Dashboard-Kästen mit Glow-Rand** und keine kleinen Erklärtexte darin. Objekte mit Licht, Verlauf und Tiefe (Zahnräder, Schlösser, Geräte, Wolke).
  - **Kamera fährt mit:** große Welt (z. B. 1080 × 3200), Kamera folgt dem Helden und zoomt auf das, worüber gesprochen wird; kurz eine Gesamtübersicht, dann nah ran.
  - **Belege groß mit Kamerafahrt (`BelegFahrt`):** Screenshot füllt das Bild, Kamera fährt sanft zur gesprochenen Stelle. **Nur so weit zoomen, dass nichts abgeschnitten wirkt** (Überschrift und Zeile bleiben ganz im Bild). **Eine Markierung reicht:** entweder die gelbe Markierung aus dem Screenshot oder ein Rahmen auf dem Wort, nie beides (Arman, 28.11.2026). Bei der Pointe („beim Täter“) wird alles dunkel bis auf die markierte Zeile. Keine Überschrift über dem Beleg, Quelle winzig unten links. **Deutsche Quellen bevorzugen**, englische nur ohne deutsche Alternative.
  - **Text im Bild:** höchstens eine große Zahl pro Abschnitt (z. B. Jahreszahl 2016) und kleine Beschriftungen in Großbuchstaben (~30 px). Keine Dauer-Überschrift oben über den Szenen.
  - **Rückgriff statt neuer Bilder:** Der Held vom Hook kommt später wieder (Handy bei der Schlüssel-Suche und beim Schluss-Tipp). Das gibt dem Reel einen roten Faden.
  - **Figur gezielt:** Reaktion auf die Hook-Frage (schneller Zoom), Begrüßung, Schluss-Appell und „Ich bleibe dran“. Nie als Dauer-Hintergrund.
- **Bildarten:** echte Schlagzeilen und Artikelzeilen mit gelber Markierung und rotem Rahmen, echte Fotos (Wikimedia Commons, Lizenz prüfen), echte Webseiten, App-Icons und Logos.
- **Erklärgrafik schlicht:** dunkler Grund, wenig Farbe (Orange = Akzent, Grün = gesichert, Rot = betroffen/Fehler), Objekte statt Kästen (siehe Motion-Standard 2.0). Bausteine: `animationen/src/ProbeTodoist.tsx` (Hook-Handy, `BelegFahrt`, Schlüssel-Weg), `probe-todoist-teil2.tsx` (Altlast-Karten, Suche, offene Frage, Schluss); ältere: `ruhig.tsx`, `outlook.tsx`, `fireworks.tsx`.
- **Reaktionen und Memes:** Memes sind erwünscht (Arman, 28.11.2026), aber nur mit eigenen Posen der Figur, nie mit fremden Meme-Bildern. Bausteine: `MemeKlassisch`, `MemeZweiFelder`, `ReaktionsPop` (`animationen/src/doku-bausteine2.tsx`). Ganzflächig, sonst steht die Figur doppelt im Bild. Posen: `figur/posen/` (Stil B passt zur Master-Figur).
- **Nachgestellt** (z. B. Fehlerseite im Browser) nur, wenn es nichts Echtes gibt – in der Beschreibung so benennen.
- **KI-Bilder (Google Flow):** für Posen, Cover und illustrative Szenen ohne echtes Material, immer mit `figur/master.jpg` als Referenz (siehe `PRODUKTION.md`, Schritt 4–5). Fakten und Belege bleiben echt.

## Wenig Schrift im Bild (Armans Feedback, 12.12.2026)
Die Untertitel tragen den Text. Keine „KI-Slop-Schrift“: keine großen Großbuchstaben-Zeilen, die den Sprechtext wiederholen, keine zweifarbigen Schlagzeilen-Zeilen zu jedem Satz.
- Im Bild nur: **Namen/Rollen und Orte** als schlichte Bauchbinde (Inter, Satzschreibung, schmaler Balken), **eine** Schlüsselzahl, die **Quelle** am Beleg.
- Höchstens **ein Stempel** pro Video. Aussagen zeigt das Bild (Farbe weg, Schranke, Bewegung), nicht ein Wort.
- Großbuchstaben/Anton nur fürs Cover und die eine Zahl.

## Bilder individuell rahmen, nicht immer Vollbild (Armans Feedback, 12.12.2026)
Reel 15 zeigte fast jedes Foto randlos bildfüllend – das wirkt eintönig („doof“). Winzige Bilder wirken aber verloren. Deshalb:
- **Vollbild nur für starke Momente** (Begrüßung, Figur am Schluss, höchstens ein Höhepunkt).
- **Sonst pro Szene eine eigene Rahmung:** freigestelltes Objekt vor unscharfem Raum · Beleg als schräge Karte · Polaroid · Split mit Verbindungslinie · Karte, die sich umdreht · Kreis-Maske · Lupe · Bild-in-Bild.
- **Größe:** Hauptbild 55–90 % der Breite, nie kleiner; das Wichtige (Gesicht, Logo, Zeile) gut lesbar.
- **Keine zwei Szenen hintereinander mit derselben Rahmung.**
- **Motion Graphics verbinden die Bilder** (Linie vom Datum zum Hotel, Datenkarten fliegen vom Foto in den Kreis, Riss, Uhr) – sie erklären, wie A mit B zusammenhängt, statt allein zu stehen.
- **Messen:** `python3 tools/rahmung.py <video>` (läuft in `tools/szene.sh` mit) meldet zu viel Vollbild, zu kleine Bilder und leere untere Hälften. Maßstab: Reel 15 fällt durch, Reel 16 besteht bis auf zwei kurze Stellen.
- Vorlage: Reel 16 (`animationen/src/szenen/reel16-hotel.tsx`: `Gerahmt`, `BelegKarte`, `Raum`, `Linie`, `Paket`).

## Untertitel
- Klein (60 px), schlichte Schrift (Inter), 1–3 Wörter pro Seite, gesprochenes Wort gelb.
- Während der Begrüßung ausblenden.
- Whisper-Fehler korrigieren (Namen, englische Wörter, Bindestriche).

## Quellen
Alle Quellen und Bildnachweise in die Videobeschreibung (`caption.txt`) und als Text in `skripte/<video>.md`.

## Prüfen vor dem Abgeben (Kontinuierliche Selbstverbesserung)
- **Visuelle Selbstkritik vor jeder Übergabe:** Den Kontaktbogen (alle 2–4 s) nicht nur auf technische Fehler prüfen, sondern kritisch gegen die bisherigen Reels vergleichen:
  - Wirkt jede einzelne Szene lebendig und genau auf die Aussage zugeschnitten – oder gibt es statische Lücken, langweilige Standard-Ausschnitte oder „AI-Slop“?
  - Lassen sich **Animationen, Motion-Effekte, Licht/Tiefe, Kamerafahrten und Übergänge** in Remotion noch klarer und hochwertiger umsetzen?
  - Schwache, generische oder unruhige Szenen **sofort eigenständig überarbeiten und neu rendern**, bevor das Video übergeben wird.
- **Lern-Kreislauf über alle Videos:** Neue Erkenntnisse zu visuellen Methoden, Motion-Bausteinen und Schnitt-Timing werden direkt hier in `reel-regeln.md` und in `animationen/src/` festgehalten, damit jedes Video sichtbar besser wird als das vorherige.
- Untertitel-Abschrift auf Hörfehler prüfen, die auf undeutliche Aussprache hinweisen.
- Den Klang und die visuelle Wirkung beurteilt Arman nach der Übergabe; seine Rückmeldung fließt sofort in diese Regeln ein.
