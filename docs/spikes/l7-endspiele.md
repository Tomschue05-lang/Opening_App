# L7: Endspiele – Regeln und Grenzen

Stand 21.12.2026, Regelversion `e1` (`RULE_VERSION` in `backend/opening_trainer/warehouse/endgames.py`).
Code: `warehouse/endgames.py`, Migration `0007_endgames.sql`, API `GET /api/insights/endgames`, Tests `tests/test_endgames.py`
(Partien: `tests/fixtures/endgame-games.json`).

## Was ist ein Endspiel?

Materialregel, unabhängig von der Phase `fact_move.phase` (die ist mit ≤ 6 Figuren für „Mittelspiel/Endspiel“ gedacht
und würde fast jede Partie als „gemischt“ eintreten lassen, weil sie genau bei der 6. Figur einsetzt):

- **Eintritt:** erster Halbzug, dessen Stellung (vor dem Zug) höchstens **4 Figuren** insgesamt hat (Springer, Läufer,
  Türme, Damen beider Seiten; Könige und Bauern zählen nicht). Danach wird der Typ nicht mehr geändert.
- **Zählt nur, wenn noch gespielt wird:** nach dem Eintritt mindestens **4 Halbzüge**; sonst kein Endspiel (kein Rauschen
  durch Aufgabe oder Remis direkt nach dem Abtausch).
- König gegen König (keine Figur, kein Bauer) ist keins.
- **Eine Zeile je Partie** (`fact_endgame`, Schlüssel `(user_id, game_key)`).

## Typ und Signatur

| Typ | Figuren beim Eintritt (beide Seiten zusammen) |
|---|---|
| `pawn` | keine, mindestens ein Bauer |
| `queen` | nur Damen |
| `rook` | nur Türme |
| `minor` | nur Springer und/oder Läufer |
| `mixed` | alles andere (z. B. Turm + Läufer gegen Turm) |

**Signatur** aus Sicht des Nutzers: eigene Figuren als Buchstaben (`Q R B N`, ein Buchstabe je Stück), `+nP` für Bauern,
dann `-` und der Gegner, z. B. `R+3P-R+2P`, `B-N+P`, `2P-2P` (nur Bauern), `K` (nur König).

## Score, Verwertung, Halten

- **Score je Typ:** Punktquote der Partien mit Endspiel dieses Typs (Sieg 1, Remis ½, wie L3) und die Differenz
  `vs_overall` zum Score aller Partien unter denselben Filtern („Turmendspiele: 61 % gegenüber 52 % insgesamt“).
  Braucht keine Engine.
- **Gewinnchance beim Eintritt** (`win_at_entry`, Sicht des Nutzers, `accuracy.win_percent`): beste Linie (MultiPV 1) der
  Eintrittsstellung aus `fact_eval`, bei mehreren Engine-Versionen die tiefste. Matt = ±10000 cp. Fehlt sie, bleibt der
  Wert NULL.
- **Verwertung** (`conversion`): unter Partien mit `win_at_entry` ≥ **75** der Anteil Siege.
- **Halten** (`holding`): unter Partien mit `win_at_entry` ≤ **25** der Anteil Remis oder Siege (nicht verloren).
  Schwellen sind `classify.WINNING`/`LOSING` (Architektur-Review: L7/L8 über die Gewinnchance, ≥ 75 % / ≤ 25 %).
- Jede Quote trägt `n` und `low_n` (n < 10: grau mit Hinweis, wie L3). Stellungen dazwischen zählen weder bei
  Verwertung noch beim Halten.

## Wann wird gerechnet?

Im **Analyse-Worker**, dem einzigen Schreiber der abgeleiteten Ebenen (DuckDB erlaubt nur einen Schreiber; wie L5):

1. Als Paket **ohne Engine** für Partien im Umfang ohne Stand der aktuellen Regel (`endgames.pending_games`, vor
   Durchgang 1, nach den Zugklassen). Dann stehen Typ und Score sofort, `win_at_entry` ist NULL.
2. Gleich **nach Durchgang 1** einer Partie, in derselben Transaktion: dann steht die Bewertung der Eintrittsstellung.
3. Nach einer Regeländerung (`RULE_VERSION` hochzählen) legt der Start der App einen Job für betroffene Nutzer an; der
   Worker rechnet ohne Engine neu (bereits vorhandene Bewertungen werden übernommen).

Ein Import-Haken wäre möglich gewesen (Typ und Score schon beim Import), hätte aber zwei Importpfade
(`importer.py` und `ingest.py`) verändert; der Worker deckt beides ab und ist ohnehin der Schreiber für `fact_eval`.

## Grenzen

- **Ohne laufenden Worker keine Endspiele** (Engine nicht installiert → der Worker startet nicht). Typ und Score
  brauchen zwar keine Engine-Werte, aber den Worker-Lauf. Ein späterer Befehl ohne Engine wäre möglich.
- Nur Partien im Analyse-Umfang (`latest500` oder `all`) bekommen Endspiele.
- Der Typ ist der beim Eintritt; ein Turmendspiel, das später zu Bauernendspiel wird, bleibt `rook`. Die 4-Figuren-Grenze
  schließt Endspiele mit Dame und mehreren Leichtfiguren („Dame + 2 Springer gegen Dame + Turm + Läufer“) aus.
- Die Bewertung ist die der Eintrittsstellung bei Tiefe 12 (Durchgang 1), bei kritischen Stellungen Tiefe 18; kein
  Tablebase-Abgleich (das ist Q7).
- Verwertung und Halten gelten für die Gewinnchance beim Eintritt; wer das Endspiel schon vorher entschieden hat
  (Aufgabe vor dem Eintritt), taucht nicht auf.
- Keine Trennung nach Signatur in der API (nur Typ); `signature` ist gespeichert und für Drill-down vorbereitet.
