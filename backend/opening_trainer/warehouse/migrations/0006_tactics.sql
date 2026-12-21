-- 0006: Taktik-Motive (Task L6). Regeln: warehouse/tactics.py und docs/spikes/l6-taktik.md.
-- Gerechnet nur für Halbzüge mit Klasse mistake/blunder/missed (L5) und Verlust ≥ 15 Prozentpunkte Gewinnchance,
-- für beide Seiten (by_me steht in fact_move): „verpasst“ (eigene beste Linie hatte das Motiv) und „zugelassen“
-- (nach dem Zug hatte der Gegner das Motiv). „Vom Gegner übersehen“ = Zeilen der gegnerischen Züge mit kind = 'missed'.
-- Ersetzt den leeren Platzhalter fact_motif aus 0001 (Gewinnchance steht in fact_move_class, Uhr in fact_move).
DROP TABLE fact_motif;

CREATE TABLE fact_tactic (
    user_id        UUID NOT NULL,
    game_key       VARCHAR NOT NULL,
    ply            SMALLINT NOT NULL,  -- Halbzug, der das Motiv verpasst bzw. zugelassen hat (= fact_move.ply)
    motif          VARCHAR NOT NULL,   -- tactics.MOTIFS: fork | pin | skewer | discovered | double_check | back_rank
                                       -- | mate | overload | hanging | exchange_order | greek_gift
    kind           VARCHAR NOT NULL,   -- missed | allowed
    gain_cp        INTEGER NOT NULL,   -- Ertrag der Linie in cp (Bauer 100), Matt = 10000
    piece          VARCHAR,            -- ausführende Figur (K D T L S als K Q R B N, Bauer P)
    targets        VARCHAR,            -- Zielfelder, durch Leerzeichen getrennt (z. B. 'a8 e8')
    pv             VARCHAR NOT NULL,   -- erste Halbzüge der Linie (UCI, Leerzeichen), beginnend in der Stellung des Motivs
    exploited      BOOLEAN,            -- nur allowed: der Gegner hat den ersten Zug der Linie gespielt
    engine_version VARCHAR,            -- Bewertung, aus der die Linie stammt
    rule_version   VARCHAR NOT NULL,   -- tactics.TACTICS_VERSION
    detected_at    TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (user_id, game_key, ply, motif, kind)
);

-- Je Partie: mit welcher Regel- und Engine-Version gesucht wurde (auch Partien ohne Treffer).
-- Fehlt die Zeile oder ist eine Version veraltet, sucht der Worker die Partie ohne Engine neu (Durchgang 3).
CREATE TABLE fact_tactic_game (
    user_id        UUID NOT NULL,
    game_key       VARCHAR NOT NULL,
    rule_version   VARCHAR NOT NULL,
    engine_version VARCHAR NOT NULL,   -- Version von Durchgang 1
    tactics        INTEGER NOT NULL,   -- Zahl der Treffer
    detected_at    TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (user_id, game_key)
);
