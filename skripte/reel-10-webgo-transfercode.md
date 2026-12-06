# Reel 10 – webgo: Angreifer hatten Transfercodes

# Thema:  Cyberangriff auf den Hamburger Webhoster webgo (3./4. Dezember 2026)
# Regel:  Bekommst du einen Transfercode, den du nie bestellt hast, melde dich sofort beim Anbieter.
# Faden:  Warum ist ein Transfercode so gefährlich? – Wer ihn hat, kann deine Domain zu sich umziehen und bestimmt dann, wohin Webseite und Mails gehen; webgo hat die Codes gesperrt.
# Held:   der Transfercode als Schlüssel mit Anhänger. Zustände: liegt in der Kundenakte → Akte wird aufgebrochen, Schlüssel verschwindet → Schlüssel steckt im Schloss deiner Domain (Hausnummer = Adresse im Netz) → Domain wird abtransportiert, Webseite und Briefe folgen → Schlüssel bricht/wird gesperrt (rot) → falsche Rechnung mit echtem Namen → neuer Schlüssel nur in deiner Hand (Passwort + 2FA).

**Format:** Reel 9:16, ca. 65 s · **Stand der Fakten:** 06.12.2026 · **Sprechtext:** `sprechtexte/reel-10-webgo-transfercode.txt` · **Video:** `reels/2026-KW49/reel-10-webgo-transfercode/FINAL-VIDEO.mp4`

**Titel:** webgo gehackt: Warum dieser eine Code gefährlich ist
**Cover-Idee:** Detektiv hält einen Schlüssel mit Anhänger „TRANSFERCODE“ ins orange Licht; Schlagzeile „WEBGO GEHACKT“, eine Signalfarbe Orange.

## Themenwahl (Punkteraster, 06.12.2026)
| Kandidat | Betroffenheit | Aktualität | Belegbarkeit | Bildbarkeit | Neugier | Summe |
|---|---|---|---|---|---|---|
| **webgo-Angriff, Transfercodes** | 1 (Webseiten-Kunden, viele Selbstständige) | 2 (3.–5.12.) | 2 (webgo-Mitteilung + DENIC + ComputerBase/Caschy) | 2 (Belege + Held Schlüssel) | 2 (nicht die Webseiten, sondern der Umzugs-Schlüssel) | **9** |
| Kontist nimmt Plattform vom Netz | 1 | 2 | 2 | 2 | 1 (Ursache offen, keine Auflösung möglich) | 8 |
| Fake-ELSTER-Nachzahlung 689 € | 2 | 2 | 1 (nur Verbraucherzentrale) | 2 | 1 | 8 – außerdem 3. Betrugs-Video in Folge |
Säulen: Reel 09 Tech, Video 03 + Shorts Betrug → jetzt Tech erlaubt.

## Gesicherte Fakten (mit Quelle)
- **Zugriff am 3.12.2026, festgestellt am 4.12.2026** auf die Kunden- und Vertragsverwaltung (webgo-Mitteilung „Heute am 04.12.2026 mussten wir feststellen …“; Caschys Blog 5.12.: Zugriff bereits am 3.12.). webgo ist ein Hamburger Webhoster (Caschy, ComputerBase).
- **Daten je nach Konto:** Namen, Anschriften, E-Mail, Telefon, teils Geburtsdaten, Firmenangaben, USt-IdNr., Bankverbindungen, Benutzernamen, Service-PINs, Bestell-, Rechnungs- und Mahndaten, IP-Adressen, Domaininformationen und **einzelne Transfercodes** (webgo).
- **Nicht betroffen nach aktuellem Stand:** Hostinginfrastruktur, Webseiten, CMS, Backups; Erreichbarkeit von Webseiten und Postfächern nicht beeinträchtigt (webgo, Update 5.12.).
- **Maßnahmen:** Schwachstelle geschlossen, Service-PINs zurückgesetzt, betroffene Domain-Transfercodes deaktiviert, Teil der Passwörter vorsorglich deaktiviert, Datenschutzaufsicht Hamburg, Strafanzeige, Zusammenarbeit mit BSI (webgo).
- **Empfehlungen webgo:** Passwort ändern, 2FA; „Eine E-Mail kann Ihren Namen und korrekte Bestelldaten enthalten und dennoch gefälscht sein“ → Rechnungen im Kundenportal prüfen; **„Erhalten Sie einen Transfercode, obwohl Sie keinen Domainumzug beauftragt haben … wenden Sie sich direkt an unseren Support“**; Passwörter, die in Vertragskommentaren im Kundenportal stehen, sofort beim jeweiligen Dienst ändern (Update 5.12.).
- **Transfercode (AuthInfo) bei .de:** Provider­wechsel läuft über das passwortgeschützte AuthInfo-Verfahren, 8–16 Zeichen, verfällt nach 30 Tagen (DENIC). Stimmt die eingereichte AuthInfo mit der hinterlegten überein, wird die Domain „sofort“ umgezogen (DENIC deutsch: „zieht die Domain sofort um“; englisch: „immediately“).
- **Wer die Domain verwaltet, bestimmt, wohin Webseite und E-Mails zeigen** (Nameserver/DNS liegen beim Provider) – allgemeines Fachwissen; InterNetX erklärt die AuthInfo als zentralen Schutz gegen Domain-Diebstahl.
- **Unklar (nicht ins Skript):** wie viele Kunden, wie viele Transfercodes, ob Codes missbraucht wurden, Täter.
- **Getrennt:** Kontist-Abschaltung (5.12.) ist ein anderer Vorfall – nicht vermischen.

## Quellen
- webgo, „Wichtige Information – Cyberangriff auf webgo“ (4.12., Update 5.12.2026): https://webgo.de/blog/cyberangriff-auf-webgo
- DENIC, Providerwechsel: https://www.denic.de/produkte/de-domains/providerwechsel/
- DENIC, Provider Transfer (EN): https://www.denic.de/en/products/de-domains/provider-transfer/
- ComputerBase: https://www.computerbase.de/news/wirtschaft/cyberangriff-auf-hoster-webgo-angreifer-sollen-zugriff-auf-kundendaten-erhalten-haben.100687/
- Caschys Blog (5.12.2026): https://stadt-bremerhaven.de/webgo-und-kontist-cyberangriff-beim-webhoster-fintech-nimmt-plattform-vom-netz/
- InterNetX: https://snapshot.internetx.com/en/why-is-the-authinfo-code-so-important-for-domain-transfers/

## Hook-Wettbewerb
Datei `/Volumes/T7/strichermittler-tmp/reel-10/hooks.txt`, Gewinner 9 Punkte: „Wer seine Webseite bei webgo hat, sollte heute ein Wort kennen: Transfercode. Warum ist der so gefährlich?“

## Faktenprüfung (06.12.2026)
Agent `faktenpruefer`: nichts FALSCH; 4 Stellen UNGENAU korrigiert (Quelle für „nicht die Webseiten“, DENIC-Wortlaut „sofort“, „deaktiviert“ + „nach aktuellem Stand“, Vertragskommentar-Passwörter beim jeweiligen Dienst ändern).
