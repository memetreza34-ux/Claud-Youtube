// Zeiten der Vergleichsprobe in Sekunden, nach den gemessenen Wortanfängen in public/phase-10a/untertitel.json.
export const PHASE10A_SEK = 29.2;
export const FILM = { einstieg: 148, stapel: 137 }; // Bildnummern in phase-09/film
export const Z = {
  neununddreissig: 0.3, vierundvierzig: 2.62, anderen: 5.2, // Zahl erscheint mit dem Wort
  landtag: 6.3, pult: 8.42,
  wahl: 10.42, stapel: 14.35, // die Karten verlieren ihre Farbe auf „geheim“
  beleg: 15.5,
  kern: 18.15, faerben: 18.98, gefaerbt: 20.4,
  heben: 22.15, fuenf: 23.24, mindestens: 24.22,
  nah: 26.1,
};
// ms: kein Untertitel-Nachlauf über einen Schnitt hinweg, und nach „gewählt.“ steht nur noch das Bild
export const STILLE = [Z.landtag * 1000, Z.wahl * 1000, 21350, 26450];
