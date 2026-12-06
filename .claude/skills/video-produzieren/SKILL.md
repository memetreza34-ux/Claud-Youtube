---
name: video-produzieren
description: Produziert ein komplettes Video für Der Strichermittler von der Themenwahl bis zur fertigen Ablage – Reel/Short (9:16) oder langes YouTube-Video (16:9). Verwenden bei „mach ein Reel/Short/Video“, „neues Video über …“, „such ein Thema und mach …“ oder beim Überarbeiten eines ganzen Videos.
---

# Video produzieren (Reel/Short oder lang)

Verbindlich: `PRODUKTION.md`, `planung/reel-regeln.md`, `planung/langvideo-regeln.md` (lang), `planung/regie-system.md`, `planung/kanal.md`, `figur/MASTER.md`, `planung/stimme.md`. Mit Arman auf Deutsch, kurz und klar. Alles auf der SSD T7 (Zwischendateien `/Volumes/T7/strichermittler-tmp/`). Fehlt `/Volumes/Mac-Projekte`: `hdiutil attach /Volumes/T7/Mac-Projekte.sparsebundle`.

## Ablauf
0. **Lernen:** `planung/kanal-lernen.md` lesen (Regeln aus echten Zuschauerdaten, Skill `zuschauer-auswertung`).
1. **Thema** (wenn nicht vorgegeben): mindestens 3 Kandidaten nach dem **Punkteraster** in `PRODUKTION.md` (Schritt 1) bewerten, den mit den meisten Punkten nehmen (≥ 7/10), Punkte in `skripte/<video>.md` festhalten. Recherche mit WebSearch + eingebautem Browser, mind. 2 unabhängige Quellen, deutsche zuerst. Fakten und Quellen → `skripte/<video>.md`.
2. **Skript-Kopf zuerst:** `# Thema`, `# Regel`, `# Faden`, `# Held` oben in `skripte/<video>.md` (`planung/reel-regeln.md`, „Skript-Kopf“). Vorher `planung/stil-register.md` lesen: Held und Handschrift müssen sich von den letzten 5 Videos unterscheiden. **Skript** → `skripte/sprechtexte/<video>.txt` (Abschnitte mit `---`), ein Fall läuft durch, Wendepunkte angesagt, ein Satz = ein sichtbarer Zustand. Reel: Hook < 7 s, dann „Willkommen beim Strichermittler.“ – sofort `python3 tools/hook.py <sprechtext>` (lang: `--lang`), nach der Vertonung erneut mit `--untertitel`, nach dem Rendern mit `--video`. Lang: Aufbau nach `langvideo-regeln.md` (Frage-Kette, Brückensätze, Wendung, Appell). **Hook:** mindestens 5 Varianten, `python3 tools/hook.py --varianten <datei>`, Gewinner (≥ 8 Punkte) ins Skript (`planung/reel-regeln.md`, Hook-Wettbewerb). Zahlen und Ordnungszahlen ausschreiben, schwierige Namen lautgetreu schreiben. **Dann Agent `faktenpruefer`** mit Sprechtext + Recherche starten und alle FALSCH/UNGENAU/heiklen Sätze korrigieren, bevor vertont wird.
3. **Stimme** (im Hintergrund, 5–20 Min.): `tools/tts-qwen-mac/qwen_mlx.py` laut `LIES-MICH.txt`, dann `pausen_und_untertitel.py` → `animationen/public/<ordner>/audio.wav` + `untertitel.json`. Abschrift auf Hörfehler prüfen und in der JSON korrigieren.
4. **Zeitmarken:** Liste `skripte/sprechtexte/<video>-marken.txt` → `python3 tools/zeitmarken.py <untertitel.json> <marken.txt> animationen/src/<video>-zeiten.ts`.
5. **Material:** Belege mit `tools/screenshots/shot.py` (Reels im Hochformat), Flow-Bilder mit `figur/master.jpg` (jedes Bild selbst prüfen), Posen aus `animationen/public/posen/`, echte Fotos/Clips mit `tools/bilder.py` (Nachweis automatisch), Musik mit `tools/musik.py` (duckt unter der Stimme), Klänge mit `tools/klang.py`.
6. **Szenenplan:** `animationen/src/plaene/<video>.ts` – jede Szene nach Skill `szene-gestalten` so gut wie möglich (eigene Komponenten unter `animationen/src/szenen/`). Prüfen: `node tools/regie-pruefen.mjs animationen/src/plaene/<video>.ts` (0 Fehler).
7. **Komposition** mit `<Regie plan={PLAN} audio=… untertitel=…/>` (Untertitel nur Reels) in `animationen/src/Root.tsx` eintragen. `cd animationen && npx tsc --noEmit`.
8. **Szene für Szene** mit `tools/szene.sh` prüfen und verbessern (Kontaktbogen, Bewegungsbild + Bericht, Ton als Bild), Klänge mit `tools/klang.py` auf die Wortzeiten legen, dann `video-kritiker` über die **Vorschau** (`tools/szene.sh … 0.5`) des ganzen Videos laufen lassen und seine Punkte umsetzen, **bevor** final gerendert wird. **Mindestnote 8/10:** darunter nachbessern und den Kritiker erneut laufen lassen (höchstens 3 Runden; bleibt es darunter, Arman die Gründe nennen statt still abzugeben). Prüfen, ob jedes aufgenommene `beleg-*.png` im Plan vorkommt. Arman sieht nur das fertige Video – Zwischenstände nicht vorlegen.
8b. **Neuigkeit:** `python3 tools/neuigkeit.py <vorschau.mp4>` (lang `--max 5`) über das ganze Video; jede STEHT-Stelle bekommt einen neuen Zustand auf ein Wort des Satzes oder eine schriftliche Begründung (z. B. Pointe sacken lassen).
9. **Rendern:** `npx remotion render <Komposition> /Volumes/T7/strichermittler-tmp/<video>.mp4 --concurrency=3 --timeout=400000` (Timeouts kommen von langsamen Bildern auf der SSD), dann `tools/endkontrolle.sh` (−14 LUFS, keine schwarzen Stellen) und `python3 tools/tonpruefung.py <video> <sprechtext> --stimme <audio.wav>` (jedes Wort verständlich? FALSCH = Aussprache, ÜBERDECKT = Klang/Musik leiser).
10. **Cover:** genau EIN Cover, Flow-Bild + erklärender Text (wer/was, warum es mich betrifft). **Briefmarken-Test:** `python3 tools/cover_test.py <cover.png>` ansehen und dem `video-kritiker` geben – in der kleinsten Feed-Größe Schlagzeile lesbar, eine Signalfarbe, Story in 2 s; sonst Text kürzen/größer statt kleiner Zusatzzeilen. Danach die **Abnahme-Liste** in `PRODUKTION.md` (Schritt 7) abhaken. **Caption:** Titel, was passiert ist, was es für dich heißt + Tipps, Frage an die Community, (lang: Kapitel-Zeitmarken), Quellen, Bildnachweise, Hashtags.
10b. **Shorts aus dem langen Video (lang immer):** 2–3 Shorts nach `planung/langvideo-regeln.md` („Shorts aus jedem langen Video“): `tools/short_aus_video.py` → `<ShortAusVideo>`; Belege zusätzlich im Hochformat; je Short ein Cover (`CoverShort…`), `caption.txt`, `tools/srt.py` für die Untertitel; Ablage `reels/<Jahr>-KW<WW>/short-0Xa/`.
11. **Stil-Register:** Zeile in `planung/stil-register.md` (Held, Grund, Signatur-Animation, Übergänge, Text, Klang, Neuigkeits-Messung).
11b. **Ablage:** Reel `reels/<Jahr>-KW<WW>/<name>/`, lang `video-<n>/`: `FINAL-VIDEO.mp4`, `cover.png`, `caption.txt`, `untertitel.srt`, Altes nach `_intern/`. Ordner im Finder öffnen (`open <ordner>`) und Arman zeigen.

12. **Lernen (immer, nach jeder Ablage):** Alles einsammeln, was bei diesem Video aufgefallen ist – Bewegungsberichte, Tonprüfung, Faktenprüfer, `video-kritiker`, Armans Rückmeldung, was lange gedauert oder nicht geklappt hat. Daraus:
    - Fehler, die schon einmal vorkamen → als feste Regel in `planung/kanal-lernen.md` (Abschnitt „Aus der Produktion“) bzw. `reel-regeln.md`/`langvideo-regeln.md`.
    - Wiederkehrende Handarbeit → Werkzeug oder Baustein verbessern (`tools/`, `animationen/src/`).
    - Armans Rückmeldungen → zusätzlich als Erinnerung (Memory) speichern.
    - Eine Zeile ins Produktionstagebuch `/Volumes/T7/strichermittler-auswertung/tagebuch.md`: Datum, Video, was gut lief, was beim nächsten Mal anders.

## Grenzen, die bleiben
- Flow-Videoclips, Downloads fremder Dateien, Hochladen/Posten nur nach Armans ausdrücklichem OK.
- Öffentliches Repo: nie Stimme, Videos, Posen, Screenshots committen (`.gitignore` prüfen).
