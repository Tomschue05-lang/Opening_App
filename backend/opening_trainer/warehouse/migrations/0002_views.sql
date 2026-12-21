-- 0002: Sichten für Auswertungen (Task L1). Abgeleitete Werte (Score, Tageszeit, Winrates) werden nie gespeichert,
-- sondern hier oder in Abfragen berechnet. Alle Filter der Auswertungen (Zeitkontrollen in jeder Kombination,
-- Zeitraum, Farbe, Opening, Konto) sind Spalten von v_game bzw. v_move.

-- Eine Zeile je Partie und Nutzer, mit allen Dimensionen.
CREATE VIEW v_game AS
SELECT
    g.user_id,
    g.game_key,
    g.account_id,
    a.platform,
    a.username AS account,
    g.url,
    g.start_time,
    g.end_time,
    timezone(u.time_zone, g.end_time) AS end_local,         -- Ortszeit des Nutzers (TIMESTAMP ohne Zone)
    hour(timezone(u.time_zone, g.end_time)) AS end_hour,     -- 0–23, Ortszeit
    isodow(timezone(u.time_zone, g.end_time)) AS end_weekday, -- 1 = Montag … 7 = Sonntag, Ortszeit
    g.color,
    g.result,
    CASE g.result WHEN 'win' THEN 1.0 WHEN 'draw' THEN 0.5 ELSE 0.0 END::DOUBLE AS score,
    g.termination,
    g.my_rating,
    g.opp_rating,
    g.rating_diff,
    g.opp_name,
    g.rated,
    g.tc_id,
    t.time_class,
    t.base_seconds,
    t.increment_seconds,
    t.raw AS time_control,
    g.opening_id,
    o.display_name AS opening,
    o.name AS opening_name,
    o.family AS opening_family,
    o.eco,
    o.rep_opening_id,
    o.in_repertoire,
    g.book_exit_ply,
    coalesce(g.book_exit_ply, g.plies) AS book_plies,        -- Halbzüge im Buch (wie avg_theory_end in summarize)
    g.rep_exit_ply,
    g.rep_exit_by,
    g.rep_exit_played,
    g.rep_exit_expected,
    g.rep_exit_variation,
    g.plies,
    g.my_accuracy,
    g.opp_accuracy,
    g.final_fen
FROM fact_game g
JOIN dim_user u ON u.user_id = g.user_id
JOIN dim_account a ON a.account_id = g.account_id
JOIN dim_time_control t ON t.tc_id = g.tc_id
JOIN dim_opening o ON o.opening_id = g.opening_id;

-- Eine Zeile je Halbzug, mit dem Partie-Kontext für dieselben Filter.
CREATE VIEW v_move AS
SELECT
    m.*,
    m.ply // 2 + 1 AS move_no,
    m.material_w - m.material_b AS material_balance,  -- aus Sicht von Weiß, vor dem Zug
    CASE WHEN g.color = 'w' THEN m.material_w - m.material_b ELSE m.material_b - m.material_w END AS my_material_balance,
    CASE
        WHEN m.san LIKE 'O-O%' THEN 'K'
        WHEN left(m.san, 1) IN ('N', 'B', 'R', 'Q', 'K') THEN left(m.san, 1)
        ELSE 'P'
    END AS piece,
    contains(m.san, 'x') AS is_capture,
    (m.san LIKE '%+' OR m.san LIKE '%#') AS is_check,
    g.account_id,
    g.color AS my_color,
    g.result,
    g.end_time,
    g.opening_id,
    t.time_class
FROM fact_move m
JOIN fact_game g ON g.user_id = m.user_id AND g.game_key = m.game_key
JOIN dim_time_control t ON t.tc_id = g.tc_id;
