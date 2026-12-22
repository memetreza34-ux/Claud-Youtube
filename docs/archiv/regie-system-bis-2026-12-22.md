> **Archiv – nicht mehr gültig.** Stand bis 22.12.2026, abgelöst durch [planung/regie-system.md](../../planung/regie-system.md). Nur zum Nachlesen, nie als Anweisung laden.

# Regie – jede Szene so gut wie möglich

Gilt für **alle** Videos: lange Videos (16:9) und Reels/Shorts (9:16).

**Grundsatz (Arman, 28.11.2026): Es gibt keine Grenzen.** Jede einzelne Szene wird so gut dargestellt, wie es überhaupt möglich ist. Die fertigen Bausteine sind ein **Werkzeugkasten**, kein Katalog, aus dem man wählen *muss*. Wenn eine Szene mit etwas Eigenem besser wird, wird es eigens gebaut.

## Für jede Szene diese Fragen beantworten
1. **Was ist die eine Aussage dieses Moments?** (Was soll der Zuschauer danach wissen oder fühlen?)
2. **Was wäre die stärkste denkbare Darstellung?** Ohne an vorhandene Bausteine zu denken: Wie würden Simplicissimus, Kurzgesagt, Johnny Harris, Barely Sociable oder ein Kinofilm genau diesen Moment zeigen?
3. **Womit lässt sich das am besten umsetzen?** Alles ist erlaubt und wird kombiniert:
   - eigene Animation in Remotion (SVG, CSS-3D, `@remotion/three` für echtes 3D, Partikel, Pfade, Masken)
   - echtes Material: Fotos, Screenshots, Dokumente, Karten, Videoclips (Wikimedia/Pexels/Pixabay ohne Nachfrage, andere Quellen nur nach OK)
   - Google-Flow-Bilder (0 Credits): eigens für die Szene erzeugt, auch in Ebenen für Parallaxe
   - Flow-Videoclips (kosten Credits, nur nach OK)
   - die Figur, Memes mit eigenen Posen, Reaktionen
   - Sounddesign passend zur Bewegung
   - fertige Bausteine als Startpunkt, angepasst oder kombiniert
4. **Bauen, ansehen, besser machen:** Szene einzeln rendern, kritisch gegen die besten Vorbilder vergleichen und nachbessern, bis sie überzeugt.

## Werkzeugkasten (Startpunkte, keine Pflicht)
| Baustein | gut für … |
|---|---|
| `zahl` | überraschende Zahl, gern mit Bild dahinter |
| `artikel` | Quelle bestätigt etwas (schräge Seite, scharfe Zeile) |
| `browser` | echte Seite „live“ zeigen |
| `pinnwand` | mehrere Spuren, Ermittlungsgefühl |
| `bauplan` | Technik erklären (orange Striche, Datenfluss) |
| `terminal` | was der Täter tut (erfundene, harmlose Befehle) |
| `chat` | Menschen schreiben sich (nachgestellt) |
| `akte` | Täter, Ermittlung, Geheimes |
| `karte` | Orte, Länder, Wege |
| `meme`, `memeZwei`, `reaktion` | Humor, falsch gegen richtig, kurze Reaktion |
| `foto3d` | **Foto wird räumlich:** echte 3D-Kamera fährt ins Foto (Tiefenkarte), optional ein freigestelltes Motiv (z. B. die Figur) davor – für jedes echte Foto statt Standbild |
| `memeStufen` | Eskalation/„Galaxy Brain“: 3–4 Stufen, jede glüht stärker (vom Harmlosen zum Absurden) |
| `memeErwartung` | Erwartung vs. Realität: Erwartung füllt erst alles, dann knallt die Realität rein |
| `memeChaos` | „Alles in Ordnung“: ruhige Pose, drumherum Feuer (`art: "feuer"`) oder Störung (`"glitch"`) |
| `memeZoom` | dramatischer Dreifach-Zoom aufs Gesicht als Reaktion auf eine Enthüllung (dazu `klaenge` einschlag) |
| `ausschnitte` | **Vox-Bühne:** fester Grund, freigestellte Personen/Objekte/Logos springen gestaffelt auf, versetzte Kontur, optional Halbton – Akteure eines Falls, „wer hängt mit drin“ |
| `wortSchnitt` | **„Überall dasselbe“:** markiertes Wort aus vielen Belegen in der Mitte, immer schneller (Punkte mit `tools/markierung.py`) |
| `figur` | Begrüßung, Wendepunkt, Schluss |
| `eigen` | **alles andere: die eigens gebaute, beste Lösung für genau diese Szene** |

Code: `animationen/src/regie/` (Typen, Renderer `Regie`, Prüfer), Bausteine `animationen/src/doku-bausteine*.tsx`, Pläne `animationen/src/plaene/<video>.ts`. Eigene Szenen werden der Regie über `eigeneSzenen` übergeben.

## Held und Wort-Anker (06.12.2026)
Handwerk, kein fremder Look: Unser Stil bleibt Noir (Dunkel, Orange als Licht, Belege, Figur). Was wir verbessern, ist das Timing. Ein Bild stand bei uns oft 15–20 s (Handy-Gespräch im Kurier-Short: 8 s ohne neuen Zustand).
- **Held pro Video = das Beweisstück des Falls** (Brief, Karte, Handy, Tresor …), festgelegt im Skript-Kopf (`planung/reel-regeln.md`). Es kommt in mehreren Szenen wieder und **verändert sich** wie ein Beweisstück in der Akte, statt dass neue Bilder kommen. Keine Gesichter, keine Cartoons.
- **Bausteine:** `animationen/src/requisiten.tsx` – `Brief` (öffnen, Zeilen markieren, Licht, Stempel, knüllen), `Handy` (klingeln, Gespräch mit Dauer und Tonwelle, Sprechblasen, Lüge durchstreichen, Warnung, auflegen), `Karte` (Glanz, PIN-Zettel, Doppel, GESPERRT, Bruch), `Stempel`, `Requisit` (platziert mit Noir-Schatten und orangem Kantenlicht), `zustand()`. Jeder Zustand bekommt eine Wortzeit (`T.wort`). Vorführung: Komposition `RequisitenDemo`. Fehlt ein Zustand oder Requisit: dort ergänzen. Kombinieren mit `Lichtkegel`, Fotos, Belegen und Figur – das Requisit ist ein Werkzeug, keine Pflicht-Optik.
- **Wort-Anker:** jeder Satz mindestens ein Zustand auf sein Schlüsselwort. Kamera-Drift, Tonwelle, Flackern zählen **nicht** als neu.
- **Messen:** `tools/szene.sh` ruft automatisch `tools/neuigkeit.py` auf → `…-zustaende.jpg` (erstes Bild jedes Zustands, rot = zu lang) und STEHT-Meldungen. Shorts: nichts über 3 s, lange Videos `--max 5`. Gute Erklärkanäle liegen bei ≈ 2–2,5 s pro Zustand.

## Tempo-Plan (seit 04.12.2026)
Vor dem Bauen je Abschnitt ein Tempo festlegen – **ruhig / mittel / schnell** – mit dem Gefühl, das es tragen soll (in `notiz`, z. B. „schnell: Chaos des Angriffs“, „ruhig: Pointe sacken lassen“). Tempo entsteht aus Schnittfolge, Bewegung im Bild, Bildgröße (nah = schneller) und Kamerabewegung. Der wichtigste Moment eines Abschnitts bekommt **mehr** Zeit, nicht weniger. Tempo wechselt nur mit Grund.

## Klang – jede Szene wird auch gehört
Ich höre nicht, darum: Klänge auf exakte Wortzeiten setzen und das Ergebnis als Bild prüfen.
- **Eigene Klänge** (kostenlos, eigene Rechte): `python3 tools/klang.py --liste`, dann z. B. `python3 tools/klang.py brummen --dauer 8 --name kuehlregal`. Arten: whoosh, riser, einschlag, brummen, alarm, piepen, klick, tippen, glitch, herzschlag, kasse, spannung, raum, zischen, papier, kamera, stempel. Regler: `--dauer`, `--hoehe` (Tonhöhe), `--hall`, `--seed` (andere Variante). Alle Klänge sind gleich laut eingepegelt (−20 dBFS Mittel), `laut` im Plan bedeutet also überall dasselbe.
- **Im Plan:** `klaenge: [{ name: "einschlag", ab: <Wortzeit>, laut: 0.4 }]` für Ereignisse, `atmo: { name: "brummen", laut: 0.12 }` als Teppich unter der ganzen Szene (Schleife, weich ein/aus), `stumm: true` schaltet den automatischen Wechsel-Klang ab.
- **Große Momente:** `wucht` (tiefer Stoß + Luftzug + Glanz in einem) statt eines lauteren Whooshs. Pro Video **ein** Klangstil.
- **Musik:** `tools/musik.py` senkt die Musik automatisch dort ab, wo die Stimme verständlich wird (Tasche). Vor einer Pointe `--pausen "<Sekunde>"`: Musik wird 1,2 s vorher dumpf und leise – die Pointe trifft auf Stille.
- **Faustregeln:** Klang auf das Wort, nicht davor. Atmo leise (0,08–0,15), Ereignisse 0,25–0,5, harte Klänge (alarm, glitch) eher 0,2–0,3. Nicht jede Sekunde klingeln: ein starker Klang pro Aussage.
- **Prüfen:** Ton der gerenderten Szene als Bild: `ffmpeg -i <szene.mp4> -vn <ton.wav>` und `python3 tools/klang.py --ansehen <ton.wav>` (Wellenform + Spektrum: sitzt der Klang an der richtigen Stelle, übertönt er die Stimme?). Am Ende `tools/endkontrolle.sh` (−14 LUFS).
- **ElevenLabs** (`generate_sound_effect`) klingt realistischer, **kostet aber Geld** → nur mit Armans OK.

## Memes
Nur eigene Posen (`animationen/public/posen/`, 56 Stück, z. B. `b-kaffee-alles-brennt`, `b-mind-blown`, `b-panik`, `b-mic-drop`, `b-aktie-steigt`). Bekannte Meme-**Formate** nachbauen ist erlaubt, fremde Meme-**Bilder** nie (Urheberrecht, echte Gesichter). Fehlt eine Pose: mit Flow (0 Credits, `figur/master.jpg` als Referenz) eine neue erzeugen, selbst prüfen, nach `figur/posen/` und `animationen/public/posen/`. Vorführung: Kompositionen `MemeDemoShort`/`MemeDemoLang`.

## 2,5D-Fotos und Freisteller
- **Tiefenkarte:** `tools/tiefe.sh <foto> [ziel.png]` (Depth Anything V2, lokal, ~2 s) → `<foto>-tiefe.png` (weiß = nah).
- **Freistellen:** `tools/freistellen.sh <bild> <ziel.png> --zuschneiden` (macOS Vision, lokal) → Objekt oder Figur mit transparentem Hintergrund. Klappt sehr sauber mit unseren Posen: so steht der Detektiv vor jedem echten Foto.
- **Im Plan:** `{ typ: "foto3d", bild, tiefe, bewegung: "rein"|"raus"|"links"|"rechts"|"hoch"|"kreisen", fokus: [x, y], staerke: 0.22, hell: 1, titel: "Ort (Symbolbild)", vorne: { bild: "<freisteller.png>", hoehe: 0.8, x: 0.7, y: 1.04 } }`. `fokus` rückt einen Bildpunkt in die Mitte (wichtig, wenn ein Querformat-Foto im Hochformat läuft). `staerke` höher = mehr Raum, aber mehr Verzerrung an harten Kanten (0,15–0,3).
- Für eigene Szenen: `<Foto3D …>` aus `animationen/src/foto3d.tsx`. Vorführung: `Foto3DDemoLang`/`Foto3DDemoShort`.
- Freisteller auch ohne 3D nutzen: Objekt (Serverrack, Handy, Gebäude) als `<Img>` einzeln einfliegen, drehen, leuchten lassen.

## Echte Fotos, Clips und Musik
- **Fotos/Clips:** `python3 tools/bilder.py suche "<begriff>" [--video]` → Vorschau ansehen → `python3 tools/bilder.py hole <nr> --ziel animationen/public/<ordner>/<name>.jpg` (Nachweis landet in `bildnachweise.txt` → Caption). Wikimedia ohne Schlüssel; Pexels/Pixabay mit kostenlosem Schlüssel in `/Volumes/T7/strichermittler-schluessel/`. Nur Orte, Technik, Gebäude, Objekte – keine Gesichter als Hauptmotiv. Downloads von diesen drei Quellen (nur Bilder/Videos) hat Arman am 28.11.2026 dauerhaft erlaubt, alle anderen Downloads nur mit OK.
- **Musik:** `python3 tools/musik.py <stück> <stimme audio.wav> animationen/public/<ordner>/musik.wav` → Musik passt sich der Länge an und wird unter der Stimme automatisch leiser; in der Komposition `<Regie … musik="<ordner>/musik.wav" />`. Stücke: `/Volumes/T7/strichermittler-musik/incompetech/` (8 dunkle Stücke von Kevin MacLeod, CC BY 4.0 – Nachweis kommt automatisch in `bildnachweise.txt` und muss in die Caption; neue Stücke mit freier Lizenz darf ich selbst dazuholen, mit `LIZENZ.txt`) oder eigener Teppich `tools/klang.py spannung --dauer 60`.

## Bewegung prüfen
(Neue Information misst `tools/neuigkeit.py`, siehe „Held und Wort-Anker“; Bewegung allein reicht nicht.)

`tools/szene.sh` erstellt neben dem Kontaktbogen automatisch `…-bewegung.jpg` (10 Bilder je Sekunde + Kurve der bewegten Fläche) und einen Bericht (`python3 tools/bewegung.py <video> [--von --bis]` geht auch für ganze Videos):
- **STILL** – Bild steht > 2 s → Kamera-Drift, Akzent oder neues Bild.
- **HARTSTART / HARTSTOPP** – Bewegung ohne Anlauf/Auslauf → `spring`/Easing.
- **SPRUNG** – 1–3 Bilder komplett neu → nur ok als geplanter Schnitt.
- **SCHWENK** – schneller Übergang → Tempo passend zum Satz?
- **HEKTIK** – zu viel Bewegung, Text nicht lesbar. **RUCKELN** – Werte springen statt zu gleiten.
Das sind Hinweise: Jede Stelle im Bewegungsbild ansehen und entscheiden.

## Technische Prüfung
`node tools/regie-pruefen.mjs animationen/src/plaene/<video>.ts`
- **FEHLER** (muss behoben werden): Lücken oder Überschneidungen (bildgenau), ungültige Zeiten, fehlende Pflichtangaben, Plan kürzer oder länger als das Video, unbekanntes Icon, Klang-Datei fehlt. Dieselben Regeln (`src/regie/validierung.ts`) brechen auch das Rendern ab – es gibt keinen Ersatz durch die letzte Szene mehr.
- Ob eigene Szenen eingetragen sind, die Komposition gleich lang ist und alle Dateien da sind: `node tools/kompositionen-pruefen.mjs --komposition <Id>` (läuft in `tools/pruefen.py` mit).
- **HINWEISE** (nur zum Nachdenken, keine Grenze): sehr lange oder sehr kurze Szenen, gleiche Darstellung oft hintereinander, lange ohne Figur (Shorts > 25 s) oder Beleg, kein echtes Foto, kein oder mehrere Höhepunkte, Höhepunkt zu kurz oder im ersten Drittel, Held in mehr als 4 Szenen, Video beginnt mit stehender Figur.
- **Eigene Szenen versteht der Prüfer über `zeigt` oder die `notiz`** (seit 21.12.2026; vorher meldete er für Reel 18 „88 s ohne Figur“, obwohl die Figur 4× vorkam, und übersah dabei die echte Lücke von 30–40 s). Die Spalte F·B·O·H·! zeigt, was er erkannt hat. Darum jede `notiz` so schreiben, dass sie nennt, was im Bild ist: „Figur …“, „Beleg …“ (oder Quelle wie `justiz.nrw`, `VZ`), „Foto/Polaroid/Porträt …“, „Held …“ und genau einmal „Höhepunkt: …“. Wo die notiz nicht reicht: `zeigt: ["figur", "beleg", "foto", "held", "hoehepunkt"]`.
- Den Prüfer **vor dem Bauen** laufen lassen, nicht erst vor dem Rendern: Figur-Abstand, fehlende Fotos und fehlender Höhepunkt waren in den Reels 10–18 die Abzüge, die erst der Kritiker nach 2–3 Runden fand.

## Format
- Alles passt sich über `useFlaeche()` (`animationen/src/format.ts`) an 16:9 oder 9:16 an.
- Shorts: Belege im Hochformat aufnehmen (`shot.py … --breite 540 --hoehe 960`, im Plan `verhaeltnis: 9 / 16`), Untertitel an. Lange Videos ohne Untertitel.
