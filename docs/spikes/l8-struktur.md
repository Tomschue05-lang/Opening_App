# L8: Bauernstruktur, Entwicklung und Zeitnot – Regeln

Stand 21.12.2026, Regelversion `l8-1` (`RULE_VERSION` in `backend/opening_trainer/warehouse/structure.py`).
Code: `warehouse/structure.py` (Regeln, Berechnen, Auswertungen), Migration `0008_structure.sql`, API in
`insights_api.py`, Tests: `tests/test_structure.py` (echte Stellungen, PGNs mit `%clk`, handgerechnete Werte).

## Wo wird gerechnet?

- **Struktur und Entwicklung im Analyse-Worker**, als eigenes Paket **ohne Engine** (Durchgang 4, nach den
  Engine-Durchgängen). Begründung: Der Worker ist der einzige DuckDB-Schreiber (P3); der Import bleibt schnell
  (L1: mehrere tausend Partien unter einer Minute); die Auswertungen lesen nur gespeicherte Zeilen; `GET` ändert nichts.
  Gelesen wird nur `fact_move` (SAN, UCI, FEN); 2000 Partien rechnen in etwa 0,15 s.
- **Neuberechnung:** `fact_structure_game` markiert je Partie die Regelversion. Fehlt die Zeile oder ist die Version alt,
  rechnet der Worker die Partie neu (Umfang wie die Analyse: neueste 500 oder alle). Beim Start der App legt
  `analysis_api._enqueue_reclassify` für Nutzer mit alter Version einen Auftrag an. Regeländerung = `RULE_VERSION` erhöhen.
- **Zeitnot ohne eigene Tabelle:** `time_stats` liest die Uhr (`fact_move.clock_ms`, `time_spent_ms`, beim Import aus
  `%clk`) und die Zugklassen (`fact_move_class`, L5, aktuelle Regelversion). Ohne Klassen (Analyse noch nicht fertig)
  bleiben die Fehlerquoten leer, Zeitverbrauch und Zeitüberschreitungen funktionieren sofort.
- Partien unter 20 Halbzügen bleiben ohne Struktur und Entwicklung; Daily (Zeit je Zug) und Partien ohne `%clk` zählen
  nicht in der Zeitauswertung.

## Bauernstruktur

**Momentaufnahme je Partie:** die Stellung nach `snapshot_ply` Halbzügen = Ende des Buchs (`book_exit_ply`), aber nicht
vor Halbzug 20 (Zug 10) und nicht nach Halbzug 30 (Zug 15); ohne Buch-Ende Halbzug 30; endet die Partie früher, ihre
Endstellung. Merkmale je Farbe in dieser Stellung (Tabelle `fact_structure`, eine Zeile je vorhandenem Merkmal):

| Merkmal | Schlüssel | Regel |
|---|---|---|
| Isolierte Bauern | `isolated` | kein eigener Bauer auf einer Nachbarlinie |
| Doppelbauern | `doubled` | mehrere eigene Bauern auf einer Linie; Zahl = überzählige (3 auf einer Linie = 2), Felder = alle |
| Freibauern | `passed` | kein gegnerischer Bauer vor ihm auf seiner oder einer Nachbarlinie |
| Rückständige Bauern | `backward` | nicht isoliert, kein Freibauer, alle Nachbarlinien-Bauern stehen weiter vorn, das Feld vor ihm wird von einem gegnerischen Bauern angegriffen, höchstens 6. Reihe |
| Bauerninseln | `islands` | Gruppen benachbarter Linien mit Bauern; nur gespeichert bei mindestens 2, `count` = Zahl der Inseln |
| Isolierter Damenbauer | `iqp` | isolierter Bauer auf der d-Linie |
| Hängende Bauern | `hanging` | genau je ein Bauer auf c und d, keiner auf b und e, gleiche Reihe (4. oder 5., aus Sicht der Farbe), Gegner ohne Bauern auf c und d |

**Strukturtyp der Partie** (`structure_type`, in `fact_structure_game.structure_type`, erste passende Regel):

| Typ | Schlüssel | Bauern |
|---|---|---|
| Königsindische Kette | `kings_indian` | Weiß c4, d5, e4; Schwarz d6, e5 |
| Französische Vorstoßkette | `french_advance` | Weiß d4, e5; Schwarz d5, e6, **kein** Bauer auf c6 |
| Slawische Kette | `slav` | Schwarz c6, d5; Weiß c4, d4, weder e4 noch e5 |
| Caro-Kann-Kette | `caro_kann` | Schwarz c6, d5; Weiß d4 und e4 oder e5, kein c4 |
| Sizilianisch (offen) | `sicilian` | Weiß e4 und keine Bauern auf der d-Linie; Schwarz d6 und keine Bauern auf der c-Linie |

Alles andere ergibt keinen Typ (`NULL`). Lücken sind gewollt: nur Muster mit klaren Regeln.

**Score je Merkmal** (`GET /api/insights/structure`): je Merkmal und Seite (`me` = eigene Struktur, `opponent` =
gegnerische) die Partien mit dem Merkmal, ihr Anteil an den ausgewerteten Partien, die Punktquote (Sieg 1, Remis 0,5,
Niederlage 0) mit und ohne das Merkmal, die Differenz und die mittlere Zahl (`avg_count`). Strukturtypen: Partien und
Punktquote je Typ und eigener Farbe.

## Entwicklung

Je Farbe aus deren ersten 20 Zügen, nur aus SAN und UCI (Tabelle `fact_development`). Eine Leichtfigur gilt als
entwickelt, sobald sie ihr Ausgangsfeld (b1, c1, f1, g1 bzw. b8, c8, f8, g8) einmal verlassen hat.

| Wert | Regel |
|---|---|
| `undeveloped_10` | Leichtfiguren auf dem Ausgangsfeld nach dem 10. Zug (0–4) |
| `castle_move` | Zugnummer der Rochade; `NULL` ohne Rochade bis Zug 20 |
| `full_dev_move` | Zugnummer, mit der alle vier Leichtfiguren entwickelt sind und rochiert ist; sonst `NULL` |
| `early_queen_moves` | Damenzüge bis Zug 8, solange mindestens 2 Leichtfiguren noch zu Hause stehen |
| `repeat_moves` | Leichtfigurenzüge bis Zug 10 mit einer schon gezogenen Leichtfigur, ohne Schlag |
| `score` | 100 − 12 je unentwickelter Figur nach Zug 10 − 20 ohne Rochade bis Zug 15 − 15 bei frühem Damenausflug − 5 je Wiederholungszug (höchstens 15), nicht unter 0 |

**Entwicklungsklassen** (Ergebnis des Nutzers je Klasse): *früh* (`full_dev_move` ≤ 10), *spät* (11–20), *unfertig*
(`NULL`). `GET /api/insights/development` liefert Mittelwerte für `me` und `opponent`, die Ergebnisse nach Klasse und
den Vergleich „Rochade bis Zug 15“ und „Damenausflug bis Zug 8“ jeweils mit und ohne.

Bekannte Grenze: Wird eine Leichtfigur auf dem Ausgangsfeld geschlagen, ohne zuvor gezogen zu haben, zählt sie als
unentwickelt (kein Fehler, aber selten).

## Zeitnot

`GET /api/insights/time`, nur Partien mit Uhr, Grundzeit und ohne Daily. Alle Zeiten aus der Sicht des Nutzers.

- **Zeit je Phase** (`phases`): Züge, Sekunden, Mittel je Zug und Anteil an der eigenen Gesamtzeit; Phase wie in
  `moves.PHASE_RULE`.
- **Buch** (`book`): durchschnittlicher Anteil der Grundzeit, der bis zum Buch-Ende (`book_plies`) verbraucht wurde, und
  Sekunden je Buchzug.
- **Zeitnot** (`pressure`): Restzeit **vor** dem Zug unter 10 % der Grundzeit (`threshold`; vor dem ersten Zug die
  Grundzeit, sonst die Uhr nach dem eigenen vorigen Zug). Je Gruppe (Zeitnot, sonst): klassifizierte eigene Züge ohne
  Buch, Ungenauigkeiten, Fehler, Patzer, `error_rate` = (Fehler + Patzer) / Züge, `blunder_rate`.
- **Zeitnot-Partien** (`time_trouble_games`): Partien, in denen die Restzeit einmal unter 10 % fiel, und ihre Punktquote
  gegenüber den übrigen.
- **Zeit** (`timeouts`): auf Zeit verloren und gewonnen (Abbruchart `timeout`), Anteil an allen Niederlagen.

## Filter

Alle drei Endpunkte nehmen dieselben Filter wie die übrigen Insights (`time_class` mehrfach, `from`, `to`, `color`,
`account`, `opening`, `opening_color`). Ohne Warehouse-Datei kommen leere Strukturen mit denselben Schlüsseln.

## Offen / später

- Struktur je Halbzug und „nur wenn der eigene Zug sie verursacht“ (Ursprungsidee in TASKS): Die Momentaufnahme beim
  Buch-Ende ist robuster und für die Auswertung (Repertoire → Struktur → Ergebnis) ausreichend. Ein
  Verursacher-Merkmal bräuchte den Vergleich je Halbzug und wäre ein eigenes Paket.
- Weitere Strukturtypen (Igel, Maróczy, Carlsbad) brauchen klare Regeln und Testpositionen.
- Zeitprofil gegen Kritikalität: Q8.
