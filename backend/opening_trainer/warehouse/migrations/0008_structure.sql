-- 0008: Bauernstruktur und Entwicklung (Task L8). fact_structure aus 0001 war bis hier leer (Platzhalter) und bekommt
-- ihre endgültige Form; dazu eine Marke je Partie und die Entwicklung je Partie und Farbe. Die Zeitnot-Auswertung
-- braucht keine Tabelle: Sie liest die Uhr in fact_move und die Zugklassen (fact_move_class). Regeln: warehouse/structure.py
-- und docs/spikes/l8-struktur.md; ändert sich eine Regel, wird RULE_VERSION erhöht und der Worker rechnet neu (ohne Engine).
DROP TABLE fact_structure;

-- Eine Zeile je Partie, die ausgewertet wurde (auch zu kurze: snapshot_ply NULL). Fehlt sie oder ist die Version veraltet,
-- rechnet der Worker die Partie neu.
CREATE TABLE fact_structure_game (
    user_id        UUID NOT NULL,
    game_key       VARCHAR NOT NULL,
    rule_version   VARCHAR NOT NULL,
    snapshot_ply   SMALLINT,          -- Stellung nach so vielen Halbzügen (Buch-Ende, zwischen 20 und 30); NULL: zu kurz
    structure_type VARCHAR,           -- kings_indian | french_advance | slav | caro_kann | sicilian; NULL: keiner
    computed_at    TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (user_id, game_key)
);

-- Ein Merkmal je Zeile (nur vorhandene): Bauernstruktur der Farbe in der Stellung nach snapshot_ply Halbzügen.
CREATE TABLE fact_structure (
    user_id      UUID NOT NULL,
    game_key     VARCHAR NOT NULL,
    ply          SMALLINT NOT NULL,   -- = snapshot_ply
    rule_version VARCHAR NOT NULL,
    color        VARCHAR NOT NULL,    -- wessen Struktur: 'w' | 'b' (eigen oder gegnerisch über fact_game.color)
    feature      VARCHAR NOT NULL,    -- isolated | doubled | backward | passed | islands | iqp | hanging
    count        SMALLINT NOT NULL,   -- Zahl der Bauern (doubled: überzählige; islands: Zahl der Inseln)
    squares      VARCHAR,             -- betroffene Felder, durch Leerzeichen getrennt
    PRIMARY KEY (user_id, game_key, color, feature)
);

-- Entwicklung je Partie und Farbe aus den ersten 20 Zügen; Spalten und Score: structure.development.
CREATE TABLE fact_development (
    user_id           UUID NOT NULL,
    game_key          VARCHAR NOT NULL,
    rule_version      VARCHAR NOT NULL,
    color             VARCHAR NOT NULL,   -- 'w' | 'b'
    undeveloped_10    SMALLINT NOT NULL,  -- Leichtfiguren auf dem Ausgangsfeld nach dem 10. Zug
    castle_move       SMALLINT,           -- Zugnummer der Rochade; NULL: keine in den ersten 20 Zügen
    full_dev_move     SMALLINT,           -- Zugnummer, ab der alle Leichtfiguren entwickelt und rochiert sind; sonst NULL
    early_queen_moves SMALLINT NOT NULL,  -- Damenzüge bis Zug 8 bei mindestens 2 unentwickelten Leichtfiguren
    repeat_moves      SMALLINT NOT NULL,  -- Leichtfigur bis Zug 10 ein weiteres Mal gezogen (ohne Schlag)
    score             SMALLINT NOT NULL,  -- 0–100
    PRIMARY KEY (user_id, game_key, color)
);
