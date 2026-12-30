# Phase 10b – Mix aus alter und neuer Fassung: Sprechertext, Szenenplan, Regeln (30.12.2026)

Auftrag: Armans Gestaltungsmix umsetzen, zuerst als Text und Plan. **Keine Aufnahme, kein Render, kein Download, keine Installation.** Bestehende Videos sind unverändert.

- Sprechertext: [probe-fuenf-stimmen-v2.txt](../../skripte/sprechtexte/probe-fuenf-stimmen-v2.txt)
- Belege, Einstiegsvergleich, Szenenplan: [probe-fuenf-stimmen-v2.md](../../skripte/probe-fuenf-stimmen-v2.md)

## 1. Was andere und was wir beim Erzählen gut machen
Ausgewertet nach Transkripten: fünf Shorts und zwei lange Videos von Hood Informatik, ein langes Video von Simplicissimus, dazu neun eigene Skripte. Beobachtung, keine Messung von Zuschauerwirkung.

| Methode | Gesehen bei | Für uns |
|---|---|---|
| Die Frage wird einmal gestellt, dann erst neu geöffnet, wenn man genug weiß, um sie besser zu verstehen | Hood, langes Video zum Berliner Datenleck | Unsere Frage „Wie?“ wird nach der Antwort zu „Aus welchen Fraktionen?“ |
| Nach dem Einstieg folgt sofort eine Handlung mit Akteur, kein Datum und keine Einordnung | Hood, Shorts zu 1Password und WhatsApp | Satz zwei nennt Siegmund und was er will |
| Das Naheliegende wird ernst genommen und dann widerlegt | Hood, warum Zahlen nicht geholfen hätte | „Die AfD allein reicht nicht, vier Fraktionen sind dagegen, eine will sich enthalten. Trotzdem …“ |
| Eine Person führt durch einen großen Vorgang, der Schluss kehrt mit neuem Wissen zu ihr zurück | Simplicissimus, Hansa-Marktplatz | Die fünf gelben Punkte aus dem Einstieg kehren am Ende als fehlendes Stück zur Mehrheit zurück |
| Der Schluss sagt, was es bedeutet | Hood, Mirai-Botnetz | Letzter Satz: Ohne die Stimmen anderer hätte es nicht gereicht |

Nicht übernommen: Begrüßung zwischen Frage und Antwort, viele Fachwörter hintereinander, Verabschiedungsformel.

**Eigene Stärken:** Reel 13 v2 (jeder Satz folgt aus dem vorigen) und Reel 18 (echter Widerspruch, der Schluss greift ihn auf). **Eigene wiederkehrende Fehler:** Begrüßung vor der Antwort, Datumslisten, Formelfragen wie „Wie geht das?“, Ankündigungen und Standardschlüsse. Das alte Reel 14 hatte 38 Sätze, und „geheim“ fiel erst nach 86 Sekunden.

## 2. Sprechertext
Dieser Abschnitt beschreibt den ersten Stand (50265c8). Es gilt die Endfassung im Nachtrag, Abschnitt 9.

Drei Fassungen. Der `skript-pruefer` gab der ersten 7/10 (Schluss wiederholte, künstliche Pause, zu viele Zahlen), der zweiten 8/10. Danach wurde der von ihm bemängelte Widerspruch zwischen Abschnitt 2 und Schluss behoben. Diese letzte Fassung, samt den Änderungen aus dem Faktencheck, ist nicht neu benotet.

**Faktenprüfer:** kein Satz falsch, zwei zu stark. Beide geändert: „zunächst zweiundvierzig“ (im dritten Wahlgang hätte die Mehrheit der abgegebenen Stimmen gereicht) und der Schluss („öffentlich gesagt“ statt „wissen nicht“). CDU, SPD, Grüne, Linke und BSW hatten vorher angekündigt, Siegmund nicht zu wählen, bei der Linken ergibt es sich aus eigener Kandidatin und erklärtem Ziel. Vor einer Veröffentlichung ist „bis heute“ neu zu prüfen.

**Logik korrigiert:** In Phase 10a stand „mindestens fünf“ unter einer Annahme. Die Annahme ist dafür nicht nötig: Höchstens 39 der 44 Stimmen können aus der AfD kommen. Nur „genau fünf“ bräuchte sie.

## 3. Quellen neu geprüft
- 39 Sitze: jetzt direkt bei der **Landeswahlleiterin** gelesen, endgültiges Ergebnis. Die Quellenzeile „Landeswahlleiter“ war falsch und ist im Code berichtigt.
- 41, 42 und 44 Stimmen: Landtag. Geheime Wahl: Landesverfassung Artikel 65 Absatz 1.
- Wer die Stimmen gab, ist weiterhin nirgends belegt. Es gibt nur Vermutungen, sie kommen nicht vor.

## 4. Skills und Werkzeuge
| Werkzeug | Stand | Urteil |
|---|---|---|
| Offizielle Remotion-Skills | bereits installiert (Fassung 4.0.550, Projekt nutzt Remotion 4.0.541) | **Nutzen:** `remotion-markup` für Übergänge, Textmessung und Zuschnitt. Im Skill `szene-gestalten` verlinkt. Hinweise auf neuere Bauteile vor Gebrauch gegen unsere Fassung prüfen. Kein Update nötig |
| `remotion-captions`, `-render` | installiert | kein Mehrwert, unsere Untertitel und der Renderweg sind angepasst und getestet |
| `remotion-maps` | installiert | erst, wenn eine Geschichte wirklich eine Karte braucht |
| Zusatzpaket für handgezeichnete Markierungen | nicht installiert | nicht nötig, unsere Markierung reicht |
| Blender-MCP | nicht installiert. Es gibt einen offiziellen Server von Blender Lab und mehrere fremde ähnlichen Namens; die offizielle Seite ließ sich nicht direkt lesen, Angaben nach [Vergleich](https://mcpplaygroundonline.com/blog/blender-mcp-server) | **Nicht installieren.** Er steuert ein offenes Blender und führt erzeugten Code laut dieser Quelle ohne Schutz aus. Unsere Skripte rendern ohne Fenster, wiederholbar und fortsetzbar. Sinnvoll höchstens später zum Ausprobieren von Kamera und Licht |
| `skript-pruefer`, `faktenpruefer`, `video-kritiker`, `szene-gestalten` | vorhanden | reichen aus. Kein neuer Skill |

Keines dieser Werkzeuge verbessert unsere größte Baustelle, das Erzählen.

## 5. Geänderte Regeln
Bestehende Stellen ersetzt, keine neue Regeldatei:
- `planung/regie-system.md`: Fotos und Filmaufnahmen bevorzugt als Querformat-Fenster mit wechselnder Größe und Lage. „Bildfüllend“ und „Porträt Vollbild“ gestrichen. Dokumente auf ein bis drei Zeilen. 3D nur, wo es etwas zeigt, das sonst nicht zu zeigen ist. Markenfarben und Kondensschrift bleiben.
- `planung/reel-regeln.md`: konkrete Frage mit Widerspruch bevorzugt, keine Pflicht. Roter Faden in sechs Schritten. Nach einer Frage keine Begrüßung.

## 6. Was ich erwarte
Erwartungen, nicht gemessen:
- **Verständlicher:** Vorgeschichte und beide Wahlgänge machen klar, warum 44 überraschend ist. Die alte Probe setzte das voraus.
- **Weniger eintönig:** fünf Bildarten in neun Szenen, der Stapelvergleich nur einmal.
- **Wiedererkennbar:** Der Einstieg sieht wieder nach Strichermittler aus.
- **Dokument lesbar:** ein Satz mit mindestens 56 px statt einer ganzen Seite.

## 7. Größte Schwächen
1. **Erzählen.** Der Text ist klar, aber nüchtern. Es gibt keinen Menschen, mit dem man mitgeht, und die Antwort „wer“ bleibt offen. Das liegt auch am Thema: Für unser Kernproblem wäre eine Geschichte mit Auflösung der bessere Test.
2. **Länge.** Rund 45 Sekunden statt 29. Ob die Vorgeschichte die Zeit wert ist, kann nur ein Vergleich mit Zuschauern zeigen.
3. **Echtes Material.** Zwei Orte, beide leer. Keine Filmaufnahme und bisher kein Foto von Siegmund.
4. **Stilbruch.** Noir-Grafik und helles 3D passen nicht von selbst zusammen. Der Übergang ist die riskanteste Stelle.
5. **Stimme.** Ob sie die Frage neugierig und den Schluss ruhig spricht, ist offen.
6. **Keine Zuschauerdaten.** Alle Noten stammen von Prüf-Agenten, nicht von Zuschauern.

## 8. Freigaben, die fehlen
1. Sprechertext und Szenenplan
2. eine neue Sprachaufnahme mit der lokalen Stimme
3. ein neuer privater Render, dazu der Dokumentausschnitt aus dem amtlichen PDF
4. ein Foto von Ulrich Siegmund von Wikimedia Commons (Roy Zuo, CC BY-SA 4.0)

Vorgeschlagene Reihenfolge: zuerst drei Standbilder (Szene 1, 4 und 8), dann Stimme, dann Bewegung.

## 9. Nachtrag: Korrektur nach dem Review von ChatGPT (30.12.2026)
Grundlage: `chatgpt-review-10b.md` auf main (beb5936). Geändert sind Text, Quellenprotokoll und Szenenplan. Keine Stimme, kein Render, kein Download, keine Installation.

| Änderung | Grund |
|---|---|
| Satz „Ihren Wählern hat das bis heute keiner …“ gestrichen | umfassende Negativbehauptung, nicht belegbar |
| „Mindestens fünf stammen also aus anderen Fraktionen“, davor „Höchstens neununddreißig dieser Stimmen können aus der AfD kommen“ | folgt zwingend aus den Zahlen, ohne Annahme |
| „Aus welchen, lässt sich nicht nachweisen“ mit Grund geheime Wahl (in Abschnitt 10 weiter präzisiert) | sagt, was offen ist, und verdächtigt niemanden |
| Vier Fraktionen „haben angekündigt, seine Wahl zu verhindern“, BSW „will sich enthalten“ | die fünf hatten nicht denselben Plan; Belege je Fraktion im Quellenprotokoll |
| „anders gewählt, als ihre Fraktion es angekündigt hatte“ gestrichen | klingt nach Vorwurf; Abgeordnete sind frei |
| Schluss: „Ohne Stimmen aus anderen Fraktionen hätte Siegmund diesen Wahlgang nicht gewonnen“ | beantwortet das „Wie?“ aus dem Einstieg |
| „Also wird noch einmal gewählt, und diesmal reicht es“ und der Satz zum Stimmzettel gestrichen | das Bild zeigt es, „geheime Wahl“ versteht man ohne Zusatz |

**Länge:** 115 statt 133 Wörter, rund 45 statt 50 Sekunden samt zwei Ruhemomenten. Gekürzt ist, was doppelt war. Der erste Wahlgang bleibt, weil „nur eine Stimme fehlt“ der überraschende Zwischenstand ist. Die Fraktionen bleiben, weil sonst niemand versteht, warum fünf Stimmen von außen erstaunlich sind.

**Szenenplan:** Die fünf Punkte schweben mittig und gehören zu keinem Block. Sitze und Stimmen haben getrennte Schilder. Szene 8 zeigt nur einen unveränderten amtlichen Ausschnitt. Saal und Landtag sind als Archivfoto gekennzeichnet. Kein Schlussakkord.

**Skript-Prüfer:** 8/10. Übernommen: genaue Angabe zu den ersten beiden Wahlgängen, Fraktionen in zwei Sätzen, Stimmzettel-Satz gestrichen. Nicht übernommen: sein Schluss, wonach die geheime Wahl einen „Preis“ habe und Wähler nichts erfahren. Das wertet und kommt der gestrichenen Behauptung zu nahe. Sein Einwand bleibt gültig: Der Schluss ist nah an „mindestens fünf“ und hat wenig Gefühl.

**Faktenprüfer:** kein Satz falsch, einer zu stark: Die vier Fraktionen „wollen“ klang wie eine Tatsache, belegt ist die Ankündigung. Geändert, ebenso „Sicher ist nur“ in „Sicher ist“. Belege je Fraktion stimmen und waren am Wahltag aktuell; bei SPD und Grünen steht jetzt die genauere Meldung vom 7.12., bei der Linken ist der Zeitpunkt der zweiten Kandidatur berichtigt. Keine Schuldzuweisung und keine unbelegte Negativbehauptung im Text. Diese letzten Wortänderungen kamen nach beiden Prüfungen und folgen ihren Vorschlägen; eine weitere Runde gab es nicht.

## 10. Vorbereitung der Standbildproben (30.12.2026)
Nach der Nachprüfung zu 7f522cf. **Nichts gerendert, kein Bild erzeugt.** Der Code ist nur auf Typen, Regeln und Verweise geprüft; wie es aussieht, zeigt erst der Render.

**Text:** Letzte Korrektur übernommen: „Aus welchen Fraktionen diese Stimmen kamen, zeigt das Wahlergebnis nicht. Denn die Wahl war geheim.“ 116 Wörter, rund 46 Sekunden mit Ruhemomenten.

**Szene 3 war überladen.** Der alte Plan hatte gleichzeitig Foto, Balken, Linie, fünf Schilder, zwei Überschriften, Quelle und Untertitel, dazu nur rund 5 s für die Namen. Unsere Regel sind höchstens zwei Ebenen. Jetzt zwei Schritte: erst die Latte, dann nur die fünf Namen als gleiche graue Liste. Ohne Überschriften, damit nicht das BSW als einzelnes Schild heraussticht. Ein stilles Handy-Bild davon steht wie von ChatGPT verlangt noch aus.

**Vorbereitet** (`Phase10bStandbild`, `animationen/src/szenen/phase10b-standbilder.tsx`):

| Bild | Inhalt | Darauf achten |
|---|---|---|
| Szene 1 | alter Noir-Grund, altes Halbrund, alte Schrift und „?“-Punkte aus Reel 14, neu angeordnet: Zahlen oben, Halbrund größer darunter | erkennt man den Kanal sofort, wirken die Punkte zu keiner Partei gehörig |
| Szene 4 | gelbe Zettel, ein leerer Umriss, Linie bei 42 | versteht man „eine fehlt“ ohne Ton |
| Szene 4, Anschluss | Filmbild 20 mit weißem Zettel an derselben Stelle | passt der Schnitt von Noir zu hellem 3D. Zusätzliches Kontrollbild, weil sich der Übergang an Szene 4 allein nicht beurteilen lässt |
| Szene 8 | amtlicher Ausschnitt, darunter der Wortlaut groß | Lesbarkeit am Handy |

Die fünf Bauteile aus Reel 14 sind dafür nur freigegeben (`export`), nicht verändert.

**Zwei Fehler im Plan gefunden:** Bei Filmbild 0 hätte der fehlende Zettel auf einer blauen AfD-Karte gelegen, das wäre eine Zuordnung gewesen; Einstieg jetzt bei Bild 20 über der Urne. Und die geforderten 56 px sind mit dem unveränderten PDF-Ausschnitt nicht erreichbar, deshalb steht der Wortlaut zusätzlich groß darunter.

**Nach der Freigabe** entsteht zuerst der Ausschnitt `public/phase-10b/verfassung-art65.png` (privat, nicht im Repo) aus dem [amtlichen PDF](https://www.landtag.sachsen-anhalt.de/fileadmin/Downloads/Rechtsgrundlagen/Gesetze_8.WP/20260601_Landesverfassung_LV1.pdf), dann die vier Standbilder. `swift ausschnitt.swift landesverfassung.pdf verfassung-art65.png`:

```swift
import PDFKit
let a = CommandLine.arguments, f: CGFloat = 6
let r = CGRect(x: 43, y: 667.5, width: 467, height: 97.5)
let dokument = PDFDocument(url: URL(fileURLWithPath: a[1]))! // eigene Variable, sonst ist die Seite leer
let seite = dokument.page(at: 27)!
let c = CGContext(data: nil, width: Int(r.width * f), height: Int(r.height * f), bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
c.setFillColor(.white); c.fill(CGRect(x: 0, y: 0, width: r.width * f, height: r.height * f))
c.scaleBy(x: f, y: f); c.translateBy(x: -r.minX, y: -r.minY); seite.draw(with: .mediaBox, to: c)
try! NSBitmapImageRep(cgImage: c.makeImage()!).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[2]))
```

```bash
npx remotion still Phase10bStandbild <ziel>.png --props='{"szene":"4-anschluss"}'
```

## 11. Standbilder gerendert (30.12.2026)
Mit Armans Freigabe lokal erzeugt: PDF-Ausschnitt und vier Standbilder in `animationen/public/phase-10b/` (privat, nicht im Repo). Keine Stimme, kein Video, kein Download.

Erst der Render hat diese Fehler gezeigt, alle behoben und neu gerendert:
- **Anschluss:** Auch bei Filmbild 20 lag der weiße Zettel vor blauen AfD-Karten. Abschnitt 10 lag damit falsch. Der Film beginnt jetzt dunkel und ohne Farbe; das passt zugleich besser zum Noir-Bild davor. Wie die Farbe zurückkommt, ist nur geplant und nicht in Bewegung geprüft.
- **Dokument:** Unten war eine Zeile angeschnitten, der Text saß außermittig. Jetzt enger Zuschnitt nur mit Überschrift und Absatz 1.
- **Szene 1:** Untertitel brach mit einem einzelnen Wort um, die „?“-Punkte saßen zu dicht am Halbrund.
- Das Ausschnitt-Skript lieferte zuerst eine leere Seite; oben berichtigt.

**Offen:** Urteil von Arman und ChatGPT am Handy, Szene 3 als stilles Bild, Bewegung und Ton.

## 12. Bildkorrektur nach dem Bildreview zu 3ff6b19 (30.12.2026)
Nur Standbilder, lokal in `animationen/public/phase-10c/` (privat). Keine Stimme, kein Video, kein Download, keine Installation. Jede Szene hängt im Code an der Zeit, die Bilder sind also echte Momente der geplanten Bewegung. **Die Bewegung selbst hat noch niemand als Video gesehen.**

**Was unsere besseren alten Szenen gemeinsam haben** (Kontaktbögen Reel 13 v2, 14, 18): echte Fotos im Fenster, Papier mit Licht und Schatten, eine Zahl als Held. Die schwachen bestehen aus Punkten auf leerem Schwarz.

| Bild | Vorher | Jetzt |
|---|---|---|
| Szene 1 | Punkte und Fragezeichen auf leerem Grund | 44 weiße Stimmen gegen 39 blaue Sitze als zählbare Stöße, dahinter der echte Plenarsaal im Querformat-Fenster. Die Frage ist als Höhenunterschied sichtbar |
| Szene 1b (Ersatz) | – | Halbrund aus präzisen Segmenten, näher am alten Einstieg, aber ohne echtes Bild |
| Szene 4 | drei gelbe Blöcke, gestrichelter Kasten | 7 × 6 Felder: 41 angekreuzte Zettel, eines leer. „Eine fehlt“ lässt sich nachzählen |
| Übergang 4 → 5 | abgedunkelter, entfärbter Saal mit aufgeklebtem Rechteck | Kamera fährt ins leere Feld, das Feld öffnet sich als Fenster in den voll beleuchteten Saal |
| Szene 8 | vollständiger Satz unter dem Auszug, dazu Untertitel | Auszug größer als Blatt, darunter nur noch drei Wörter |

**Übergang im Detail:** Statt eines Filters hat Blender den Saal neu gerechnet (`blender/szene2_geheim.py`, nutzt den unveränderten Phase-09-Aufbau). Alle 83 Karten sind gleich grau, dadurch gibt es keine Partei, zu der der weiße Zettel gehören könnte. Er ist ein echtes Objekt mit Schatten und zählt mit: Eine graue Karte dahinter ist solange ausgeblendet, es bleiben 83.

**Remotion-Skill:** `remotion-markup` geprüft und genutzt (`interpolate` mit eigenen Kurven, `scale`/`translate`/`rotate` statt `transform`). Kein neues Paket.

**Ehrlich offen:**
- Szene 1 nimmt das Stapelmotiv aus Szene 6 vorweg. Gedacht als Klammer (Frage in 2D, Antwort in 3D); ob das trägt oder sich wiederholt, muss das Review entscheiden. Sonst Variante 1b.
- Die orange Linie lässt fünf Lagen überstehen. Das ist nur der Unterschied 44 minus 39, nicht fünf bestimmte Stimmen.
- Bilder 20–137 des Saals müssen für das Video neu gerendert werden, geschätzt rund 15 Minuten bei 7 bis 8 s je Bild. Danach muss ein Schnitt auf die vorhandenen Stapel folgen, weil der alte Film dort noch Parteifarben zeigt.
- Szene 3 als stilles Handy-Bild steht weiter aus.

## 13. Vollständige Bildübersicht nach dem Review zu 2c24ba4 (30.12.2026)
Alle neun Szenen liegen als Standbild vor: `animationen/public/phase-10c/uebersicht.png` (privat). Keine Stimme, kein Video, kein Download, keine Installation.

**Szene 1 und 6 getrennt:** Szene 1 zeigt nur noch 44 gegen 39, ohne Linie. Die Linie bei 39, die fünf abgehobenen Zettel und „mindestens 5 aus anderen Fraktionen“ kommen erst in Szene 6. Dort steht keine 44 mehr. Szene 9 schließt den Bogen: Ohne die fünf enden die Sitze vor der Linie bei 42.

**Anschluss an den Phase-09-Film, gemessen** (dasselbe Filmbild neu und alt; Ähnlichkeit SSIM, 1 = gleich):

| Bild | Ähnlichkeit | Befund |
|---|---|---|
| 137 | 0,978 | Bänke im alten Film noch in Parteifarben, sonst gleich |
| 155 | 0,990 | alte Farben noch am Rand |
| 177 | 0,998 | kein sichtbarer Unterschied |
| 239 | 0,998 | kein sichtbarer Unterschied |

Holz- und Stapelfarbe (je eine Stichprobenfläche) stimmen in allen vier Bildern auf den Farbwert genau, die Kamerapunkte in den drei verglichenen Bildern (137, 177, 239) auf ein Zehntel Pixel. **Der Wechsel gehört auf Bild 177, nicht auf 137.** Neu zu rendern sind also 157 Bilder (20–176), geschätzt gut 20 Minuten. Das zusätzliche Licht auf dem Einzelzettel blendet nach dem Einwurf aus, und die 39 Sitze werden erst blau, wenn sie zum Vergleich nach vorn fliegen.

**Kartenzahl:** `szene2_geheim.py` zählt bei jedem Bild mit und bricht ab, wenn es nicht 83 Karten und 83 Sitze sind. In allen sechs Kontrollbildern 83. Szene 4: 41 Zettel und ein leeres Feld. Latte: 39 von 42, in Szene 9 39 und 5 Plätze.

**Ohne Ton verständlich? Eigene Einschätzung, kein Test mit Zuschauern:**

| Szene | Was man stumm versteht | Erklärt die Bewegung etwas? |
|---|---|---|
| 1 | mehr Stimmen als Sitze | ja, die Zahl wächst mit dem Stoß |
| 2 | Name, Partei, Ort | nein, reine Einordnung |
| 3a | 39 reichen nicht für 42 | ja, die Reihe bleibt vor der Linie stehen |
| 3b | wer was angekündigt hat | wenig, sie ordnet nur |
| 4 | genau eine Stimme fehlt | ja, die Fahrt führt ins leere Feld |
| 5 | alle Zettel sehen gleich aus | ja, das ist die geheime Wahl |
| 6 | über der 39 bleiben mindestens fünf | ja, sie heben sich über die Grenze |
| 7 | auf den Zetteln steht kein Name | nein, Ruhepunkt |
| 8 | geheime Abstimmung steht in der Verfassung | ja, die Markierung führt zum Wort |
| 9 | ohne die fünf reicht es nicht | ja, die fünf verschwinden, die Linie bleibt |

**Szene 3b am Handy:** Fünf Namen sind lesbar (88 px), der Untertitel hat Platz. Gegenüber Abschnitt 10 sind die Gruppenzeilen zurück, weil man sonst ohne Ton nicht versteht, wozu die Namen da stehen. Überladen war damals die gleichzeitige Latte samt Foto; die steht jetzt getrennt in 3a.

**Korrigierte Fehler aus dem ersten Render:** Zettel in Szene 6 zu dunkel, Figur in Szene 7 durchscheinend, leere Plätze in 3a und 9 kaum sichtbar.

**Offen:** Bildabnahme. Danach die integrierte Probe mit Bild und Ton; dafür braucht es Armans Freigabe für Stimme, die 157 Saalbilder und den Video-Render.

## 14. Vollständiges Video „Fünf Stimmen“ (30.12.2026)
Mit Armans Freigabe produziert: neue Sprecheraufnahme, 157 Saalbilder, vollständiger Render. Datei (privat): `animationen/public/fuenf-stimmen/fuenf-stimmen.mp4`, 1080 × 1920, 30 Bilder/s, 48,3 s. Komposition `FuenfStimmen` (`src/szenen/fuenf-stimmen.tsx`). Nichts installiert, heruntergeladen oder veröffentlicht. Die Wörter des Sprechertexts sind unverändert, nur Pausen kamen dazu.

**Stimme:** Drei Fassungen mit der eigenen Stimmvorlage, je Satz die passendste nach Satzmelodie und Tempo. Pausen: 0,9 s vor und 1,0 s nach „Mindestens fünf …“, 0,6 s vor und 1,2 s nach „Denn die Wahl war geheim“.

**Geprüft am fertigen MP4:**

| Punkt | Ergebnis |
|---|---|
| Verständlichkeit (Spracherkennung) | 98,3 % der 116 Wörter, mit und ohne Mischung gleich; die einzige Abweichung ist die Schreibweise „AfD-Politiker 44“ |
| Lautheit | −14,3 LUFS |
| Saalbilder | 157 neue, 220 insgesamt, bei jedem neuen Bild 83 Karten gezählt |
| Schnitte, Untertitel, Quellen | in Standbildern aus dem MP4 angesehen: nichts abgeschnitten, Quelle in jeder Szene mit Zahlen oder Foto |

**Beim Prüfen gefunden und behoben:**
- Die orange Linie stand gut eine Sekunde halb gezogen im Bild. Jetzt markiert sie erst die Höhe der 39 Sitze und läuft auf „Mindestens“ zu den Stimmen hinüber.
- Das Papiergeräusch lag bei „ist gewählt“ nur 4 dB unter der Stimme, jetzt 8 dB.
- „0 AfD-Sitze“ stand drei Sekunden im Bild, Zahlen lagen auf dem wachsenden Stoß, die Figur hatte einen dunklen Kasten, ein Schwenk zeigte kurz eine leere Fläche.
- Ein grüner Sitzrest am linken Rand des alten Films ist in der Kopie für dieses Video entfärbt. Das Phase-09-Original ist unverändert.

**Schwachstellen:**
- Vier Nahtstellen der Stimme (rund 9,4 s, 31,9 s, 35,3 s und 41,4 s) springen messbar in der Tonhöhe. Arman hat das fertige Video gehört: Die Stimme klingt gut (30.12.2026).
- Beim Sortieren liegen rund eine Sekunde lang drei Stapel im Bild, nur der mit den 44 ist beschriftet.
- Die amtliche Zeile in Szene 8 ist klein. Die drei wichtigen Wörter stehen deshalb groß darunter.
- Kein Foto von Siegmund, weil dafür ein Download nötig wäre.
- Der Agent `video-kritiker` stand bei der Schlussprüfung nicht zur Verfügung. Die Bildprüfung ist also keine unabhängige.

**Dauerhafte Regeln:** Armans Gestaltungsgrundsätze stehen am Anfang von [regie-system.md](../../planung/regie-system.md), ausdrücklich als Orientierung und nicht als Vorlage.

**Vor einer Veröffentlichung:** prüfen, ob die Herkunft der Stimmen inzwischen bekannt ist; Musik und Fotos in der Caption nennen (Kevin MacLeod CC BY 4.0, Olaf Kosinsky CC BY-SA 3.0 de, Torsten Maue CC BY-SA 2.0).

**Projektprüfung:** öffentlich 0 Fehler, 2 bekannte Hinweise, 234 Python- und 21 Node-Tests, 64 Kompositionen. Die Produktionsprüfung gegen den Hauptordner schlägt weiter fehl: 16 private Dateien der Phasen 08a bis 10c und dieses Videos liegen nur im Arbeitsordner. Die beiden freigegebenen Videos, der Phase-09-Film und die Phase-10a-Videos sind unverändert.
