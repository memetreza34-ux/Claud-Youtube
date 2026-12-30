# Neuer Short „Was ein Rauchmelder über dich verrät“ (Reel 20, 31.12.2026)

Auftrag: nach der angenommenen Stimme einen komplett neuen Short eigenständig produzieren. Branch `short-rauchmelder` ab 96ea5bf. Nicht veröffentlicht, kein Merge, frühere Videos unverändert.

- Sprechertext: [reel-20-rauchmelder.txt](../../skripte/sprechtexte/reel-20-rauchmelder.txt)
- Themenkarte, Quellen, Belegtabelle, Bildplan: [reel-20-rauchmelder.md](../../skripte/reel-20-rauchmelder.md)
- Szenen: `animationen/src/szenen/reel-20-rauchmelder.tsx`, Modellwohnung: `blender/wohnung.py`
- Fertige Dateien (privat, nur auf der SSD): `reels/2026-KW53/reel-20-rauchmelder/`

## Ausgangslage
Vor Beginn gab es keine Fehler, die gegen eine neue Produktion sprachen (Gesamtprüfung 0 Fehler, 2 bekannte Hinweise).

## Inhalt
Frage: Kann ein Rauchmelder verraten, ob du zu Hause bist, ohne Kamera und Mikrofon? Weg: Das Gerät misst auch Wärme und Feuchte → der Alltag verändert beides → der Anbieter widerspricht → Forscher testen es → Grenzen → Antwort: kein Beweis, aber Spuren, und die Zustimmung entscheidet über die Übertragung des Raumklimas.

Anlass: Studie der TU Chemnitz (2026) und Vortrag auf dem 40C3 am 29.12.2026. Die Studie hat das echte Gerät **nicht** untersucht, sondern mit eigenen Sensoren in drei Haushalten nachgestellt. Das steht im Sprechertext, im Bild und in der Caption.

## Gestaltung
Ein Messstreifen führt durch das ganze Video: Er wird beim Alltag beschrieben, wird zum Tagebuch, zu Stundenpunkten und wartet am Ende vor der Wohnungstür. Unser bisheriger Einstieg (Figur mit Taschenlampe) ist weiterentwickelt: Der Lichtkegel findet den Melder. Blender für Decke, Räume, Thermostat und Tür, 2D für Kurven und Belege, echte Fotos und Dokumente in Querformatfenstern.

## Prüfung des fertigen Videos
| Frage | Ergebnis |
|---|---|
| Technik | 1080 × 1920, 30 Bilder/s, 87,4 s, −14,3 LUFS, kein Schwarzbild, keine ungewollte Stille |
| Verständlichkeit des Tons | 243 von 243 Skriptwörtern per Abschrift wiedererkannt, auch mit Musik und Geräuschen |
| Skript | `skript-pruefer` 8/10, Faktenprüfung vor der Aufnahme abgeschlossen |
| Unabhängige Bildkritik | Runde 1: 7/10, zwei Sperrpunkte. Runde 2: 8/10, keine Sperrpunkte, „abgeben“. Danach nur Dampf, ein Zeichenpunkt, eine Beschriftung und die Lautstärke geändert, selbst nachgeprüft |
| Fakten in Bild, Cover und Caption | zweite Faktenprüfung: Video und Cover ohne Befund, Caption an drei Stellen präzisiert |
| Code | 234 Python- und 21 Node-Tests, TypeScript, ESLint, 66 Kompositionen, Medienschutz: 0 Fehler, 2 bekannte Hinweise |
| Automatische Produktionsfreigabe | **nicht erteilt**: Im Arbeitsordner fehlen private Dateien anderer Videos und die Stimmwerkzeuge, und das Prüfprogramm liest nur Videos mit Szenenplan. Dieser Short ist eine eigene Szene. Alle seine Dateien waren beim Rendern vorhanden |
| Medienrechte | Fotos CC BY-SA 4.0, Musik CC BY 4.0, Nachweise in Bild und Caption; Techem-Ausschnitt und Studientitel als Zitat |
| Cover | Schrift und Motiv bei 120 Pixel Breite lesbar |

Nach der ersten Kritik geändert: Tagebuch-Einträge stehen länger, Pause danach verlängert, alle Modellkurven gekennzeichnet, drei Gründe für eine fallende Kurve klar unterscheidbar, eigene und fremde Kurve verschieden, Streifen läuft erst nach dem Kreuz unter der Tür durch, kein Etikettsprung am Ende.

## Offen
- Klang beurteilt nur ein Mensch. Am ehesten anhören: Anschluss nach „Tagebuch“ (0:34), „Sogar Hinweise, ob jemand da war“ (1:02), „Vonovia“ (0:07 und 1:20).
- „Vonovia“ sprach die Stimme zuerst mit F. Zwei Stücke sind neu aufgenommen, in der Schreibweise „Wonovia“. Die Aussprachedatei bleibt unverändert, bis Arman das Wort gehört hat.
- Zwischen 0:36 und 0:52 (Beleg, Kurve, Studie) ist das Video am ruhigsten. Dort vermutet der Kritiker das größte Absprungrisiko, gemessen ist nichts.
- Aussagen zu Übertragung, Stundenwert und Zustimmung stammen von Techem und Vonovia und sind nicht unabhängig bestätigt. Sie sind so gekennzeichnet.
- Review durch ChatGPT. Arman hat den Short am 31.12.2026 freigegeben.
