# Der Strichermittler – Einstieg für alle Agenten

Mit Arman auf Deutsch, kurz und klar. Zuerst den Modus bestimmen, dann nur lesen, was die Tabelle für die Aufgabe nennt. Laufende Überarbeitung: [PROJEKTSTAND.md](PROJEKTSTAND.md) lesen und bei Übergabe ergänzen. Solange dort steht, dass die Produktion ruht, gilt das vor jedem Modus hier.

## 1. Modus bestimmen
Im Zweifel gilt der kleinere Modus. „Prüfen“, „verbessern“, „aufräumen“ oder „Fehler beheben“ ist **kein** Produktionsauftrag.

| Modus | Erlaubt | Nicht erlaubt |
|---|---|---|
| **Analyse/Review** | lesen, messen, vorhandene Videos ansehen | Dateien ändern (außer Bericht), Medien erzeugen |
| **Technische Wartung** | Code, Tests, Texte ändern, committen auf eigenem Branch | Medien erzeugen, Exporte überschreiben |
| **Konzept** | Themen, Skript, Szenenplan, Faktenprüfung | Stimme, Flow, Rendern |
| **Vorhandene Medien** | schneiden, Szenen ändern, im genannten Umfang rendern | neue Stimme oder Bilder ohne Auftrag |
| **Videoproduktion** | alles in [PRODUKTION.md](PRODUKTION.md) bis zur Ablage, ohne Zwischenfragen | Kostenpflichtiges, Veröffentlichen |
| **Veröffentlichen** | nur das, was Arman für genau dieses Video sagt | alles andere |

Immer Armans ausdrückliches OK: Kosten (Flow-**Clips**, ElevenLabs), Hochladen/Posten, Downloads außer Fotos/Clips von Wikimedia, Pexels, Pixabay und frei lizenzierter Musik.

## 2. Was wofür lesen
Jede Regel hat **eine** Fundstelle. Widerspricht etwas, gilt die Datei aus dieser Tabelle. Widersprüche dort beheben, keine neue Notizdatei anlegen.

| Aufgabe | Lesen |
|---|---|
| Ausrichtung, Haltung, Politik/Promis | [planung/kanal.md](planung/kanal.md) |
| Themen suchen und auswählen, recherchieren, Short oder lang | [planung/themen.md](planung/themen.md) |
| Skript, Belege, Nachgestelltes | [planung/reel-regeln.md](planung/reel-regeln.md) und für Übergänge und Sprechsprache [planung/erzaehlformen.md](planung/erzaehlformen.md); 16:9 zusätzlich [planung/langvideo-regeln.md](planung/langvideo-regeln.md) |
| Szene, Bild, Bewegung, Klang, Untertitel | [planung/regie-system.md](planung/regie-system.md) |
| Ganzes Video, Abnahme, Cover, Ablage, Recht | [PRODUKTION.md](PRODUKTION.md) |
| Figur, Posen, Prompts | [figur/MASTER.md](figur/MASTER.md) |
| Stimme | [planung/stimme.md](planung/stimme.md) |
| Werkzeuge, Befehle, Speicherorte, technische Fallen | [tools/LIES-MICH.md](tools/LIES-MICH.md) |
| Zuschauerdaten | [planung/kanal-lernen.md](planung/kanal-lernen.md) |

Nur zum Nachschlagen: `planung/einstiege.md`, `planung/visuelle-techniken.md`, `planung/stil-register.md`, `planung/video-ideen.md`. Nie als Anweisung: `docs/`.

## 3. Drei Arten von Regeln
- **Verbindlich:** Fakten, Belege, Kennzeichnung, Personen- und Datenschutz, Kosten, Figur, Technik, Lesbarkeit. Keine Ausnahme.
- **Empfehlung:** Gestaltung. Mit einem Satz Begründung in der `notiz` der Szene darf man abweichen.
- **Hypothese:** alles über Zuschauerwirkung, solange [planung/kanal-lernen.md](planung/kanal-lernen.md) keine Daten dazu hat. Nie als bewiesen ausgeben.

Berichte kurz: Ein Eintrag im Projektstand reicht, wenn nichts anderes verlangt ist. Neue Regel nur, wenn sie an **zwei** Videos nötig war oder Arman sie ausspricht, und dann eine alte ersetzen oder kürzen.

## 4. Schutz und Git (verbindlich)
- Das Repo ist **öffentlich**: nur Code und Texte. Nie Stimme, Videos, Posen, Screenshots, Fotos, Zugangsdaten. Neue Medienordner erst gegen `.gitignore` prüfen.
- Alles auf der SSD T7, nichts auf dem Mac-Speicher.
- Vorher `git pull`, kleine deutsche Commits, kein Force-Push. Fremde uncommittete Arbeit nicht anfassen.
- Vor jedem Commit `python3 tools/pruefen.py`.
