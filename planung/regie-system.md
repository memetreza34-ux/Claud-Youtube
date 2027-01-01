# Regie: Bild, Bewegung, Klang, Untertitel

Maßgeblich für alle Videos (9:16 und 16:9). Ziel: **die klarste und stärkste Darstellung des Gedankens**, nicht die aufwendigste. Befehle: [tools/LIES-MICH.md](../tools/LIES-MICH.md).

## Armans Grundsätze (30.12.2026)
**Kreative Orientierung, keine Vorlage.** Kein Video muss alle Punkte zeigen oder wie das vorige aussehen.
- **Bildwelt:** unser alter Noir-Stil, gemischt mit den neuen hochwertigen Animationen.
- **Einfach ist erwünscht,** wenn es professionell aussieht und man es versteht: Material, Licht, saubere Kanten. 3D nur, wo es mehr zeigt als eine flache Grafik.
- **Echte Fotos** bevorzugt als Querformat-Fenster in unserer Bildwelt, nicht ständig bildfüllend.
- **Nicht:** billige Grafiken, generische KI-Bilder, Effekte ohne Grund.
- **Einstieg:** eine starke Frage, die neugierig macht. Danach ein roter Faden bis zur Antwort.
- **Zusammenspiel:** Bild, Stimme, Musik, Geräusche und Kamera meinen im selben Moment dasselbe. Natürliche Betonung, gezielte Pausen.
- **Übergänge** abwechslungsreich, aber aus dem Inhalt: Etwas bleibt stehen, öffnet sich oder wird zum nächsten Gegenstand. Ein harter Schnitt ist auch einer.

**Referenz für die Qualität: Reel 21** (Arman, 01.01.2027). Beibehalten: Begrüßung nach der Hook in der bekannten Anfangsanimation, Figur, hochwertige 2D-Motion-Graphics, gezielte Blender-Szenen mit Licht und Tiefe, echte Bilder im Querformat-Fenster, lesbare Originaldokumente, passende Musik und Geräusche, eigenes Cover. **Nicht wiederholen:** Motiv und Schauplatz. Jedes Thema bekommt eine eigene Bildidee, nicht wieder einen Gegenstand auf einem Holztisch.

## 1. Was braucht der Gedanke?
| Der Zuschauer fragt | Zeigen |
|---|---|
| Wer, wo, was ist das? | echtes Foto, Ort, Logo, Webseite des Betroffenen |
| Wie funktioniert das? | Animation, die den Vorgang Schritt für Schritt ausführt |
| Wie hängt das zusammen? | Ursache und Wirkung im selben Bild, sichtbar verbunden |
| Stimmt das? | lesbarer Originalbeleg |
| Was passiert im Verborgenen? | nachvollziehbare Visualisierung, gekennzeichnet, wenn sie wie echt aussieht |
| Wie fühlt sich das an? | Bild, Stimme, Stille, Timing |
| Wo bin ich? | Figur oder wiederkehrendes Beweisstück |

Gewinnt keine Zeile klar, gilt: **erst verstehen, dann beweisen, dann fühlen.** Ein Beleg erklärt nichts, eine Animation beweist nichts. Braucht ein Gedanke beides, dann nacheinander.

## 2. Sechs Fragen vor jeder komplexen Szene
Im Kopf oder in einem Satz der `notiz`, kein Formular. Einfache Szenen brauchen sie nicht.
1. Was weiß der Zuschauer vorher?
2. Was soll er danach verstanden haben?
3. Was zeigt das Bild, das die Stimme nicht sagt?
4. Was sieht er zuerst?
5. Welche Veränderung ist wirklich nötig?
6. Was kann weg?

## 3. Ein visueller Gedanke, nicht ein Bild pro Wort (Empfehlung)
- Ein Bild trägt so viele Wörter oder Sätze, wie der Gedanke dauert. Bewegung zeigt **Vorgang, Veränderung, Folge oder Zusammenhang**. Wörter nur zu bebildern (Flagge bei „China“, Symbol bei „Geld“) lenkt ab.
- Die eine wichtige Veränderung sitzt genau auf ihrem Wort. Nicht jedes Wort braucht eine.
- **Stehen lassen oder nicht?** Fehlende Bewegung ist kein Fehler, fehlender Fortschritt schon. Gut stehen: Beleg lesen, Pointe sacken lassen, Gesicht wirken lassen. Schlecht stehen: Der Zuschauer hat alles erfasst und die Stimme ist schon beim nächsten Gedanken. Kamera-Drift rettet so ein Bild nicht.
- Der Kern eines Vorgangs bekommt die meiste Zeit. Tempo wechselt mit Grund.
- Höchstens zwei Ebenen gleichzeitig: ein Hauptobjekt und eine Beschriftung.

## 4. Rahmen nach Szenentyp (Empfehlung)
| Szene | Rahmen |
|---|---|
| Dokument | ein bis drei Zeilen, so groß, dass der Satz auf dem Handy lesbar ist (Richtwert 56 px bei 1080 Breite), lieber neu und schmal aufnehmen als eine ganze Seite zeigen; Zeile ganz im Bild, kaum Zoom, **eine** Markierung |
| Echtes Foto, Filmaufnahme | bevorzugt als Querformat-Fenster im ursprünglichen Seitenverhältnis auf der senkrechten Bühne; Größe, Lage und Blickwinkel von Szene zu Szene wechseln, nie dieselbe Karte in Serie. Hochkant füllend nur, wenn die Aufnahme so gemacht ist oder der Ort als Raum wirken soll |
| Porträt | Gesicht klar, nichts darüber; Fenster oder Karte |
| Raum, Weg, Netz | ganze Fläche, auch viele kleine Teile, wenn die Menge die Aussage ist |
| Detail | nah, Umgebung dunkel oder unscharf |
| Vergleich | beide Seiten gleich groß, volle Höhe |
| Beweisstück | groß und frei, wiederkehrend, erkennbar verändert |
| Pause, Pointe | freie Fläche erlaubt, wenn sie den Blick führt |

Der Fehler ist nicht eine Prozentzahl, sondern: klein ohne Grund, leer ohne Grund, randlos aus Gewohnheit. Rahmung wechseln, wenn der Gedanke wechselt. Eine gute Lösung darf wiederkommen.

## 5. Einfachste gute Lösung zuerst
1. Echtes Material, das den Gedanken schon zeigt
2. Vorhandener Baustein (`doku-bausteine*.tsx`, `requisiten.tsx`), angepasst
3. Eigene Szene (`src/szenen/`)

Eigenbau lohnt, wenn (a) der Vorgang der Kern des Videos ist, (b) kein Baustein ihn verständlich zeigt oder (c) er an dieser Stelle deutlich mehr erklärt. Oft ist das der Höhepunkt, nicht zwingend. In der Regel sind das 1–3 Szenen pro Reel. 3D (Blender) nur für einen Vorgang, den echtes Material oder eine flache Grafik nicht zeigen kann, nicht als Dauerstil. Dort gibt es keine Grenze nach oben. „Sieht aufwendiger aus“ ist kein Grund.

Bausteine: `zahl`, `artikel`, `browser`, `pinnwand` (Spuren), `bauplan` (Technik), `terminal`, `chat`, `akte` (tragen ihre Kennzeichnung selbst), `karte`, `foto3d` (Foto räumlich), `ausschnitte` (Akteure), `wortSchnitt` (gleiches Wort in vielen Belegen), `figur`, `meme…`, `eigen`. Typen: `animationen/src/regie/typen.ts`. Requisiten: `Brief`, `Handy`, `Karte`, `Stempel`. Gute Rahmen zum Wiederverwenden: `Gerahmt`, `BelegKarte`, `Raum`, `Linie`, `Paket` aus `szenen/reel16-hotel.tsx`.

## 6. Handschrift
- **Verbindlich:** Noir (dunkel, Orange als Licht) für Figur und Marke. Markenfarben und fette Kondensschrift für die eine Schlüsselzahl bleiben. Echte Fotos, Orte und Dokumente dürfen hell und ohne dunklen Kartenrahmen stehen. Figur nach [figur/MASTER.md](../figur/MASTER.md), nie menschlich, keine generischen KI-Szenen („Hacker am Leuchtwürfel“), keine KI-Bilder als Beleg. Machart von Vorbildern ja, Look nein. Vom Betroffenen ist echtes Material zu sehen (Logo, Seite, Foto), kein Stockfoto an seiner Stelle.
- **Lesbar:** nötiger Text mindestens 28 px bei 1080 Breite, lange genug zum Lesen, nichts angeschnitten, nichts im Untertitelband, nichts über Gesichtern.
- **Empfehlung:** Figur, wo sie orientiert, etwas in die Hand nimmt oder stellvertretend stutzt. Gegenprobe: Fehlt etwas, wenn sie weg ist? Beim Erklären eines Vorgangs, beim Beleg und bei Opfern bleibt sie draußen. Eine Signalfarbe, Rot = betroffen, Grün = sicher. Wenig Schrift: Namen und Orte als schlichte Bauchbinde, eine Schlüsselzahl, Quelle am Beleg, höchstens ein Stempel; nie den Sprechtext wiederholen. Eine Bildwelt pro Video. Memes nur mit eigenen Posen und nur, wo das Thema Humor verträgt.
- **Symbolbilder** auf ungewollte Aussagen prüfen. Porträts verschiedener Seiten gleichwertig wählen.

## 7. Klang und Untertitel
- Klang auf das Ereignis, nicht davor. Ausnahme: ein bewusster Vorgriff, bei dem der Ton des nächsten Bildes 0,3–0,5 s früher beginnt. Atmo 0,08–0,15, Ereignisse 0,25–0,5, harte Klänge 0,2–0,3. Ein starker Klang pro Aussage, Stille vor der Pointe ist ein Mittel. Das Kernbild braucht danach 2–3 s zum Lesen: Pause im Sprechtext einplanen (`[Pause 0,9]`, [stimme.md](stimme.md)), nicht erst im Schnitt. Nicht jede Bewegung braucht ein Geräusch. Stimme immer verständlich, −14 LUFS.
- **Reels mit Untertiteln** (60 px Inter, ganze Wortgruppen mit `untertitel={{ datei, ruhig: true }}`, gesprochenes Wort gelb, während der Begrüßung aus, wenn der Name im Bild steht). **Lange Videos ohne**, dafür kurze Kapitel-Titel.

## 8. Planen und prüfen
- Plan `src/plaene/<video>.ts`, Fläche über `useFlaeche()`. Jede `notiz` nennt, was zu sehen ist (Figur, Beleg, Foto, Held), genau eine beginnt mit „Höhepunkt: …“ (markiert den stärksten Moment, nicht den größten Aufwand). Vor dem Bauen `tools/regie-pruefen.mjs`.
- **FEHLER** (Lücke, falsche Zeit, fehlende Datei) sind immer zu beheben. **HINWEISE** (STILL, STEHT, VOLL, KLEIN, HEKTIK …) sind Stellen zum Ansehen: ändern oder begründen, nie nur wegen der Meldung animieren.
- Stumm-Test: Am Kontaktbogen ohne Ton muss die Geschichte erkennbar sein.
- Schwache Szene: erst weglassen und vereinfachen, dann Neues bauen.
