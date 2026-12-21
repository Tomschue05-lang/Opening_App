-- 0004: Analyse-Worker (Task L4). Die Warteschlange selbst liegt NICHT hier, sondern in jobs.sqlite (opening_trainer.jobs):
-- DuckDB erlaubt nur einen schreibenden Prozess, die Warteschlange beschreiben Web-Prozess, Befehl und Worker.
--
-- fact_eval (0001) wird vom Worker gefüllt, nur mit Serverwerten (source = 'server'):
--   Durchgang 1: jede Stellung der Partien im Umfang, engine_version z. B. 'sf19-native-d12-mpv2-f1' (MultiPV 2)
--   Durchgang 2: kritische Stellungen, z. B. 'sf19-native-d18-mpv3-f1' (MultiPV 3)
--   Stellung ohne legalen Zug: eine Zeile multipv = 1, depth = 0, best_move NULL; Matt: mate = 0 und cp = ±10000
--   (Vorzeichen: wer gewonnen hat, aus Sicht von Weiß), Patt und andere Remis: cp = 0.

-- Bewertungen aus dem Browser des Nutzers (WASM lite), getrennt von fact_eval: andere Engine, nicht nachprüfbar.
-- Nur Stellungen aus Partien des Nutzers werden angenommen (Plausibilitätsprüfung in warehouse/analysis.py).
CREATE TABLE fact_eval_contrib (
    user_id        UUID NOT NULL,
    position_hash  UBIGINT NOT NULL,
    engine_version VARCHAR NOT NULL,
    depth          SMALLINT NOT NULL,
    multipv        SMALLINT NOT NULL,
    best_move      VARCHAR,
    cp             INTEGER,            -- aus Sicht von Weiß; NULL bei Matt
    mate           SMALLINT,
    pv             VARCHAR,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT current_timestamp,
    PRIMARY KEY (user_id, position_hash, engine_version, depth, multipv)
);

-- Fortschritt je Partie und Durchgang: Eine Zeile heißt „alle nötigen Stellungen dieser Partie sind bewertet“.
-- Grundlage für Status, Fortsetzen nach Neustart (Worker sucht Partien ohne Zeile) und die Ebenen ab L5.
CREATE TABLE fact_analysis_game (
    user_id        UUID NOT NULL,
    game_key       VARCHAR NOT NULL,
    pass           SMALLINT NOT NULL,  -- 1 = alle Stellungen, 2 = kritische Stellungen
    engine_version VARCHAR NOT NULL,   -- Version dieses Durchgangs
    positions      INTEGER NOT NULL,   -- Stellungen der Partie in diesem Durchgang (1: alle, 2: kritische)
    computed       INTEGER NOT NULL,   -- davon in diesem Lauf neu gerechnet (Rest kam aus fact_eval, geteilt)
    analysed_at    TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (user_id, game_key, pass, engine_version)
);
