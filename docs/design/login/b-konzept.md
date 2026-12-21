# Konzept B: „Brett zuerst“ (Anmeldung und Konto)

Entwurf, nichts davon ist in der App. Dateien: [b-anmelden.html](b-anmelden.html), [b-einrichtung.html](b-einrichtung.html), [b-konto.html](b-konto.html). Alle Zahlen und Namen sind Beispiele; unten in den Seiten schaltet die dunkle Leiste zwischen den Zuständen um (Hash, z. B. `#err`, `#s3`).

## Idee
Die Anmeldung fühlt sich wie das Produkt an: links ein großes Brett, auf dem dezent eine kurze Italienisch-Linie abläuft und am Ende ein grüner Plan-Pfeil (d2–d4) erscheint, rechts das Formular. Die Erst-Einrichtung ist ein Assistent in drei Schritten (Schachkonto → Analyse-Umfang → erste Einblicke). Schon während des Imports zeigt Schritt 3 Zahlen („312 Partien geladen · meistgespielt: Italienisch“), damit die Wartezeit etwas wert ist. Die Konto-Seite ist zweispaltig (links Navigation, rechts ein Abschnitt), Schachkonten sind eine Liste mit Fortschrittsbalken der Analyse.

## Ablauf
1. **Anmelden / Registrieren** (Tabs): Passkey-Button zuerst, darunter E-Mail und Passwort (`autocomplete="username webauthn"`). „Passwort vergessen“ ist sichtbar, kommt aber erst in Stufe 3.
2. **Einrichtung** nur beim ersten Mal; „Später einrichten“ ist immer möglich, Schritt 1 lässt sich überspringen.
3. **App-Leiste** rechts mit Nutzer-Menü (Profil, Schachkonten, Anmeldearten, Daten, Abmelden). Lokal ohne Konto steht dort „Lokal“ mit einem kürzeren Menü (Schachkonten, Daten); Profil und Anmeldearten entfallen.
4. **Konto**: Profil, Schachkonten (Aktualisieren, Entfernen, Analyse-Umfang für neue Importe), Anmeldearten (Passwort, Passkeys hinzufügen/umbenennen/entfernen, Anmeldelink als gesperrter Schalter), Daten (Export als ZIP, Löschen mit Tipp-Bestätigung).

## Entscheidungen im Entwurf
- **Mobil (< 760 px): Brett ausgeblendet.** Ein Brett auf 390 px schiebt das Formular unter die Tastatur und kostet Daten und Akku für eine Animation, die dort niemand sieht. Die Marke oben und die ruhige Fläche reichen. Alternative wäre ein flacher Brettstreifen oben (zwei Reihen), das wäre eine kleine Ergänzung.
- **Fehlertexte neutral:** „E-Mail oder Passwort stimmt nicht“, egal ob die Adresse existiert. Sperre mit Countdown (für Screenreader nur „etwa fünf Minuten“, kein Sekundentakt).
- **Passkey nicht verfügbar:** wird per `PublicKeyCredential` erkannt (Button gesperrt, Hinweis statt Fehler).
- **Brett:** Farben, Koordinaten, Figurensatz staunty und Pfeilgeometrie wie in `DESIGN.md`/`shapes.ts`; bei „Bewegung reduzieren“ steht die Endstellung mit Pfeil still.
- **Löschen:** `alertdialog`, Bestätigung durch Tippen von „löschen“, Export vorher angeboten.

## Stärken
- Hoher Wiedererkennungswert, passt zu „Brett und nächster Zug zuerst“.
- Die Einrichtung macht aus der Import-Wartezeit einen Mehrwert; Abbruch und Fehler sind eingeplant (Zustand „3 Abbruch“).
- Konto-Seite braucht auf dem Desktop kein Seiten-Scrollen (ein Abschnitt pro Ansicht); Nutzer-Menü ist klein und ersetzt keine Navigation.
- Stufenweise ausbaubar: Passkeys, Magic-Link und Zurücksetzen sind schon vorgesehen, ohne das Layout zu ändern.

## Schwächen
- Die Brett-Animation ist Dekoration; sie braucht Pflege (neue Figuren, Reduced-Motion) und nimmt die halbe Breite weg.
- Der Assistent ist länger als ein reines Formular; wer nur ein Konto will, muss ihn überspringen.
- „Brett zuerst“ wirkt auf Tablets (760–1023 px) eng: Formular und Brett teilen sich die Breite.
- Live-Zahlen im Import brauchen eine Streaming- oder Polling-Schnittstelle im Backend.

## Aufwand
**M bis L.** Anmelden und Konto-Seite sind M (Formulare, Menü, Dialog, Router-Seiten). Die Einrichtung mit Live-Import und Hintergrund-Analyse ist der L-Teil, weil Import-Fortschritt, Wiederaufnahme und Abbruch im Backend gebraucht werden. Das Brett wiederverwendet `Board.svelte` (Animation als Skript über echte Züge statt CSS).

## Offene Fragen
- Soll das Nutzer-Menü im Lokal-Modus überhaupt erscheinen, oder nur auf dem Server?
- Gibt es auf dem Server einen Gast-Zugang ohne Konto?
- Registrierung ohne E-Mail-Bestätigung? Ohne sie lässt sich „E-Mail schon vergeben“ nicht neutral melden.
- Passkey als Ersatz für Rate-Limits (Sperre gilt nur für Passwort)?
- PGN-Upload: Woher kommt der Spielername, wenn die Datei mehrere Namen enthält (Entwurf fragt danach)?
- Schachkonten ohne Nachweis: Darf ein fremder Nutzername verknüpft werden (Entscheidung ja), soll es dafür einen Hinweis geben?
