"""Data-Warehouse (Task L1): alle Partien und Züge jedes Nutzers in DuckDB, als Sternschema für Auswertungen.

Datei ``<data>/warehouse.duckdb`` (``<data>`` = ``OPENING_TRAINER_DATA`` oder ``data/``). Befehle:
``uv run trainer warehouse import [--user NAME]`` und ``uv run trainer warehouse stats``. Nach jedem erfolgreichen
chess.com-Sync importiert die App das Konto im Hintergrund.

**Schlüssel ist der Nutzer:** Jede Zeile trägt ``user_id`` (UUID), außer ``raw_game`` (eine Partie liegt einmal vor)
und ``fact_eval`` (Bewertungen je Stellung, über alle Nutzer geteilt). Die ``user_id`` des lokalen Nutzers steht
dauerhaft in ``<data>/local-user.json`` (``users.local_user``); ``dim_user`` spiegelt sie, ab M1 führt SQLite die
Nutzer mit derselben ID. Neue Endpunkte holen den Nutzer über die Abhängigkeit ``users.current_user``. Ein Nutzer hat
beliebig viele Konten (``dim_account``: chess.com, ab L2 Lichess und PGN-Upload), frei verknüpfbar ohne Nachweis.

**Ein schreibender Prozess:** DuckDB sperrt die Datei; je Prozess gibt es eine Verbindung (``get_warehouse``), jeder
Thread nimmt einen eigenen Cursor, Schreiben läuft nacheinander in Transaktionen. Läuft der Server, schreibt er.

**Schema** (``migrations/0001_schema.sql``, Kommentare dort):

- Dimensionen ``dim_user``, ``dim_account``, ``dim_opening`` (Anzeigename wie „Meine Partien“, englischer Buchname,
  Familie, ECO, Repertoire-Opening), ``dim_time_control`` (Klasse, Grundzeit, Inkrement, Rohstring).
- ``raw_game``: Rohdaten unverändert (chess.com: das API-Objekt als JSON mit PGN) und Abrufzeit, eindeutig je
  ``(platform, platform_game_id)``; alles andere ist daraus neu berechenbar. Ausgewertet wird nur Standardschach ab
  der Startstellung, der Rest bleibt mit ``status = 'skipped'`` und ``skip_reason``.
- ``fact_game`` (je Nutzer und Partie, eindeutig ``(user_id, game_key)``, ``game_key`` = ``'<platform>:<id>'``) und
  ``fact_move`` (je Halbzug).
- Analyse-Tabellen, gefüllt ab L4–L8: ``fact_eval``, ``fact_move_class``, ``fact_tactic``, ``fact_endgame``,
  ``fact_structure`` (je mit ``rule_version`` bzw. ``engine_version``).
- Sichten ``v_game`` und ``v_move`` (``migrations/0002_views.sql``) mit allen Filterspalten; Winrates und andere
  Ableitungen sind Abfragen, keine gespeicherten Zahlen. Beispiel: Winrate je Opening für Blitz und Rapid::

      SELECT opening, color, count(*) AS games, avg(score) AS score
      FROM v_game WHERE user_id = ? AND list_contains(['blitz', 'rapid'], time_class)
      GROUP BY ALL ORDER BY games DESC

**Entscheidungen:**

- *FEN vor dem Zug:* Stellungsspalten von ``fact_move`` (``fen_before``, ``hash_before``, Material, Phase) beschreiben
  die Stellung, in der der Zug gespielt wurde; mit ``uci`` ist jede Zeile allein nachspielbar (Opfer, Taktik).
  ``hash_after`` ergänzt die Stellung danach, auch die Endstellung, für Bewertung vorher/nachher per Join.
- *Hash:* Polyglot-Zobrist (``chess.polyglot.zobrist_hash``, ``UBIGINT``), ohne Zugzähler, also gleich bei
  Zugumstellung. In JSON-Antworten später als Text ausgeben (über 2^53).
- *Zeit:* alle Zeitpunkte ``TIMESTAMPTZ`` in UTC, die Verbindung läuft mit ``TimeZone = 'UTC'``.
  Tageszeit und Wochentag rechnet ``v_game`` in der Zone des Nutzers
  (``dim_user.time_zone``, lokal die Zone des Rechners).
- *Ply* zählt ab 0 wie ``theory_end`` in ``chesscom.classify``.
- *Kein Primärschlüssel auf* ``fact_move`` (Index wäre bei Millionen Zeilen teuer); eindeutig je
  ``(user_id, game_key, ply)``, weil Züge nur zusammen mit ihrer ``fact_game``-Zeile entstehen.

Module: ``db`` (Verbindung, Migrationen), ``users`` (lokaler Nutzer, Konten), ``moves`` (Halbzüge aus dem PGN),
``importer`` (Import aus dem chess.com-Zwischenspeicher); ab L2 ``ingest`` (gemeinsamer Import für PGN-Quellen),
``lichess`` (NDJSON-Abruf, Cursor, 429), ``pgn_upload`` (Limits, Inhalts-Hash) und ``api`` (Router
``/api/warehouse/…``). Zeitklassen der Quellen: Migration ``0003_lichess_upload.sql``. Ab L4 ``engine`` (Stockfish
nativ oder WASM), ``analysis`` (Worker, kritische Stellungen, Status, Browser-Beiträge) und ``analysis_api``
(``/api/analysis/…``); Tabellen ``fact_eval_contrib`` und ``fact_analysis_game`` in ``0004_analysis.sql``, die
Warteschlange in ``opening_trainer.jobs`` (SQLite/Postgres, nicht DuckDB).
"""

from .db import Warehouse, WarehouseError, WarehouseLocked, close_all, default_path, get_warehouse

__all__ = ["Warehouse", "WarehouseError", "WarehouseLocked", "close_all", "default_path", "get_warehouse"]
