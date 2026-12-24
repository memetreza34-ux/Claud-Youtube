# Phase 09 – Bewegungsprobe „39 Sitze, 44 Stimmen“

24.12.2026 · Claude · Branch `qualitaet-phase-08` ab 1e5a9b2. Eine stumme Szene, 8 Sekunden, 1080 × 1920, 30 Bilder je Sekunde, lokal und kostenlos gerendert. Das Video ist privat (`animationen/public/phase-09/probe.mp4`), Arman gibt es zum Review weiter. Kein Short, keine Stimme, keine Veröffentlichung.

## Ablauf

| Zeit | Was sich verändert | Was man versteht |
|---|---|---|
| 0–0,6 s | Kamera fährt rückwärts aus den 83 farbigen Plätzen | Farbe = Sitz einer Fraktion |
| 0,6–2,8 s | Karten heben ab, verlieren im Flug ihre Farbe, fallen in die Urne. Die farbigen Plättchen bleiben an den Plätzen | Stimmen sind anonym, Sitze nicht |
| 2,8–4,5 s | Urne hebt ab, 83 weiße Zettel sortieren sich zu 34, 5 und 44 | vollständiges Ergebnis mit Enthaltungen |
| 4,5–5,7 s | 39 blaue Sitzplättchen fliegen **neben** den Stapel mit 44 | 39 ist ein Vergleichsmaß, kein Teil der Stimmen |
| 5,7–8 s | Linie auf Höhe 39, die fünf Zettel darüber heben sich ab | mindestens fünf Stimmen nicht von der AfD |

Umgesetzt aus dem Review 08a: Farbe nur für Sitze, 39 neben statt im Stapel, alle Zahlen direkt an ihrem Stapel, alle Texte im Bereich x 60–900, y 250–1440.

**Grenze der Aussage:** Belegt ist nur 44 − 39 = 5 als Mindestzahl. Welche Karte auf welchen Stapel fliegt, ist im Code ausgelost. Die fünf abgehobenen Zettel sind eine Menge, keine bestimmten Stimmen. Ob alle AfD-Abgeordneten Siegmund gewählt haben, ist unbekannt.

## Renderzeit

Mac mit M4 und 16 GB, volle Auflösung mit Bewegungsunschärfe. Sekunden je Bild an drei Kontrollbildern (viele fliegende Karten / Urne / Endbild). Auf dem Mac liefen zeitweise andere Projekte, die Zeiten schwanken dadurch um etwa ein Drittel, vereinzelt mehr. Bild 50 war meist das erste eines Laufs und enthält dann die Vorbereitung, bei der gewählten Einstellung (dort 12,0 s für Bild 20) nicht.

| Einstellung | Bild 50 | Bild 72 | Bild 225 | Eindruck |
|---|---|---|---|---|
| EEVEE 16 (Echtzeit) | 6,3 | 1,1 | 1,1 | Zettelkanten verschwimmen, Urne milchig und körnig |
| EEVEE 32 | 3,5 | 2,2 | 1,9 | wie oben, weniger Korn |
| EEVEE 64 | 5,0 | 4,1 | 3,7 | sauber, aber flaches Licht zwischen den Zetteln |
| Cycles 32 | 8,1 | 5,6 | 4,3 | kaum von der Referenz zu unterscheiden, Urnenkante zu dunkel |
| Cycles 64 bei 75 % Größe | 13,0 | 4,9 | 4,3 | feine Kanten weicher |
| Cycles 64 | 12,5 | 8,4 | 7,7 | kein sichtbarer Gewinn gegenüber 32 |
| Cycles 128 | 24,8 | 16,7 | 13,1 | sehr nah an der Referenz |
| Cycles 320 (Referenz) | 52,2 | 40,2 | 31,5 | Maßstab |
| **gewählt: Cycles 40, 12 Lichtwege** | 6,9 | 6,4 | 5,3 | Urne klar, Kanten scharf |

**Endrender: 240 Bilder in 28 Min. 39 Sek.**, im Mittel 7,1 s je Bild. Dazu 55 s in Remotion für Schrift und Video. Die Einstellungen aus Phase 08a brauchten 57–142 s je Bild, das wären hier rund 4 bis 9 Stunden gewesen. Gegen die Referenz mit 320 Strahlen liegt die gewählte Einstellung bei einer Bildähnlichkeit (SSIM, 1 = identisch) von 0,991 und 0,985 an den Bildern 72 und 225.

### Was die Zeit wirklich spart

1. **Weniger Strahlen plus Entrauschen.** Größter Hebel. Oberhalb von etwa 40 Strahlen sieht man in bewegten Bildern keinen lohnenden Unterschied.
2. **Alle Bilder in einem Blender-Lauf.** Aufbau und Vorbereitung der Grafikkarte fallen nur einmal an (beim allerersten Lauf gut zwei Minuten).
3. **Entwurf in EEVEE.** Die ganze Bewegung in 72 s als Vorschau bei 40 % Größe. Fehler fallen damit vor dem Endrender auf.
4. **Schrift in Remotion.** Blender schreibt je Bild die Bildschirmposition der Stapel mit. Textänderungen kosten unter einer Minute statt eines neuen Endrenders.

### Hybrid aus Hintergrund und bewegten Objekten

- **Hintergrund getrennt von den Objekten rendern bringt hier nichts.** Gemessen in zwei Reihenfolgen: nur Objekte mit Schatten 8,7–18,8 s, ganzes Bild 7,3–16,5 s je Bild. Der Saal ist schon ein Foto und kostet fast keine Zeit, der getrennte Schatten kostet zusätzlich. Bei fahrender Kamera müsste der Hintergrund außerdem trotzdem für jedes Bild neu entstehen.
- **Sinnvoll ist der Hybrid bei stehender Kamera:** ein hochwertiges Blender-Standbild (etwa 1 Minute) und Bewegung in Remotion. Das passt zu Belegen, Dokumenten und ruhigen Momenten, nicht zu fliegenden Objekten mit Schatten. Nicht getestet.

### Hochrechnung für ein Short

Ein Short von 40 s mit etwa 15 s Blender-Bewegung bräuchte rund eine Stunde Rechenzeit, der Rest entsteht aus echten Bildern, Belegen und Remotion. Das ist gerechnet, nicht gemessen, und gilt für eine ähnlich aufwendige Szene.

## Selbstkritik

- Das Tempo ist hoch: Die drei Ergebniszahlen stehen nur gut eine Sekunde. Mit Sprechtext bräuchte der Abschnitt eher zwei bis drei Sekunden.
- „34 Andere“ verschwindet zuerst, weil die Kamera nach rechts fährt.
- „Andere“ fasst zwei Gegenkandidatinnen zusammen (25 und 9). Das müsste der Sprechtext sagen.
- Der untere Bildteil ist leere Tischfläche. Das ist Absicht wegen der Bedienflächen, wirkt ohne App-Oberfläche aber großzügig.
- Ob die Szene ohne Ton sofort verstanden wird, muss jemand beurteilen, der sie nicht gebaut hat.

## Technik

- `blender/szene2_film.py`: Szene, Bewegung, Kamera und Renderprofile. Aufruf `blender -b -P blender/szene2_film.py -- film <ordner> 0-239`. Fertige Bilder werden übersprungen, ein abgebrochener Lauf setzt also fort.
- `blender/szene2_wahl.py`: Bauteile importierbar gemacht. Der direkte Aufruf für die Standbilder aus 08a ist im Entwurf gegengeprüft.
- `animationen/src/szenen/phase09-probe.tsx`: Schrift an den mitgeschriebenen Positionen, `zonen` blendet den freien Bereich zur Kontrolle ein.
- Saalfoto: Olaf Kosinsky, 29.11.2018, CC BY-SA 3.0 de (Name, Lizenz und Bearbeitung bei Veröffentlichung nennen). Holz: ambientCG, CC0. Nichts nachgeladen oder installiert.

## Prüfungen

Öffentliche Prüfung: 0 Fehler, 2 bekannte Hinweise (219 Python-, 15 Node-Tests, TypeScript, ESLint, 61 Kompositionen). Produktionsprüfung mit T7: 0 Fehler, 4 bekannte Hinweise. Der erste Lauf fand einen Fehler: Die Positionsdaten lagen nur im privaten Medienordner. Sie stehen jetzt als `phase09-anker.json` im Code. Freigegebene Videos und fremde lokale Änderungen unberührt.

Offen: Bewertung durch Arman und ChatGPT. Kein weiterer Render ohne Freigabe.
