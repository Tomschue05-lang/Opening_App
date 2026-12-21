# L6: Taktik-Motive – Regeln, Beispiele, Grenzen

Stand 21.12.2026, Regelversion `t1` (`TACTICS_VERSION` in `backend/opening_trainer/warehouse/tactics.py`).
Code: `warehouse/tactics.py` (reine Regeln, je Motiv eine Funktion mit der Regel im Docstring),
`warehouse/tactic_facts.py` (Datenbank, Worker, Abfragen), Migration `0006_tactics.sql`, Testvektoren
`tests/fixtures/tactic-vectors.json` (30 Stellungen, je Motiv positiv und negativ), Tests `tests/test_tactics.py`.

## Welche Züge werden untersucht?

- Nur Halbzüge mit Zugklasse `mistake`, `blunder` oder `missed` (L5) **und** Verlust ≥ 15 Prozentpunkte
  Gewinnchance (`MIN_SWING`, Review-Notiz „nur werten ab ≥ 15 % Gewinnchance“). Beide Seiten, also auch die Züge des
  Gegners.
- Je Zug zwei Richtungen (`kind`):
  - `missed`: Die beste Linie **vor** dem Zug (genaueste Suche: Durchgang 2, sonst 1) hatte das Motiv, gespielt wurde ein
    anderer Zug.
  - `allowed`: Die beste Linie **nach** dem Zug (der Gegner ist am Zug) hat das Motiv. `exploited` = der Gegner hat den
    ersten Zug dieser Linie auch gespielt.
- Daraus die drei Richtungen aus TASKS L6: **selbst verpasst** = eigene Züge mit `missed`, **vom Gegner übersehen** =
  Züge des Gegners mit `missed`, **selbst übersehen** = eigene Züge mit `allowed` (genutzt: `exploited`).
- Gesucht wird in den ersten drei Halbzügen der Linie, also im ersten Zug des Angreifers und im zweiten (z. B. Gabel
  nach einem Zwischenschach).

## Ertrag (gilt für alle Motive außer Greek Gift und falscher Abtauschreihenfolge)

Ein Muster auf dem Brett allein zählt nicht. Es muss sich in der Linie auszahlen:

- **Matt** innerhalb von 5 Halbzügen der Linie (`MATE_PLIES`) → Ertrag `10000`, oder
- **Materialgewinn ≥ 200 cp** (`MIN_GAIN`, Bauer 100, Leichtfigur 300, Turm 500, Dame 900): Materialbilanz des
  Angreifers vom Linienbeginn bis 4 Halbzüge nach dem Motivzug (`GAIN_PLIES`), plus die beste noch offene
  Schlagfolge auf dem Brett (`see`: für den Angreifer plus, für den Verteidiger minus). So zählt eine Gabel nicht, wenn
  die Figur gleich zurückgeschlagen wird.
- **SEE** (`tactics.see`): Abtausch auf einem Feld, beide Seiten schlagen mit der billigsten Figur zurück und dürfen
  jederzeit aufhören; Röntgen zählt, Fesselungen nicht; der König schlägt nur, wenn das Feld danach nicht angegriffen
  ist.

## Regeln

| Motiv | Schlüssel | Regel (Kurzform; vollständig im Docstring) |
|---|---|---|
| Gabel | `fork` | Gezogene Figur greift ≥ 2 Figuren an, jede König, wertvoller als sie oder ungedeckt und ≥ Leichtfigur; der Angreifer schlägt eine davon in seinen nächsten beiden Zügen (Figur wird verfolgt, falls sie wegzieht) oder setzt matt; Ertrag |
| Fesselung | `pin` | (a) gezogene Langschrittlerin trifft auf einer Linie Figur P, dahinter König (absolut) oder wertvollere Figur (relativ), oder (b) Zug greift eine absolut gefesselte, wertvollere Figur an; danach wird P (bei (a) auch die Figur dahinter) geschlagen; Ertrag |
| Spieß | `skewer` | Langschrittlerin trifft zuerst König oder wertvollere Figur, dahinter eine Figur ≥ Leichtfigur, die danach geschlagen wird; Ertrag |
| Abzug / Abzugsschach | `discovered` | Zug öffnet die Linie einer anderen eigenen Langschrittlerin, die danach den König (kein Doppelschach) oder eine wertvollere/ungedeckte Figur ≥ Leichtfigur angreift (die dann geschlagen wird); Ertrag |
| Doppelschach | `double_check` | Nach dem Zug zwei Schachgebote; Ertrag |
| Grundreihen-Matt | `back_rank` | Linie setzt matt; Mattzug von Turm oder Dame auf der Grundreihe des Verteidigers, König dort; Felder vor dem König mit mindestens einem eigenen Bauern verstellt, die übrigen besetzt oder angegriffen |
| Matt | `mate` | Linie setzt innerhalb von 5 Halbzügen matt (TASKS: „verpasstes Matt“) |
| Überlastung / Ablenkung | `overload` | Schlagzug oder Schach zwingt Verteidiger D (nie der König) zu antworten; D deckte vorher Feld t mit einer Figur ≥ Leichtfigur, nach dem Wegziehen deckt niemand t; der Angreifer schlägt dort sofort mit einer anderen Figur (oder setzt matt); Ertrag |
| Hängende Figur | `hanging` | Erster Zug der Linie schlägt Figur ≥ Leichtfigur mit SEE ≥ 200; beim Zurückschlagen auf dem Feld des letzten Schlagzugs zählt nur der Überschuss; Ertrag |
| Falsche Abtauschreihenfolge | `exchange_order` | Nur `missed`: gespielt wurde ein Schlagzug auf s; (a) die beste Linie schlägt auf s mit einer anderen Figur und deren SEE ist ≥ 100 besser, oder (b) die beste Linie macht erst einen Zwischenzug (Schach oder Schlagzug woanders) und schlägt danach auf s, Bilanz ≥ 100 besser als die SEE des gespielten Zugs |
| Greek Gift | `greek_gift` | Läufer schlägt mit Schach auf h7 (König g8) bzw. h2 (König g1); ein Springer erreicht g5/g4 und die Dame h5/h4 (schon möglich oder in der Linie gespielt; Dame auch: steht auf der h-Linie); Linie für den Angreifer ≥ +200 cp oder Matt (Material zählt hier nicht) |

Ein Zug kann mehrere Motive haben (z. B. Doppelschach mit Gabel, falsche Abtauschreihenfolge mit hängender Figur);
je Zug, Richtung und Motiv wird eine Zeile gespeichert.

## Beispiele (aus den Testvektoren)

| Motiv | FEN | Linie | Ergebnis |
|---|---|---|---|
| Gabel | `r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1` | Sc7+ Kd7 Sxa8 | `fork` +500 |
| Gabel (Bauer) | `4k3/8/8/2n1b3/8/3P4/8/4K3 w - - 0 1` | d4 Lf6 dxc5 | `fork` |
| keine Gabel | `r3k3/8/1q6/3N4/8/8/8/4K3 w - - 0 1` | Sc7+ Dxc7 | – |
| Fesselung absolut | `4k3/8/8/4q3/8/8/3K4/R7 w - - 0 1` | Te1 Dxe1 Kxe1 | `pin` +400 |
| Fesselung relativ | `4q2k/8/8/4n3/8/8/5P2/R5K1 w - - 0 1` | Te1 Kg8 f4 Sc6 Txe8 | `pin` |
| Spieß | `q3k3/8/8/8/8/8/2K5/7R w - - 0 1` | Th8+ Kd7 Txa8 | `skewer` +900 |
| Abzugsschach | `4k3/8/q7/8/4N3/8/8/4R1K1 w - - 0 1` | Sc5+ Kd8 Sxa6 | `discovered` |
| Doppelschach | `4k3/3q4/8/8/4N3/8/8/4R1K1 w - - 0 1` | Sf6++ Kf8 Sxd7 | `double_check`, `fork` |
| Grundreihe | `6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1` | Ta8# | `back_rank`, `mate` |
| kein Grundreihen-Matt | `6k1/5p1p/6p1/8/8/8/8/R5K1 w - - 0 1` | Ta8+ Kg7 | – |
| Überlastung | `3r2k1/4qppp/8/4n3/8/8/1B3PPP/3R2K1 w - - 0 1` | Txd8+ Dxd8 Lxe5 | `overload` +300 |
| hängende Figur | `4k3/8/8/3n4/8/8/8/3QK3 w - - 0 1` | Dxd5 | `hanging` +300 |
| Abtauschreihenfolge (a) | `4k3/8/4p3/3n4/2P5/8/8/3QK3 w - - 0 1`, gespielt Dxd5 | cxd5 exd5 | `exchange_order` +800 |
| Abtauschreihenfolge (b) | `r5k1/5pp1/8/3Q4/8/2b5/1P6/6K1 w - - 0 1`, gespielt bxc3 | Dxa8+ Kh7 bxc3 | `exchange_order` +500 |
| Greek Gift | `r1bq1rk1/pppn1ppp/4p3/3pP3/3P4/3B1N2/PPP2PPP/R2QK2R w KQ - 0 1` | Lxh7+ Kxh7 Sg5+ Kg8 Dh5 | `greek_gift` |
| Greek Gift (Schwarz) | `r2qk2r/ppp2ppp/3b1n2/3p4/3Pp3/4P3/PPPN1PPP/R1BQ1RK1 b kq - 0 1` | Lxh2+ Kxh2 Sg4+ Kg1 Dh4 | `greek_gift` |

## Schwellen

| Konstante | Wert | Begründung |
|---|---|---|
| `MIN_SWING` | 15 | Review L6: nur werten ab 15 Prozentpunkten Gewinnchance; liegt zwischen Ungenauigkeit (10) und Fehler (20) |
| `MIN_GAIN` | 200 cp | Mindestens Qualität oder zwei Bauern; ein Bauer ist meist kein „taktisches Motiv“ |
| `EXCHANGE_GAIN` | 100 cp | Falsche Reihenfolge kostet mindestens einen Bauern (dann schon spürbar) |
| `MIN_TARGET` | 300 cp | Ungedeckte Ziele zählen ab Leichtfigur |
| `SCAN_PLIES` | 3 | Erster und zweiter Zug des Angreifers (Auftrag: erste 1–3 Halbzüge) |
| `GAIN_PLIES` | 4 | Motivzug, Antwort, Schlagen, Zurückschlagen |
| `MATE_PLIES` | 5 | Matt in höchstens drei Zügen |

## Speicherung und Neuberechnung

- `fact_tactic` (Zeile je Halbzug, Motiv und Richtung: `gain_cp`, `piece`, `targets`, `pv` = erste 6 Halbzüge der
  Linie ab der untersuchten Stellung, `exploited`, `engine_version`, `rule_version`) und `fact_tactic_game` (je Partie
  Regel- und Engine-Version). Ersetzt den leeren Platzhalter `fact_motif` aus 0001. Gewinnchance steht in
  `fact_move_class`, Uhrzeit in `fact_move` (Join über `user_id, game_key, ply`).
- **Wann:** im Analyse-Worker, mit den Zugklassen in derselben Transaktion (`tactic_facts.classify_and_detect`), nach
  Durchgang 2. Ändert sich `TACTICS_VERSION` oder die Engine, legt der Start einen Job an und Durchgang 3 rechnet
  Klassen und Motive ohne Engine neu (200 Partien je Paket). Ein Schreiber, `GET` ändert nichts.
- **API:** `GET /api/insights/tactics` (Filter wie die anderen Insights): Zählung je Motiv und Richtung für eigene und
  gegnerische Züge, `exploited` und `per_100_games` (eigene Züge, Basis: Partien mit gesuchten Motiven, `games` = n).
  `GET /api/analysis/game/{key}/moves`: je Halbzug `tactics` (Liste), dazu `tactics_source` (`stored`/`live`/`none`)
  und `tactics_version`.

## Bekannte Grenzen

- **Genauigkeit nicht gemessen.** Review-Ziel: je Motiv 30 markierte Stellungen, Präzision ≥ 80 %, Trefferquote
  ≥ 60 %. Es gibt bisher 30 Stellungen insgesamt (je Motiv 2–4), alle handgebaut; die Messung auf echten Partien steht
  aus (braucht natives Stockfish und markierte Stellungen, z. B. Lichess-Puzzles mit Themen, Q5).
- **Linienlänge:** Die Fake-Engine der Tests liefert nur einen Zug; echte Linien (Tiefe 12/18) sind lang genug.
  Ist eine gespeicherte Linie kürzer als der Ertrag braucht (z. B. aus `fact_eval` von Lichess), wird nichts erkannt.
- **Nur die beste Linie.** Motive in der zweiten Linie oder „Drohungen“, die die Engine verhindert, zählen nicht.
- **SEE ohne Fesselungen** und ohne Schachgebote im Abtausch; Materialbilanz ignoriert Positionsvorteile.
- **Fesselung (b)** nur für absolute Fesselungen; relative Fesselungen zählen nur, wenn die Fesselung selbst gezogen
  wird.
- **Überlastung/Ablenkung** bewusst eng: nur der direkte Fall „Verteidiger schlägt zurück oder weicht dem Schach,
  danach fällt die Figur, die er allein gedeckt hat“. Ablenkungen über mehrere Züge erkennt die Regel nicht.
- **Greek Gift** prüft Erreichbarkeit nur grob (Springer erreicht g5, Dame erreicht h5 oder steht auf der h-Linie);
  ob das Opfer korrekt ist, entscheidet die Bewertung der Linie.
- **Mehrfachzählung:** Ein Zug kann mehrere Motive tragen; Summen über Motive sind keine Zahl der Fehler.
- **Begriff „missed“** gibt es zweimal: als Zugklasse (L5, Vorteil verschenkt) und als Richtung hier (Motiv nicht
  gespielt). Die Tabellen sind getrennt.

## Güte der Erkennung (L6b, Regelversion `t2`)

Messung mit `uv run python scripts/measure_tactics.py` an `tests/fixtures/lichess-puzzles-sample.csv` (539 Puzzles aus den
ersten 300.000 Zeilen der Lichess-Puzzle-Datenbank, CC0, Rating 1000–2000). Je Motiv 30 positive (Lichess-Thema vorhanden)
und 30 negative Puzzles (Thema fehlt); Linie = Lösungszüge nach dem ersten Gegnerzug, ohne Engine-Bewertung (Ertrag aus
Matt/Material der Linie). Mapping: `overload` ← deflection/attraction, `mate` ← mateIn1–3. `exchange_order` und
`greek_gift` haben kein Lichess-Thema und sind nicht gemessen (nur Testvektoren).

| Motiv | Präzision t1 | Trefferquote t1 | Präzision t2 | Trefferquote t2 |
|---|---|---|---|---|
| fork | 100 % | 93 % | 100 % | 93 % |
| pin | 91 % | 33 % | 95 % | 67 % |
| skewer | 100 % | 93 % | 100 % | 93 % |
| discovered | 95 % | 60 % | 95 % | 60 % |
| double_check | 100 % | 97 % | 100 % | 97 % |
| back_rank | 91 % | 100 % | 91 % | 100 % |
| hanging | 90 % | 93 % | 90 % | 93 % |
| overload | 75 % | 10 % | 75 % | 10 % |
| mate | 100 % | 100 % | 100 % | 100 % |

Änderung `t2`: Fesselung erkennt zusätzlich bestehende absolute Fesselungen, die im Zug wirken (die gefesselte Figur darf
das geschlagene bzw. mattgesetzte Feld nicht decken, oder sie wird selbst geschlagen); Überlastung zählt auch ein
stilles Opfer, das sofort genommen wird (ohne messbaren Effekt).

**Grenzen:** `overload` bleibt weit unter dem Ziel (Trefferquote 10 %): Lichess-„deflection/attraction“ ist viel weiter
gefasst als die enge Regel (Ablenkung eines Verteidigers, der im übernächsten Zug ein Ziel freigibt); viele Puzzles
gewinnen erst später oder durch Matt. `discovered` liegt genau an der Grenze (60 %), `pin` knapp darüber. Die
negativen Stichproben sind nach Lichess-Themen etikettiert; ein Puzzle ohne „fork“ kann trotzdem eine Gabel enthalten, die
gemessene Präzision ist daher eher eine untere Schranke. Mindestwerte sichert `tests/test_tactics_quality.py`.
