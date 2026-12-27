"""Zugklassen (L5): reine Funktionen auf der Gewinnchance, ohne Datenbank und ohne Engine.

Gewinnchance (0–100, Sicht des Ziehenden) wie überall in der App: ``accuracy.win_percent`` aus Centipawns,
Matt = ±10000 (``engine.Line.white_cp``). „Verlust“ = Gewinnchance vor dem Zug (bester Zug) minus nach dem Zug,
in Prozentpunkten, nie negativ. Begründung und Quellen je Schwelle: ``docs/spikes/l5-zugklassen.md``.

**Regeln, in dieser Reihenfolge (erste passende gewinnt):**

==============  ==========================================================================================
Klasse          Regel
==============  ==========================================================================================
``book``        Halbzug liegt vor ``book_exit_ply`` (bzw. vor ``rep_exit_ply``); ohne Bewertung
(keine)         Bewertung vorher oder nachher fehlt → nicht klassifiziert (keine Zeile)
``missed``      Verlust ≥ ``INACCURACY``, danach weder gewonnen noch verloren (``LOSING`` ≤ nachher < ``WINNING``),
                vorher gewonnen (≥ ``WINNING``) oder der Gegner hatte gerade ≥ ``MISTAKE`` verschenkt
``blunder``     Verlust ≥ ``BLUNDER``
``mistake``     Verlust ≥ ``MISTAKE``
``inaccuracy``  Verlust ≥ ``INACCURACY``
``brilliant``   Opfer (``analysis.is_sacrifice``: Bilanz −2 nach 2 Halbzügen), Verlust ≤ ``EXCELLENT``,
                danach ≥ ``BRILLIANT_MIN_AFTER``, vorher < ``BRILLIANT_MAX_BEFORE`` (nicht schon völlig gewonnen)
``critical``    wie ``only_move`` und danach ≥ ``WINNING``: der einzige Zug, der den Vorteil sichert/entscheidet
``only_move``   bester Zug, zweitbeste Linie ≥ ``ONLY_MOVE_GAP`` schlechter; nicht erzwungen (≥ 2 legale Züge),
                kein Zurückschlagen auf dem Feld des letzten Schlagzugs
``best``        gespielter Zug = beste Linie (oder eine Linie höchstens ``BEST_TIE`` schlechter)
``excellent``   Verlust < ``EXCELLENT``
``good``        Verlust < ``INACCURACY``
==============  ==========================================================================================

**Welche Bewertung:** vor dem Zug die genaueste vorhandene Suche (Durchgang 2, Tiefe 18 MultiPV 3, nur kritische
Stellungen), sonst Durchgang 1 (Tiefe 12 MultiPV 2). Steht der gespielte Zug in diesen Linien, ist ``win_after`` der
Wert seiner Linie (gleiche Suche, kein Tiefenmix), sonst die Bewertung der Stellung danach.
"""

from __future__ import annotations

from collections.abc import Callable, Sequence
from dataclasses import dataclass

import chess

from ..accuracy import win_percent
from .analysis import ONLY_MOVE_GAP, MoveRow, is_sacrifice
from .engine import Line

# Version der Regeln: bei jeder Änderung an Schwellen oder Reihenfolge hochzählen → Worker rechnet neu.
CLASSIFY_VERSION = "c2"  # c2: Schwellen wie chess.com 5/10/20 (L5b, Entscheidung Tom 21.12.2026)

CLASSES = (
    "book",
    "brilliant",
    "critical",
    "only_move",
    "best",
    "excellent",
    "good",
    "inaccuracy",
    "mistake",
    "blunder",
    "missed",
)

BAD = ("mistake", "blunder", "missed")  # daraus lernt man: Nachspielen und Insights „Fehler“

# Schwellen in Prozentpunkten Gewinnchance (0–100). Begründung: docs/spikes/l5-zugklassen.md
BEST_TIE = 0.5  # gleichwertige Linie zählt als bester Zug
EXCELLENT = 2.0  # wie I9 (kindFromLoss: unter 2 noch „bester“)
INACCURACY = 5.0  # wie chess.com (Expected Points 0,05) und I9; Entscheidung Tom 21.12.2026 (L5b)
MISTAKE = 10.0
BLUNDER = 20.0
WINNING = 75.0  # „gewonnen“ wie L7 (≥ 75 %)
LOSING = 25.0  # „verloren“ wie L7 (≤ 25 %)
BRILLIANT_MIN_AFTER = 50.0  # nach dem Opfer mindestens ausgeglichen
BRILLIANT_MAX_BEFORE = 95.0  # schon völlig gewonnen: kein Brillant
# ONLY_MOVE_GAP (10) und SAC_DROP (2) kommen aus analysis.py: dieselben Regeln wählen in L4 die kritischen Stellungen.


@dataclass(frozen=True)
class MoveInput:
    """Alles, was die Klasse eines Halbzugs braucht."""

    ply: int
    color: str  # wer zieht: 'w' | 'b'
    uci: str
    fen_before: str
    lines_before: Sequence[Line] | None  # MultiPV-Linien vor dem Zug (genaueste Suche), Sicht von Weiß
    lines_after: Sequence[Line] | None  # Bewertung der Stellung danach (Linie 1 genügt)
    in_book: bool = False
    sacrifice: bool = False
    opp_gift: float | None = None  # Verlust des Gegners im Halbzug davor (Prozentpunkte, seine Sicht)
    recapture: bool = False  # schlägt auf dem Feld, auf dem der Gegner gerade geschlagen hat


@dataclass(frozen=True)
class MoveClass:
    ply: int
    cls: str
    win_before: float | None
    win_after: float | None
    best_move: str | None

    @property
    def loss(self) -> float | None:
        if self.win_before is None or self.win_after is None:
            return None
        return max(0.0, self.win_before - self.win_after)


def _win(line: Line, sign: int) -> float:
    return win_percent(sign * line.white_cp())


def classify_move(m: MoveInput) -> MoveClass | None:
    """Klasse eines Halbzugs nach den Regeln oben; ``None`` ohne Bewertung (außer Buchzügen)."""
    lines = sorted(m.lines_before or (), key=lambda line: line.multipv)
    best_move = lines[0].best_move if lines else None
    if m.in_book:
        return MoveClass(m.ply, "book", None, None, best_move)
    if not lines or not m.lines_after:
        return None
    sign = 1 if m.color == "w" else -1
    wb = _win(lines[0], sign)
    own = next((line for line in lines if line.best_move == m.uci), None)
    wa = _win(own, sign) if own is not None else win_percent(sign * m.lines_after[0].white_cp())
    loss = max(0.0, wb - wa)

    def out(cls: str) -> MoveClass:
        return MoveClass(m.ply, cls, wb, wa, best_move)

    if loss >= INACCURACY:
        if LOSING <= wa < WINNING and (wb >= WINNING or (m.opp_gift or 0.0) >= MISTAKE):
            return out("missed")
        return out("blunder" if loss >= BLUNDER else "mistake" if loss >= MISTAKE else "inaccuracy")
    if m.sacrifice and loss <= EXCELLENT and wa >= BRILLIANT_MIN_AFTER and wb < BRILLIANT_MAX_BEFORE:
        return out("brilliant")
    is_best = own is not None and (own is lines[0] or wb - wa <= BEST_TIE)
    if is_best and own is lines[0] and len(lines) >= 2 and not m.recapture and _legal_moves(m.fen_before) >= 2:
        gap = wb - _win(lines[1], sign)
        if gap >= ONLY_MOVE_GAP:
            return out("critical" if wa >= WINNING else "only_move")
    if is_best:
        return out("best")
    return out("excellent" if loss < EXCELLENT else "good")


def _legal_moves(fen: str) -> int:
    return chess.Board(fen).legal_moves.count()


# ───────── Ganze Partie


@dataclass(frozen=True)
class GameMove:
    """Ein Halbzug aus ``fact_move`` (Material vor dem Zug)."""

    row: MoveRow
    uci: str
    fen_before: str


def in_book(ply: int, book_exit_ply: int | None, rep_exit_ply: int | None, plies: int) -> bool:
    """Buchzug: vor dem ersten Halbzug außerhalb des Buchs (``None`` = ganze Partie im Buch) oder noch im eigenen
    Repertoire (``rep_exit_ply``, falls bekannt)."""
    book_end = plies if book_exit_ply is None else book_exit_ply
    return ply < book_end or (rep_exit_ply is not None and ply < rep_exit_ply)


def classify_game(
    moves: Sequence[GameMove],
    lines_for: Callable[[int], Sequence[Line] | None],
    book_exit_ply: int | None,
    rep_exit_ply: int | None,
) -> list[MoveClass]:
    """Klassen aller Halbzüge einer Partie (in Zugreihenfolge). ``lines_for(hash)`` liefert die genaueste
    vorhandene Bewertung einer Stellung. Halbzüge ohne Bewertung fehlen im Ergebnis."""
    by_ply = {g.row.ply: g for g in moves}
    out: list[MoveClass] = []
    prev: MoveClass | None = None
    prev_move: GameMove | None = None
    for g in moves:
        m = g.row
        recapture = False
        if prev_move is not None and prev_move.row.ply == m.ply - 1:
            board = chess.Board(g.fen_before)
            mv = chess.Move.from_uci(g.uci)
            last_to = chess.Move.from_uci(prev_move.uci).to_square
            took = chess.Board(prev_move.fen_before).is_capture(chess.Move.from_uci(prev_move.uci))
            recapture = took and board.is_capture(mv) and mv.to_square == last_to
        later = by_ply.get(m.ply + 2)
        gift = prev.loss if prev is not None and prev.ply == m.ply - 1 and prev.cls != "book" else None
        res = classify_move(
            MoveInput(
                ply=m.ply,
                color=m.color,
                uci=g.uci,
                fen_before=g.fen_before,
                lines_before=lines_for(m.hash_before),
                lines_after=lines_for(m.hash_after),
                in_book=in_book(m.ply, book_exit_ply, rep_exit_ply, len(moves)),
                sacrifice=is_sacrifice(m, later.row if later else None),
                opp_gift=gift,
                recapture=recapture,
            )
        )
        if res is not None:
            out.append(res)
        prev, prev_move = res, g
    return out
