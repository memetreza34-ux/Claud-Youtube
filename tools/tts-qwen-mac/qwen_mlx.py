"""Sprechtext mit der eigenen Stimme vertonen (Qwen3-TTS über MLX, lokal auf dem Mac).

  qwen_mlx.py --text ../../skripte/sprechtexte/NAME.txt --ziel ergebnis/NAME.wav
  qwen_mlx.py … --plan      # nur zeigen, was gesprochen würde; lädt kein Modell, schreibt nichts

Vorlage: vorlage.wav (eigene Stimme, nur lokal) mit dem Text aus vorlage-text.txt.

Fertige Stücke bleiben in ZIEL-teile und werden nur wiederverwendet, wenn Text, Aussprache, Vorlage, Modell,
Programmversion und Einstellungen gleich sind. Ändert sich ein Satz, wird nur sein Stück neu gesprochen.
Ältere Stücke (001.wav …) haben keinen Nachweis: Sie bleiben liegen, werden aber nicht verwendet.

Das Base-Modell kennt keine Anweisung für Gefühl, Betonung oder Tempo (instruct und speed bleiben wirkungslos).
Es richtet sich nach der Vorlage, dem Text und seinen Satzzeichen.
"""
import argparse
import os
import time
from importlib.metadata import version
from pathlib import Path

import qwen_teile as qt

ORDNER = Path(__file__).resolve().parent
MODELLE = {
    "1.7B-8bit": "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit",
    "1.7B-bf16": "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16",
}
MODELLORDNER = "/Volumes/T7/strichermittler-modelle"


def modell_stand(name):
    """Genaue Fassung des Modells auf der Platte. Enthält auch generation_config.json (top_k, top_p, Höchstlänge)."""
    ref = Path(os.environ["HF_HOME"]) / "hub" / ("models--" + name.replace("/", "--")) / "refs" / "main"
    if not ref.is_file():
        raise SystemExit(f"Modell {name} liegt nicht in {os.environ['HF_HOME']}. Es wird nichts heruntergeladen.")
    return ref.read_text(encoding="utf-8").strip()


def sprecher(a, vorlage_text):
    """Lädt das Modell -> Funktion Text -> Samples (float)"""
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model

    t0 = time.time()
    modell = load_model(MODELLE[a.modell])
    print(f"Modell {a.modell} geladen nach {time.time() - t0:.0f} s", flush=True)

    def sprich(text):
        mx.random.seed(a.startwert)
        if a.strafe < qt.STRAFE:  # generate() würde den Wert stillschweigend anheben
            from mlx_audio.utils import load_audio
            ergebnisse = modell._generate_icl(
                text=text, ref_audio=load_audio(str(a.vorlage), sample_rate=qt.SAMPLERATE), ref_text=vorlage_text,
                language="german", temperature=a.temperatur, repetition_penalty=a.strafe)
        else:
            ergebnisse = modell.generate(
                text=text, ref_audio=str(a.vorlage), ref_text=vorlage_text, lang_code="german",
                temperature=a.temperatur, repetition_penalty=a.strafe)
        klang = []
        for r in ergebnisse:
            if r.sample_rate != qt.SAMPLERATE:
                raise RuntimeError(f"Unerwartete Abtastrate {r.sample_rate}")
            klang += r.audio.tolist()
        return klang
    return sprich


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--modell", choices=MODELLE, default="1.7B-8bit")
    p.add_argument("--text", required=True)
    p.add_argument("--ziel", required=True)
    p.add_argument("--plan", action="store_true")
    v = p.add_argument_group("nur für Vergleiche (blindvergleich.py)")
    v.add_argument("--temperatur", type=float, default=qt.TEMPERATUR)
    v.add_argument("--startwert", type=int, default=qt.STARTWERT)
    v.add_argument("--strafe", type=float, default=qt.STRAFE)
    v.add_argument("--pause-abschnitt", type=float, default=qt.PAUSE_ABSCHNITT)
    v.add_argument("--vorlage", type=Path, default=ORDNER / "vorlage.wav", help="andere eigene Aufnahme; ihr Text liegt daneben als <name>-text.txt")
    v.add_argument("--teile", type=Path, help="gemeinsamer Ordner für fertige Stücke")
    a = p.parse_args()

    os.environ.setdefault("HF_HOME", MODELLORDNER)
    os.environ["HF_HUB_OFFLINE"] = "1"  # nie ungefragt ein Modell laden
    vorlage_text_datei = a.vorlage.with_name(a.vorlage.stem + "-text.txt")
    if fehlt := [str(x) for x in (a.vorlage, vorlage_text_datei) if not x.is_file()]:
        raise SystemExit(f"Stimmvorlage fehlt: {', '.join(fehlt)}")
    vorlage_text = vorlage_text_datei.read_text(encoding="utf-8").strip()

    aussprache = qt.aussprache_lesen(ORDNER / "aussprache.txt")
    stuecke = qt.stuecke_bilden(Path(a.text).read_text(encoding="utf-8"), pause_abschnitt=a.pause_abschnitt)
    texte = [qt.aussprechen(s[0], aussprache) for s in stuecke]
    angaben = {
        "modell": MODELLE[a.modell], "modellstand": modell_stand(MODELLE[a.modell]),
        "mlx_audio": version("mlx-audio"), "mlx": version("mlx"),
        "vorlage": qt.pruefsumme(a.vorlage), "vorlage_text": vorlage_text,
        "sprache": "german", "temperatur": a.temperatur, "startwert": a.startwert, "strafe": a.strafe,
    }
    teile = a.teile or Path(os.path.splitext(a.ziel)[0] + "-teile")
    pfade = [teile / f"{qt.schluessel(t, angaben)}.wav" for t in texte]
    offen = {x: t for x, t in zip(pfade, texte) if qt.verwendbar(x, t, angaben)}  # gleicher Satz zweimal = ein Stück
    print(f"{len(stuecke)} Stücke, davon {len(offen)} offen", flush=True)
    if alt := sorted(teile.glob("[0-9][0-9][0-9].wav")):
        print(f"{len(alt)} ältere Stücke ohne Nachweis bleiben unbenutzt liegen ({alt[0].name} …)")
    if a.plan:
        for x, t, (_, pause, bewusst) in zip(pfade, texte, stuecke):
            print(f"  {'NEU   ' if x in offen else 'fertig'} {t}\n         Pause {pause:.2f} s{' (bewusst)' if bewusst else ''}")
        return

    t0 = time.time()
    if offen:
        teile.mkdir(parents=True, exist_ok=True)
        sprich = sprecher(a, vorlage_text)
        for i, (pfad, text) in enumerate(offen.items(), 1):
            t = time.time()
            klang = sprich(text)
            qt.ablegen(pfad, klang, text, angaben)
            print(f"[{i}/{len(offen)}] {len(klang) / qt.SAMPLERATE:.1f} s Audio in {time.time() - t:.0f} s", flush=True)
    qt.zusammensetzen(stuecke, pfade, a.ziel)
    print(f"Fertig: {a.ziel} (gesamt {time.time() - t0:.0f} s)", flush=True)


if __name__ == "__main__":
    main()
