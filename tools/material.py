#!/usr/bin/env python3
"""Prüft das echte Material eines Videos (Reel 10: „zu wenig echte Bilder“; Video 03: Beleg vergessen).

    python3 tools/material.py reel-webgo          # Ordner unter animationen/public/
    python3 tools/material.py video-03 --lang

Meldet:
  FEHLER   ein aufgenommenes beleg-*.png wird nirgends im Code benutzt und ist nicht begründet weggelassen
           (Zeile „beleg-x.png: Grund“ in <ordner>/nicht-verwendet.txt – ein Beleg, der keinen Satz stützt, bleibt draußen)
  HINWEIS  sonstiges Bild/Clip im Ordner ungenutzt
  WARNUNG  kein eigenes Material des betroffenen Unternehmens/Orts (Logo, Startseite,
           Login-, Produktseite, Foto) – Belege allein reichen nicht
  WARNUNG  zu wenige echte Bilder insgesamt (Reel < 4, langes Video < 8)
Demo-Dateien (demo*, *Demo*) zählen nicht als Nutzung. Exit-Code 1 bei FEHLER.
"""
import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pruefergebnis import Ergebnis, NichtGeprueft, ausfuehren  # noqa: E402

REPO = Path(__file__).resolve().parent.parent
ANIM = REPO / "animationen"
MEDIEN = {".png", ".jpg", ".jpeg", ".webp", ".mp4", ".mov", ".webm"}
# Keine echten Bilder: Figur, Cover, Tiefenkarten, Hilfsdateien
NICHT_ECHT = re.compile(r"^(cover|figur|frei-|pose|meme|.*-tiefe\.)", re.I)


def code_texte():
    texte = []
    for datei in (ANIM / "src").rglob("*.ts*"):
        if datei.name.startswith("demo") or "Demo" in datei.name:
            continue
        texte.append(datei.read_text(encoding="utf-8", errors="ignore"))
    return "\n".join(texte)


def grundname(name: str) -> str:
    """beleg-x-hoch.png und beleg-x.png sind dasselbe Motiv (Quer-/Hochformat)."""
    stamm, endung = name.rsplit(".", 1)
    return re.sub(r"-(hoch|quer)$", "", stamm) + "." + endung


def weggelassen(ordner):
    """{Motiv: Grund} aus nicht-verwendet.txt. Ohne Grund zählt die Zeile nicht."""
    datei = ordner / "nicht-verwendet.txt"
    zeilen = datei.read_text(encoding="utf-8").splitlines() if datei.exists() else []
    paare = [z.split(":", 1) for z in zeilen if ":" in z and not z.strip().startswith("#")]
    return {grundname(n.strip()): g.strip() for n, g in paare if "." in n and g.strip()}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ordner", help="Ordner unter animationen/public/, z. B. reel-webgo")
    ap.add_argument("--lang", action="store_true", help="langes Video (höhere Mindestzahl)")
    a = ap.parse_args()

    ordner = ANIM / "public" / a.ordner
    if not ordner.is_dir():
        raise NichtGeprueft(f"Ordner fehlt: {ordner}")
    code = code_texte()
    dateien = sorted(p for p in ordner.rglob("*") if p.suffix.lower() in MEDIEN and not p.name.startswith("._"))

    motive = {}  # grundname -> [dateien]
    for p in dateien:
        motive.setdefault(grundname(p.name), []).append(p)

    benutzt_beleg, benutzt_echt, befunde = [], [], []
    ohne = weggelassen(ordner)
    for motiv, gruppe in motive.items():
        genutzt = any(p.name in code for p in gruppe)
        ist_beleg = motiv.startswith("beleg-")
        echt = not NICHT_ECHT.match(motiv)
        if not genutzt and motiv.startswith("cover"):
            continue  # Cover ist Abgabe-Datei, kein Videomaterial
        if not genutzt and motiv in ohne:
            print(f"  bewusst weggelassen: {motiv} – {ohne[motiv]}")
            continue
        if not genutzt:
            stufe = "FEHLER " if ist_beleg else "HINWEIS"
            befunde.append((stufe, f"{' / '.join(p.name for p in gruppe)} wird nirgends benutzt"))
        elif ist_beleg:
            benutzt_beleg.append(motiv)
        elif echt:
            benutzt_echt.append(motiv)

    print(f"\nMaterial in public/{a.ordner}: {len(motive)} Motive")
    print(f"  Belege im Video:          {len(benutzt_beleg)}  {', '.join(benutzt_beleg)}")
    print(f"  Eigenes Material (Logo, Seite, Foto): {len(benutzt_echt)}  {', '.join(benutzt_echt)}")
    if not benutzt_echt:
        befunde.append(("WARNUNG", "kein eigenes Material des Unternehmens/Orts – Logo, Startseite, Login-/Produktseite "
                                   "oder echtes Foto zeigen, wo die Animation nicht sagt, um wen es geht (Reel 10)"))
    mindest = 8 if a.lang else 4
    if len(benutzt_beleg) + len(benutzt_echt) < mindest:
        befunde.append(("WARNUNG", f"nur {len(benutzt_beleg) + len(benutzt_echt)} echte Bilder – Ziel mindestens {mindest}"))
    if benutzt_echt and not (ordner / "bildnachweise.txt").exists():
        befunde.append(("HINWEIS", "bildnachweise.txt fehlt – Herkunft der Bilder für die Caption notieren"))

    print()
    for stufe, text in befunde:
        zeichen = {"FEHLER ": "❌", "WARNUNG": "⚠️ ", "HINWEIS": "·"}[stufe]
        print(f"{zeichen} {stufe} {text}")
    if not befunde:
        print("✅ Alles Material wird benutzt, genug echte Bilder.")
    e = Ergebnis()
    for stufe, text in befunde:
        (e.fehler if stufe.startswith("FEHLER") else e.hinweis)(text)
    return e


if __name__ == "__main__":
    ausfuehren("material", main)
