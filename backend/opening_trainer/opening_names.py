"""Opening-Namen: englische Standardnamen (wie Lichess und chess.com) und ihre Familien.

Die Familie ist der Teil vor dem ersten „:“ des Buchnamens, z. B. „Caro-Kann Defense“ für
„Caro-Kann Defense: Advance Variation“. Namen wie „Danish Gambit Accepted“ gehören per Präfix dazu.
"""

from __future__ import annotations


def family_of(name: str) -> str:
    """Familie eines Opening-Namens (Teil vor dem ersten „:“)."""
    return (name or "").split(":")[0].strip()


def in_family(name: str, family: str) -> bool:
    """Gehört ``name`` (Familie oder voller Name) zu ``family``? Gleich oder mit Leerzeichen/Komma/Doppelpunkt dahinter."""
    if not name or not family:
        return False
    if name == family:
        return True
    return name.startswith(family) and name[len(family)] in " ,:"


def matches_any(name: str, families: set[str]) -> bool:
    return any(in_family(name, f) for f in families)
