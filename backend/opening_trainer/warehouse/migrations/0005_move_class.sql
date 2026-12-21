-- 0005: Zugklassen (Task L5). fact_move_class aus 0001 war bis hier leer (Platzhalter) und bekommt ihre endgültige
-- Form: eine Zeile je Halbzug und Nutzer, mit Regelversion (classify.CLASSIFY_VERSION) und Engine-Version der
-- Bewertung, aus der die Klasse stammt. Regeln: warehouse/classify.py und docs/spikes/l5-zugklassen.md.
DROP TABLE fact_move_class;

CREATE TABLE fact_move_class (
    user_id        UUID NOT NULL,
    game_key       VARCHAR NOT NULL,
    ply            SMALLINT NOT NULL,
    class          VARCHAR NOT NULL,  -- book | brilliant | critical | only_move | best | excellent | good
                                      -- | inaccuracy | mistake | blunder | missed
    win_before     DOUBLE,            -- Gewinnchance 0–100 aus Sicht des Ziehenden (accuracy.win_percent), beste Linie
    win_after      DOUBLE,            -- … nach dem gespielten Zug; bei Buchzügen beide NULL
    best_move      VARCHAR,           -- bester Zug der Stellung davor (UCI)
    engine_version VARCHAR,           -- Bewertung vor dem Zug: Durchgang 2 (d18) falls vorhanden, sonst Durchgang 1
    rule_version   VARCHAR NOT NULL,  -- classify.CLASSIFY_VERSION
    classified_at  TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (user_id, game_key, ply)
);

-- Je Partie: mit welcher Regel- und Engine-Version klassifiziert wurde (auch Partien ohne klassifizierbaren Zug).
-- Fehlt die Zeile oder ist eine Version veraltet, klassifiziert der Worker die Partie neu (ohne Engine).
CREATE TABLE fact_move_class_game (
    user_id        UUID NOT NULL,
    game_key       VARCHAR NOT NULL,
    rule_version   VARCHAR NOT NULL,
    engine_version VARCHAR NOT NULL,  -- Version von Durchgang 1, auf dem die Klassen beruhen
    moves          INTEGER NOT NULL,  -- klassifizierte Halbzüge
    classified_at  TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (user_id, game_key)
);
