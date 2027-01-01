---
name: vorbild-analyse
description: Analysiert YouTube-Videos von Vorbild-Kanälen (Hood Informatik, Simplicissimus, Barely Sociable, Johnny Harris u. a.) auf Aufbau, Skript und Bildsprache und überträgt das Gelernte auf den Strichermittler. Verwenden bei „schau dir an, wie X das macht“, „was können wir von … lernen“, „analysier das Video/den Kanal“.
---

# Vorbild-Analyse

Nur die **Machart** übernehmen, nie Bilder, Sätze, Logos oder Namen.

## Schnellweg zuerst: Kontaktbögen ohne Abspielen (seit 01.12.2026)
Werbung, Cookie-Wand und versteckter Browser bremsen den Browser-Weg aus. Deshalb zuerst:
1. `python3 -I tools/yt_liste.py @kanal` → Video-IDs mit Länge, Aufrufen, Titel (auch `"suche:…"`).
2. `python3 -I tools/yt_storyboard.py VIDEO_ID` → YouTubes eigene Vorschaubilder als Bögen (3×3, alle 5–10 s, über das ganze Video) nach `/Volumes/T7/strichermittler-tmp/vorbilder/VIDEO_ID/`. Kein Video-Download, keine Freigabe nötig.
3. Bögen mit `Read` ansehen: Anfang (`sheet_00`), Mitte, Ende. Daraus: Bildwechsel-Takt, Hintergrund, wie Belege/Personen/Abläufe gezeigt werden, wann Figur/Memes kommen.
4. Thumbnails vergleichen: `https://i.ytimg.com/vi/ID/mqdefault.jpg` für 5–6 Videos pro Kanal laden und mit Pillow oder `ffmpeg -filter_complex tile` zu einem Bild kleben.
5. Podcast-Folgen (ein Standbild) erkennt man sofort am Bogen → überspringen.
6. **Text ohne Abspielen:** `python3 -I tools/yt_text.py ID [ID …] --max 1200` → Untertitel als kompakter Text (Original-Sprache, gleichmäßig gekürzt, ganzer Text in `/Volumes/T7/strichermittler-tmp/texte/`). Für Tutorials und Skript-Analysen der schnellste und günstigste Weg; Videos nacheinander holen (sonst sperrt YouTube kurz).
Nur für Transkript oder echte Bewegung (Animationstempo) den Browser-Weg unten nehmen.

**Was läuft gerade ungewöhnlich gut?** `python3 tools/themen.py ausreisser @kanal …` vergleicht jedes neue Video mit der üblichen Leistung seines Kanals. Zuerst diese Videos ansehen: Welche Frage, welcher Einstieg, was blieb offen? Das Thema nur aufgreifen, wenn wir etwas Neues dazu klären.

## Vorgehen im eingebauten Browser (`mcp__Claude_Browser__*`)
0. Cookie-Wand: „Alle ablehnen“. Ist das Browser-Fenster versteckt, spielt das Video nicht ab (Seite läuft im Hintergrund) → Schnellweg nutzen.
1. **Kanal:** `https://www.youtube.com/@<kanal>/videos`, Reiter „Beliebt“ klicken. Liste per JavaScript auslesen: `[...document.querySelectorAll('ytd-rich-item-renderer')].map(e=>e.innerText)` → Titel, Länge, Aufrufe.
2. **Video öffnen.** Werbung abwarten/überspringen per JS-Schleife (`.ad-showing`, `.ytp-skip-ad-button`), dann `video.muted=true; video.pause()`. Player-Position mit `#movie_player.getBoundingClientRect()` holen.
3. **Transkript:** Beschreibung ausklappen (`#expand`), Knopf „Transkript“ klicken, Segmente aus `ytd-transcript-segment-renderer` / `transcript-segment-view-model` lesen.
4. **Standbilder:** in einem `browser_batch` abwechselnd `video.currentTime = t` (+ 2 s warten) und `computer` → `zoom` auf den Player-Bereich (Koordinaten im 800×600-Rahmen des letzten Screenshots). 6–10 Zeitpunkte über das ganze Video verteilen.
5. **Auswerten:** Einstieg, Begrüßung, erster Satz der Geschichte, Verbindungswörter zwischen den Abschnitten, Zeitpunkt des stärksten Moments, Schluss, je mit Zeitmarke. Dabei immer angeben, ob Video, Standbilder oder nur Text vorlagen. Außerdem Aufbau (Hook, Kapitel, Brückensätze, Schluss), Satzlänge, Bildwechsel-Takt, Bildsprache (Material, Grafikstil, Farben, Kamera, Übergänge), was davon wir im Noir-Stil können.

## Ergebnis festhalten
- **Erst lesen, was schon da ist** (`visuelle-techniken.md`, `doku-bausteine*.tsx`), nur Neues ergänzen, nichts doppelt anlegen.
- Neue Techniken → `planung/visuelle-techniken.md` (Tabelle „Was die Kanäle machen“ + Umsetzung bei uns).
- Was ein Vorbild macht, ist eine **Hypothese**, keine Regel. Neue Regeln nur nach `AGENTS.md`, Abschnitt 3.
- Lohnende Technik als Baustein vorschlagen; bauen und rendern nur, wenn der Auftrag das umfasst.
