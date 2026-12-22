# Lange Videos (16:9)

Nur was von [reel-regeln.md](reel-regeln.md) und [regie-system.md](regie-system.md) **abweicht**.

## Unterschiede
- **7–10 Minuten**, nie mit Füllstoff. Reicht der Stoff nicht: echte zweite Ebene (zweiter Fall, Zahlen der Behörde, wer dahintersteckt) oder ein Reel daraus machen.
- **Einstieg:** In etwa 20 s ist klar, worum es geht. Eine Szene, ein Vorgang oder eine Titelfrage kann das leisten. Erster Erkenntnisgewinn in der ersten Minute, dann nicht denselben Ablauf noch einmal von vorn (Video 03).
- **Keine Untertitel.** Kapitel-Titel mit 2–4 Wörtern, etwa 2 s. Jedes Kapitel mit eigenem Leitbild.
- Belege kaum zoomen (höchstens etwa 1,1). Meldegrenze `neuigkeit.py --max 5`.

## Aufbau als Frage-Kette (Empfehlung, nach Hood-Analyse 28.11.2026)
1. Ablauf des Falls
2. Schaden für Menschen, dann die größere Ebene
3. Die zentrale Frage offen aussprechen
4. Mechanismus einfach erklären
5. Argumente, jedes mit echtem Beispiel
6. Bestätigung durch BSI, BKA, Gericht, Forschung
7. Wendung: das eigentliche Problem
8. Was heißt das für dich, kurzer Schluss

Brückensätze („Und genau da …“) nur, wenn wirklich etwas Neues folgt. Merkteile und Regeln nicht als Kasten-Wand, sondern je Punkt ein Ereignis aus dem Fall.

## Shorts aus dem langen Video
Ob ein Thema Short, lang oder beides wird: [themen.md](themen.md), Abschnitt 5. Ein Langvideo ist nie der gestreckte Short.

1. Stücke an Satzgrenzen wählen: ein eigenständiger Einstieg, ein abgeschlossener Abschnitt, Schluss. Muss ohne das lange Video verständlich sein. Passt kein Hook, einen eigenen Satz vertonen.
2. `python3 tools/short_aus_video.py animationen/public/video-0X animationen/public/short-0Xa "von-bis" …`, dann `tools/musik.py`.
3. Belege zusätzlich im Hochformat (`…-hoch.png`), `<ShortAusVideo plan stuecke ordner />` tauscht sie ein; `begruessungStueck` nur, wenn eine klassische Begrüßung dabei ist.
4. Eigene Szenen von Anfang an für beide Formate bauen, im Hochformat Inhalt über y 1500.
5. Danach `tools/lautheit.sh`, `tools/srt.py`, eigenes Cover, Ablage `reels/<Jahr>-KW<WW>/short-0Xa/`.
