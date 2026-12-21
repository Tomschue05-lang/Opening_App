# Konzept C: Passwortlos und schnell

Entwurf, nichts davon ist eingebaut. Dateien: [c-anmelden.html](c-anmelden.html), [c-konto.html](c-konto.html), [c-einrichtung.html](c-einrichtung.html). Alle Daten in den Seiten sind Beispieldaten; oben auf jeder Seite wechselt eine Leiste zwischen den Zuständen.

## Idee
Ein einziger erster Schritt: E-Mail eingeben. Danach geht es immer gleich weiter, egal ob die Adresse schon ein Konto hat: erst Passkey (der Browser fragt), darunter Passwort und Link per E-Mail als Alternativen. Das Konto ist eine „Kontozentrale“ mit einer Karte je Schachkonto und einer Karte für Sicherheit. Lokal bleibt der Standard: ohne Konto geht alles, ein Banner bietet das Konto nur an.

## Ablauf
1. **Lokal:** `uv run trainer` legt einen lokalen Nutzer an, keine Anmeldung. Nutzer-Menü zeigt „Lokal“, Banner in „Konto“ bietet „Konto anlegen“ (lokaler Fortschritt wird übernommen).
2. **Server:** E-Mail → Passkey-Abfrage → bei Fehlschlag Passwort oder Link. Neu anlegen: „Konto mit Passwort anlegen“ (Name, E-Mail, Passwort mit Regeln und Stärke) oder einfach den Link anfordern, der bei neuen Adressen das Konto anlegt.
3. **Einrichtung (einmal):** Schachkonto verknüpfen (chess.com, Lichess, PGN, ohne Nachweis) → Analyse-Umfang (500 oder alle) → Hinweis „läuft im Hintergrund, du kannst schon üben“, optional Passkey anlegen.
4. **Danach:** Kontozentrale: Status je Schachkonto, Anmeldearten (Passkey, Passwort, E-Mail-Link), Sitzungen mit „Überall abmelden“, Export, Konto löschen (Bestätigung durch Eintippen von „Konto löschen“).

## Kein Ausspähen von Konten
- Der E-Mail-Schritt antwortet für jede Adresse gleich: Passkey-Schritt, dann dieselben Alternativen. Ob ein Passkey existiert, erfährt nur der Browser, und bei unbekannten Adressen scheitert die Abfrage ununterscheidbar von einem abgebrochenen Dialog („Passkey nicht verfügbar“).
- Link per E-Mail: gleiche Bildschirmtexte für bekannte und neue Adressen; die Mail unterscheidet sich (Anmelden bzw. Konto bestätigen, bei Registrierung mit vorhandener Adresse „Du hast schon ein Konto“).
- Passwortfehler: immer „E-Mail oder Passwort stimmt nicht“. Sperre nach mehreren Versuchen gilt für jede Adresse gleich, auch für unbekannte.
- Server: gleiche Antwortzeit (Dummy-Hash), Limits je Adresse und je IP.

## Stärken
- Schnellster Weg: bei vorhandenem Passkey zwei Schritte, kein Passwort zu merken.
- Ein Einstieg für Neue und Bestehende, wenig Verzweigung in der Oberfläche.
- Phishing-resistent (Passkeys); Passwort bleibt als Rückfall.
- Lokal-Modus bleibt sichtbar und gleichwertig, Wechsel zum Konto ohne Datenverlust.
- Kontozentrale zeigt Import und Analyse je Schachkonto auf einen Blick.

## Schwächen
- Passkeys und Magic-Link brauchen Mailversand (SMTP) und eine WebAuthn-Bibliothek; lokal nicht testbar ohne Aufwand.
- Der gemeinsame Einstieg erklärt weniger als getrennte „Anmelden“/„Registrieren“-Wege; manche suchen „Registrieren“ (deshalb die Schaltfläche darunter).
- Passkey zuerst irritiert, wenn der Browser keinen anbietet; der Rückfall muss immer sichtbar sein.
- Ohne Mail-Zugang kein Zurücksetzen (Magic-Link ersetzt „Passwort vergessen“).
- Kontozentrale ist auf Desktop ohne Seiten-Scrollen nur mit inneren Scrollbereichen möglich (zwei Spalten).

## Aufwand
**L.** Konten, Sitzungen, Passkeys (WebAuthn) und Mailversand sind neu; dazu Hintergrundjobs für Import und Analyse. Teilbar: S für Oberfläche und Lokal-Banner, M für E-Mail+Passwort mit Sitzungen, M für Passkeys, M für Magic-Link, M für Import/Analyse im Hintergrund.

## Offene Fragen
- Welcher Mailversand (eigener SMTP, Dienst) und wer betreibt den Server?
- Passkey-Pflicht später, oder bleibt Passwort dauerhaft gleichberechtigt?
- Mindestens eine Anmeldeart muss bleiben; reicht der Hinweis im Menü, oder sperren wir das Entfernen?
- Wird der lokale Fortschritt beim Anlegen des Kontos automatisch übernommen oder nach Rückfrage?
- Analyse auf dem Server (Rechenlast) oder weiter lokal im Browser des Nutzers?
- Wie lange gelten Sitzungen (Vorschlag 30 Tage, verlängert bei Nutzung)?
