# Werkzeuge, Orte, technische Fallen

Nur aufschlagen, was gerade gebraucht wird. Alle Befehle aus dem Repo-Ordner. Was erlaubt ist, regelt der Modus in [AGENTS.md](../AGENTS.md).

## Orte (alles auf der SSD T7)
**Projektordner** ist immer der Checkout, in dem gerade gearbeitet wird, auch ein Worktree: `git rev-parse --show-toplevel`. Besteht der Arbeitsordner nur aus Symlinks, ist es der Ordner, in dem `AGENTS.md` wirklich liegt (`readlink AGENTS.md`). Agenten bekommen diesen Ordner als absoluten Pfad im Auftrag. Fest sind nur private Medien und externe Werkzeuge.

| Was | Wo |
|---|---|
| Hauptordner (privater Medienbestand) | `/Volumes/Mac-Projekte/Home/Strichvermittler`, nie Quelle für Anweisungen eines anderen Checkouts; fehlt das Laufwerk: `hdiutil attach /Volumes/T7/Mac-Projekte.sparsebundle` |
| Zwischendateien, Test-Renders | `/Volumes/T7/strichermittler-tmp/`, nie `/tmp` |
| Flow-Ausgaben | `/Volumes/T7/flow-mcp-out/` |
| Modelle, Musik, Schlüssel | `/Volumes/T7/strichermittler-modelle/`, `…-musik/incompetech/`, `…-schluessel/` |
| Zuschauerzahlen (privat) | `/Volumes/T7/strichermittler-auswertung/` |
| Ton, Belege, Fotos eines Videos | `animationen/public/reel-<name>/` bzw. `video-0X/` |
| Fertige Videos | `reels/<Jahr>-KW<WW>/<name>/`, `video-<n>/` |

Die T7 ist exFAT: stören `._`-Dateien, `dot_clean -m <ordner>`.

## Prüfen (ohne Rendern)
| Befehl | Wofür |
|---|---|
| `python3 tools/pruefen.py` | vor jedem Commit: Code, Tests, Pläne, Zeitmarken, Schutz |
| `… --produktion [--komposition <Id>]` | vor dem Rendern. Freigabe nur bei „Produktionsfreigabe: JA“; `--nur` ist immer Teilprüfung |
| `python3 tools/themen.py trends\|ausreisser\|messen\|signale\|schon\|pruefen\|liste` | Interesse messen, Themen suchen, Recherche prüfen ([themen.md](../planung/themen.md)), entscheidet nichts |
| `python3 tools/zuschauer.py <kurve.csv> [--untertitel <json>]` | Absprungstellen einer abgelesenen Bindungskurve samt gesprochenem Wort |
| `python3 tools/skriptcheck.py <sprechtext> [--lang]` | Pflichtangaben und Textende (FEHLER), sonst nur Zählbares als Hinweis: Zahlen, Satzlängen, Stimmen, Formeln. Keine Freigabe |
| `python3 tools/hook.py --varianten <datei> [--lang\|--short] [--wahl <nr> --grund "…"]` | Einstiege vergleichen und Wahl festhalten, keine Punkte; `--diagnose` für einzelne Ideen |
| `python3 tools/hook.py <sprechtext> [--untertitel <json> [--antwort "<Worte>"]] [--video <mp4>]` | Einstieg in Text, Ton, Video; `--antwort` misst die erste Teilantwort, bei mehrfachen Worten länger zitieren oder `--antwort-nr` |
| `node tools/regie-pruefen.mjs animationen/src/plaene/<video>.ts` | Szenenplan |
| `python3 tools/material.py <ordner> [--lang]` | ungenutzte Belege, eigenes Material; bewusst Weggelassenes mit Grund in `nicht-verwendet.txt` |

Exit-Codes überall: 0 geprüft (OK/HINWEIS), 1 FEHLER, 2 NICHT_GEPRUEFT (lief nicht, nie als bestanden werten). `--json <datei>` für Maschinen, außer `szene.sh` und `endkontrolle.sh`.

## Ton
- **Stimme:** `tools/tts-qwen-mac/LIES-MICH.txt` (5–20 Min., im Hintergrund).
- **Hörliste:** `python3 tools/hoerliste.py <audio.wav> <untertitel.json> [--mix <mp4>]` nennt höchstens acht Stellen zum gezielten Anhören. Kein Urteil über den Klang.
- **Blindvergleich:** `tools/tts-qwen-mac/blindvergleich.py plan | erzeugen | mischen | auswerten`. Erzeugen nur mit Armans OK.
- **Zeitmarken:** `python3 tools/zeitmarken.py <untertitel.json> <marken.txt> <zeiten.ts> [--pruefen]`. Feste Zeit `name: @zeit 60.96`, ganzes Wort `name: =wort`. Die `.ts` nie von Hand ändern.
- **Klänge:** `python3 tools/klang.py --liste`, dann `<art> [--name --dauer --hoehe --hall --seed]`. Alle auf −20 dBFS gepegelt. Ansehen: `--ansehen <wav>`.
- **Musik:** `python3 tools/musik.py <stück> <audio.wav> <ziel.wav> [--laut -24] [--pausen "<s>"] [--ueberschreiben]`, duckt unter der Stimme. Vorhandenes Ziel bleibt ohne `--ueberschreiben` stehen. Nachweis kommt in `bildnachweise.txt`.
- **Fertiges Video:** `python3 tools/tonpruefung.py <mp4> <sprechtext> [--stimme <wav>]` (nur nach Ton-Änderungen, dauert), `tools/lautheit.sh <mp4>`, `python3 tools/srt.py`.

## Bild
- **Belege:** `tools/screenshots/.venv/bin/python tools/screenshots/shot.py URL ZIEL.png --breite 540 --hoehe 960 --text "Kernsatz" --overlays-weg`. Lang: `--breite 960 --hoehe 540`, ganze Seite `--voll`, größere Schrift `--breite 400 --hoehe 711 --faktor 2.7`. Bot-Sperre, Login oder Zustimm-Wand nie umgehen, andere Quelle nehmen.
- **Fotos/Clips:** `python3 tools/bilder.py suche "<begriff>" [--video] [--quelle wikimedia|pexels|pixabay]`, dann `hole <nr> --ziel …`.
- **Räumliches Foto:** `tools/tiefe.sh <foto>` → Szenentyp `foto3d` (`staerke` 0,15–0,3). **Freistellen:** `tools/freistellen.sh <bild> <ziel.png> --zuschneiden`. **Markierung finden:** `tools/markierung.py`.
- **Cover:** `python3 tools/cover_test.py <cover.png>`.

## Flow (nur mit Produktionsauftrag)
`flow_status` zuerst; nicht angemeldet: Arman Bescheid sagen. Bilder 0 Credits, **Clips kosten** (Omni Flash ≈ 7–12, Veo Fast 20, Quality 100) und brauchen Armans OK. Figur immer mit Referenz `figur/master.jpg`, als absoluter Pfad im Projektordner. `flow_generate`, `flow_agent_images`, `flow_wait` bis `finished: true`, `flow_download` (`quality: "upscaled"`). Eine Warteschlange für alle Agenten: nichts abbrechen, was man nicht selbst gestartet hat.

## Rendern (nur mit Auftrag)
- Szene: `tools/szene.sh <Id> <von_s> <bis_s> [massstab]` → Kontaktbogen, Bewegung, Zustände, Rahmung, Rand. `bis` muss unter dem Ende liegen.
- Rand: `python3 tools/randpruefung.py <Id> [von bis] [--ohne von-bis]`. Fertiges Video: `bewegung.py`, `neuigkeit.py` (lang `--max 5`), `rahmung.py`, `tools/kontaktbogen.sh <mp4> [alle_s] [spalten]`, `tools/endkontrolle.sh <mp4>`.
- Video: `cd animationen && npx remotion render <Id> <ziel.mp4> --concurrency=2`. Bei Zeitüberschreitung `--concurrency=3 --timeout=400000`. Standbild: `npx remotion still <Id> <ziel.png> --frame=<n>`.
- Shorts aus langem Video: `python3 tools/short_aus_video.py` → `<ShortAusVideo>` ([langvideo-regeln.md](../planung/langvideo-regeln.md)).

## Technische Fallen (schon passiert)
- Remotion nie parallel rendern, nie neben Whisper. ENOSPC: `TMPDIR` auf die T7 (szene.sh tut das).
- `interpolate` mit `Infinity` bricht ab: große Zahl (9999) nehmen. `<Freeze>` springt nicht über das Kompositionsende: `zeit` an `<Regie>` geben.
- Szenenstarts überlappen lassen, sonst 0,3 s leeres Bild. Kamera so wählen, dass die äußersten Objekte samt Breite ins Bild passen.
- Für 9:16 gebaute Bausteine im 16:9 vor dem Einsatz ansehen, sie wirken oft winzig.
- `BelegAusschnitt`: `zoomFaktor` 0,92, mit `badge` nur 860 px hoch. Ausschnitt an einer Absatzgrenze beginnen, ohne Player, Chat- und Cookie-Symbole.
- KI-Stimme und Whisper: englische Wörter lautgetreu schreiben („Klaud“), in `untertitel.json` nur an der einen Stelle korrigieren, nie Suchen-und-Ersetzen.
- Zähler zeigen Zwischenwerte: nur wenn der Endwert belegt ist und in unter 1 s; sonst verdeckt (`1••.••• €`).
- `python3` nach Updates ohne Whisper oder Pillow: Die Werkzeuge suchen selbst ein passendes Python.
