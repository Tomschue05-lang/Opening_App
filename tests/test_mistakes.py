# ruff: noqa: S608 (feste Texte)
"""Insights „Fehler“: Zählung je Phase, Zeitnot, verschenkte Gewinne und übersehene Taktik an einer kleinen Partie."""

import pytest
from fastapi.testclient import TestClient
from opening_trainer.app import create_app
from opening_trainer.warehouse import classify as cl
from test_analysis import _reset, book, rows, uid, wh  # noqa: F401 (Fixtures)


@pytest.fixture
def client(wh):  # noqa: F811
    with TestClient(create_app()) as c:
        yield c


def test_empty(client):
    d = client.get("/api/insights/mistakes").json()
    assert d["games"] == 0 and d["tactics"] == [] and d["won"]["reached"] == 0
    assert [p["moves"] for p in d["phases"]] == [0, 0, 0] and d["pressure"]["with"]["rate"] is None


def test_overview(client, wh):  # noqa: F811
    # Partie mit 7 Halbzügen (Weiß = ich), 180 s: Zug 3 in Zeitnot, verschenkt den Gewinn, übersieht eine Gabel
    key = rows(wh, "SELECT game_key FROM fact_game WHERE plies = 7")[0][0]
    now = "TIMESTAMPTZ '2026-01-01 00:00:00+00'"
    with wh.transaction() as cur:
        cur.execute("UPDATE fact_game SET result = 'loss' WHERE game_key = ?", [key])
        cur.execute(
            "UPDATE fact_move SET clock_ms = CASE ply WHEN 0 THEN 100000 ELSE 10000 END WHERE game_key = ?", [key]
        )
        cur.execute("UPDATE fact_move SET phase = 'middlegame' WHERE game_key = ? AND ply >= 4", [key])
        cur.execute(
            f"INSERT INTO fact_move_class_game (user_id, game_key, rule_version, engine_version, moves, classified_at) "
            f"VALUES (?, ?, ?, 'v', 4, {now})",
            [uid(), key, cl.CLASSIFY_VERSION],
        )
        for ply, cls, before, after in (
            (0, "book", None, None),
            (2, "best", 80, 80),
            (4, "missed", 80, 50),
            (5, "blunder", 60, 9),
        ):
            cur.execute(
                f"INSERT INTO fact_move_class (user_id, game_key, ply, class, win_before, win_after, rule_version, "
                f"classified_at) VALUES (?, ?, ?, ?, ?, ?, ?, {now})",
                [uid(), key, ply, cls, before, after, cl.CLASSIFY_VERSION],
            )
        cur.execute(
            f"INSERT INTO fact_tactic (user_id, game_key, ply, motif, kind, gain_cp, pv, rule_version, detected_at) "
            f"VALUES (?, ?, 4, 'fork', 'missed', 300, 'e2e4', 't', {now})",
            [uid(), key],
        )
    d = client.get("/api/insights/mistakes").json()
    assert d["games"] == 1
    opening, middle, end = d["phases"]
    assert (opening["moves"], opening["mistakes"]) == (1, 0)  # Buchzug zählt nicht
    assert (middle["moves"], middle["mistakes"], middle["blunders"], middle["rate"]) == (1, 1, 0, 1.0)  # ohne Gegnerzug
    assert end["moves"] == 0 and end["spots"] == []
    assert [(s["game_key"], s["ply"], s["loss"]) for s in middle["spots"]] == [(key, 4, 30)]
    assert (d["won"]["reached"], d["won"]["wasted"], d["won"]["spots"][0]["ply"]) == (1, 1, 4)
    assert (d["pressure"]["with"]["mistakes"], d["pressure"]["without"]["mistakes"]) == (1, 0)
    assert [(t["motif"], t["count"], t["spots"][0]["ply"]) for t in d["tactics"]] == [("fork", 1, 4)]
    assert client.get("/api/insights/mistakes?color=b").json()["games"] == 0
