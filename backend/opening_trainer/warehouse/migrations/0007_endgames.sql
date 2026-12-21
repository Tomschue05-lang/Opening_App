-- 0007: Endspiele (Task L7). fact_endgame aus 0001 war bis hier leer (Platzhalter) und bekommt ihre endgültige Form:
-- höchstens eine Zeile je Partie und Nutzer (der erste Halbzug, ab dem die Endspielregel gilt), mit Regelversion
-- (endgames.RULE_VERSION). Regeln und Grenzen: warehouse/endgames.py und docs/spikes/l7-endspiele.md.
DROP TABLE fact_endgame;

CREATE TABLE fact_endgame (
    user_id        UUID NOT NULL,
    game_key       VARCHAR NOT NULL,
    entry_ply      SMALLINT NOT NULL,  -- erster Halbzug, dessen Stellung (davor) ein Endspiel ist (Zählung ab 0)
    rule_version   VARCHAR NOT NULL,   -- endgames.RULE_VERSION
    type           VARCHAR NOT NULL,   -- pawn | rook | minor | queen | mixed (Zusammensetzung beim Eintritt)
    signature      VARCHAR NOT NULL,   -- Material-Signatur aus Sicht des Nutzers, z. B. 'R+3P-R+2P'
    my_material    SMALLINT NOT NULL,  -- Bauer 1, Springer/Läufer 3, Turm 5, Dame 9 (wie fact_move.material_*)
    opp_material   SMALLINT NOT NULL,
    eval_cp        INTEGER,            -- Bewertung beim Eintritt aus Sicht des Nutzers (NULL: noch nicht bewertet)
    win_at_entry   DOUBLE,             -- Gewinnchance 0–100 beim Eintritt aus Sicht des Nutzers (NULL ohne Bewertung)
    engine_version VARCHAR,            -- Engine-Version der Bewertung
    computed_at    TIMESTAMPTZ NOT NULL DEFAULT current_timestamp,
    PRIMARY KEY (user_id, game_key)
);

-- Je Partie: mit welcher Regelversion die Endspiele berechnet wurden (auch Partien ganz ohne Endspiel).
-- eval_done = Eintrittsstellung ist bewertet oder die Partie hat keine; sonst rechnet der Worker nach, sobald Durchgang 1
-- der Partie fertig ist.
CREATE TABLE fact_endgame_game (
    user_id      UUID NOT NULL,
    game_key     VARCHAR NOT NULL,
    rule_version VARCHAR NOT NULL,
    eval_done    BOOLEAN NOT NULL,
    computed_at  TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (user_id, game_key)
);
