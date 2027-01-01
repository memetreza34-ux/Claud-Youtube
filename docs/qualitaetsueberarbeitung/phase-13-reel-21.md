# Short „Die Zigaretten ohne Tabaksteuer“ (Reel 21, 01.01.2027)

Auftrag: vollständige lokale Produktion nach der Textabnahme. Branch `skriptqualitaet`. Nicht veröffentlicht, kein Merge, frühere Videos unverändert, keine kostenpflichtigen Dienste.

- Sprechertext: [reel-21-steuerfreie-zigaretten.txt](../../skripte/sprechtexte/reel-21-steuerfreie-zigaretten.txt)
- Szenenplan, Quellen, Belege: [reel-21-steuerfreie-zigaretten.md](../../skripte/reel-21-steuerfreie-zigaretten.md)
- Szenen: `animationen/src/szenen/reel-21-zigaretten.tsx`, 3D: `blender/zigaretten.py`
- Fertige Dateien (privat, nur auf der SSD): `reels/2026-KW53/reel-21-steuerfreie-zigaretten/`

## Die wichtigsten Szenen
| Zeit | Bild | Aufgabe |
|---|---|---|
| 0:00 | Eine offene Schachtel, bei „600“ fährt die Kamera zurück: 30 Schachteln. „STEUER“-Zettel fallen darauf und fliegen bei „keine“ weg | Frage und Ausnahme ohne Erklärtext |
| 0:07 | Der orange Faden wird vom Schachtelband zur Linie und führt zur Figur: „Willkommen beim Strichermittler.“ | Begrüßung gehört zur Geschichte |
| 0:09 | Lohnabrechnung mit Deputat | Wer bekommt sie und warum „geschenkt“ |
| 0:17 | Schachtel teilt sich in Preis und Tabaksteuer, daneben dieselbe als Geschenk | Was die Ausnahme wert ist |
| 0:28 | Echtes Foto um 1922, dann Fabrikhalle mit Band und Hand (als symbolisch gekennzeichnet) | Erste Auflösung: Angst vor Diebstahl |
| 0:36 | Lohntüte, gebende Hand, zweite Hand greift ins Leere, Stempel „OHNE TABAKSTEUER“ | Die Logik der Regel |
| 0:48 | Rechnungshof, Berichte 1989, 2005, 2017 fallen auf den Tisch | Seit Jahrzehnten bekannt |
| 0:57 | Originalwörter aus Bericht und Gesetzblatt, je eine Markierung | Belegen statt behaupten |
| 1:14 | Vier Berichte rücken zu einem Stapel, Originalsatz, „208,8 Mio. Euro“ löst sich, Musik geht zurück | Zweite Auflösung |
| 1:26 | Schachtel im Lampenlicht, eine Hand kommt, Licht aus, nur der Faden glimmt | Rückkehr zum Anfang |

## Kritikrunden
Runde 1: 7/10. Umgebaut: Steuer-Zettel im Einstieg, Vergleich gleich groß auf einer Linie, Hände unterscheidbar, Belegwörter groß, Schlusshand, ein Untertitel 0,9 s zu früh.
Runde 2: 8/10, zwei technische Pflichtpunkte, keine weitere Gestaltungsrunde nötig:
1. **Aufblitzende Flächen in Einzelbildern.** Ursache: Die Kamera begann schon 1 mm vor der Linse zu rechnen, dadurch verwechselte Blender dicht liegende Flächen. Jetzt 0,2. Beim Nachprüfen fand sich derselbe Fehler im Einstieg (bei einzelnen Bildern fehlte einer ganzen Reihe das orange Band) und auf dem Cover. Deshalb wurden alle 3D-Bilder neu gerendert.
2. **Fensterlicht raste bei 0:55.** Jetzt zieht es einmal langsam in eine Richtung.

Zusätzlich umgesetzt: Schlusshand höher, Reiter 2005 früher sichtbar, Markierung auf „nächsten größeren Gesetzgebungsvorhaben“, kräftigerer Stempel, Gesetzblatt fährt von oben ein, Zahlen in Untertiteln bleiben zusammen, mehr Rand auf dem Cover. Diese letzten Änderungen hat kein unabhängiger Kritiker mehr gesehen, ich habe sie selbst am fertigen Video geprüft.

## Prüfergebnisse an der endgültigen Datei
| Bereich | Ergebnis |
|---|---|
| Technik | 1080 × 1920, 30 Bilder/s, 89,8 s, −14,2 LUFS, keine stillen Stellen. Schwarz nur 89,2–89,7 s: gewolltes Lichtaus am Schluss |
| Ton | 99,2 % der 246 Wörter maschinell erkannt, 0 Fehler. „ganzen“ (1:17) fehlt in der langen Abschrift, wird im Einzelausschnitt aber mit 0,90 erkannt |
| Einstieg | Frage endet bei 6,3 s, Begrüßung bei 7,0 s. 1 Hinweis: „Warum?“ gab es schon in zwei Videos |
| Bewegung | 0 Fehler, 29 Hinweise, längster Stillstand 2,8 s ab 0:56,8 (Belegtafel 2017) |
| Flackern | 205 Meldungen eines eigenen Tests in 37 Gruppen. Sechs auffällige Bildfolgen einzeln angesehen: echte Bewegung, kein Flackern. Die übrigen Gruppen liegen an Schnitten und Bewegungen |
| Rand | 20 Hinweise, am Bogen angesehen: gewollt randlose Räume und Bewegungen, kein Beleg- oder Einblendungstext abgeschnitten. Die Lohntüte auf dem Tisch ragt bei 0:37 links aus dem Bild |
| Text | skript-pruefer: Text trägt. faktenpruefer: Text freigegeben, Bild, Cover und Captions nach Korrekturen in Ordnung |
| Kritik | 7, danach 8 von 10, abgeben nach zwei Pflichtpunkten (umgesetzt) |
| Cover | 0 Fehler, 1 Hinweis |
| Code | 243 Python- und 21 Node-Tests, TypeScript, ESLint, 68 Kompositionen, Schutzprüfung ohne Fehler. 2 bekannte Hinweise zu Video 03 |
| Automatische Produktionsfreigabe | NEIN, wie bei Reel 20: private Dateien anderer Videos fehlen im Arbeitsordner, Sprachausgabe und Screenshot-Werkzeug liegen nur im Hauptordner, kein Regie-Szenenplan |
| Rechte | Fotos gemeinfrei, CC BY 4.0 und CC BY-SA 4.0, Musik CC BY 4.0, alle in den Captions genannt |

## Selbstkritik
- Zwischen 0:57 und 1:10 folgen vier Belegtafeln aufeinander. Die Tafel von 2017 steht 2,8 s fast still. Das ist die Stelle mit dem größten vermuteten Absprungrisiko.
- Die Hände sind gut lesbar, aber sichtbar 3D-Modelle.
- Die Halle ist stimmig, doch nachgebaut. Echte Aufnahmen vom Stehlen gibt es nicht, darum der Hinweis „Symbolische Darstellung“.
- Ob Hook, Pause und Schluss bei Zuschauern wirken, ist nicht gemessen.

## Inhaltliche Grenzen
- 208,8 Mio. Euro ist eine Schätzung des Rechnungshofs seit 1989 für **alle** verschenkten Tabakwaren, nicht nur Zigaretten. Das steht im Sprechertext und im Bild.
- Lohnsteuer kann anfallen. Das Video sagt deshalb nie „steuerfrei“ ohne den Zusatz Tabaksteuer.

## Offen
Urteil von Arman und Review durch ChatGPT. Klang beurteilt nur ein Mensch.
