# L5: Zugklassen – Regeln und Schwellen

Stand 21.12.2026, Regelversion `c1` (`CLASSIFY_VERSION` in `backend/opening_trainer/warehouse/classify.py`).
Code: `warehouse/classify.py` (reine Regeln), `warehouse/move_classes.py` (Datenbank), Testvektoren:
`tests/fixtures/move-class-vectors.json`.

## Grundlage

- **Gewinnchance** 0–100 aus Sicht des Ziehenden, dieselbe Formel wie `accuracy.win_percent` (Lichess-Sigmoid,
  Faktor 0,00368208), Matt = ±10000 cp, also 100 bzw. 0.
- **Verlust** = Gewinnchance vor dem Zug (beste Linie) − nach dem Zug, in Prozentpunkten, nie negativ.
- **Bewertung vor dem Zug:** Durchgang 2 (Tiefe 18, MultiPV 3), falls die Stellung kritisch war, sonst Durchgang 1
  (Tiefe 12, MultiPV 2). **Nach dem Zug:** Steht der gespielte Zug in diesen Linien, zählt der Wert seiner Linie (gleiche
  Suche, kein Mix aus Tiefe 18 und 12); sonst die Bewertung der Stellung danach.
- **Opfer** wie in L4 (`analysis.is_sacrifice`): Materialbilanz des Ziehenden ist zwei Halbzüge später um ≥ 2 gesunken.

## Regeln (Reihenfolge: erste passende gewinnt)

| Klasse | Schlüssel | Regel |
|---|---|---|
| Buch | `book` | Halbzug vor `book_exit_ply` (NULL = ganze Partie im Buch) oder vor `rep_exit_ply` (eigenes Repertoire) |
| – | (keine Zeile) | Bewertung vor oder nach dem Zug fehlt |
| Verpasst | `missed` | Verlust ≥ 10, danach 25 ≤ Gewinnchance < 75, und vorher ≥ 75 (Gewinn verschenkt) oder der Gegner hatte im Halbzug davor ≥ 20 verloren (Geschenk nicht genutzt) |
| Patzer | `blunder` | Verlust ≥ 30 |
| Fehler | `mistake` | Verlust ≥ 20 |
| Ungenau | `inaccuracy` | Verlust ≥ 10 |
| Brillant | `brilliant` | Opfer, Verlust ≤ 2, danach ≥ 50, vorher < 95 |
| Kritisch | `critical` | wie Only Move und danach ≥ 75: der einzige Zug, der den Vorteil sichert oder die Partie entscheidet |
| Only Move | `only_move` | gespielter Zug = beste Linie, zweite Linie ≥ 10 schlechter; mindestens 2 legale Züge; kein Zurückschlagen auf dem Feld des letzten Schlagzugs |
| Bester | `best` | gespielter Zug = beste Linie oder eine Linie höchstens 0,5 schlechter |
| Exzellent | `excellent` | Verlust < 2 |
| Gut | `good` | Verlust < 10 |

## Schwellen und Begründung

| Konstante | Wert | Begründung / Quelle |
|---|---|---|
| `INACCURACY` / `MISTAKE` / `BLUNDER` | 10 / 20 / 30 | Gleich wie I9 (`kindFromLoss` in `frontend/src/lib/game-analysis.ts`), damit Analyse-Seite und Insights dieselbe Klasse zeigen (Review: „eine Quelle für die Klassenregeln“). |
| Lichess zum Vergleich | 5 / 10 / 15 | Lichess (`lila`, `Advice.scala`) nutzt 0,1 / 0,2 / 0,3 auf der Skala −1…+1 der „winning chances“; auf 0–100 sind das 5 / 10 / 15 Prozentpunkte. Unsere Stufen sind also doppelt so großzügig. Der Kommentar „wie bei Lichess“ in I9 stimmt deshalb nicht. **Offen (Entscheidung Nutzer):** bei 10/20/30 bleiben oder beide Seiten auf Lichess 5/10/15 umstellen (dann `CLASSIFY_VERSION` hochzählen). |
| chess.com zum Vergleich | 5 / 10 / 20 | chess.com rechnet in „Expected Points“ 0–1: Ungenau 0,05–0,10, Fehler 0,10–0,20, Patzer ≥ 0,20 (veröffentlichte Hilfe-Seite „How are moves classified?“), Exzellent ≤ 0,02, Gut ≤ 0,05. |
| `EXCELLENT` | 2 | I9 zählt unter 2 noch als „bester“; chess.com: Exzellent bis 0,02. |
| `BEST_TIE` | 0,5 | Gleichwertige Linien (Rundung der Engine) zählen als bester Zug. |
| `WINNING` / `LOSING` | 75 / 25 | Wie die Review-Notiz zu L7 (Verwertung ≥ 75 %, Halten ≤ 25 %), damit „gewonnen“ überall dasselbe heißt. |
| `ONLY_MOVE_GAP` | 10 | Aus L4 (`analysis.ONLY_MOVE_GAP`): mit derselben Regel wurden die Stellungen für Tiefe 18 ausgewählt; eine zweite Linie, die mindestens eine Ungenauigkeit kostet. |
| `SAC_DROP` | 2 | Aus L4 / Review: Opfer = Bilanz −2 nach 2 Halbzügen (Bauernopfer zählen nicht, Figuren schon). |
| `BRILLIANT_MIN_AFTER` | 50 | TASKS L5: „Stellung danach nicht schlechter als gut“ – mindestens ausgeglichen. |
| `BRILLIANT_MAX_BEFORE` | 95 | TASKS L5: „nicht schon völlig gewonnen“; 95 ≈ +8 Bauern. |
| Verpasst: Geschenk | 20 (`MISTAKE`) | Der Gegner hat mindestens einen Fehler gemacht; wir geben ≥ 10 davon zurück. |

## Grenzfälle

- **Matt-Werte:** Matt in n wird ±10000 cp, also 100/0. Matt in 1 gespielt, zweite Linie deutlich schlechter →
  `critical` („entscheidet die Partie“). Matt ausgelassen, danach noch klar besser, aber nicht mehr gewonnen → `missed`.
- **Endstellung:** Die Stellung nach dem letzten Zug bewertet `engine.terminal_lines` ohne Engine (Matt 100/0, Patt 50).
  Patt statt Matt → `missed`.
- **Kein MultiPV-2-Wert** (nur eine Linie, z. B. ein legaler Zug): kein Only Move/Kritisch, höchstens `best`.
- **Zurückschlagen:** Ein Schlagzug auf das Feld, auf dem der Gegner gerade geschlagen hat, ist nie Only Move/Kritisch
  (sonst wäre jedes Zurückschlagen nach einem Abtausch „einziger Zug“).
- **Buchzüge** brauchen keine Bewertung; `win_before`/`win_after` bleiben leer.
- **Opfer, die der Gegner ablehnt,** erkennt die Regel nicht (Material sinkt nicht). Opfer im vorletzten Halbzug der
  Partie auch nicht (kein Halbzug +2).

## Speicherung und Neuberechnung

- Tabellen `fact_move_class` (eine Zeile je klassifiziertem Halbzug) und `fact_move_class_game` (je Partie: Regel- und
  Engine-Version), Migration `0005_move_class.sql`.
- **Wann:** Der Analyse-Worker schreibt die Klassen direkt nach Durchgang 2 einer Partie, in derselben Transaktion. Nicht
  „lazy“ beim Abruf: Der Worker bleibt der einzige Schreiber, `GET` ändert nichts, und die Zählungen mit Filtern brauchen
  gespeicherte Zeilen. Fehlt der aktuelle Stand, rechnet `GET /api/analysis/game/{key}/moves` die Klassen aus
  `fact_eval`, ohne zu speichern (`"source": "live"`).
- **Regeländerung:** `CLASSIFY_VERSION` hochzählen. Beim Start legt die App für betroffene Nutzer einen Job an; der Worker
  klassifiziert als „Durchgang 3“ ohne Engine neu (200 Partien je Paket).

## Plausibilität (offen)

Review-Ziel auf 200 Partien: Brillant < 0,5 %, Patzer 1–5 % der Züge. Noch nicht gemessen (kein natives Stockfish im
Testlauf). Prüfen mit `trainer analyse run` und
`SELECT class, count(*) * 100.0 / sum(count(*)) OVER () FROM fact_move_class GROUP BY class`.
