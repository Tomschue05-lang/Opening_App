# Anforderungen: chess.com verbinden und eigene Partien auswerten

Teil der [Anforderungen](../ANFORDERUNGEN.md). Abschnittsnummern wie im Gesamtdokument.

## 13. chess.com verbinden und eigene Partien auswerten ✅ (Tasks H5–H7, I1, I18, O4, U2)

**Stand 21.12.2026 (Wunsch des Nutzers):** Die Seite „Meine Partien“ gibt es nicht mehr, sie ist in Insights aufgegangen; `#/partien` leitet dorthin um.

Wunsch des Nutzers (19.12.2026): Man verbindet sein **chess.com-Konto**, und die App wertet **alle eigenen Partien** aus: **welche Openings man wie oft gespielt hat**, die **Gewinnquote** und die **Genauigkeit im Opening**. So sieht man, welche Eröffnungen in echten Partien sitzen und welche man üben sollte.

### 13.1 Verbinden
- **Nur der Benutzername**, kein Login und kein Passwort: chess.com stellt Partien über die öffentliche API bereit (`https://api.chess.com/pub/player/<name>/games/archives`, danach ein Archiv pro Monat mit PGN, Ergebnis, Zeitkontrolle, Elo und, falls die Partie bei chess.com analysiert wurde, `accuracies`).
- **Konto-Symbol** ganz rechts in der App-Leiste, mit dem chess.com-Profilbild (ohne Bild der Anfangsbuchstabe, ohne Name ein Personen-Symbol). Im Menü den Namen speichern, ändern oder entfernen; er wird geprüft (existiert das Konto?), beim lokalen Nutzer im Backend (`user_settings`) und im Browser gespeichert. „Entfernen“ löscht den Namen und die Zwischenspeicher im Browser, geladene Partien bleiben. Das Profilbild holt das Backend (die CSP erlaubt keine fremden Bilder).
- Im selben Menü: Schalter „Fehler aus meinen Partien üben“ und „Partien laden“ (Lichess, PGN-Datei, chess.com).
- **Datenschutz:** Es werden nur öffentliche Partien gelesen. Nichts verlässt den Rechner außer den Anfragen an chess.com. Der Benutzername kommt nicht ins Repo.

### 13.2 Laden
- Das **Backend** holt die Partien (nicht der Browser), damit es kein CORS-Problem gibt und die Daten zwischengespeichert werden können.
  - Zugriff nur auf `api.chess.com`, Benutzername per Muster geprüft (Buchstaben, Ziffern, `_` und `-`, 3–25 Zeichen), damit das Backend keine beliebigen Adressen abruft.
  - Anfragen nacheinander, nicht parallel, mit neutralem User-Agent der App; bei Ratenbegrenzung (429) kurz warten und wiederholen.
  - **Zwischenspeicher** pro Monat auf der Platte (z. B. `~/.cache/opening-trainer/chesscom/<name>/<JJJJ-MM>.json`). Abgeschlossene Monate werden nie neu geladen, nur der laufende Monat.
- **Zeitraum** wählbar (letzte 3 / 6 / 12 Monate / alles, Standard 6) und **Zeitkontrolle** (Bullet, Blitz, Rapid, Daily; Standard alle außer Daily). Varianten wie Chess960 werden ignoriert.
- Beim ersten Laden eine Fortschrittsanzeige („Monat 4 von 12“).

### 13.3 Zuordnung zu Openings
- Jede Partie wird einem Opening zugeordnet:
  1. **Eigenes Repertoire zuerst:** Die Stellungen der Partie werden mit dem Buch (D3, Vergleich ohne Zugzähler, also mit Zugumstellungen) gegen die eigenen Openings geprüft. Zugeordnet wird das Opening, in dem die Partie die meisten Züge lief (mindestens 3 Halbzüge, gleiche Regel wie D5). Die Seite muss passen: Ein Weiß-Opening zählt nur für Partien mit Weiß.
  2. **Sonst** der benannte Name aus dem Buch (Lichess-Namen, Familie wie „Sicilian Defense“) bzw. der Name aus dem PGN-Kopf von chess.com (`ECO`, `ECOUrl`).
- Für Partien im Repertoire wird festgehalten, **wo das Repertoire verlassen wurde** und **von wem** (du oder Gegner), z. B. „6...Sbd7 statt 6...c6 (du)“.

### 13.4 Auswertung
Je Opening, getrennt nach Weiß und Schwarz:
- **Partien:** Anzahl und Anteil an allen Partien.
- **Gewinnquote:** Siege / Remis / Niederlagen in Prozent, als Balken wie auf der Übersichtsseite (3.2a).
- **Genauigkeit im Opening:** Durchschnitt über die Partien. Gerechnet wird nur die Eröffnungsphase: die eigenen Züge bis 2 Halbzüge nach dem Theorie-Ende (D3), höchstens die ersten 15 eigenen Züge.
  - Je Zug wie bei Lichess: Gewinnchance vor und nach dem Zug aus der Stockfish-Bewertung, `Gewinn% = 50 + 50 · (2 / (1 + e^(−0,00368208 · cp)) − 1)`, Genauigkeit des Zugs `103,1668 · e^(−0,04354 · (Gewinn%_vorher − Gewinn%_nachher)) − 3,1669`, auf 0–100 begrenzt. Für die Partie das Mittel der Züge.
  - Die Genauigkeit der ganzen Partie von chess.com (`accuracies`) wird zusätzlich angezeigt, wenn vorhanden, aber nicht verwechselt: Sie gilt für die ganze Partie, nicht nur für das Opening.
  - Stockfish rechnet lokal (Tiefe etwa 12), das Ergebnis jeder Partie wird gespeichert und nie zweimal gerechnet. Die Analyse läuft im Hintergrund mit Fortschritt („32 von 120 Partien analysiert“); die Seite ist währenddessen schon benutzbar.
- **Durchschnittliche Länge im Buch** (bis zu welchem Zug man in der Theorie blieb).

### 13.5 Anzeige in Insights
- **Oben, auf jedem Reiter gleich:** Partien, Score, Siege · Remis · Niederlagen, „Mit Weiß“, „Mit Schwarz“. Rechts neben den Filtern „Aktualisieren“ (neue Partien sofort abholen).
- **Beim Öffnen** wird von selbst abgeglichen, höchstens alle 10 Minuten.
- Reiter **„Repertoire“**, ohne Statustexte:
  - **Wo du aus dem Repertoire fällst:** die häufigsten Abweichungen mit Zug (deutsche Notation), wer abwich, Häufigkeit, „Ab hier üben“ und „Antwort lernen“.
  - **Genauigkeit im Opening:** sortierbare Tabelle mit Partien, Anteil, Gewinnquote, Genauigkeit und „im Repertoire“ mit „Üben“.
  - **Letzte Partien:** Datum, Gegner und Elo, Ergebnis, Opening, Genauigkeit, Link zu chess.com und „Zur Analyse“.
- Stockfish analysiert von selbst nur die letzten 6 Monate ohne Daily; ältere Partien bekommen keine neue Genauigkeit (Knopf dafür bewusst entfernt).
- Diagramme mit dem Skill `dataviz`, Farben aus `app.css`, hell und dunkel lesbar. Keine Deko-Pillen (10.1).
- **Leerer Zustand:** ruhiger Satz mit Hinweis auf das Konto-Symbol, keine leeren Diagramme.
