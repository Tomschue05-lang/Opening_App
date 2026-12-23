"""Opening-Namen: englische Standardnamen (wie Lichess und chess.com) und ihre Familien.

Die Familie ist der Teil vor dem ersten „:“ des Buchnamens, z. B. „Caro-Kann Defense“ für
„Caro-Kann Defense: Advance Variation“. Namen wie „Danish Gambit Accepted“ gehören per Präfix dazu.
"""

from __future__ import annotations

import functools
from collections.abc import Iterable, Sequence
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "openings"


def family_of(name: str) -> str:
    """Familie eines Opening-Namens (Teil vor dem ersten „:“)."""
    return (name or "").split(":")[0].strip()


def in_family(name: str, family: str) -> bool:
    """Gehört ``name`` (Familie oder voller Name) zu ``family``? Gleich oder mit Trennzeichen dahinter."""
    if not name or not family:
        return False
    if name == family:
        return True
    return name.startswith(family) and name[len(family)] in " ,:"


def matches_any(name: str, families: set[str]) -> bool:
    return any(in_family(name, f) for f in families)


@functools.cache
def _by_moves(sig: tuple[tuple[str, int], ...]) -> dict[str, str]:
    """Zugtext („1. e4 e5 2. Nf3“) -> Name, direkt aus den TSV-Dateien und ohne Züge nachzuspielen (wenige ms)."""
    out: dict[str, str] = {}
    for path, _mtime in sig:
        for row in Path(path).read_text(encoding="utf-8").splitlines()[1:]:
            parts = row.split("\t")
            if len(parts) >= 3:
                out[parts[2].strip()] = parts[1]
    return out


def tree_names(lines: Iterable[Sequence[str]], data_dir: Path = DATA_DIR) -> dict[str, str]:
    """Namen aller Zwischenstellungen auf dem Weg zu den Openings, Schlüssel sind die SAN-Züge mit Leerzeichen.

    Für den Repertoire-Baum: „e4 e5 Nf3“ -> „King's Knight Opening“. Stellungen ohne eigenen Namen fehlen.
    """
    names = _by_moves(tuple((str(p), p.stat().st_mtime_ns) for p in sorted(data_dir.glob("*.tsv"))))
    out: dict[str, str] = {}
    for line in lines:
        text = ""
        for i, san in enumerate(line):
            text += f"{' ' if i else ''}{f'{i // 2 + 1}. ' if i % 2 == 0 else ''}{san}"
            if text in names:
                out[" ".join(line[: i + 1])] = names[text]
    return out
