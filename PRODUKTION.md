# Der Strichermittler (Claud-Youtube) — Verbindlicher 1-Phasen-Vollautopilot mit Google Flow

## Ziel & Format
Investigativer YouTube- und Erklärkanal für **News, Politik, KI, Tech-Skandale, Betrugsfälle und Enthüllungen** als **16:9-Videos (1920×1080)** und **9:16-Reels/Shorts (1080×1920)**.
Es gibt **keine getrennten Nutzer-Phasen, keine manuellen Zwischenfragen und keine Freigabestopps mehr**. Der Agent führt jedes Video in **einem einzigen, durchgehenden Autopilot-Durchlauf** von der Themenwahl bis zur fertigen MP4-Datei komplett autonom aus und trifft alle kreativen und technischen Entscheidungen (Thema, Bildwelt, Referenzen, Cover-Auswahl, Bild-Nachbesserung, Schnitt) selbstständig.

**Stil und Inhalt** (Hook, Aufbau, Bildregeln, Untertitel) stehen verbindlich in `planung/reel-regeln.md`. **Jede Szene wird so gut wie möglich dargestellt, ohne Grenzen** (`planung/regie-system.md`): Bausteine sind nur Startpunkte, eigene Lösungen sind ausdrücklich erwünscht. Geplant als Szenenplan, technisch geprüft mit `node tools/regie-pruefen.mjs`, für Reels und lange Videos. Für lange Videos (16:9) zusätzlich `planung/langvideo-regeln.md` (Aufbau nach Hood-Analyse, Kapitel, Zeitmarken mit `tools/zeitmarken.py`). Kanal, Figur und Themen: `planung/kanal.md`.

---

## Die verbindliche 7-Schritte-Chronologie (1 durchgehender Lauf)

### 1. Thema, Recherche & Klick-Konzept (Autonom)
- Der Agent wählt ein brisantes, hochaktuelles Enthüllungsthema mit starkem Hook (Vorbild: Hood Informatik).
- **Themenwahl nach Punkten, nicht nach Gefühl (04.12.2026):** Mindestens 3 Kandidaten, jeder bekommt 0–2 Punkte in fünf Feldern:
  | Feld | 0 | 1 | 2 |
  |---|---|---|---|
  | **Reichweite** | Nischen-Thema | eine Gruppe in DE kennt es | fast jeder in DE redet darüber (Top-Schlagzeile, Trends) **oder** „das kann dir passieren“ |
  | **Aktualität** | älter als 30 Tage | 8–30 Tage | ≤ 7 Tage oder läuft gerade |
  | **Belegbarkeit** | nur eine Quelle | 2 Quellen | Primärquelle (Behörde, Firma) + deutsches Medium |
  | **Bildbarkeit** | nur Text | echte Belege | echte Belege + ein Held, der sich verwandeln kann |
  | **Neugier** | erwartbar | interessant | Widerspruch/Überraschung („nicht bei dm gehackt“) |
  Gemacht wird der Kandidat mit den meisten Punkten (mindestens 7 von 10; bei Gleichstand der aktuellere). **Abwechslung:** nicht mehr als 2 Videos hintereinander aus derselben Themen-Säule (`planung/kanal.md`); Kandidaten aus mindestens 2 verschiedenen Säulen suchen, auch Politik, Promis vor Gericht und Börse. Politik/Promis/Prozesse nur mit den Regeln aus `planung/kanal.md` (neutral, Unschuldsvermutung, belegbar). Die Punkte stehen mit Begründung in `skripte/<video>.md`. Sobald Zuschauerdaten da sind, zählen sie mehr als dieses Raster (`planung/kanal-lernen.md`).
- Fakten, Urteile, Primärquellen und Screenshots werden recherchiert und belegt (mindestens zwei unabhängige Quellen, Datum notieren).
- Vor dem Schreiben stehen der klickstärkste YouTube-/Reel-Titel und das Thumbnail-Konzept fest.
- Notizen und Quellen: `skripte/<video>.md`.

### 2. Skript & Szenen-Regieplan
- **Hook unter 7 Sekunden** (Neuigkeit + Grund + Frage), **danach** „Willkommen beim Strichermittler.“, dann logische Beweisführung, Fallbeispiele und Pointierung (Details: `planung/reel-regeln.md`). Prüfen mit `python3 tools/hook.py <sprechtext> [--untertitel <json>] [--video <mp4>]` – im Skript, nach der Vertonung und am fertigen Video.
- Szenen-Einteilung:
  - **Reels (9:16):** Ø 4–6 Sekunden pro Bild (~12–18 Szenen). Erklär-Animationen dürfen 10–25 s laufen und sich aufbauen.
  - **Longform (16:9):** Ø 4–8 Sekunden pro Bild.
- Trennung zwischen Detektiv-Posen, echten Beleg-Screenshots und illustrativen Szenen.
- Sprechtext: `skripte/sprechtexte/<video>.txt`, Abschnitte mit `---` trennen.
- **Roter Faden vor allem anderen:** `python3 tools/skriptcheck.py <sprechtext>` (Fallhöhe, Person, ≤ 3 Zahlen, ≤ 2 Stimmen, keine Aufzählung) und Agent `skript-pruefer` ≥ 8/10, bevor der `faktenpruefer` läuft.

### 3. Geklonte Master-Stimme zuerst (`tools/tts-qwen-mac/`)
- Der Agent erzeugt **vor** der Bildproduktion das finale Voiceover über die lokale MLX Qwen3-TTS Engine (Anleitung `tools/tts-qwen-mac/LIES-MICH.txt`):
  ```bash
  cd tools/tts-qwen-mac
  HF_HOME=/Volumes/T7/strichermittler-modelle HF_HUB_OFFLINE=1 .venv-mlx/bin/python qwen_mlx.py --modell 1.7B-8bit --text ../../skripte/sprechtexte/<video>.txt --ziel ergebnis/<video>.wav
  ```
- Pausen kürzen und Wortzeiten per Whisper ermitteln (`pausen_und_untertitel.py`), Abschrift auf Hörfehler prüfen (Namen, englische Wörter).
- Damit steht die exakte Dauer jedes Satzes vor dem Schnitt unverrückbar fest.

### 4. Bildwelt-Anker & Autonome Cover-Entscheidung in Google Flow (`flow-mcp`)
- **Verbindliche Master-Referenz:**
  - Jede Szene mit der Figur MUSS zwingend `figur/master.jpg` als Referenz an Flow übergeben:
    `references: [{image: "/Volumes/Mac-Projekte/Home/Strichvermittler/figur/master.jpg", name: "Strichermittler"}]`
  - **Stil-Signatur:** Glatter weißer Kugel-Kopf (Sphere), schwarze ovale Augen, schwarzer Fedora mit glänzendem orangefarbenem Band, hoher schwarzer Mantelkragen, schwarze Handschuhe, tiefschwarzer Hintergrund mit starkem orangefarbenem Kantenlicht (Rim Light). **NIEMALS ein Mensch, niemals kitschiger Cartoon.**
  - Fertige Posen liegen schon in `figur/posen/` (Stil B passt zur Master-Figur) – erst dort suchen, dann neu erzeugen.
- Der Agent öffnet über **Flow MCP** (`flow_new_project`) ein Projekt in Google Flow:
  1. **Genau EIN Cover (Arman, 28.11.2026 – keine 3 Varianten mehr):** Bildgrundlage ist eine Flow-Szene mit dem Strichermittler und dem Thema (z. B. Figur mit der gehackten App), darüber setzt Remotion **erklärenden Text**: große Schlagzeile (wer/was ist passiert) + eine Zeile, warum es den Zuschauer betrifft. Man muss die Story auf dem Cover in 2 Sekunden verstehen. Der Agent prüft das Cover selbst per `read_file` und bessert nach, statt Alternativen zu bauen.
     **Gestaltung (aus dem Thumbnail-Vergleich von Hood Informatik, Simplicissimus, Fern, 01.12.2026):** Figur mit klarer Emotion/Pose groß an einer Seite, Schlagzeile mit dicker schwarzer Kontur auf der anderen, **genau eine Signalfarbe** (Orange, Rot oder Gelb) auf sonst dunklem Bild, ein einziges Themen-Objekt (App-Icon, Logo, Gerät). Muss auch in Briefmarken-Größe lesbar sein – prüfen mit `python3 tools/cover_test.py <cover.png>` (Feed-Größen auf hellem und dunklem Grund). Zusatzzeilen, die in der kleinsten Größe nicht lesbar sind, fliegen raus.

### 5. Vollautomatische Szenen-Produktion & Strenge Eigenkontrolle (`flow-mcp`)
- Der Agent übergibt alle benötigten Posen und illustrativen Szenen mit der angehängten Referenz `figur/master.jpg` an Flow MCP (`flow_agent_images` / `flow_generate`) und lädt sie per `flow_download` herunter. Bilder kosten 0 Credits; Videoclips kosten Credits und brauchen vorher die Zustimmung von Arman.
- Fakten werden nie mit KI-Bildern belegt: dafür echte Screenshots, Fotos und Logos (Schritt 6).
- **Verbindliche Sicht- & Qualitätskontrolle durch den Agenten:**
  - Der Agent prüft jedes heruntergeladene Bild selbst visuell.
  - Weicht die Figur ab (z. B. menschliches Gesicht, falscher Hut, fehlendes Rim Light) oder passt die Pose nicht zur Aussage, **löscht der Agent dieses Bild sofort und generiert die Szene automatisch neu**, bis alle Bilder 100 % on-model sind.

### 6. Screenshots, Remotion-Schnitt & Finaler Render
- Echte Belege und Artikel-Screenshots werden per `tools/screenshots/shot.py` erzeugt und formatiert (Privatdaten verpixeln):
  `tools/screenshots/.venv/bin/python tools/screenshots/shot.py URL ZIEL.png --breite 540 --hoehe 960 --text "Kernsatz"`. Seiten mit Bot-Sperre, Login oder Zustimm-Wand verwerfen.
- Freie Fotos von Wikimedia Commons (Urheber und Lizenz notieren).
- Animationen und Szenen werden in Remotion montiert (`animationen/`, Szenenplan in `src/plaene/<video>.ts` mit dem Renderer `<Regie>` aus `src/regie/`, eigene Szenen in `src/szenen/`, Bausteine in `src/doku-bausteine*.tsx` – siehe `planung/regie-system.md`).
- **Vor dem Rendern:** `python3 tools/pruefen.py --produktion --komposition <Composition>` muss mit „Produktionsfreigabe: JA (<Composition>)“ enden. Exit 0 allein reicht nicht, denn auch eine Teilprüfung (`--nur`) endet so. Exit 2 heißt „nicht geprüft“, nicht „bestanden“.
- Render-Befehl ausführen (`cd animationen && npx remotion render <Composition> <Ziel.mp4> --concurrency=2`).

### 7. Endkontrolle & Saubere Übergabe
- Der Agent prüft das fertige MP4: Kontaktbogen alle 2–4 s, Lautstärke um -14 LUFS, Bild-Ton-Synchronität, Lesbarkeit der Belege.
- **Unabhängiger Blick:** Den Kontaktbogen der Vorschau und den Cover-Test durch den Agenten `video-kritiker` prüfen lassen. **Abgabe erst ab Note 8/10**, sonst nachbessern (höchstens 3 Runden, danach Arman die Gründe nennen).
- **Abnahme-Liste – jeder Punkt Ja, sonst keine Abgabe** (Ergebnis kurz in `_intern/abnahme.txt`). Endet ein Prüfer mit `NICHT_GEPRUEFT` (Exit 2), ist der Punkt offen, nicht Ja:
  1. Thema hatte ≥ 7/10 im Punkteraster (Schritt 1), Punkte stehen in `skripte/<video>.md`.
  2. Hook-Gewinner aus ≥ 5 Varianten mit ≥ 8 Punkten; `tools/hook.py <sprechtext> --untertitel <json> --video <mp4>` ohne FEHLER (lang: `--lang`, Shorts: `--short`).
  3. `tools/skriptcheck.py` ohne FEHLER und `skript-pruefer` ≥ 8/10 (roter Faden, Fallhöhe in 15 s, Nacherzählen gelingt); danach `faktenpruefer` vor der Vertonung, alle FALSCH/UNGENAU-Sätze korrigiert.
  4. `tools/tonpruefung.py` ohne FALSCH/ÜBERDECKT; Lautheit −14 LUFS (`tools/endkontrolle.sh`).
  5. `tools/bewegung.py` über das ganze Video: kein STILL ohne Absicht. **Und** `python3 tools/neuigkeit.py <video>` (lang: `--max 5`): keine Stelle STEHT ohne Absicht, Ziel ein neuer Zustand pro ≤ 2,5 s (Shorts). Ergebnis in `planung/stil-register.md`.
  6. `python3 tools/material.py <public-ordner> [--lang]` ohne FEHLER und ohne unbegründeten HINWEIS: jedes aufgenommene `beleg-*.png` wird benutzt, das betroffene Unternehmen ist mit eigenem Material zu sehen (Logo, Startseite, Login-/Produktseite, Foto), genug echte Bilder. Belege deutsch, kaum gezoomt, eine Markierung.
  7. `video-kritiker` ≥ 8/10 für Video **und** Cover (Briefmarken-Test bestanden).
  8. Caption mit Quellen, Bildnachweisen (`bildnachweise.txt`) und Musik-Nachweis.
  9. `python3 tools/randpruefung.py <Komposition>` ohne RAND/BAND-Stelle (außer begründet, z. B. Figur-Foto im Meme): nichts angeschnitten, nichts im Untertitelband.
  10. `python3 tools/rahmung.py <video>` (Reels): VOLL ≤ 35 % und nie länger als 6 s am Stück, keine KLEIN/OBEN/LEER-Stelle außer begründet. Vor dem ersten `video-kritiker`-Lauf ausführen.
- **Verbindliche visuelle Selbstverbesserung:** Den Kontaktbogen aktiv gegen die Qualität der vorigen Videos vergleichen (volle Flächennutzung bis über die Untertitel, keine abgeschnittene Hintergrund-Figur, Motion Graphics aus `noir-kit.tsx` / `@remotion/three` / `@iconify-json/logos` / `lucide-react` / `@remotion/paths`, kein AI-Slop). Schwache Szenen sofort selbst verbessern und neu rendern, bevor übergeben wird.
- Saubere Dateiablage im Zielordner (**nur lokal**, `reels/` und `video-*/` sind in `.gitignore`, weil das Repo öffentlich ist):
```text
reels/<Jahr>-KW<WW>/<reel-name>/    (bzw. video-<n>/ für lange Videos)
  FINAL-VIDEO.mp4       (Fertig gerendertes & geprüftes Video)
  cover.png             (Das eine Cover: Flow-Bild + erklärender Text)
  caption.txt           (Titel, was passiert ist, was es für dich heißt + Tipp, Frage an die Community, Quellen, Bildnachweise, Hashtags)
  untertitel.srt        (Exakte deutsche Untertitel)
  _intern/              (Unsichtbar: Rohaufnahmen, Einzelbilder, Prompts)
```
- Recherche, Sprechtext und Quellen bleiben zusätzlich als Text im Repo (`skripte/`).

---

## Wo was liegt
| Was | Wo |
|---|---|
| Code und Texte | dieses Repo (öffentlich) |
| Ton, Untertitel, Screenshots, Fotos eines Reels | `animationen/public/reel-…/` (nur lokal) |
| Fertige Videos | `video-<n>/` (nur lokal); Reels 01–04 in `video-01/reels/`, alte Fassungen in `video-01/archiv/` |
| Posen der Figur | `figur/posen/` (nur lokal) |
| Stimm-Vorlage und Modelle | `tools/tts-qwen-mac/vorlage.wav` (nur lokal), SSD T7 `strichermittler-modelle/` |
| Flow-Ausgaben | `/Volumes/T7/flow-mcp-out/` (`~/flow-mcp-out` ist nur ein Verweis dorthin) |
| Test-Renders, Kontaktbögen, Zwischendateien | `/Volumes/T7/strichermittler-tmp/` |
| Medien-Sicherung | Google Drive, `Meine Ablage/Der Strichermittler/` |

**Alles auf der SSD T7, nie auf dem Mac-Speicher** – auch Zwischendateien und Test-Renders.

Das Projekt liegt im Laufwerk „Mac-Projekte“ (`/Volumes/T7/Mac-Projekte.sparsebundle`). Ist es nicht eingebunden: `hdiutil attach /Volumes/T7/Mac-Projekte.sparsebundle`.

## Rechtliches (kurz, keine Rechtsberatung)
- **Screenshots** von News: als Zitat erlaubt (§ 51 UrhG), wenn sie besprochen werden, die Quelle genannt ist und nur so viel gezeigt wird wie nötig.
- **Fotos:** nur mit freier Lizenz, Urheber und Lizenz in `caption.txt`.
- **Logos und App-Icons:** nur zur Kennzeichnung der Firma im Bericht.
- **Keine** fremden YouTube-Videos, TV-Clips oder bekannten Memes – Reaktionen mit eigenen Posen.
- **Personen:** Opfer und verdächtige Privatpersonen nie erkennbar zeigen.
