# Phase 08a – Echte visuelle Qualitätsproben

23.12.2026 · Claude · Branch `qualitaet-phase-08` ab ddac376. Sechs Standbilder in 1080 × 1920, lokal gerendert, ohne Kosten, KI-Bilder, Stimme oder Animation. Die Bilder sind privat (`animationen/public/phase-08a/render/bild-1a.png` bis `bild-3b.png`), Arman gibt sie zum Review weiter.

## Was zu sehen ist

| Bild | Ausgang (a) | Veränderung (b) |
|---|---|---|
| 1 Pkw-Maut | Der Untersuchungsbericht als Stapel aus 725 Blatt, dahinter ein Pressefoto von Andreas Scheuer, eine Fahne steckt bei Seite 517 | Der Bericht liegt offen auf Seite 517. Zwei markierte Stellen widersprechen sich im Original |
| 2 Wahl in Magdeburg | 83 farbige Karten sitzen im Halbrund, davor die Urne, alles im Foto des echten Plenarsaals | Aus Farben sind gleiche weiße Zettel geworden: 34, 44, 5. Eine Karte markiert 39, fünf Zettel liegen darüber |
| 3 KI-Agenten | Bauteile liegen geordnet unter Prüfnadeln auf einem echten Chipfoto | Dieselben Bauteile stehen als Brautpaare, die Prüfnadeln tragen Lichterketten |

Die Figur kommt in keinem der sechs Bilder vor. Sie hätte dort nichts erklärt.

## Technik

**Blender statt nur Remotion.** Blender 5.2 war schon installiert, nichts wurde nachgeladen. Der Grund ist konkret: Schatten, Tiefenunschärfe, Papierkanten und Spiegelungen werden berechnet statt nachgemalt. 725 Blätter, 83 Zettel und der Schatten des Fensters auf dem Foto wären in Remotion nur als flache Nachahmung möglich. Remotion legt Schrift, Randabfall und Filmkorn darüber (`Phase08aBild`).

- Code: `blender/szene1_akte.py`, `szene2_wahl.py`, `szene3_chip.py`, gemeinsame Helfer in `gemeinsam.py`, Textmarker in `markieren.py`.
- Aufruf: `blender -b -P blender/szene1_akte.py -- a <ziel.png> [entwurf]`
- Renderzeit je Endbild rund 1 bis 2,5 Minuten auf Armans Mac. Eine bewegte Szene mit 5 Sekunden (150 Bilder) bräuchte in dieser Güte also mehrere Stunden. Für Phase 09 ist deshalb zu klären: weniger Strahlen mit Entrauschen, oder Blender-Standbilder mit Bewegung in Remotion.

**In Remotion bisher wenig genutzt und schon installiert:**

- `@remotion/three` mit React Three Fiber: echte Kamerafahrten im Raum, schneller als Blender, aber ohne dessen Lichtqualität. Geeignet für Bewegung an einfachen Modellen.
- `@remotion/motion-blur`: Bewegungsunschärfe bei schnellen Fahrten.
- `@remotion/paths`: Linien, die sich entlang echter Wege zeichnen (Karten, Geldflüsse).
- `@remotion/transitions`: Übergänge aus dem Bild heraus statt harter Schnitt.
- `foto3d` (eigener Baustein): Tiefe in echten Fotos.

## Fakten und Grenzen

- **1:** Seite 517 gehört zur Bewertung von FDP, Linken und Grünen, das steht im Bild. Zitiert werden dort Zeugenaussagen von Klaus-Peter Schulenberg (CTS Eventim) und Andreas Scheuer. Ein Video muss dazusagen: Das Urteil des LG Berlin vom 17.12.2026 ist nicht rechtskräftig, Scheuer bestreitet den Vorwurf. 725 Blatt gilt für einseitigen Druck.
- **2:** Belegt ist nur die Rechnung: 44 Stimmen bei 39 AfD-Sitzen, also mindestens fünf von anderen. Wer sie gab und ob alle 39 AfD-Abgeordneten so stimmten, ist nicht bekannt. „Andere“ fasst zwei Gegenkandidatinnen zusammen (25 und 9). Stimmzettel und Sitzordnung sind nachgebaut, das Saalfoto ist von 2018.
- **3:** Die Angaben stammen von OpenAI selbst und sind vorläufig ([ZDFheute, 21.12.2026](https://www.zdfheute.de/wirtschaft/unternehmen/openai-ki-modell-verhalten-agenten-tests-100.html)). Wie die virtuelle Hochzeit aussah, ist unbekannt. Der Chip ist ein Nvidia GP100, nicht der aus dem Test. Offenlegung: Claude stammt von Anthropic, einem Wettbewerber von OpenAI.

## Bildrechte

| Material | Urheber | Lizenz |
|---|---|---|
| Andreas Scheuer, 4.12.2017 | Michael Lucan | CC BY-SA 3.0 de |
| Plenarsaal Landtag Sachsen-Anhalt, 29.11.2018 | Olaf Kosinsky | CC BY-SA 3.0 de |
| Chipaufnahme Nvidia GP100 | Fritzchens Fritz | CC0 |
| Holz Wood002 | ambientCG | CC0 |
| [Drucksache 19/30500](https://dserver.bundestag.de/btd/19/305/1930500.pdf) | Deutscher Bundestag | amtliches Werk |

Bei CC BY-SA müssen Name, Lizenz und Bearbeitung in der Videobeschreibung stehen. Die bearbeiteten Bilder fallen unter dieselbe Lizenz. Dasselbe gilt für künftige Videos mit diesen Fotos.

## Selbstkritik

- 1b ist textlastig. Im Video müsste die Kamera nacheinander auf die beiden Markierungen gehen.
- 2a zeigt Farben sehr kräftig, das ist gewollt, weil sie in 2b verschwinden.
- 3b wirkt erst wie eine echte Feier, die Bauteile erkennt man auf den zweiten Blick. Ob Zuschauer den Witz verstehen, ist ungeprüft.
- Unten im Bild liegen bei Shorts Titel und Knöpfe. Schrift von 1b und 2a müsste für ein echtes Short höher.

Offen: gemeinsame Bildbewertung durch Arman und ChatGPT. Keine Animation und keine Phase 09 ohne Freigabe.

## Prüfungen

Öffentliche Prüfung: 0 Fehler, 2 bekannte Hinweise (219 Python-, 15 Node-Tests, TypeScript, ESLint, 60 Kompositionen). Produktionsprüfung mit T7: 0 Fehler, 4 bekannte Hinweise. Freigegebene Videos und fremde lokale Änderungen unberührt.
