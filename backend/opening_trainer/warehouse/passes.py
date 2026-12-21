"""Durchgänge des Analyse-Workers (L14): benannte Nummern und eine Registry für die Durchgänge ohne Engine.

Eine neue Auswertung ohne Engine braucht nur einen Eintrag in :func:`engineless_passes`; ``_chunk``, die
„weitere Arbeit“-Prüfung, die CLI-Ausgabe und das Anlegen der Neustart-Jobs iterieren über die Registry.
Die Werte von :class:`Pass` stehen in ``fact_analysis_game.pass`` und im Job-Fortschritt und dürfen sich nie ändern.
"""

from __future__ import annotations

import uuid
from collections.abc import Callable
from dataclasses import dataclass
from enum import IntEnum
from typing import Any

import duckdb


class Pass(IntEnum):
    ENGINE_FAST = 1  # Durchgang 1: schnelle Engine-Bewertung
    ENGINE_DEEP = 2  # Durchgang 2: kritische Stellungen tiefer
    CLASSIFY = 3  # Zugklassen und Motive neu (L5/L6), ohne Engine
    ENDGAMES = 4  # Endspiele (L7), ohne Engine
    STRUCTURE = 5  # Struktur und Entwicklung (L8), ohne Engine


PendingGames = Callable[[duckdb.DuckDBPyConnection, uuid.UUID, "int | None", str, str, int], list[str]]
UsersPending = Callable[[duckdb.DuckDBPyConnection, str, str], list[str]]
RunPass = Callable[[duckdb.DuckDBPyConnection, uuid.UUID, list[str], str, str], int]


@dataclass(frozen=True)
class EnginelessPass:
    """Ein Durchgang ohne Engine. ``v1``/``v2`` sind die Engine-Versionen der Durchgänge 1 und 2 (von
    manchen Regeln gebraucht, von anderen ignoriert)."""

    pass_no: Pass
    label: str  # deutsch, für CLI und Status
    cli_text: str  # Zeile der CLI mit {games} und {positions}
    before_engine: bool  # True: vor den Engine-Durchgängen (billig, veraltete Regeln zuerst)
    pending_games: PendingGames  # (cur, uid, limit, v1, v2, n) -> Partien
    users_pending: UsersPending  # (cur, v1, v2) -> Nutzer, deren Ergebnisse veraltet sind
    run: RunPass  # (cur, uid, games, v1, v2) -> Stellungen/Züge; schreibt in der übergebenen Transaktion


def engineless_passes() -> tuple[EnginelessPass, ...]:
    """Die Registry in Reihenfolge der Ausführung (explizit gebaut, spät importiert wegen Zyklen)."""
    from . import endgames as eg
    from . import move_classes as mc
    from . import structure as st
    from . import tactic_facts as tf

    def classify_pending(cur: Any, uid: uuid.UUID, limit: int | None, v1: str, v2: str, n: int) -> list[str]:
        return mc.pending_games(cur, uid, limit, v1, v2, n=n) or tf.pending_games(cur, uid, limit, v1, v2, n=n)

    def classify_users(cur: Any, v1: str, v2: str) -> list[str]:
        return mc.users_pending(cur, v1, v2) + tf.users_pending(cur, v1, v2)

    return (
        EnginelessPass(
            Pass.CLASSIFY,
            "Zugklassen",
            "  Zugklassen: {games} Partien neu klassifiziert ({positions} Züge)",
            True,
            classify_pending,
            classify_users,
            lambda cur, uid, games, v1, v2: tf.classify_and_detect(cur, uid, games, v1, v2),
        ),
        EnginelessPass(
            Pass.ENDGAMES,
            "Endspiele",
            "  Endspiele: {games} Partien ausgewertet",
            False,
            lambda cur, uid, limit, v1, v2, n: eg.pending_games(cur, uid, limit, n=n),
            lambda cur, v1, v2: eg.users_pending(cur),
            lambda cur, uid, games, v1, v2: eg.compute_and_write(cur, uid, games),
        ),
        EnginelessPass(
            Pass.STRUCTURE,
            "Struktur und Entwicklung",
            "  Struktur und Entwicklung: {games} Partien",
            False,
            lambda cur, uid, limit, v1, v2, n: st.pending_games(cur, uid, limit, n=n),
            lambda cur, v1, v2: st.users_pending(cur),
            lambda cur, uid, games, v1, v2: st.compute_and_write(cur, uid, games),
        ),
    )
