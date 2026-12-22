"""material.py: Ein ungenutzter Beleg ist nur mit Grund in Ordnung."""
import contextlib
import io
import sys
import unittest
from unittest import mock

from hilfe import Fall, TOOLS

sys.path.insert(0, str(TOOLS))
import material  # noqa: E402


class Material(Fall):
    def pruefe(self, weggelassen=None):
        ordner = self.tmp / "public" / "reel-x"
        ordner.mkdir(parents=True, exist_ok=True)
        (self.tmp / "src").mkdir(exist_ok=True)
        (self.tmp / "src" / "a.tsx").write_text('"logo.png" "foto.jpg" "seite.png" "beleg-a.png"', encoding="utf-8")
        for n in ("logo.png", "foto.jpg", "seite.png", "beleg-a.png", "beleg-b.png", "beleg-b-hoch.png", "bildnachweise.txt"):
            (ordner / n).write_text("x")
        if weggelassen is not None:
            (ordner / "nicht-verwendet.txt").write_text(weggelassen, encoding="utf-8")
        with mock.patch.object(material, "ANIM", self.tmp), mock.patch.object(sys, "argv", ["material.py", "reel-x"]), \
                contextlib.redirect_stdout(io.StringIO()):
            return material.main().status

    def test_ungenutzter_beleg(self):
        self.assertEqual(self.pruefe(), "FEHLER")

    def test_mit_grund_weggelassen(self):
        self.assertEqual(self.pruefe("beleg-b.png: stützt den Satz nicht\n"), "OK")

    def test_ohne_grund_zaehlt_nicht(self):
        self.assertEqual(self.pruefe("beleg-b.png:\n# beleg-b.png: Kommentar\nbeleg-b.png\n"), "FEHLER")


if __name__ == "__main__":
    unittest.main()
