# Anforderungen: Gegen Maia spielen und Opening-Elo

Teil der [Anforderungen](../ANFORDERUNGEN.md). Abschnittsnummern wie im Gesamtdokument, damit Verweise wie „10.5“ gültig bleiben.

## 7. Gegen Maia spielen: Elo-Regler, Theorie-Ende und Opening-Elo ✅

**Stand 19.12.2026:** Maia läuft im Backend (`/api/maia/status`, `/api/maia/move`, D2), das Buch erkennt das Theorie-Ende (`/api/book/line`, D3). Es fehlen die Seite zum Spielen (D4), die Wertung (D5) und die Rating-Seite (D6). Wunsch des Nutzers: **Maia fertigstellen**, also D4–D6 als Nächstes.
- **Start soll einfach sein:** Heute braucht Maia `uv run --python 3.12 --extra maia trainer`, weil maia2 kein Python 3.13 kann. Ziel: Wer Maia will, startet mit `uv run --extra maia trainer`, ohne die Python-Version selbst anzugeben (z. B. über `.python-version` mit 3.12; prüfen, dass der Rest der App, KI-Chat eingeschlossen, auf 3.12 läuft). Ohne das Extra bleibt alles wie bisher.
- **Beim Öffnen von „Gegen Maia“** wird das Modell im Hintergrund vorgeladen, damit der erste Zug nicht 3 s hängt; während des allerersten Downloads (280 MB) eine Ladeanzeige mit Fortschritt.

Wunsch des Nutzers: Das Repertoire gegen einen Gegner spielen, der **wie ein Mensch einer einstellbaren Elo** spielt, **bis man aus der Theorie ist**, und dafür **Elo-Punkte** bekommen: für eine gute Stellung am Ende und für viele Buchzüge.

### 7.1 Gegner: Maia
- Der Gegner ist **Maia-2** ([CSSLab/maia2](https://github.com/CSSLab/maia2), `pip install maia2`), ein Netz, das menschliche Züge abhängig von der Elo vorhersagt. Die eingebaute Elo-Begrenzung von Stockfish (`UCI_Elo`) ist ungeeignet: Sie spielt meist perfekt und streut dann zufällige Patzer ein.
- Maia läuft im **Python-Backend als optionales Extra**, weil PyTorch groß ist: `uv run --extra maia trainer`. Ohne Maia funktioniert die App wie bisher, der Modus zeigt dann, wie man ihn installiert.
- Der Gegner **zieht nicht immer den wahrscheinlichsten Zug**, sondern wählt gewichtet nach den Wahrscheinlichkeiten von Maia, wie ein echter Mensch dieser Stärke. Wahlweise **bleibt er im Repertoire** (Maia gewichtet nur unter den Antworten, die das Repertoire kennt), bis das Repertoire endet.
- **Messwerte aus dem Spike (D1, 19.12.2026):** maia2 0.11 mit torch 2.8 (CPU), Umgebung 1,4 GB, Modell `rapid` 280 MB (Download von Google Drive beim ersten Start), Laden 1 s, **etwa 17 ms pro Zug** auf CPU, rund 620 MB Arbeitsspeicher. Nur legale Züge, deterministisch. Elo in 11 Stufen (unter 1100, 1100–1999 in 100ern, ab 2000); Werte außerhalb werden still gekappt, daher Regler 1100–2000. Python 3.11/3.12 (nicht 3.13). **Lizenz MIT für Code und Gewichte** (laut [LICENSE](https://github.com/CSSLab/maia2/blob/main/LICENSE) und README von CSSLab), verträglich mit GPLv3.
- **Die ersten 10 Halbzüge:** Maia-2 ist ohne die ersten 10 Halbzüge jeder Partie trainiert und spielt dort unbrauchbar (nach 1.e4 e5 z. B. Ke2). Deshalb wählt der Gegner bis Halbzug 10 aus dem Repertoire (oder nach Lichess-Häufigkeit), erst danach zieht Maia.

### 7.2 Einstellungen
- **Elo-Regler** für den Gegner, Vorbild ist der Regler für den Denkaufwand in Claude: Linie mit Stufenpunkten (1100 bis 2000 in 100er-Schritten), darüber groß die gewählte Zahl, an den Enden „Einsteiger“ und „Stark“, per Tastatur bedienbar. Die Wahl wird gespeichert.
- Seite (Weiß / Schwarz / Zufall), welche eigenen Openings als Repertoire zählen, Gegner frei oder im Repertoire, und wie viele Züge nach der Theorie weitergespielt wird (0 / 3 / 6, Standard 3, damit man eine Abweichung des Gegners noch bestrafen kann).

### 7.3 Partie und Theorie-Ende
- Man zieht frei, jeder legale Zug ist erlaubt. Während der Partie gibt es **keine Hilfen**: keine Bewertungsleiste, keine Tipps, keine Erklärungen. Nach jedem eigenen Zug zeigt nur ein Symbol, ob es ein Repertoire-Zug, ein anderer Buchzug oder keiner war. Keine Rücknahme.
- **Theorie** (das „Buch“) ist jede Stellung, die vorkommt in: dem eigenen Repertoire (alle Openings), den benannten Linien von Lichess ([lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), rund 3.500 Linien, Lizenz CC0 vor dem Einbau prüfen) oder den meistgespielten Zügen aus `stats.json`. Stellungen werden ohne Zugzähler verglichen, damit Zugumstellungen erkannt werden.
- Die Theorie endet mit dem ersten Zug, nach dem die Stellung in keiner Quelle mehr vorkommt, egal wer abweicht. Danach wird noch die eingestellte Zahl Züge gespielt, dann bewertet Stockfish die Endstellung. Spätestens nach 60 Halbzügen ist Schluss.

### 7.4 Wertung: Opening-Elo
- Ergebnis S zwischen 0 und 1 aus zwei Teilen:
  - **Stellung am Ende (60 %):** Gewinnchance aus der Stockfish-Bewertung mit der Formel von Lichess, `1 / (1 + e^(−0,00368208 · cp))`, aus Sicht des Lernenden.
  - **Buchzüge (40 %):** Anteil der eigenen Züge bis zum Theorie-Ende, die Buchzüge waren; Repertoire-Züge zählen voll, andere Buchzüge zu 80 %.
- Wie beim Schach-Elo: erwartetes Ergebnis E aus der eigenen Elo und der des Gegners, Änderung `K · (S − E)`, K = 40 in den ersten 10 Partien, danach 20. Start bei 1200.
- Es gibt eine **Gesamt-Elo** und eine **Elo je Opening** (das Repertoire-Opening, in dem die Partie die meisten eigenen Züge lief).
- **Nach der Partie:** die Punkte groß („+12“) mit der Rechnung dahinter (Stellung am Ende, Buchzüge, erwartetes Ergebnis), wo die Theorie verlassen wurde und von wem, dazu „Zur Analyse“ und „Nochmal“. Eine Rating-Seite zeigt den Verlauf. Seit 21.12.2026 steht „Rating“ nicht mehr in der App-Leiste, sondern ist über „Mein Rating“ bei „Gegen Maia“ erreichbar (Wunsch des Nutzers); die Seite passt am Desktop ohne Seiten-Scrollen ins Fenster, lange Listen scrollen innen.
- Die Gewichte sind erste Annahmen und werden nach etwa 20 Testpartien kalibriert. Die endgültigen Werte kommen hierher.

### 7.5 Später
- **Gemischter Modus mit echten Häufigkeiten:** Der Gegner wählt an Verzweigungen nicht gleich verteilt, sondern nach Maia bei der eingestellten Elo (dieselbe Funktion wie „im Repertoire bleiben“).
