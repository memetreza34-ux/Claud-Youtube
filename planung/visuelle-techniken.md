# Visuelle Techniken – was wir von Doku-Kanälen lernen

Analyse vom 28.11.2026: Standbilder aus je einem Video von Hood Informatik („Der GTA 6 HACKER kommt aus Deutschland?!“), Simplicissimus („Der schlimmste Hack in der Geschichte der USA“), Barely Sociable („Inside The Illicit World Of iPhone Trafficking“) und Johnny Harris („Why Egypt Guards This River With an Army“). Nur die **Machart** übernehmen, nie Bilder, Sätze, Logos oder Namen.

Ergänzt `reel-regeln.md` (Motion-Standard 2.0) und `langvideo-regeln.md`.

## Was die Kanäle machen

| Kanal | Bildsprache | Was auffällt |
|---|---|---|
| **Hood Informatik** | Collage aus echtem Material auf dunklem, rauem Papier-Grund | Tweets, Spielszenen, Aktienkurs, Dokument-Screenshots, Memes, ausgeschnittene Figuren nebeneinander. Fast alles echt, groß, kaum gezoomt. |
| **Simplicissimus** | Einheitliche blaue „Bauplan“-Grafik (dünne leuchtende Linien, Rahmen-Ecken, Raster) + echte Filmaufnahmen + Interviews | Technik wird nie mit bunten Icons erklärt, sondern immer im selben Linien-Stil (Funkwellen, Gehirn aus Linien, Router-Ringe). Wirkt wie aus einem Guss. |
| **Barely Sociable** | Artikel als **schräg liegende Seite mit Tiefenunschärfe**, echte Bildschirmaufnahmen (E-Mail, Webseite) im Browser-Fenster, Archivfotos | Ein Artikel wirkt nie „abgeschnitten“: Die Seite liegt schräg im Raum, der Rand verschwimmt, nur die Schlagzeile ist scharf. |
| **Johnny Harris** | 3D-Reliefkarten mit leuchtender Linie (Route, Fluss), Tiefenunschärfe wie bei einem Modell, Papierkarten, Aufnahmen vor Ort | Eine Karte ist ein Schauplatz, über den die Kamera fliegt, keine flache Grafik. |

## Was wir übernehmen (Noir-Version, nach Wirkung sortiert)

### 1. Artikel als schräge Seite mit Tiefenunschärfe *(löst das Zoom-Problem)*
- Screenshot liegt leicht gekippt im Raum (`perspective`, `rotateX` 8–15°, `rotateY` −10°), die Kamera gleitet langsam darüber.
- Unschärfe zum Rand hin: gleiche Seite zweimal übereinander, die obere geschärft, die untere mit `blur(6px)`, dazwischen eine Verlaufsmaske. Nur die gelb markierte Zeile ist ganz scharf.
- Seite bleibt immer vollständig im Bild, nichts wirkt abgeschnitten. Zusätzlich echter Schatten unter dem „Papier“.
- Baustein-Idee: `ArtikelSchraeg` (ersetzt `Beleg16` / `BelegFahrt` für Artikel).

### 2. Collage-Pinnwand aus echtem Material (Hood)
- Mehrere echte Elemente fallen nacheinander aufs Bild, leicht gedreht, mit Schatten: Schlagzeile, Foto, Social-Post, Logo, Dokument.
- Jedes Element kommt auf sein Wort. Am Ende bleibt eine volle, „ermittelte“ Wand stehen. Das passt perfekt zum Detektiv.
- Rote Fäden (wie in Flow-Szene 3 von Video 02) verbinden die Elemente, wenn ein Zusammenhang erklärt wird.
- Baustein-Idee: `Pinnwand` mit Liste aus {bild, ab, x, y, drehung}.

### 3. Eigener einheitlicher Technik-Stil: „Noir-Bauplan“ (Simplicissimus)
- Technik (Netzwerk, Server, Steuerung, Datenfluss) **immer** im selben Stil: dünne orange leuchtende Linien auf Schwarz, Rahmen-Ecken, feines Raster, kleine Messbeschriftungen. Keine bunten gefüllten Icon-Kugeln mehr für Technik.
- Linien zeichnen sich selbst (`@remotion/paths` → `evolvePath`), Datenpakete laufen als Lichtpunkte entlang.
- Ergibt sofort eine Marke: Wer den Stil sieht, weiß „Strichermittler“ (passt zum Namen: Striche!).
- Baustein-Idee: `Bauplan` (Raster, Ecken, Glühlinien), `GluehLinie`, `DatenPaket`.

### 4. Karten als Schauplatz (Johnny Harris)
- Europa- und Deutschlandkarte (Natural Earth, liegt im Denkwürfel-Repo: `land-110m.json`, `deutschland.json`) gekippt im Raum, Tiefenunschärfe an den Rändern, Kamera fliegt von Land zu Land.
- Angriffswege und Spuren als leuchtende Linien, Orte als pulsierende Punkte mit echten Fotos daneben.
- Baustein-Idee: `KarteRaum` (Karte + Kamera + Glühroute + Foto-Pins).

### 5. Flow-Bilder in Ebenen (2,5D-Parallaxe)
- Statt nur langsam ins Flow-Bild zu zoomen: Figur und Hintergrund getrennt erzeugen (Figur vor reinem Schwarz/Grün, Hintergrund ohne Figur) und in Remotion in Ebenen gegeneinander bewegen. Dazu Rauch, Funken, Lichtflackern als eigene Ebene.
- Wirkt wie eine Filmszene, kostet 0 Credits.

### 6. Echte Fotos + Animation darauf
- Echtes Foto (frei lizenziert, z. B. Wikimedia Commons, Pressefotos der Behörde) groß, darauf handgezeichnete Kreise, Pfeile und Zahlen (eigene SVG-Pfade mit `@remotion/paths`).
- Pro Kapitel mindestens ein echtes Foto (Ort, Gerät, Person, Gebäude).

### 7. Bildschirmaufnahme im Browser-Fenster (Barely Sociable)
- Echte Webseite scrollt in einem stilisierten Browser-Fenster (Adresszeile sichtbar = Glaubwürdigkeit). Aufnahme mit Playwright (`record_video`), wie `tools/screenshots/shot.py`, nur als Video.

### 8. Film-Look über allem
- Feines Filmkorn, leichte Vignette, ab und zu ein Lichtschein beim Szenenwechsel (`@remotion/light-leaks`), Bewegungsunschärfe bei schnellen Fahrten (`@remotion/motion-blur`). Beide Pakete sind schon installiert.
- Hintergrund nie flach schwarz: dunkles, raues Papier bzw. Noir-Rauch, kaum sichtbar.

### 9. Kurze echte Videoclips (B-Roll)
- 2–4 s echte Aufnahmen (z. B. Supermarkt-Kühlregal, Serverraum) aus freien Quellen (Pexels/Pixabay-Lizenz). Von Wikimedia Commons, Pexels und Pixabay dauerhaft erlaubt (Arman, 28.11.2026, mit `tools/bilder.py`, Nachweis automatisch); alle anderen Quellen nur nach Armans OK.

## Quellen-Regel dazu
Deutsche Belege zuerst: tagesschau.de, heise, Spiegel, Zeit, BR/WDR/NDR, Lokalzeitungen, BSI, BKA, Polizei-Pressestellen (presseportal.de). Englisch nur, wenn es keine deutsche Quelle gibt.

## Nachtrag 01.12.2026: zweite Analyse (Kontaktbögen über ganze Videos)
Mit `tools/yt_storyboard.py` ganze Videos durchgesehen: Hood Informatik („Warum hat Berlin die 2 Mio € Lösegeld NICHT gezahlt?“, „Wird CODE jetzt wertlos?!“), Simplicissimus („Der Größte Hack …“, „Das berühmteste Attentat der Geschichte“), Barely Sociable („Der Pemberton-Vorfall“), Fern („How the Internet Exposed a $10,000,000 Scam“), OverSimplified („Der Zweite Punische Krieg“), dazu je 6 Thumbnails. **Nur das, was oben noch fehlte:**

| Kanal | Neu beobachtet | Bei uns |
|---|---|---|
| Hood Informatik | **Akteur-Ablauf aus Icons:** Opfer-Firma, Hacker, Ordner, Geldsack stehen nebeneinander; die Ordner wandern zum Hacker, der Geldsack zurück. Erklärt Erpressung ohne ein Wort Text. | `AkteurKette` (Bauplan-Stil, Gegenstände wandern zwischen Stationen) |
| Hood Informatik | Maskottchen steht **das ganze Video über klein in wechselnden Ecken** mit Pose zum Satz, Belege schweben als kleine Karten mit viel Luft. | Figur bleibt gezielt (unsere Regel „nie Dauer-Hintergrund“, „ganze Fläche nutzen“ gilt weiter). Übernehmen nur: **Pose passt zum Satz** (`ReaktionsPop`). |
| Simplicissimus | **Personen-Kette:** Büsten/Porträts erscheinen nacheinander und werden mit Ketten verbunden („Pompeius – Caesar – Crassus“), Name darunter. | `PersonenKette` (Porträt-Rahmen + Kettenglieder, die sich schließen) |
| Simplicissimus | Cold Open in einer Szene mit **Datums-Chip** unten links („15. März, 44 v. Chr.“) und Namensschild an der Person. Hauptperson ist die **einzige farbige Figur**, alle anderen grau. | `OrtZeitChip` (nur lange Videos, dort sind kurze Schlagwörter erlaubt). Flow-Prompt-Trick: „alle Figuren entsättigt grau, nur [Hauptfigur] farbig“. |
| Fern | **Zitat-Stapel:** Textausschnitte aus Artikeln/Akten als schräge Streifen, die sich nacheinander stapeln, einzelne Wörter orange markiert. Alte Fotos werden stilisiert (Farbfilter, Halbton), damit sie zum Look passen. | `ZitatStapel` (echter Zitattext, Quelle klein, Markierung wächst) |
| Barely Sociable | Nachrichtensendungen als **eingerahmtes Fenster** mit Quelle unten links, Social-Kommentare als Belege. | Mit `BrowserFenster`/`ArtikelSchraeg` abgedeckt. |
| OverSimplified | Figuren **spielen** die Szene (zeigen mit Stock auf eine Karte an der Staffelei). Humor fast in jeder Szene. | Flow-Szenen, in denen der Strichermittler handelt (zeigt auf Karte, hält Beweis), statt nur zu posieren. |

**Thumbnails (alle fünf Kanäle):** ein Motiv, eine Signalfarbe (meist Rot oder Gelb) auf dunklem Bild, Schrift mit dicker Kontur. Hood: Maskottchen rechts mit Pose, Text links, ein Objekt (App-Icon, Logo). Simplicissimus/Fern: fotorealistische Szene mit nur einem roten Element. → Für unser „EIN Cover“ (`PRODUKTION.md`) übernehmen: Figur mit klarer Emotion, Schlagzeile mit dicker Kontur, **genau eine Signalfarbe**, ein Themen-Objekt. Der erklärende Text bleibt (Armans Regel).

## Nachtrag 04.12.2026: „Regie statt längerer Prompt“ (Instagram-Reel über billig wirkende KI-Animationen)
Kernaussage: Ohne Vorgaben rät die KI 1.000 Dinge und nimmt jedes Mal die sicherste Wahl, das Ergebnis ist langweilig. Drei Dinge entscheiden, **vor dem ersten Bild** festgelegt:
1. **Bewegung** (Disney, *The Illusion of Life*, 1981): nie gleichmäßige Geschwindigkeit; weich an- und abbremsen; **ausholen**, bevor etwas springt; **nachziehen**: der Körper steht, die Teile schwingen noch. Fehlt das, wirkt es in einer halben Sekunde „unecht“.
2. **Licht:** Das Auge geht zur hellsten Stelle. Billig = alles gleich hell. Pro Moment genau **eine** helle Stelle.
3. **Ton** (George Lucas: „Ton ist die Hälfte des Filmerlebnisses“): Eine Bewegung ohne Klang hat kein Gewicht.

Gestaltung des Reels: ein einziges Motiv (Qualle) trägt das ganze Video und zeigt jeden Punkt vorher/nachher (grau und starr gegen orange, weich und mit Ton). Kapitelmarke klein oben links („01 — MOVEMENT“). Skript: harter Angriff („deins sieht billig aus“), Irrtum widerlegen („kein längerer Prompt, sondern …“), greifbare Zahl, drei Punkte mit je einem Beleg mit Name und Jahr. Große Textüberschriften übernehmen wir **nicht** (Reel-Regel: keine Text-Einblendungen).

**Umgesetzt (in `noir-buehne.tsx` und der Regie):**
- `ausholen(s, ab, d)` / `AUSHOLEN`: Kurve geht erst kurz zurück, dann übers Ziel. `nachziehen(f, s, ab, versatz)`: dieselbe Bewegung etwas später für Teile. Eingebaut in `ZahlSzene` (Zahl holt aus, Label zieht nach) und `ReaktionsPop` (Text und Drehung ziehen nach). **Regel für neue Szenen:** kein `interpolate` ohne `easing`; Hauptbewegung mit `ausholen` oder `schwung`, Beiwerk mit `nachziehen`.
- `Lichtkegel` (Punkte, zwischen denen das Licht weich wandert): in der Regie automatisch bei `zahl` (Mitte) und `bauplan` (folgt dem neuesten Knoten, springt bei Alarm dorthin). In jedem Plan per `licht: [{ ab, x, y, r }]` setzbar, `licht: "aus"` schaltet ab.
- Automatischer Ton pro Element: Knoten `klick`, Linie `whoosh-weich`, Alarm `piepen`, Zettel `papier`, Chat/Stufen/Orte/Reaktion `pop`, Terminal `tippen`/`klick`, Stempel `stempel-dumpf`, Zahl `einschlag`. Leise (0,16–0,4); eigene `klaenge` zur selben Zeit haben Vorrang. `autoKlang: false` schaltet nur diese ab, `stumm` alle.

## Nachtrag 04.12.2026 (2): Tutorial-Auswertung (13 Videos per Transkript, `tools/yt_text.py`)
Gelesen: Vox-Stil mit Claude + Remotion (MoSidd), Ben Marriott (Vorwegnahme), Envato „Principles of Motion Design“, Johnny-Harris-Schnitt (Motion Array), Kurzgesagt „1200 Stunden“, Flick (KI-Animation ohne Einheitslook), Inside The Edit (Tempo), Herman Huang (2× Sounddesign), Shorts-Skript (Daniel Bitton), Remotion-Masterclass (Nachbau-System mit Benotung), vidIQ, Fern-Stil in Blender. **Nur was uns fehlte:**

| Quelle | Technik | Bei uns |
|---|---|---|
| Vox / MoSidd | **Feste Bühne:** ein Hintergrund bleibt stehen, Freisteller springen gestaffelt davor auf → wirkt wie eine durchgehende Einstellung statt vieler Schnitte. Fotos in Schwarz-Weiß mit Rasterpunkten (Zeitungs-Look), **versetzte Farbkontur** hinter jedem Ausschnitt. | Szenentyp `ausschnitte` (`doku-bausteine4.tsx`), Freisteller mit `tools/freistellen.sh` |
| Johnny Harris | **Foto kommt durch die Linse:** startet etwas tiefer und unscharf, gleitet in ~8 Bildern mit langem Auslauf an seinen Platz, Klick dazu. | `FotoAuftritt`, bei `foto3d` automatisch (Klang `tick`) |
| Johnny Harris | **Wort-Schnitt:** dasselbe Wort aus vielen echten Dokumenten immer in der Bildmitte, Takt von 8 Bildern auf 3 beschleunigt, Klick je Bild. Zeigt „überall dasselbe“ ohne Erklärsatz. | Szenentyp `wortSchnitt`; Wort-Position automatisch aus der gelben Markierung: `tools/markierung.py` |
| Johnny Harris | Alles hat **Oberfläche** (Papier, Holz, Korn), Ränder leicht unscharf. | `FilmLook`/`RauerGrund` (schon da) |
| Ben Marriott / Envato | Vorwegnahme lenkt das Auge **dorthin, wo gleich etwas passiert**; sie darf auch auf einer anderen Eigenschaft liegen (Drehung gegen die Laufrichtung, kurzes Stauchen). Erst die **Schlüsselposen** blocken, dann Feinheiten. Nachschwingen + Nebenbewegung (Rauchspur, versetzter Kopf). | `ausholen`/`nachziehen` (da); Regel: Vorwegnahme gezielt vor der Hauptaussage der Szene |
| Envato / Inside The Edit | **Tempo ist Rangordnung in der Zeit:** Dauer jeder Szene bewusst wählen, der „Huch“-Moment bekommt mehr Zeit. Tempo kommt aus 4 Reglern: Schnittfolge, Bewegung im Bild, Bildgröße (nah = schneller), Kamerabewegung. **Zufällige Tempowechsel wirken laienhaft.** | Tempo-Plan je Abschnitt (`regie-system.md`) |
| Herman Huang | Große Bewegung = **Schichten** (tief + mittel + hoch) statt eines lauteren Whooshs; **ein** Klangstil pro Video; Musik bekommt eine **Tasche** für die Stimme (Mitten absenken); **Stille/Dumpf vor der Pointe** macht sie lauter als jeder Effekt. | `tools/klang.py wucht`, `tools/musik.py` (Tasche automatisch, `--pausen`) |
| Kurzgesagt | Vor dem Animieren alle Szenen als **Bildmetaphern** skizzieren und festlegen, welche Szenen die meiste Arbeit bekommen. | Schritt „Bildmetapher“ im Skill `szene-gestalten` |
| Remotion-Masterclass | **Nachbauen mit Benotung:** Vorbild-Moment in Stücke teilen, Kontaktbogen, nachbauen, Original und Nachbau nebeneinander benoten, erst ab 9/10 weiter; das Gelernte als Regel festhalten. | `szene-gestalten` Schritt „Vorbild-Nachbau“ |
| Flick | Stil einmal als **wiederverwendbaren Stil-Text** festlegen, Requisiten als eigene Referenzbilder, Schnitte hinter einem **vorbeiziehenden Vordergrund-Objekt** verstecken. | Flow-Prompts mit festem Stil-Text (`figur/MASTER.md`), Verdeckungs-Schnitt in eigenen Szenen |

## Stand der Bausteine
**Gebaut (28.11.2026)** in `animationen/src/doku-bausteine.tsx`, Vorführung: Komposition `DokuDemo` (`animationen/src/DokuDemo.tsx`):
1. `ArtikelSchraeg` – schräge Seite, scharfer Streifen um `fokusY`, Rest unscharf, immer ganz im Bild.
2. `BauplanGrund`, `BauplanBox`, `GluehLinie`, `DatenPaket` – Noir-Bauplan in Orange, Alarm-Zustand in Rot. Icons aus `lucide-react` mit `strokeWidth` 1,4 (nur Striche).
3. `Pinnwand` – Bilder/Screenshots/Zettel fallen auf die Wand, rote Fäden, Kamera darf kurz auf ein Element (Zoom ≤ 1,15).
4. `FilmLook` + `RauerGrund` – Korn, Vignette, Lichtschein bei Szenenwechseln (`lichtschein={[…Zeiten]}`), um die ganze Komposition legen.

**Gebaut, Teil 2 (28.11.2026)** in `animationen/src/doku-bausteine2.tsx`, Vorführung: Komposition `DokuDemo2`:
5. `MemeZweiFelder` (Nein/Ja mit zwei Posen), `MemeKlassisch` (Pose + Text oben/unten), `ReaktionsPop` (runde Figur-Reaktion über jeder Szene). **Nur eigene Posen** aus `public/posen` (Kopie von `figur/posen`), keine fremden Meme-Bilder.
6. `ChatVerlauf` – nachgestellter Chat mit Tipp-Punkten, Hinweis „nachgestellt“ oben links.
7. `Terminal` – Befehle tippen sich, Antworten erscheinen, blinkender Cursor. Nur erfundene, harmlose Befehle und Adressen aus dem Doku-Bereich (192.0.2.x).
8. `Fallakte` – Mappe klappt auf, Zeilen werden geschwärzt, Stempel knallt drauf, Lupe fährt über eine Zeile.
9. `KarteRaum` + `ladeLand` – gekippte Karte (Natural Earth `public/karten/land-110m.json`), Orte als pulsierende Punkte mit Namen, leuchtende Bögen als Spur, Kamerafahrt.
10. `BrowserFenster` – ganze Seite (`shot.py --voll`) scrollt in einem Browser-Rahmen mit Adresszeile.

**Gebaut, Teil 3 (01.12.2026)** in `animationen/src/doku-bausteine3.tsx`, Vorführung: Komposition `DokuDemo3`:
11. `AkteurKette` – Stationen (Strich-Icon + Name) nebeneinander, Gegenstände (Ordner, Geld, Schlüssel …) wandern auf ein Wort von Station zu Station; Station kann in Alarm-Rot umschlagen.
12. `PersonenKette` – Porträts (Foto oder Pose) erscheinen nacheinander mit Namen, Kettenglieder verbinden sie; eine Person kann farbig hervorgehoben werden, der Rest wird grau.
13. `ZitatStapel` – echte Zitate als schräge Papierstreifen, stapeln sich, Markierung wächst über das Schlüsselwort, Quelle klein unten links.
14. `OrtZeitChip` – kleiner Ort/Datum-Chip unten links für den Cold Open (nur lange Videos).

**Gebaut, Teil 4 (04.12.2026)** in `animationen/src/doku-bausteine4.tsx`, Vorführung: Komposition `TutorialDemoLang`/`TutorialDemoShort`:
15. `FotoAuftritt` – Foto gleitet unscharf → scharf an seinen Platz (bei `foto3d` automatisch).
16. `Ausschnitte` – Vox-Bühne: fester Grund, Freisteller springen gestaffelt auf, versetzte orange/rote Kontur, optional Halbton.
17. `WortSchnitt` – Match-Cut auf ein markiertes Wort über viele Belege, beschleunigt, Schlusswort.

**Noch offen:** Parallaxe aus getrennten Flow-Ebenen (Figur und Hintergrund getrennt erzeugen), kurze echte Videoclips (Wikimedia/Pexels/Pixabay ohne Nachfrage, andere Quellen nur nach OK).

## Nachtrag 21.12.2026: Hood-Shorts gegen unser Reel 18 (Armans Kritik: „Skripte und Visuals nicht gut genug“)
Fünf aktuelle Hood-Shorts als Text (`tools/yt_text.py`) und drei als 1-s-Bogen (`tools/yt_storyboard.py`), daneben Reel 18 im 1-s-Takt. Die Unterschiede sind messbar:

| | Hood (Shorts Dez. 2026) | Wir (Reel 18) |
|---|---|---|
| Tempo Text | 250–380 Wörter in 75–110 s ≈ **3,3–3,6 Wörter/s** | ≈ 190 Wörter in 70 s ≈ 2,7 W/s |
| Inhalt | erklärt den **Mechanismus**: wie genau, Schritt für Schritt (Zero-Knowledge → Hash 600.000× → alte Konten nur 5.000× → geknackt), Fachwort sofort mit „also …“ erklärt | erzählt das **Ergebnis** („Daten weg, sei vorsichtig“), Mechanismus fehlt oder bleibt ein Satz |
| Wendung | „Genau da lag das Problem“ / „genau da liegt der Knackpunkt“ – kommt **nach** einer Erklärung, die sie trägt | „Klingt harmlos. Aber genau hier wird es gefährlich.“ – Füllsatz ohne Inhalt |
| Beleg im Text | Präzedenzfall mit Folge („US-Ermittler bringen 150 Mio. Krypto-Diebstahl damit in Verbindung“), Gegenposition („Trotzdem sind Passwort-Manager sicherer“) | Quelle genannt, aber kein Fall, der zeigt, was passieren kann |
| Bildsprache | **eine** Bildsprache pro Video: dünne Linien-Symbole (Tresor, Handy, Schlüssel, Nutzer) auf dunklem Grund, mittig, groß | Mischung aus Papier-Nachbau, Polaroid, Artikel, Zeitleiste, Klebezettel, Foto mit Bauchbinde – jedes Bild eine andere Welt |
| Takt | **jede Sekunde** ändert sich etwas am **selben** Objekt (Tresor bekommt Schloss, Zähler läuft 270× → 600.000×, Liste wird durchsucht) | ein Bild steht 4–8 s (Ausschuss-Foto ≈ 8 s), Wechsel = neues Bild statt neuer Zustand |
| Zahlen | Zahlen **laufen** als Vorgang (Nutzerzähler bis 25 Mio., Ring füllt sich mit Durchläufen) | Zahl als stehendes Schild („6 MONATE“) |
| Fläche | Objekt in der Bildmitte, groß; Untertitel groß (gelb, schmal, fett) direkt darunter als Teil der Gestaltung | Inhalt oben, untere Hälfte leer, kleine Untertitel ganz unten |
| Figur | Hook, „Willkommen“, ein Reaktions-Meme in der Mitte, Abo-Aufruf am Ende | ähnlich – passt |

**Was daraus folgt (Regeln in `reel-regeln.md`, Abschnitt „Hood-Maßstab“):**
1. Jedes Video hat eine **Mechanismus-Grafik** als Bühne: ein Objekt im Noir-Bauplan-Stil (dünne orange Linien), das sich Satz für Satz verändert. Fotos und Belege sind Einschübe, nicht die Bühne.
2. **Ein neuer Zustand pro ≤ 1,5 s** am selben Objekt (statt ≤ 2,5 s mit Bildwechseln).
3. **Zahlen als Vorgang** (Zähler, Ring, Liste, die wächst) statt als Schild.
4. Objekt **mittig im Bereich 25–70 % der Höhe**, ≥ 70 % der Breite; keine leere untere Hälfte.
