# Phase 01 – Technische Produktionssicherheit

Stand 22.12.2026 · Branch `qualitaet-phase-01` · umgesetzt von Claude, unabhängiges Review durch ChatGPT steht aus.
Keine neuen Medien, keine Render, keine Voiceovers, keine Flow-Credits, keine Downloads, keine Veröffentlichung.

## 1. Ausgangszustand

- Der Auftrag beruht auf `d3f48b1` (main). Der tatsächliche Arbeitsstand war 14 Commits weiter: `37d80cb` (`wochenrunde-2026-12-21`). Darauf baut dieser Branch auf, sonst wären die Reels 11–18 und der erweiterte Plan-Prüfer verloren gegangen. Die vier Doku-Commits vom 22.12. auf main sind eingemischt.
- Im Haupt-Checkout liegt unfertige Arbeit an Reel 17/19 (nicht committet, anderer Branch). Sie wurde nicht angefasst.
- Es gab keine automatisierten Tests. `regie-pruefen.mjs` prüfte Lücken und Überschneidungen schon, aber mit 0,05 s Toleranz und ohne Registrierung und Kompositionslänge.

## 2. Bestätigte Probleme, Ursachen, Lösungen

| Problem (alt) | Ursache | Lösung |
|---|---|---|
| `zeitmarken.py`: Marke fehlt → Exit 0, Datei überschrieben | nur Ausgabe „NICHT GEFUNDEN“, danach wurde trotzdem geschrieben | erst alles prüfen, dann über eine Nachbardatei umbenennen; sonst Exit 1 und die alte Datei bleibt |
| `@ab` konnte das eigene Wort überspringen | Vergleich mit auf 0,01 s gerundeter Zeit | Suche über den Wortindex |
| doppelte Marken, kaputte Wortlisten | keine Prüfung | Fehler bzw. „nicht geprüft“, auch bei NaN, negativen und rückwärts laufenden Zeiten |
| **Zeitdateien von Reel 10 und 16 waren von Hand geändert** und wären beim nächsten Lauf still verloren gegangen | kein Weg, eine Zeit fest vorzugeben | `name: @zeit 60.96` und `name: =wort`; beide Listen erzeugen jetzt genau die vorhandenen Dateien; `--pruefen` vergleicht nur |
| `Regie.tsx`: Lücke → letzte Szene, nicht eingetragene Szene → leeres Bild, unbekanntes Icon → Kreis | Ersatzwerte `?? plan[plan.length-1]`, `?? null`, `?? Circle` | `src/regie/validierung.ts`: bildgenau, eine Regel für Prüfer und Renderer. Der Renderer bricht mit Liste ab, geprüft wird einmal je Plan |
| Landkarte konnte in den ersten Bildern fehlen | `fetch` ohne `delayRender` | Rendern wartet, bei fehlender Datei Abbruch |
| Absturz eines Prüfers sah aus wie ein Fehlerbefund (Python: Exit 1) | keine gemeinsame Konvention | `tools/pruefergebnis.py`: 0 OK/HINWEIS, 1 FEHLER, 2 NICHT_GEPRUEFT, Schlusszeile, `--json` |
| `randpruefung.py` meldete „ok: nichts angeschnitten“ bei **0 gelesenen Bildern** und konnte ein altes Video prüfen | leere Liste galt als „keine Funde“ | 0 Bilder → Exit 2, altes Video wird vor dem Rendern gelöscht |
| `endkontrolle.sh`: ffmpeg-Abbruch → „keine schwarzen Stellen“; −14 LUFS wurde nur angezeigt | `\|\| echo keine` hinter der ganzen Pipe | Abbruch → Exit 2; Lautheit ±1 LU und Auflösung werden wirklich geprüft |
| `tonpruefung.py`: gleiches Wort an anderer Stelle verdeckte einen Fund | Vergleich über den Wortlaut statt die Stelle | Vergleich über Wortnummern |
| `tonpruefung.py`: **jede** gehörte Ziffer galt als richtig (19 statt 90) | Ziffern wurden durchgewinkt | Zahlwort und Ziffer werden als Wert verglichen, sonst „ZAHL?“ |
| `tonpruefung.py`: alte Abschrift, stiller Modell-Download | feste Zwischendatei, Whisper-Standardverhalten | Datei wird vorher gelöscht; fehlt das Modell → Exit 2 |
| `hook.py --varianten`: Gewinner schon bei einer Variante | keine Mindestzahl | mindestens 5 verschiedene, keine leeren/doppelten, Bester ≥ 8, sonst Exit 1 ohne Gewinner; `--diagnose` für einzelne Ideen |
| `--varianten` ignorierte `--lang`/`--short`; „1.“ zählte als Zahl im Hook | Angaben nicht weitergereicht | behoben; Punkteregeln selbst unverändert (Phase 05) |
| `szene.sh` brach bei der ersten Prüfung ab | Exit-Codes gingen verloren | alle Prüfungen laufen, Übersicht, gemeinsamer Exit-Code |
| Remotion-Pakete teils mit `^` | gemischte Schreibweise | alle fest auf 4.0.541 (Sperrdatei enthielt schon überall diese Version) |
| `.gitignore`: neuer Ordner in `public/`, lose Videos, `.env` ungeschützt | nur bekannte Ordner eingetragen | `public/` ist zu, freigegeben sind nur `figur/`, `karten/`, `klang/` |
| 8 ESLint-Fehler in älteren Reels | ungenutzte Angaben, `from={0}` | behoben, ohne Bildänderung |

Überschneidungen gelten immer als Fehler: Der Renderer zeigt nie zwei Szenen gleichzeitig, eine Überschneidung kann also kein gewollter Übergang sein.

## 3. Zentraler Prüfablauf

```bash
python3 tools/pruefen.py                                   # öffentlich: Code, Texte, Tests (~15 s)
python3 tools/pruefen.py --produktion                      # auf der T7: dazu Medien, Ton, Werkzeuge
python3 tools/pruefen.py --produktion --komposition ReelX  # Plan und Dateien nur eines Videos
python3 tools/pruefen.py --nur schutz                      # einzelner Schritt, z. B. vor dem Commit
```

Die öffentliche Prüfung sagt am Ende ausdrücklich, dass sie keine Produktionsfreigabe ist. Fehlende private Dateien heißen dort „NICHT GEPRÜFT“, mit `--produktion` sind sie Fehler. `preflight.sh` und `regie-pruefen.mjs` wurden weiterverwendet, nicht nachgebaut.

## 4. Testergebnisse (22.12.2026, selbst ausgeführt)

| Prüfung | Ergebnis |
|---|---|
| Python-Tests (`tests/test_*.py`) | 53 von 53 bestanden, 0 übersprungen |
| Node-Tests (`tests/regie.test.mjs`, mit echter `Regie.tsx` und Attrappen für Remotion) | 14 von 14 bestanden |
| TypeScript, ESLint, Syntax | 0 Fehler |
| Kompositionen | 59 eingetragen, 21 mit Szenenplan bildgenau geprüft, 0 Fehler |
| Zeitdateien | 10 von 10 passen zu Marken **und** Ton; 4 Hinweise auf mehrdeutige Wortanfänge (Reel 18, Video 02, Video 03) |
| Öffentliche Prüfung | Exit 0, OK |
| Produktionsprüfung mit den Medien des Haupt-Checkouts | Exit 0, HINWEIS (die 4 oben) |
| `endkontrolle.sh` an drei fertigen Videos | Reel 18 −13,9 · Reel 16 −14,4 · Short 03a −14,1 LUFS, alle OK |

**Gegenprobe am alten Code (`37d80cb`):** Dieselben Tests fallen dort durch: Zeitmarken 14 von 14, Hook 8 von 10, Shell-Skripte 10 von 10. Ein Teil davon scheitert nur an der neuen Schlusszeile. Darum die drei Kernfälle zusätzlich nur nach Exit-Code: fehlende Marke 0 → 1, Wettbewerb mit einer Variante 0 → 1, Randprüfung ohne Bilder 0 → 2.

**Beim Testen gefunden:** `$VON–$BIS` in meiner eigenen `szene.sh` brach in der macOS-Bash ab, weil der Gedankenstrich als Teil des Namens gelesen wird. `pruefen.py` sucht jetzt in allen Shell-Skripten danach.

### Nicht ausgeführt

- **Echter Render** (verboten): `szene.sh`, `randpruefung.py` und der neue Abbruch in `Regie.tsx` liefen nur mit Attrappen. Auch die Wartezeit der Landkarte ist im echten Chrome ungeprüft.
- **Whisper-Lauf** der Tonprüfung: Vergleich und Fehlerwege sind getestet, eine neue Abschrift wurde nicht erzeugt.
- **`npm ci`** in einem leeren Checkout (wäre ein Download): geprüft ist nur, dass package.json, Sperrdatei und Installation übereinstimmen.
- 38 der 59 Kompositionen sind ältere Reels, Cover oder Bausteine ohne lesbaren Szenenplan. Dort sind nur Eintragung und Dateien geprüft.

## 5. Verbleibende Risiken

1. 8 Dateinamen entstehen erst beim Rendern und sind vorab nicht prüfbar.
2. Der Abbruch in `Regie.tsx` kann einen bisher „irgendwie“ durchlaufenden Plan stoppen. Alle 21 vorhandenen bestehen, Reel 17/19 ebenfalls (einzeln geprüft).
3. `STEHT`, `STILL`, `RAND` und `BAND` bleiben Hinweise. Ob sie abgearbeitet wurden, prüft kein Programm.
4. Branch `wochenrunde-2026-12-15` und die offene Reel-17/19-Arbeit sind hier nicht enthalten. Nach dem Zusammenführen `pruefen.py --produktion` erneut laufen lassen.
5. Die Prüfung läuft nur, wenn jemand sie startet. Es gibt keinen Git-Hook und keine GitHub-Aktion.

## 6. Antworten an ChatGPT

**1. Welche Probleme sind bestätigt?** Alle vier Kernpunkte: Zeitmarken, stille Ersatzszene, unklare Exit-Codes, Hook-Wettbewerb ohne Mindestzahl. Auch der Fehler mit wiederholten Wörtern in der Tonprüfung.

**2. Wo widerspreche ich?**
- Der Ausgangspunkt war veraltet. Wer `d3f48b1` prüft, bewertet nicht den Code, mit dem produziert wird. Vor jeder Phase zuerst alle Branches holen.
- „Szenenpläne sind ungeprüft“ stimmt nur halb: `regie-pruefen.mjs` fand Lücken und Überschneidungen. Es fehlten Registrierung, echte Länge und Bildgenauigkeit. In den vorhandenen 21 Plänen gab es keinen einzigen solchen Fehler. Die Absicherung ist richtig, hat aber **kein bestehendes Video verbessert**.
- Kreative Hinweise sollten nicht zu harten Fehlern werden. Sonst wird für den Prüfer gebaut statt für Zuschauer.

**3. Was wurde übersehen?** „ok“ bei 0 Bildern, „keine“ nach ffmpeg-Abbruch, nie geprüfte Lautheit, durchgewinkte Zahlen, alte Abschriften und Videos als Prüfgrundlage, von Hand geänderte Zeitdateien, Landkarte ohne Warten, wirkungsloses `--lang`/`--short`, Lücken in `.gitignore`.

**4. Was ist doppelt?** Die Anweisungen umfassen rund 18.700 Wörter in 18 Dateien. Ablauf und Abnahme stehen in `PRODUKTION.md`, `AGENTS.md`, `CLAUDE.md` und im Skill `video-produzieren`. Vier Bildprüfer enthalten je eine eigene Fassung derselben ffmpeg-Lesefunktion. `STILL` (bewegung) und `STEHT` (neuigkeit) messen fast dasselbe. Vorschlag für Phase 02: eine Abnahmeliste, alles andere verweist darauf.

**5. Welche technischen Ursachen begrenzen die Qualität?**
- **Kein Überlappen:** `Regie` zeigt genau eine Szene. Weiche Übergänge, Bild-vor-Ton-Schnitte oder ein Objekt, das in die nächste Szene wandert, gehen nur innerhalb einer eigenen Szene.
- **Alles ist Sonderbau:** In den Reels 12–18 sind 88 von 88 Szenen vom Typ `eigen`. Der Bausteinkasten wird nicht benutzt, jede Szene beginnt bei null und Fehler wiederholen sich.
- **Ton nach Schema:** Szenenwechsel und Einblendungen bekommen feste Klänge mit fester Lautstärke. Das klingt gleichförmig.
- **Der Kritiker sieht Standbilder.** Tempo, Betonung und das Zusammenspiel von Satz und Bild beurteilt niemand.

**6. Drei Verbesserungen mit dem größten Einfluss (Einschätzung, nicht gemessen):**
1. **Echte Zuschauerdaten.** `kanal-lernen.md` enthält bis heute keine einzige Auswertung. Ohne Haltekurve optimieren wir auf eigene Vermutungen. Dafür muss Arman sich einmal in YouTube Studio und Instagram anmelden.
2. **Skript vor Bild:** erste 15 Sekunden, Fallhöhe, eine durchgehende Geschichte. Kein Effekt rettet einen Text, den man nicht nacherzählen kann.
3. **Echte Bilder und Belege als Hauptbild** statt abstrakter Animation. Das deckt sich mit Armans Rückmeldungen zu Reel 10 und 14.

**7. Welche Prüfungen täuschen Sicherheit vor?**
- **Hook-Punkte:** Sie messen Form (Länge, Fragezeichen, Zahl, „du“). Fünf für die Tests frei erfundene Hooks bestehen den Wettbewerb. 8 Punkte heißen „regelkonform“, nicht „gut“.
- **`neuigkeit.py`** misst geänderte Pixel, nicht neue Information. Wackeln besteht, eine starke ruhige Einstellung fällt auf.
- **Note ≥ 8 von `video-kritiker` und `skript-pruefer`:** ein Sprachmodell bewertet ein Sprachmodell, bis zu drei Runden lang. Ohne Eichung an echten Videos steigt die Note, nicht zwingend die Qualität.
- **`cover_test.py`** misst nur das Format und meldet deshalb jetzt nie „OK“.
- **Auch diese Tests:** Sie sichern die Technik. Über die Wirkung sagen sie nichts.

**8. Was sollte sich vor der nächsten Phase ändern?**
- Review gegen diesen Branch, nicht gegen main. Danach entscheidet Arman über das Zusammenführen, auch von `wochenrunde-2026-12-15` und Reel 17/19. Sonst wächst jede Phase auf einem anderen Stand.
- 12 Phasen mit nur einem Test-Short am Ende sind zu spät. Bei neun gleichzeitig geänderten Bereichen lässt sich nicht sagen, was gewirkt hat. Besser nach Phase 06 (Skript) und nach Phase 10 je ein Vergleich, zunächst mit vorhandenen Videos.
- Zuschauerdaten von Phase 11 nach vorn ziehen, vor Hook und Skript.
- Die webgo-Fragen (Begrüßung ab 6,16 s, Erklärung ab 28,46 s) sind gute Hypothesen. Sie gehören an die Haltekurve, nicht an ein weiteres Regelwerk.
