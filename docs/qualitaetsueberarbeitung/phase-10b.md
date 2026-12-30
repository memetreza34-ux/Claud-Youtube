# Phase 10b – Mix aus alter und neuer Fassung: Sprechertext, Szenenplan, Regeln (30.12.2026)

Auftrag: Armans Gestaltungsmix umsetzen, zuerst als Text und Plan. **Keine Aufnahme, kein Render, kein Download, keine Installation.** Bestehende Videos sind unverändert.

- Sprechertext: [probe-fuenf-stimmen-v2.txt](../../skripte/sprechtexte/probe-fuenf-stimmen-v2.txt)
- Belege, Einstiegsvergleich, Szenenplan: [probe-fuenf-stimmen-v2.md](../../skripte/probe-fuenf-stimmen-v2.md)

## 1. Was andere und was wir beim Erzählen gut machen
Ausgewertet nach Transkripten: fünf Shorts und zwei lange Videos von Hood Informatik, ein langes Video von Simplicissimus, dazu neun eigene Skripte. Beobachtung, keine Messung von Zuschauerwirkung.

| Methode | Gesehen bei | Für uns |
|---|---|---|
| Die Frage wird einmal gestellt, dann erst neu geöffnet, wenn man genug weiß, um sie besser zu verstehen | Hood, langes Video zum Berliner Datenleck | Unsere Frage „Woher?“ wird nach der Antwort zu „Nur von wem?“ |
| Nach dem Einstieg folgt sofort eine Handlung mit Akteur, kein Datum und keine Einordnung | Hood, Shorts zu 1Password und WhatsApp | Satz zwei nennt Siegmund und was er will |
| Das Naheliegende wird ernst genommen und dann widerlegt | Hood, warum Zahlen nicht geholfen hätte | „Die AfD allein reicht nicht, alle anderen wollten nicht. Trotzdem …“ |
| Eine Person führt durch einen großen Vorgang, der Schluss kehrt mit neuem Wissen zu ihr zurück | Simplicissimus, Hansa-Marktplatz | Der Stimmzettel aus dem Einstieg liegt am Ende ohne Namen da |
| Der Schluss sagt, was es bedeutet | Hood, Mirai-Botnetz | Letzter Satz: Was den Wählern niemand gesagt hat |

Nicht übernommen: Begrüßung zwischen Frage und Antwort, viele Fachwörter hintereinander, Verabschiedungsformel.

**Eigene Stärken:** Reel 13 v2 (jeder Satz folgt aus dem vorigen) und Reel 18 (echter Widerspruch, der Schluss greift ihn auf). **Eigene wiederkehrende Fehler:** Begrüßung vor der Antwort, Datumslisten, Formelfragen wie „Wie geht das?“, Ankündigungen und Standardschlüsse. Das alte Reel 14 hatte 38 Sätze, und „geheim“ fiel erst nach 86 Sekunden.

## 2. Sprechertext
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
2. **Länge.** Rund 50 Sekunden statt 29. Ob die Vorgeschichte die Zeit wert ist, kann nur ein Vergleich mit Zuschauern zeigen.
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
