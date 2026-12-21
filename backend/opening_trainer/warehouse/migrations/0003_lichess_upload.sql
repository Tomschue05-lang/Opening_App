-- 0003: Lichess-Import und PGN-Upload (Task L2).
-- Neue Plattformen in dim_account/raw_game: 'lichess' (Schlüssel lichess:<Spiel-ID>) und 'upload'
-- (Schlüssel upload:<Hash über Spieler, Datum, Ergebnis und Züge>, damit erneutes Hochladen nichts doppelt anlegt).

-- Zeitklassen: dim_time_control.time_class bleibt bei den vier Werten bullet | blitz | rapid | daily, damit alle
-- Filter der Auswertungen über alle Quellen gleich laufen. Die Klasse der Quelle steht zusätzlich in platform_class.
--   Lichess  ultraBullet -> bullet, bullet -> bullet, blitz -> blitz, rapid -> rapid, classical -> rapid,
--            correspondence -> daily (Zeit je Zug, raw '1/<Sekunden>' wie bei chess.com Daily)
--   Upload   aus dem PGN-Kopf TimeControl nach der Lichess-Regel (Grundzeit + 40 * Inkrement: < 180 s bullet,
--            < 480 s blitz, sonst rapid; '1/<Sekunden>' daily); ohne TimeControl 'unknown' (einziger fünfter Wert)
-- Ratings sind nur je Plattform vergleichbar (Lichess-Glicko-2 und chess.com-Elo liegen nicht auf einer Skala).
ALTER TABLE dim_time_control ADD COLUMN platform_class VARCHAR;  -- Klasse der Quelle (z. B. 'ultraBullet', 'classical'); NULL bei chess.com

-- Inkrementeller Lichess-Abruf: createdAt der neuesten bereits gesehenen Partie (auch übersprungene).
-- Der nächste Abruf fragt ab diesem Zeitpunkt minus einem Tag Überlappung (laufende Partien, Doppelte filtert raw_game).
ALTER TABLE dim_account ADD COLUMN sync_cursor TIMESTAMPTZ;
