-- 0001: Sternschema des Warehouse (Task L1).
-- Jede Zeile trägt user_id, außer raw_game (eine Partie liegt einmal vor, auch wenn sie mehreren Nutzern gehört)
-- und fact_eval (Bewertungen je Stellung, über alle Nutzer geteilt).
-- Fremdschlüssel stehen nur als Kommentar: Der Import hält sie ein, DuckDB prüft sie nicht (schneller, Updates ohne Sperren).
-- Zeiten sind TIMESTAMPTZ (ein Zeitpunkt, gespeichert in UTC); die Verbindung läuft mit TimeZone = 'UTC'.
-- Halbzüge (ply) zählen ab 0: ply 0 = erster Zug von Weiß, Zugnummer = ply // 2 + 1 (wie theory_end in chesscom.classify).

-- ───────── Dimensionen

-- Spiegel der Nutzer: Quelle ist lokal data/local-user.json, ab M1 SQLite. Gleiche user_id überall.
CREATE TABLE dim_user (
    user_id      UUID PRIMARY KEY,
    display_name VARCHAR NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL,
    is_local     BOOLEAN NOT NULL DEFAULT false,  -- automatischer lokaler Nutzer (ohne Login)
    time_zone    VARCHAR NOT NULL DEFAULT 'UTC'   -- IANA-Zone für Tageszeit und Wochentag (lokal: Zone des Rechners)
);

CREATE TABLE dim_account (
    account_id  UUID PRIMARY KEY,         -- uuid5(Nutzer, Plattform, Name): nach einem Neuaufbau wieder gleich
    user_id     UUID NOT NULL,            -- -> dim_user
    platform    VARCHAR NOT NULL,         -- 'chesscom'; später 'lichess', 'upload' (L2)
    username    VARCHAR NOT NULL,         -- kleingeschrieben
    created_at  TIMESTAMPTZ NOT NULL,
    last_import TIMESTAMPTZ,              -- letzter Import, der etwas geändert hat (NULL: noch nichts importiert)
    UNIQUE (user_id, platform, username)  -- frei verknüpfbar: derselbe Name darf bei mehreren Nutzern hängen
);

CREATE TABLE dim_opening (
    opening_id     VARCHAR PRIMARY KEY,  -- Hash über die übrigen Spalten (stabil, gleiche Zuordnung = gleiche ID)
    display_name   VARCHAR NOT NULL,     -- wie „Meine Partien“: Repertoire-Opening, sonst Familie, sonst 'Unbekannt'
    name           VARCHAR,              -- genauester englischer Name (Lichess-Buch, sonst chess.com), z. B. 'Pirc Defense: Main Line'
    family         VARCHAR,              -- Teil vor dem ersten „:“ (opening_names.family_of)
    eco            VARCHAR,
    rep_opening_id VARCHAR,              -- Repertoire-Opening (content/<id> oder eigene Linie), falls zugeordnet
    in_repertoire  BOOLEAN NOT NULL
);

CREATE TABLE dim_time_control (
    tc_id             VARCHAR PRIMARY KEY,  -- '<Klasse>|<Rohstring>', z. B. 'blitz|180+2'
    time_class        VARCHAR NOT NULL,     -- bullet | blitz | rapid | daily (Einstufung der Plattform)
    base_seconds      INTEGER,              -- Grundzeit; bei per_move die Zeit je Zug
    increment_seconds INTEGER,
    per_move          BOOLEAN NOT NULL,     -- Daily ('1/86400'): die Zeit gilt je Zug und beginnt bei jedem Zug neu
    raw               VARCHAR NOT NULL      -- wie von der Plattform geliefert
);

-- ───────── Rohdaten: unverändert, alles andere ist daraus neu berechenbar. Ohne user_id: welche Nutzer eine Partie
-- haben, steht in fact_game (bzw. dim_account über die Plattform-Namen in der Partie).

CREATE TABLE raw_game (
    platform         VARCHAR NOT NULL,  -- 'chesscom'; später 'lichess', 'upload'
    platform_game_id VARCHAR NOT NULL,  -- ID der Plattform (chess.com: uuid, sonst URL)
    game_key         VARCHAR NOT NULL,  -- '<platform>:<platform_game_id>' = fact_game.game_key
    format           VARCHAR NOT NULL,  -- 'json' (Partie-Objekt der API, enthält das PGN) | 'pgn'
    payload          VARCHAR NOT NULL,
    status           VARCHAR NOT NULL,  -- 'imported' | 'skipped' (nur Standardschach ab Startstellung wird ausgewertet)
    skip_reason      VARCHAR,           -- bei 'skipped': variant:<regel> | custom_start | no_pgn | not_a_player | unparseable
    fetched_at       TIMESTAMPTZ,       -- Abruf bei der Quelle (chess.com: fetched_at der Monatsdatei), UTC
    imported_at      TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (platform, platform_game_id)
);

-- ───────── Fakten

CREATE TABLE fact_game (
    user_id            UUID NOT NULL,
    game_key            VARCHAR NOT NULL,
    account_id         UUID NOT NULL,     -- -> dim_account
    url                VARCHAR,
    start_time         TIMESTAMPTZ,       -- Beginn (PGN-Kopf UTCDate/UTCTime), falls vorhanden
    end_time           TIMESTAMPTZ NOT NULL,  -- Ende (chess.com end_time); Tageszeit/Wochentag: v_game
    color              VARCHAR NOT NULL,  -- Farbe des Nutzers: 'w' | 'b'
    result             VARCHAR NOT NULL,  -- aus Sicht des Nutzers: 'win' | 'draw' | 'loss'
    termination        VARCHAR NOT NULL,  -- checkmate | resignation | timeout | abandoned | agreement | repetition
                                          -- | stalemate | insufficient_material | fifty_moves | timeout_vs_insufficient | other
    my_rating          INTEGER,
    opp_rating         INTEGER,
    rating_diff        INTEGER GENERATED ALWAYS AS (my_rating - opp_rating) VIRTUAL,  -- Elo-Abstand, nicht gespeichert
    opp_name           VARCHAR,
    rated              BOOLEAN,
    tc_id              VARCHAR NOT NULL,  -- -> dim_time_control
    opening_id         VARCHAR NOT NULL,  -- -> dim_opening
    book_exit_ply      SMALLINT,          -- erster Halbzug außerhalb des Buchs (theory_end); NULL = bis zum Ende im Buch
    rep_exit_ply       SMALLINT,          -- erster Halbzug außerhalb des Repertoire-Openings (left_repertoire_at)
    rep_exit_by        VARCHAR,           -- wer abwich: 'me' | 'opponent'
    rep_exit_played    VARCHAR,           -- gespielter Zug (SAN)
    rep_exit_expected  VARCHAR,           -- Zug des Repertoires (SAN)
    rep_exit_variation VARCHAR,           -- Variation, aus der der erwartete Zug stammt
    plies              SMALLINT NOT NULL, -- Länge in Halbzügen
    my_accuracy        DOUBLE,            -- Genauigkeit der ganzen Partie laut chess.com, falls analysiert
    opp_accuracy       DOUBLE,
    final_fen          VARCHAR,           -- Endstellung
    imported_at        TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (user_id, game_key)
);

-- Ein Halbzug je Zeile. Stellungsspalten beschreiben die Stellung VOR dem Zug (in der er gespielt wurde);
-- hash_after verweist auf die Stellung danach, damit Bewertung vorher/nachher ohne Fensterfunktion joinbar ist.
-- Eindeutig je (user_id, game_key, ply): garantiert der Import (Züge nur zusammen mit ihrer fact_game-Zeile).
-- Kein Primärschlüssel, weil der Index bei Millionen Zeilen Platte und Speicher kostet.
CREATE TABLE fact_move (
    user_id       UUID NOT NULL,
    game_key       VARCHAR NOT NULL,
    ply           SMALLINT NOT NULL,
    color         VARCHAR NOT NULL,   -- wer zieht: 'w' | 'b'
    by_me         BOOLEAN NOT NULL,   -- Zug des Nutzers
    san           VARCHAR NOT NULL,
    uci           VARCHAR NOT NULL,
    fen_before    VARCHAR NOT NULL,   -- volle FEN vor dem Zug
    hash_before   UBIGINT NOT NULL,   -- Polyglot-Zobrist vor dem Zug (chess.polyglot.zobrist_hash) -> fact_eval
    hash_after    UBIGINT NOT NULL,   -- … nach dem Zug (= hash_before des nächsten Halbzugs)
    clock_ms      INTEGER,            -- Restzeit des Ziehenden nach dem Zug (%clk); NULL ohne Uhr
    time_spent_ms INTEGER,            -- für den Zug verbrauchte Zeit (Inkrement eingerechnet, nie negativ)
    material_w    SMALLINT NOT NULL,  -- Material vor dem Zug: Bauer 1, Springer/Läufer 3, Turm 5, Dame 9
    material_b    SMALLINT NOT NULL,
    phase         VARCHAR NOT NULL    -- opening | middlegame | endgame (vor dem Zug, Regel moves.PHASE_RULE)
);

-- ───────── Analyse (gefüllt ab L4–L8). Jede Tabelle trägt rule_version bzw. engine_version:
-- Ändert sich eine Regel, wird nur diese Ebene neu gerechnet.

-- Bewertung je Stellung und Engine, über alle Nutzer geteilt (keine Personendaten, bleibt beim Löschen eines Nutzers).
CREATE TABLE fact_eval (
    position_hash  UBIGINT NOT NULL,   -- = fact_move.hash_before / hash_after
    engine_version VARCHAR NOT NULL,   -- z. B. 'sf19lite'
    depth          SMALLINT NOT NULL,
    multipv        SMALLINT NOT NULL,  -- Rang der Linie, 1 = beste
    best_move      VARCHAR,            -- erster Zug dieser Linie (UCI); bei multipv = 1 der beste Zug
    cp             INTEGER,            -- Centipawns aus Sicht von Weiß; NULL bei Matt
    mate           SMALLINT,           -- Matt in n aus Sicht von Weiß (> 0: Weiß setzt matt); sonst NULL
    pv             VARCHAR,            -- Hauptvariante, UCI-Züge durch Leerzeichen getrennt
    nodes          BIGINT,
    source         VARCHAR,            -- 'server' | 'browser'
    created_at     TIMESTAMPTZ NOT NULL DEFAULT current_timestamp,
    PRIMARY KEY (position_hash, engine_version, depth, multipv)
);

-- Zugklasse je Halbzug (L5). Eindeutig je (user_id, game_key, ply, rule_version).
CREATE TABLE fact_move_class (
    user_id        UUID NOT NULL,
    game_key        VARCHAR NOT NULL,
    ply            SMALLINT NOT NULL,
    rule_version   VARCHAR NOT NULL,
    class          VARCHAR NOT NULL,  -- brilliant | critical | only_move | best | good | inaccuracy | mistake | blunder | missed | book
    win_before     DOUBLE,            -- Gewinnchance 0–100 aus Sicht des Ziehenden (Formel wie accuracy.win_percent)
    win_after      DOUBLE,
    best_move      VARCHAR,           -- UCI
    engine_version VARCHAR,
    depth          SMALLINT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT current_timestamp
);

-- Taktik-Ereignis (L6). Mehrere je Halbzug möglich.
CREATE TABLE fact_motif (
    user_id       UUID NOT NULL,
    game_key       VARCHAR NOT NULL,
    ply           SMALLINT NOT NULL,
    rule_version  VARCHAR NOT NULL,
    motif         VARCHAR NOT NULL,  -- fork | pin_absolute | pin_relative | skewer | discovered_attack | hanging_piece
                                     -- | missed_mate | back_rank | greek_gift | exchange_order
    role          VARCHAR NOT NULL,  -- missed (selbst verpasst) | opponent_missed (vom Gegner übersehen)
                                     -- | allowed (selbst übersehen, Gegner hat es genutzt) | played (selbst genutzt)
    piece         VARCHAR,           -- ausführende Figur: P N B R Q K
    squares       VARCHAR,           -- betroffene Felder, durch Leerzeichen getrennt
    material_gain SMALLINT,          -- in Bauerneinheiten
    win_before    DOUBLE,
    win_after     DOUBLE,
    clock_ms      INTEGER,           -- Restzeit des Ziehenden
    line          VARCHAR,           -- Zugfolge des Motivs (UCI)
    details       JSON,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT current_timestamp
);

-- Endspielabschnitt (L7), ply = Eintritt. Eindeutig je (user_id, game_key, rule_version, ply).
CREATE TABLE fact_endgame (
    user_id      UUID NOT NULL,
    game_key      VARCHAR NOT NULL,
    ply          SMALLINT NOT NULL,
    rule_version VARCHAR NOT NULL,
    end_ply      SMALLINT,          -- letzter Halbzug dieses Abschnitts (Typ kann wechseln)
    type         VARCHAR NOT NULL,  -- pawn | rook | minor | queen | mixed
    signature    VARCHAR,           -- Material-Signatur aus Sicht des Nutzers, z. B. 'RP-R'
    my_material  SMALLINT,
    opp_material SMALLINT,
    eval_cp      INTEGER,           -- Bewertung beim Eintritt aus Sicht des Nutzers
    win_entry    DOUBLE,            -- Gewinnchance beim Eintritt aus Sicht des Nutzers
    created_at   TIMESTAMPTZ NOT NULL DEFAULT current_timestamp
);

-- Bauernstruktur-Ereignis (L8). Eindeutig je (user_id, game_key, ply, rule_version, color, feature).
CREATE TABLE fact_structure (
    user_id      UUID NOT NULL,
    game_key      VARCHAR NOT NULL,
    ply          SMALLINT NOT NULL,
    rule_version VARCHAR NOT NULL,
    color        VARCHAR NOT NULL,  -- wessen Struktur: 'w' | 'b'
    feature      VARCHAR NOT NULL,  -- doubled | isolated | backward | islands | passed
    count        SMALLINT,
    squares      VARCHAR,
    caused_by_me BOOLEAN,           -- durch den eigenen Zug entstanden
    forced       BOOLEAN,           -- erzwungen (z. B. Zurückschlagen)
    details      JSON,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT current_timestamp
);
