# Konzept A: Ruhig und vertraut

Entwurf für Nutzerkonten und Anmeldung. Nur Entwurf, nichts davon ist in der App. Dateien: [a-anmelden.html](a-anmelden.html), [a-konto.html](a-konto.html), [a-einrichtung.html](a-einrichtung.html). Schriften laden nur, wenn `frontend/node_modules` installiert ist, sonst gilt die Systemschrift.

## Idee
Die Konten-Oberfläche sieht aus wie jede andere Seite der App: gleiche Tokens, gleiche Buttons, die gleiche gleitende Tab-Pille. Nichts Neues zu lernen. Der Nutzer-Zugang ist ein Avatar-Knopf rechts in der App-Leiste.

## Ablauf
1. **Anmelden:** schlanke, zentrierte Karte. E-Mail und Passwort zuerst, darunter „Mit Passkey anmelden“. Anmelden und Registrieren sind zwei Tabs in derselben Karte. Das E-Mail-Feld nutzt `autocomplete="username webauthn"`, damit der Browser Passkeys im Autofill anbietet.
2. **Fehler und Zustände:** Falsche Angaben und unbekannte E-Mail zeigen dieselbe neutrale Meldung. Zu viele Versuche sperren den Passwort-Weg, der Passkey bleibt. Ohne Passkey-Unterstützung ist der Knopf abgeschaltet und ein Satz erklärt es. Beim Laden sind die Felder gesperrt. Meldungen stehen in einer `aria-live`-Region.
3. **Registrieren:** Die Antwort ist immer „Wir haben dir eine E-Mail geschickt“, egal ob die Adresse schon existiert.
4. **Einrichtung (3 Schritte):** Schachkonto verknüpfen (oder überspringen), Analyse-Umfang (500 oder alle), Fertig mit Link zum Training. Die Analyse läuft im Hintergrund.
5. **Konto:** Einstellungsseite mit Tabs Profil, Schachkonten, Anmeldung, Daten. Schachkonten zeigen Import- und Analyse-Fortschritt je Quelle. Konto löschen verlangt die Eingabe der E-Mail im Dialog.
6. **App-Leiste:** Eingeloggt öffnet der Avatar ein Menü mit Konto, Schachkonten, Analyse-Stand und Abmelden. Lokal zeigt der Knopf ein Rechner-Symbol, das Menü sagt „Lokal – Daten bleiben auf diesem Rechner“ und bietet Verknüpfen und Export, aber kein Anmelden.

## Stärken
- Kaum neue Komponenten (Eingabefeld, Listenzeile, Dialog, Menü); fast alles nutzt vorhandene Bausteine.
- Wenig Risiko beim Design: passt sofort zur App, hell und dunkel.
- Passwort-Weg zuerst ist vertraut; Passkey ist sichtbar, ohne zu dominieren.
- Der Lokal-Modus fällt nicht auf und braucht keine eigene Seite.

## Schwächen
- Passkeys stehen im zweiten Rang und werden dadurch seltener gewählt.
- Vier Tabs im Konto: Anmeldearten und Schachkonten sind gleich gewichtet, obwohl Schachkonten der Kern des Nutzens sind.
- Das Avatar-Menü trägt viel (Status, Links, Abmelden); auf dem Handy liegt es neben dem bestehenden Menü-Knopf.
- „Angemeldet bleiben“ und „Passwort vergessen“ zeigen Funktionen, die erst in Stufe 3 kommen (Passwort zurücksetzen, Magic-Link).
- Kein Fortschrittsbild für die Analyse außerhalb des Kontos, außer der kleinen Zeile im Menü.

## Aufwand
**M.** Backend (Konten, Sitzungen, Passkeys/WebAuthn, Import-Warteschlange) ist der größte Teil, Frontend ist überschaubar: Anmeldeseite, Kontoseite mit 4 Tabs, Einrichtung, Menü in `AppBar.svelte`. Stufe 1 (E-Mail + Passwort, Lokal-Modus, Menü) ist S bis M, Passkeys sind M, Datenexport und Löschen M, Magic-Link und Zurücksetzen später S.

## Offene Fragen
- Muss die E-Mail bestätigt werden, bevor man die App nutzen darf, oder nur für Zurücksetzen und Magic-Link?
- Wo liegt der Mindestschutz gegen Raten (Sperrdauer, pro Konto oder pro Adresse)?
- Was passiert mit lokalen Daten, wenn sich ein Nutzer erstmals auf einem Server anmeldet: übernehmen, zusammenführen oder verwerfen?
- Gilt der Analyse-Umfang je Quelle oder einmal für das Konto? Der Entwurf nimmt einmal für das Konto.
- Wie lange werden Konten ohne Aktivität aufbewahrt?
- „Eigene Spielstärke“ im Profil ist ein Vorschlag, kein Beschluss.
