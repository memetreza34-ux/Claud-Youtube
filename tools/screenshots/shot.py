"""Screenshot einer Webseite mit echtem Chrome (ohne Fenster), Kernsatz gelb markiert.

  shot.py URL ZIEL.png [--text "Satz zum Hinscrollen und Markieren"] [--breite 1920 --hoehe 1080] [--voll]

Für Reels: --breite 540 --hoehe 960 ergibt 1080x1920 (Faktor 2).
Größere Schrift im Beleg: --breite 400 --hoehe 711 --faktor 2.7 ergibt ebenfalls 1080x1920.
Cookie-Banner werden nur abgelehnt oder mit allen Schaltern auf "aus" gespeichert, nie akzeptiert.
Seiten mit "Zustimmen oder Abo" oder Bot-Sperre (403) liefern kein brauchbares Bild: Bild prüfen und dann verwerfen.
"""
import argparse
import re
import time

from playwright.sync_api import sync_playwright

ABLEHNEN = re.compile(
    r"^\s*(alle ablehnen|ablehnen|nur notwendige|nur erforderliche|nur essenzielle|reject all|reject|decline|"
    r"necessary only|only necessary|verweigern|nicht zustimmen|do not consent|don't consent|reject optional)",
    re.I,
)
EINSTELLUNGEN = re.compile(r"^\s*(einstellungen|anpassen|optionen|mehr optionen|cookie-einstellungen|manage)\s*$", re.I)
SPEICHERN = re.compile(r"^\s*(auswahl speichern|einstellungen speichern|auswahl bestätigen|speichern|save|save settings)\s*$", re.I)


def klicke(page, muster):
    for frame in page.frames:
        try:
            for el in frame.locator("button, a, [role=button]").all():
                txt = (el.inner_text(timeout=300) or "").strip()
                if txt and muster.search(txt) and el.is_visible():
                    el.click(timeout=2000)
                    time.sleep(1.5)
                    return txt
        except Exception:
            continue
    return None


def banner_ablehnen(page):
    txt = klicke(page, ABLEHNEN)
    if txt:
        print("Banner abgelehnt:", txt[:40])
        return
    txt = klicke(page, SPEICHERN)
    if txt:
        print("Nur Voreinstellung gespeichert (nichts zugestimmt):", txt[:40])
        return
    if klicke(page, EINSTELLUNGEN):
        txt = klicke(page, ABLEHNEN) or klicke(page, SPEICHERN)
        if txt:
            print("Über Einstellungen abgelehnt/gespeichert:", txt[:40])


MARKIEREN = """(t) => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; while ((n = w.nextNode())) {
    const i = n.data.indexOf(t);
    if (i >= 0) {
      const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + t.length);
      const m = document.createElement('mark');
      m.style.cssText = 'background:#ffe14d;color:#000;padding:0 2px';
      r.surroundContents(m); m.scrollIntoView({block:'center'}); return true;
    }
  } return false; }"""


# Was über dem markierten Absatz liegt (Galerie-Pfeile, schwebende Knöpfe), wird ausgeblendet – nur kleine
# Elemente, nie der Text selbst und nie Banner/Zustimmung (die werden vorher abgelehnt). Seit Reel 15.
FREIRAEUMEN = """() => {
  const m = document.querySelector('mark'); if (!m) return 0;
  let block = m; while (block.parentElement && getComputedStyle(block).display === 'inline') block = block.parentElement;
  const r = block.getBoundingClientRect(); let n = 0;
  for (let y = r.top + 4; y < r.bottom; y += 12) for (let x = 2; x < innerWidth; x += 12) {
    let e = document.elementFromPoint(x, y);
    if (!e || block.contains(e) || e.contains(block)) continue;
    while (e.parentElement && !e.parentElement.contains(block) && e.parentElement.getBoundingClientRect().width < 160) e = e.parentElement;
    const b = e.getBoundingClientRect();
    if (b.width < 160 && b.height < 160) { e.style.visibility = 'hidden'; n++; }
  }
  return n; }"""

VERPIXELN = """(begriffe) => {
  let n = 0;
  for (const b of begriffe) {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const treffer = [];
    let k; while ((k = w.nextNode())) { if (k.data.includes(b)) treffer.push(k); }
    for (const t of treffer) {
      let rest = t;
      let i;
      while ((i = rest.data.indexOf(b)) >= 0) {
        const r = document.createRange(); r.setStart(rest, i); r.setEnd(rest, i + b.length);
        const s = document.createElement('span');
        s.style.cssText = 'filter:blur(7px);background:#888;color:#888;border-radius:4px';
        r.surroundContents(s); n++;
        rest = s.nextSibling; if (!rest || rest.nodeType !== 3) break;
      }
    }
  }
  return n; }"""


OVERLAYS_WEG = """() => {
  let n = 0;
  for (const el of document.querySelectorAll('body *')) {
    const st = getComputedStyle(el);
    if ((st.position === 'fixed' || st.position === 'sticky') && parseInt(st.zIndex || '0') > 100) {
      const r = el.getBoundingClientRect();
      if (r.width * r.height > window.innerWidth * window.innerHeight * 0.15) { el.style.display = 'none'; n++; }
    }
  }
  for (const f of document.querySelectorAll('iframe[id^="sp_message"], div[id^="sp_message"]')) { f.style.display = 'none'; n++; }
  document.documentElement.style.overflow = 'auto'; document.body.style.overflow = 'auto';
  document.documentElement.classList.remove('sp-message-open');
  return n; }"""


def main():
    p = argparse.ArgumentParser()
    p.add_argument("url")
    p.add_argument("ziel")
    p.add_argument("--text")
    p.add_argument("--voll", action="store_true")
    p.add_argument("--breite", type=int, default=1920)
    p.add_argument("--faktor", type=float, default=2, help="Pixeldichte; 2.7 mit --breite 400 = größere Schrift bei 1080 px")
    p.add_argument("--hoehe", type=int, default=1080)
    p.add_argument("--verpixeln", action="append", default=[], help="Begriff unkenntlich machen (mehrfach möglich)")
    p.add_argument("--overlays-weg", action="store_true", help="Übrig gebliebene Banner/Pop-ups nur ausblenden (keine Zustimmung)")
    a = p.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        ctx = browser.new_context(viewport={"width": a.breite, "height": a.hoehe}, device_scale_factor=a.faktor, locale="de-DE")
        page = ctx.new_page()
        antwort = page.goto(a.url, wait_until="domcontentloaded", timeout=60000)
        print("HTTP", antwort.status if antwort else "?", page.title()[:80])
        time.sleep(3)
        banner_ablehnen(page)
        time.sleep(3)
        banner_ablehnen(page)  # manche Banner erscheinen erst verzögert
        if a.verpixeln:
            print("Verpixelt:", page.evaluate(VERPIXELN, a.verpixeln), "Stellen")
        if a.text:
            print("Text gefunden:", page.evaluate(MARKIEREN, a.text))
            time.sleep(1)
            print("Über dem Absatz ausgeblendet:", page.evaluate(FREIRAEUMEN))
        banner_ablehnen(page)  # letzte Prüfung direkt vor dem Bild
        if a.overlays_weg:
            print("Ausgeblendet:", page.evaluate(OVERLAYS_WEG), "Overlays")
            time.sleep(0.5)
        page.screenshot(path=a.ziel, full_page=a.voll)
        print("gespeichert:", a.ziel)
        browser.close()


if __name__ == "__main__":
    main()
