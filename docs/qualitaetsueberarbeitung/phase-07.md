# Phase 07 – Stimme und Sprachregie

**23.12.2026 · Branch `qualitaet-phase-07` ab c7d5c6a.** Keine neue Aufnahme, kein Render, kein Download, keine Credits. Freigegebene Videos und Rohaufnahmen nur gelesen. **M** = gemessen oder im Quellcode gelesen, **V** = Vermutung, die nur das Ohr oder ein Versuch klären kann.

## 1. Befund an der vorhandenen Stimme
Grundlage: Stimmvorlage, Reel 13 v2, Rahmen von Short 03a v2, sieben ältere Reels.

| Bereich | Messung (M) | Deutung (V) |
|---|---|---|
| Tempo | Vorlage 14,6 Zeichen/s, Reel 13 meist etwa 17,5, ältere Reels im Median 16,4–17,8 | Etwa 20 % schneller als die Vorlage. Kann gehetzt wirken |
| Satzmelodie | Tonumfang der KI-Stimme 9–14 Halbtöne, Vorlage 10,8 | Nicht eintönig. Ob an der richtigen Stelle betont wird, sagt die Zahl nicht |
| Pausen | Reel 13: sechs Abschnittspausen vor der Nachbearbeitung 0,63–0,67 s, danach 0,31–0,38 s. Reel 12, 14, 16: 7, 9 und 8 Pausen über 0,55 s, danach keine | Gedankenwechsel klingen wie Satzenden. Wahrscheinlich der größte hörbare Mangel |
| Übergänge | Sprünge der mittleren Tonhöhe zwischen Nachbarstücken bis 3,4–6,0 Halbtöne, Pegel bis 4,5 dB | Kann wie neu angesetzt klingen |
| Aufteilung | 160-Zeichen-Grenze trennte „Es fehlt noch deine Zustimmung.“ als 1,4-s-Stück ab. 22 Stücke endeten auf einem Doppelpunkt | Zerreißt Ankündigung und Auflösung |
| Wortzeiten | Median 0–0,03 s Abweichung, je Video 1–4 Wörter nach Pausen 0,15–0,32 s daneben | Einblendungen kommen dort sichtbar zu früh oder zu spät |

Ich kann die Aufnahmen nicht hören. Arman fand beide neuen Videos gut. Die Befunde sind Verbesserungsmöglichkeiten, kein Grund für eine Neuproduktion.

## 2. Modell und Technik
**Installiert (M):** mlx-audio 0.6.4, mlx 0.32.4, Qwen3-TTS 1.7B Base 8 bit. Neueste mlx-audio-Version 0.6.13. In deren Änderungsliste fand ich für unseren Weg keine Klangverbesserung, darum kein Wechsel.

| Regler | Wirkung im installierten Code (M) |
|---|---|
| Text, Vorlage, Vorlagentext, Temperatur, top_k, top_p, Startwert | wirken |
| `instruct`, `speed`, `voice`, `split_pattern` | ohne Wirkung mit eigener Stimme, ohne Fehlermeldung |
| `repetition_penalty` unter 1,5 | wird still auf 1,5 angehoben. In [Issue 910](https://github.com/Neywa-Labs/mlx-audio/issues/910) als mögliche Ursache für zunehmendes Tempo bei langen Texten genannt |

**Andere Modelle:** Nur [VoxCPM2](https://github.com/OpenBMB/VoxCPM) lohnt später einen Versuch: Deutsch, eigene Stimme und Stilvorgaben, freie Lizenz, von mlx-audio 0.6.4 schon unterstützt. Kosten: 3,2 GB Download, der Armans OK braucht. Tempo und Klang sind Herstellerangaben, auf diesem Mac ungeprüft. Chatterbox wurde früher verworfen, Fish S2 Pro ist gewerblich lizenzpflichtig, die Qwen-Modelle mit Stilsteuerung können Armans Stimme nicht. Eine belastbare Quelle zur deutschen Satzmelodie dieser Modelle habe ich nicht gefunden.

## 3. Zwei Fehler behoben
**Alte Aufnahme trotz neuem Text.** Dateien hießen `001.wav`, geprüft wurde nur, ob es sie gibt. Jetzt ist der Dateiname ein Fingerabdruck aus gesprochenem Text samt Aussprache, Vorlage (Prüfsumme), Vorlagentext, Modell und genauem Modellstand, Programmversionen, Temperatur, Startwert und Strafe. Daneben liegt ein Nachweis mit Prüfsumme der Aufnahme. Unlesbare, abgeschnittene, stumme oder veränderte Dateien werden neu gesprochen und die alten umbenannt, nie gelöscht. Alte nummerierte Stücke bleiben liegen und werden nicht verwendet. Der fertige Ton wird erst am Ende ersetzt.

**Mehr Schnittzeit als Ton.** Stücke werden auf das echte Tonende begrenzt. Schnitt und Zeitdaten rechnen mit denselben ganzen Millisekunden. Nach jedem Stück und am Ende wird die echte Dauer gemessen. Ab 5 ms Abweichung: NICHT_GEPRUEFT, Altbestand bleibt.

| | Vorher | Nachher |
|---|---|---|
| „Die Bank zahlt.“ → „… zahlt nicht.“ | 0 offen, alter Ton | 1 neu gesprochen, Rückkehr zum alten Satz ohne neue Aufnahme |
| 10 × 0–1,04 s aus 1 s Ton | 10,0 s Ton, 10,4 s Zeitdaten | 10,0 s und 10,0 s |
| 40 × 0–0,98037 s (selbst gefunden) | 39,200 s Ton, 39,215 s Zeitdaten | 39,200 s und 39,200 s |
| Bewusste Pausen, Probe mit Rohstücken von Reel 13 | 0,31–0,38 s | 0,58–0,60 s |
| Nur wegen der Länge abgetrennte Kurzstücke (unter 40 Zeichen), alle Sprechtexte | 32 von 399 | 20 von 401 |
| Stücke, die auf Doppelpunkt enden | 22 | 0 |

Der alte Short 03b und 03c hatte denselben Fehler in klein: Die Zeitdaten reichten 39 ms über das Tonende. Beim Nachschneiden sind alle Samples gleich, nur die letzten 0,5 ms entfallen. Die alten Dateien sind unverändert. Die Aussage „bytegleich“ aus 06a gilt damit bewusst nicht mehr.

## 4. Sprachregie
- **Aufteilung:** möglichst wenige, ähnlich lange Stücke, nie mitten in „29. November“ oder „Dr. Weber“. Ein Zeilenumbruch hält einen Sinnabschnitt zusammen.
- **Pausen:** 0,35 s zwischen Stücken, 0,6 s zwischen Abschnitten, frei setzbar mit `[Pause 0,9]`. **Der Verdacht stimmte: Die spätere Kürzung hat die Regie zerstört.** Jetzt weiß sie, welche Pausen bewusst sind, und kürzt nur die anderen. Gehört der Nachweis zu einem anderen Ton, bricht sie ab.
- **Aussprache:** `aussprache.txt` gilt nur für die Stimme, Skript und Untertitel bleiben richtig geschrieben. Start mit QR-Code und Quishing.
- **Wortzeiten:** Beginnt ein Wort laut Whisper mitten in der Stille, wird es an den Tonbeginn gelegt. Andere Abweichungen bleiben, sie können ein Atemzug sein. Das Format ist gleich, `confidence` enthält nun Whispers Sicherheit.
- **Betonung:** Es gibt keinen wirksamen Regler. Sie entsteht aus Satzbau, Pause und Vorlage. Eine eigene Betonungsschrift hätte nur so getan als ob.
- Nichts davon ist Pflicht. Alle bisherigen Sprechtexte laufen unverändert.

## 5. Hörprüfung und Blindvergleich
`tools/hoerliste.py` nennt höchstens acht Stellen mit Sekunde, Grund und Frage. Es gibt kein „bestanden“ für den Klang. Den Abstand zur Musik misst es im Bereich 300–4000 Hz. Künstliche Mischungen mit 0, 10 und 20 dB wurden genau getroffen. Stellen zum Nachhören in den freigegebenen Videos:
- **Reel 13 v2:** 0:32 „Gerät frei“, 0:20 „Die Nummer“, 0:43 „überweisen“, je 7–9 dB über Musik und Klängen
- **Short 03a v2:** 0:12 „echte“ liegt 2 dB unter dem Klang. 0:48 Schnitt mit 5,5 Halbtönen und 5,7 dB Sprung. 0:51 Satz 39 % schneller als der Rest

Arman hat beide gehört und nichts bemängelt. Das zeigt auch die Grenze: Die Schwelle von 10 dB ist gesetzt, nicht an Hörern geprüft.

`tools/tts-qwen-mac/blindvergleich.py` vergleicht vier Einstellungen (heutige, kurze Pausen, Temperatur 0,9, Strafe 1,05) an drei Texten. 15 anonyme Proben, gleich laut, eine Einstellung heimlich doppelt. Liegen die Noten derselben Aufnahme so weit auseinander wie die der Einstellungen, meldet es „kein belastbarer Sieger“. Später kann eine neue Vorlage dazukommen. Neue Aufnahmen entstehen nur mit `--freigegeben`, es wären etwa zwei Minuten Ton.

## 6. Tests
- 31 neue Tests: 19 Stimme und Pausen, 5 Schnitt, 7 Hörliste und Blindvergleich. Alle 5 Schnitt-Tests schlagen am alten Stand fehl. Den Cache-Fehler habe ich am alten Stand mit Attrappe nachgestellt.
- Öffentliche Prüfung: 0 Fehler, 208 Python- und 15 Node-Tests, TypeScript, ESLint, 59 Kompositionen.
- Produktionsprüfung mit den privaten Dateien: 0 Fehler, 4 bekannte Hinweise (Zeitmarken).
- Angepasst, nicht abgeschwächt: Die ffmpeg-Attrappe erzeugt jetzt echte Tonlängen, sonst hätte die neue Dauerprüfung nichts zu prüfen.

## 7. Risiken und Ungeprüftes
- **Das neue Vertonungswerkzeug hat noch keinen echten Satz gesprochen**, das war untersagt. Geprüft sind Planmodus und Schnittstellen in der echten Umgebung, der Rest mit Attrappen. Erste echte Aufnahme kurz halten.
- Die Variante „Strafe 1,05“ nutzt eine interne Funktion von mlx-audio. Ein Update kann sie brechen.
- Ob 0,6 s Pause besser klingt, ist nicht belegt. Videos werden je Abschnitt etwa 0,25 s länger.
- Die erste Neuvertonung eines alten Skripts spricht alles neu, weil alte Stücke keinen Nachweis haben.
- Die Hörliste übersieht falsche Betonung und hölzerne Sätze, solange sie messbar unauffällig sind.
- **SSD T7:** Sie war während der Arbeit abgezogen, eine erste Prüfung meldete danach einen Dateisystemfehler. Eine vollständige zweite Prüfung am selben Tag fand keinen Fehler mehr, Ursache unklar, repariert wurde nichts. Projektcontainer, freigegebene Videos und Stimmvorlage sind in Ordnung, der Arbeitsordner auf der SSD entspricht diesem Branch.

## 8. Eigene Einschätzung
**Anders als ChatGPT würde ich** zuerst die Vorlage neu aufnehmen, statt weiter an Reglern zu drehen: 15 Sekunden, in denen Arman eine Geschichte erzählt, statt vorzulesen. Das Modell übernimmt Tempo und Haltung aus der Vorlage, eine andere Stilsteuerung hat es nicht (Wirkung hier: V). Und ich würde Cache und Schnitt nicht als Stimmqualität führen. Beides musste sein, aber kein Zuschauer hört es.

**Bringt wahrscheinlich etwas:** längere Pausen an Gedankenwechseln, Sätze zum Sprechen schreiben, eine erzählerische Vorlage, einmal ganz anhören.

**Kostet eher Zeit:** Modellwechsel ohne Hörvergleich, Feinabstimmung von Startwerten, Betonungszeichen, die das Modell nicht kennt, noch mehr automatische Klangnoten. Auch die Hörliste gehört gestrichen, wenn sie nach drei Videos keine Stelle gefunden hat, die Arman wirklich stört.

**Empfehlung:** Nach dem Review einmal den Blindvergleich freigeben, am besten gleich mit neuer Vorlage. Danach die Einstellungen in Ruhe lassen.

## 9. Phase 07a – drei Korrekturen nach dem Review
**23.12.2026, ab 8f81333.** Alle drei Befunde von ChatGPT habe ich vor der Änderung nachgestellt, alle stimmen. Keine Aufnahme, kein Render, kein Download.

| | Vorher | Nachher |
|---|---|---|
| Tausch der WAV scheitert in `pausen_und_untertitel.py` | alter Ton, neue Untertitel, keine Nähte | alle drei alten Dateien bytegleich, Exit 2, „Nichts ersetzt“ |
| Tausch des Regie-Nachweises scheitert in `zusammensetzen` | neuer Ton, alter Nachweis | beide alt |
| Speichern eines Stücks bricht ab (`ablegen`) | neue Aufnahme ohne passenden Nachweis, Reste im Ordner | vorheriger Stand, keine Reste |
| Fremdes, in sich stimmiges Paar aus WAV und JSON | verwendet | neu gesprochen, das fremde wird umbenannt |
| Schnitt 2–2,5 s, `timestampMs` 2000 | bleibt 2000 | 0 |

**Dateisatz:** `gemeinsam_ersetzen` in `qwen_teile.py` gilt für alle drei Stellen. Alles Neue entsteht vorher in eigenen temporären Ordnern. Scheitert ein Tausch, kommen die alten Dateien zurück. Scheitert auch das, bleibt der alte Satz vollständig liegen und die Meldung nennt den Ordner. **Grenze:** Stromausfall oder hartes Beenden genau im Tausch kann weiterhin einen Mischstand hinterlassen.

**Nachweis:** Text, alle Einstellungen und der Dateiname müssen zur erwarteten Aufnahme passen. Fehlt ein Feld oder weicht es ab, wird neu gesprochen. Ausnahme ist `sekunden`, das nur zur Ansicht dient.

**Zeitfeld:** `timestampMs` wandert mit und bleibt innerhalb des Wortes. Fehlt es oder ist es `null`, bleibt das so. `confidence` ist unverändert. **Verbraucher:** Untertitel, Zeitmarken, SRT, Hook-Prüfung, Hörliste und Zuschauer-Auswertung lesen nur `startMs` und `endMs`. In den installierten Remotion-Paketen nutzt es für Wortlisten nur der Untertitel-Editor im Studio. Die vorhandenen Shorts 03a (alt und v2), 03b und 03c tragen den alten Wert. Zu sehen ist davon nichts, darum bleiben sie unverändert.

**Selbst gefunden:** Whisper beendet sich auch nach einem Fehler mit Exit 0. Dann wäre eine frühere Abschrift aus dem Arbeitsordner zum neuen Ton geraten. Die alte wird jetzt vorher entfernt.

**Tests:** 10 neue. 9 schlagen am Stand 8f81333 fehl, der zehnte ist der Kontrollfall für den gelungenen Tausch. Gesamt 218 Python- und 15 Node-Tests, TypeScript, ESLint und 59 Kompositionen bestanden. Produktionsprüfung mit T7: 0 Fehler, 4 bekannte Hinweise. Beide freigegebenen Videos sind bytegleich zur Notsicherung.

**Nicht geändert:** `short_aus_video.py` behält sein eigenes, bereits geprüftes Zurücklegen. Beides zusammenzulegen wäre ein Umbau ohne Nutzen für diesen Auftrag. Ein echter Sprachlauf steht weiter aus.

Empfehlungen für die nächste Phase: [phase-08-empfehlungen.md](phase-08-empfehlungen.md).
