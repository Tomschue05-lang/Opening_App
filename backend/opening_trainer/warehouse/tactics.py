"""Taktik-Motive (L6): reine Funktionen auf python-chess-Brettern und der besten Engine-Linie, ohne Datenbank.

**Eingabe:** eine Stellung (der Angreifer ist am Zug), die beste Linie (PV, UCI, aus ``fact_eval``) und etwas
Umfeld (gespielter Zug, Schlagzug davor). Gesucht wird in den ersten ``SCAN_PLIES`` Halbzügen der PV, also im
ersten Zug des Angreifers und im zweiten (nach einem erzwungenen Zwischenschach). Jedes Motiv ist eine eigene
Funktion mit der Regel im Docstring; Regeltabelle, Beispiele (FEN) und Grenzen: ``docs/spikes/l6-taktik.md``.

**Ertrag:** Ein Motiv zählt nur, wenn es sich in der Linie auszahlt: Matt innerhalb von ``MATE_PLIES`` Halbzügen
oder Materialgewinn ≥ ``MIN_GAIN`` (Centipawns, Bauer 100) nach ``GAIN_PLIES`` Halbzügen ab dem Motivzug, gerechnet
als Materialbilanz entlang der PV plus der besten noch offenen Schlagfolge auf dem Brett (``see``). So zählt eine
Gabel nicht, wenn der Gegner die Figur zurückgewinnt.

**Richtungen** (``KINDS``) setzt ``tactic_facts``: ``missed`` = die beste Linie vor dem eigenen Zug hatte das Motiv,
gespielt wurde etwas anderes; ``allowed`` = nach dem eigenen Zug hatte der Gegner das Motiv.
"""

from __future__ import annotations

from collections.abc import Callable, Sequence
from dataclasses import dataclass

import chess

from .engine import MATE_CP, Line

# Version der Regeln: bei jeder Änderung an Schwellen oder Erkennung hochzählen → Worker rechnet ohne Engine neu.
TACTICS_VERSION = "t2"

MOTIFS = (
    "fork",  # Gabel
    "pin",  # Fesselung (absolut und relativ)
    "skewer",  # Spieß
    "discovered",  # Abzug / Abzugsschach
    "double_check",  # Doppelschach
    "back_rank",  # Grundreihen-Matt
    "mate",  # Matt in höchstens drei Zügen
    "overload",  # Überlastung / Ablenkung
    "hanging",  # hängende Figur
    "exchange_order",  # falsche Abtauschreihenfolge / Zwischenzug
    "greek_gift",  # Läuferopfer auf h7/h2
)
KINDS = ("missed", "allowed")

VALUE = {chess.PAWN: 100, chess.KNIGHT: 300, chess.BISHOP: 300, chess.ROOK: 500, chess.QUEEN: 900, chess.KING: 0}
_ORDER = {**VALUE, chess.KING: 100_000}  # Reihenfolge im Abtausch: König schlägt zuletzt

MIN_GAIN = 200  # cp: mindestens zwei Bauern bzw. Qualität (Turm gegen Leichtfigur)
EXCHANGE_GAIN = 100  # cp: falsche Abtauschreihenfolge kostet mindestens einen Bauern
MIN_SWING = 15.0  # Prozentpunkte Gewinnchance: nur Züge werten, die mindestens so viel kosten (Review L6)
SCAN_PLIES = 3  # Motive in den ersten drei Halbzügen der PV suchen (Angreiferzüge an Index 0 und 2)
GAIN_PLIES = 4  # Materialbilanz vier Halbzüge nach dem Motivzug
MATE_PLIES = 5  # Matt in höchstens drei Zügen (fünf Halbzüge der PV)
MIN_TARGET = 300  # Ziel einer Gabel/eines Abzugs ohne Deckung: mindestens eine Leichtfigur


@dataclass(frozen=True)
class Hit:
    """Ein gefundenes Motiv. ``piece``: Figur, die das Motiv ausführt (SAN-Buchstabe, Bauer ``P``),
    ``targets``: angegriffene bzw. gewonnene Felder, ``gain_cp``: Ertrag (``MATE_CP`` bei Matt), ``at``: Index des
    Motivzugs in der PV."""

    motif: str
    piece: str
    targets: tuple[str, ...]
    gain_cp: int
    at: int


# ───────── Material und Abtausch


def material(board: chess.Board, color: chess.Color) -> int:
    """Materialbilanz in cp aus Sicht von ``color`` (ohne König)."""
    total = 0
    for pt, v in VALUE.items():
        total += v * (len(board.pieces(pt, color)) - len(board.pieces(pt, not color)))
    return total


def _captured_value(board: chess.Board, move: chess.Move) -> int:
    if board.is_en_passant(move):
        return VALUE[chess.PAWN]
    pt = board.piece_type_at(move.to_square)
    return VALUE[pt] if pt else 0


def see(board: chess.Board, move: chess.Move) -> int:
    """Static Exchange Evaluation: Materialertrag (cp) des Schlagzugs ``move`` für den Ziehenden, wenn beide Seiten
    danach auf dem Feld immer mit der billigsten Figur zurückschlagen und jederzeit aufhören dürfen.
    Röntgenangriffe zählen (Figuren werden vom Brett genommen), Fesselungen nicht. Kein Schlagzug: 0 bzw. der Wert
    einer Umwandlung."""
    b = board.copy(stack=False)
    sq = move.to_square
    mover = b.piece_at(move.from_square)
    if mover is None:
        return 0
    gains = [_captured_value(b, move)]
    if b.is_en_passant(move):
        b.remove_piece_at(sq + (-8 if mover.color == chess.WHITE else 8))
    placed = move.promotion or mover.piece_type
    if move.promotion:
        gains[0] += VALUE[move.promotion] - VALUE[chess.PAWN]
    b.remove_piece_at(move.from_square)
    b.set_piece_at(sq, chess.Piece(placed, mover.color))
    on_square = VALUE[placed]
    side = not mover.color
    while True:
        attackers = [s for s in b.attackers(side, sq)]
        if not attackers:
            break
        a = min(attackers, key=lambda s: _ORDER[b.piece_type_at(s) or chess.PAWN])
        a_type = b.piece_type_at(a) or chess.PAWN
        if a_type == chess.KING:
            b.remove_piece_at(a)
            if b.attackers(not side, sq):  # König darf nicht in einen Angriff schlagen
                break
            b.set_piece_at(a, chess.Piece(chess.KING, side))
        gains.append(on_square - gains[-1])
        b.remove_piece_at(a)
        b.set_piece_at(sq, chess.Piece(a_type, side))
        on_square = VALUE[a_type]
        side = not side
    for i in range(len(gains) - 1, 0, -1):
        gains[i - 1] = -max(-gains[i - 1], gains[i])
    return gains[0]


def best_capture(board: chess.Board) -> int:
    """Bester Abtauschertrag (``see``, nie negativ) der Seite am Zug, nur legale Schlagzüge."""
    best = 0
    for mv in board.legal_moves:
        if board.is_capture(mv):
            best = max(best, see(board, mv))
    return best


def line_gain(board: chess.Board, pv: Sequence[chess.Move], plies: int) -> int:
    """Materialgewinn (cp) des Ziehenden nach ``plies`` Halbzügen der PV, ausgeglichen um die beste noch offene
    Schlagfolge (``best_capture`` der Seite am Zug: für den Angreifer plus, für den Verteidiger minus).
    Matt in dieser Strecke: ``MATE_CP``."""
    attacker = board.turn
    start = material(board, attacker)
    b = board.copy(stack=False)
    for mv in pv[:plies]:
        if mv not in b.legal_moves:
            break
        b.push(mv)
        if b.is_checkmate():
            return MATE_CP if b.turn != attacker else -MATE_CP
    pending = best_capture(b)
    return material(b, attacker) - start + (pending if b.turn == attacker else -pending)


# ───────── Linie vorbereiten


@dataclass(frozen=True)
class Ctx:
    """Stellung und Linie für die Erkennung. ``boards[k]`` = Stellung vor ``pv[k]`` (``boards[len(pv)]`` danach);
    ``pv`` endet am ersten illegalen Zug. ``prev_capture``: Feld und Wert des Schlagzugs im Halbzug davor (für
    „Zurückschlagen ist keine hängende Figur“). ``played``: in der Partie gespielter Zug (nur ``missed``)."""

    boards: tuple[chess.Board, ...]
    pv: tuple[chess.Move, ...]
    line: Line | None = None
    prev_capture: tuple[chess.Square, int] | None = None
    played: chess.Move | None = None

    @property
    def attacker(self) -> chess.Color:
        return self.boards[0].turn

    def payoff(self, i: int) -> int | None:
        """Ertrag ab dem Motivzug ``pv[i]``: Matt innerhalb ``MATE_PLIES`` ab Linienbeginn → ``MATE_CP``, sonst
        Materialbilanz ab Linienbeginn bis ``i + GAIN_PLIES``, falls ≥ ``MIN_GAIN``; sonst ``None``."""
        if mate_ply(self) is not None:
            return MATE_CP
        g = line_gain(self.boards[0], self.pv, i + GAIN_PLIES)
        return g if g >= MIN_GAIN else None

    def captures_on(self, i: int, squares: set[chess.Square]) -> bool:
        """Schlägt der Angreifer in einem seiner nächsten beiden Züge nach ``pv[i]`` eine der Figuren, die nach
        ``pv[i]`` auf ``squares`` stehen? Zieht eine davon weg (auch schlagend), wird sie auf ihrem neuen Feld
        verfolgt."""
        where = set(squares)
        for k in range(i + 1, min(i + 5, len(self.pv))):
            mv = self.pv[k]
            if (k - i) % 2 == 1:  # Verteidiger zieht
                if mv.from_square in where:
                    where = (where - {mv.from_square}) | {mv.to_square}
            elif mv.to_square in where and self.boards[k].is_capture(mv):
                return True
        return False


def make_ctx(
    board: chess.Board,
    pv: Sequence[str],
    line: Line | None = None,
    prev_capture: tuple[chess.Square, int] | None = None,
    played: str | None = None,
) -> Ctx:
    boards = [board.copy(stack=False)]
    moves: list[chess.Move] = []
    for u in pv[: max(GAIN_PLIES + SCAN_PLIES, MATE_PLIES) + 1]:
        try:
            mv = chess.Move.from_uci(u)
        except ValueError:
            break
        b = boards[-1]
        if mv not in b.legal_moves:
            break
        nb = b.copy(stack=False)
        nb.push(mv)
        moves.append(mv)
        boards.append(nb)
    return Ctx(tuple(boards), tuple(moves), line, prev_capture, chess.Move.from_uci(played) if played else None)


def mate_ply(ctx: Ctx) -> int | None:
    """Index des Mattzugs des Angreifers in den ersten ``MATE_PLIES`` Halbzügen, sonst ``None``."""
    for k in range(min(len(ctx.pv), MATE_PLIES)):
        if k % 2 == 0 and ctx.boards[k + 1].is_checkmate():
            return k
    return None


def _sym(board: chess.Board, sq: chess.Square) -> str:
    p = board.piece_at(sq)
    return p.symbol().upper() if p else "?"


def _names(squares: Sequence[chess.Square]) -> tuple[str, ...]:
    return tuple(chess.square_name(s) for s in sorted(squares))


def _ray(board: chess.Board, sq: chess.Square, df: int, dr: int) -> list[chess.Square]:
    """Besetzte Felder von ``sq`` aus in Richtung (df, dr), höchstens die ersten zwei."""
    out: list[chess.Square] = []
    f, r = chess.square_file(sq) + df, chess.square_rank(sq) + dr
    while 0 <= f < 8 and 0 <= r < 8 and len(out) < 2:
        s = chess.square(f, r)
        if board.piece_at(s):
            out.append(s)
        f, r = f + df, r + dr
    return out


_DIAG: tuple[tuple[int, int], ...] = ((1, 1), (1, -1), (-1, 1), (-1, -1))
_LINE: tuple[tuple[int, int], ...] = ((1, 0), (-1, 0), (0, 1), (0, -1))
_DIRS: dict[chess.PieceType, tuple[tuple[int, int], ...]] = {
    chess.BISHOP: _DIAG,
    chess.ROOK: _LINE,
    chess.QUEEN: _DIAG + _LINE,
}


def _slider_rays(ctx: Ctx, i: int) -> list[tuple[chess.Square, chess.Square]]:
    """Für einen Läufer, Turm oder eine Dame, die mit ``pv[i]`` zieht: je Richtung die ersten beiden besetzten
    Felder, wenn beide gegnerische Figuren tragen."""
    a = ctx.boards[i + 1]
    to = ctx.pv[i].to_square
    pt = a.piece_type_at(to)
    if pt not in _DIRS:
        return []
    out = []
    for df, dr in _DIRS[pt]:
        ray = _ray(a, to, df, dr)
        if len(ray) == 2 and all(a.color_at(s) == (not ctx.attacker) for s in ray):
            out.append((ray[0], ray[1]))
    return out


# ───────── Motive (je eine Regel)


def fork(ctx: Ctx, i: int) -> Hit | None:
    """**Gabel:** Die gezogene Figur greift danach mindestens zwei gegnerische Figuren an, jede davon König, mehr wert
    als die Gabelfigur oder ungedeckt und mindestens eine Leichtfigur; der Angreifer schlägt in seinen nächsten beiden
    Zügen auf einem der Felder (oder setzt matt) und der Ertrag stimmt."""
    a, to = ctx.boards[i + 1], ctx.pv[i].to_square
    piece = a.piece_type_at(to)
    if piece is None:
        return None
    them = not ctx.attacker
    targets = []
    for s in a.attacks(to):
        pt = a.piece_type_at(s)
        if pt is None or a.color_at(s) != them:
            continue
        if pt == chess.KING or VALUE[pt] > VALUE[piece] or (VALUE[pt] >= MIN_TARGET and not a.attackers(them, s)):
            targets.append(s)
    if len(targets) < 2:
        return None
    if not (ctx.captures_on(i, set(targets)) or mate_ply(ctx) is not None):
        return None
    gain = ctx.payoff(i)
    return Hit("fork", _sym(a, to), _names(targets), gain, i) if gain is not None else None


def pin(ctx: Ctx, i: int) -> Hit | None:
    """**Fesselung:** (a) Die gezogene Langschrittlerin trifft auf einer Linie zuerst eine gegnerische Figur P und
    dahinter den König (absolut) oder eine wertvollere Figur (relativ), oder (b) der Zug greift eine schon absolut
    gefesselte Figur an, die mehr wert ist als die angreifende. Der Angreifer schlägt in seinen nächsten beiden Zügen P
    (bei (a) auch: die Figur dahinter) und der Ertrag stimmt."""
    a, to = ctx.boards[i + 1], ctx.pv[i].to_square
    them = not ctx.attacker
    for front, back in _slider_rays(ctx, i):
        fp, bp = a.piece_type_at(front) or chess.PAWN, a.piece_type_at(back) or chess.PAWN
        if fp != chess.KING and (bp == chess.KING or VALUE[bp] > VALUE[fp]) and ctx.captures_on(i, {front, back}):
            gain = ctx.payoff(i)
            if gain is not None:
                return Hit("pin", _sym(a, to), _names([front, back]), gain, i)
    mover = a.piece_type_at(to)
    if mover is None:
        return None
    for s in a.attacks(to):
        pt = a.piece_type_at(s)
        if (
            pt is not None
            and pt != chess.KING
            and a.color_at(s) == them
            and a.is_pinned(them, s)
            and VALUE[pt] > VALUE[mover]
            and ctx.captures_on(i, {s})
        ):
            gain = ctx.payoff(i)
            if gain is not None:
                return Hit("pin", _sym(a, to), _names([s]), gain, i)
    # (c) Bestehende absolute Fesselung wirkt: Der Zug schlägt (oder setzt matt auf) ein Feld, das die gefesselte
    # Figur nur deshalb nicht mehr decken darf, oder der Angreifer schlägt die gefesselte Figur (kein Bauer) selbst.
    b = ctx.boards[i]
    captured = to if (b.is_capture(ctx.pv[i]) or a.is_checkmate()) else None
    for s in chess.SquareSet(a.occupied_co[them]):
        pt = a.piece_type_at(s)
        if pt in (None, chess.KING) or not a.is_pinned(them, s):
            continue
        if (captured is not None and s != captured and captured in b.attacks(s)) or (
            VALUE[pt] > 100 and ctx.captures_on(i, {s})
        ):
            gain = ctx.payoff(i)
            if gain is not None:
                return Hit("pin", _sym(a, to), _names([s]), gain, i)
    return None


def skewer(ctx: Ctx, i: int) -> Hit | None:
    """**Spieß:** Die gezogene Langschrittlerin trifft auf einer Linie zuerst den König oder eine wertvollere Figur F
    und dahinter eine Figur B (mindestens Leichtfigur); F muss weichen, der Angreifer schlägt B in seinen nächsten
    beiden Zügen und der Ertrag stimmt."""
    a, to = ctx.boards[i + 1], ctx.pv[i].to_square
    for front, back in _slider_rays(ctx, i):
        fp, bp = a.piece_type_at(front) or chess.PAWN, a.piece_type_at(back) or chess.PAWN
        if bp == chess.KING or VALUE[bp] < MIN_TARGET:
            continue
        if (fp == chess.KING or VALUE[fp] > VALUE[bp]) and ctx.captures_on(i, {back}):
            gain = ctx.payoff(i)
            if gain is not None:
                return Hit("skewer", _sym(a, to), _names([front, back]), gain, i)
    return None


def _discovered_targets(ctx: Ctx, i: int) -> list[tuple[chess.Square, chess.Square]]:
    """(Langschrittler, Ziel): Angriffe anderer eigener Figuren, die erst durch das Wegziehen entstehen."""
    b, a, mv = ctx.boards[i], ctx.boards[i + 1], ctx.pv[i]
    them = not ctx.attacker
    out = []
    for pt in (chess.BISHOP, chess.ROOK, chess.QUEEN):
        for y in a.pieces(pt, ctx.attacker):
            if y == mv.to_square:
                continue
            for t in a.attacks(y) & ~b.attacks(y):
                if a.color_at(t) == them and mv.from_square in chess.SquareSet(chess.between(y, t)):
                    out.append((y, t))
    return out


def discovered(ctx: Ctx, i: int) -> Hit | None:
    """**Abzug / Abzugsschach:** Der Zug gibt die Linie einer anderen eigenen Langschrittlerin frei, die danach den
    König (Abzugsschach, kein Doppelschach) oder eine Figur angreift, die mehr wert oder ungedeckt (mindestens
    Leichtfigur) ist; bei einer Figur schlägt der Angreifer sie in seinen nächsten beiden Zügen. Ertrag muss stimmen."""
    a = ctx.boards[i + 1]
    them = not ctx.attacker
    if len(a.checkers()) >= 2:
        return None  # Doppelschach ist ein eigenes Motiv
    for y, t in _discovered_targets(ctx, i):
        tp, yp = a.piece_type_at(t) or chess.PAWN, a.piece_type_at(y) or chess.PAWN
        ok = tp == chess.KING or (
            (VALUE[tp] > VALUE[yp] or (VALUE[tp] >= MIN_TARGET and not a.attackers(them, t)))
            and ctx.captures_on(i, {t})
        )
        if ok:
            gain = ctx.payoff(i)
            if gain is not None:
                return Hit("discovered", _sym(a, y), _names([t]), gain, i)
    return None


def double_check(ctx: Ctx, i: int) -> Hit | None:
    """**Doppelschach:** Nach dem Zug geben zwei Figuren Schach; Ertrag muss stimmen."""
    a = ctx.boards[i + 1]
    checkers = list(a.checkers())
    if len(checkers) < 2:
        return None
    gain = ctx.payoff(i)
    return Hit("double_check", _sym(a, ctx.pv[i].to_square), _names(checkers), gain, i) if gain is not None else None


def mate(ctx: Ctx, i: int) -> Hit | None:
    """**Matt:** Die Linie setzt innerhalb von ``MATE_PLIES`` Halbzügen matt (nur einmal je Linie, an Index 0)."""
    if i != 0:
        return None
    k = mate_ply(ctx)
    if k is None:
        return None
    a = ctx.boards[k + 1]
    return Hit("mate", _sym(a, ctx.pv[k].to_square), _names([ctx.pv[k].to_square]), MATE_CP, 0)


def back_rank(ctx: Ctx, i: int) -> Hit | None:
    """**Grundreihen-Matt:** Die Linie setzt matt (``mate``), der Mattzug kommt von Turm oder Dame auf der Grundreihe
    des Verteidigers, sein König steht dort, und die Felder vor dem König sind von eigenen Figuren verstellt
    (mindestens ein eigener Bauer, die übrigen besetzt oder angegriffen)."""
    if i != 0:
        return None
    k = mate_ply(ctx)
    if k is None:
        return None
    a = ctx.boards[k + 1]
    them = not ctx.attacker
    to = ctx.pv[k].to_square
    king = a.king(them)
    home = 0 if them == chess.WHITE else 7
    fwd = 1 if them == chess.WHITE else -1
    if king is None or chess.square_rank(king) != home or chess.square_rank(to) != home:
        return None
    if a.piece_type_at(to) not in (chess.ROOK, chess.QUEEN):
        return None
    kf = chess.square_file(king)
    front = [chess.square(f, home + fwd) for f in range(max(0, kf - 1), min(7, kf + 1) + 1)]
    own_pawn = any(a.piece_at(s) == chess.Piece(chess.PAWN, them) for s in front)
    blocked = all(a.color_at(s) == them or a.is_attacked_by(ctx.attacker, s) for s in front)
    if not (own_pawn and blocked):
        return None
    return Hit("back_rank", _sym(a, to), (chess.square_name(king),), MATE_CP, 0)


def overload(ctx: Ctx, i: int) -> Hit | None:
    """**Überlastung / Ablenkung:** Der Zug (Schlagzug, Schach, sofort genommenes Opfer) zwingt eine
    Verteidigerfigur D zu antworten
    (``pv[i+1]`` zieht D, schlagend oder gegen das Schach); D hat vorher ein Feld t gedeckt, auf dem eine
    gegnerische Figur (mindestens Leichtfigur) steht, und nach dem Wegziehen deckt niemand mehr t. Der Angreifer
    schlägt dort im nächsten Zug (``pv[i+2]``) mit einer anderen Figur als der aus ``pv[i]`` oder setzt matt;
    Ertrag muss stimmen. D ist nie der König."""
    if i + 2 >= len(ctx.pv):
        return None
    b, a = ctx.boards[i], ctx.boards[i + 1]
    mv, reply, follow = ctx.pv[i], ctx.pv[i + 1], ctx.pv[i + 2]
    if not (b.is_capture(mv) or a.is_check() or reply.to_square == mv.to_square):  # auch stilles Opfer
        return None
    them = not ctx.attacker
    d = reply.from_square
    after_reply = ctx.boards[i + 2]
    t = follow.to_square
    if a.piece_type_at(d) == chess.KING or follow.from_square == mv.to_square:
        return None  # König als „Verteidiger“ und dieselbe Figur, die gleich weiterschlägt: Gabel, kein Ablenken
    if t == mv.to_square or t == reply.to_square or t not in a.attacks(d):
        return None
    tp = after_reply.piece_type_at(t)
    if after_reply.color_at(t) != them or tp is None or (tp != chess.KING and VALUE[tp] < MIN_TARGET):
        return None
    if after_reply.attackers(them, t) and not ctx.boards[i + 3].is_checkmate():
        return None
    gain = ctx.payoff(i)
    return Hit("overload", _sym(a, mv.to_square), _names([d, t]), gain, i) if gain is not None else None


def hanging(ctx: Ctx, i: int) -> Hit | None:
    """**Hängende Figur** (Index 0, also jetzt schon hängend): Der erste Zug der Linie schlägt eine gegnerische
    Figur (mindestens Leichtfigur), und der Abtausch auf dem Feld (``see``) bringt ≥ ``MIN_GAIN``. Schlägt der Zug
    auf dem Feld zurück, auf dem gerade geschlagen wurde, zählt nur, was über das Zurückgewinnen hinausgeht.
    Ertrag der Linie muss stimmen."""
    if i != 0:
        return None
    b, mv = ctx.boards[0], ctx.pv[0]
    pt = b.piece_type_at(mv.to_square)
    if not b.is_capture(mv) or pt is None or VALUE[pt] < MIN_TARGET:
        return None
    net = see(b, mv)
    prev = ctx.prev_capture
    if prev is not None and prev[0] == mv.to_square:
        net -= prev[1]
    if net < MIN_GAIN:
        return None
    gain = ctx.payoff(i)
    return Hit("hanging", _sym(b, mv.from_square), _names([mv.to_square]), gain, i) if gain is not None else None


def exchange_order(ctx: Ctx, i: int) -> Hit | None:
    """**Falsche Abtauschreihenfolge** (nur ``missed``, Index 0): Gespielt wurde ein Schlagzug auf Feld s, und
    (a) die beste Linie schlägt auf s mit einer anderen Figur, deren Abtausch (``see``) mindestens
    ``EXCHANGE_GAIN`` mehr bringt, oder (b) die beste Linie spielt erst einen Zwischenzug (Schach oder Schlagzug
    woanders) und schlägt danach (``pv[2]``) auf s, und ihre Materialbilanz ist mindestens ``EXCHANGE_GAIN`` besser
    als der Abtausch des gespielten Zugs."""
    played = ctx.played
    if i != 0 or played is None or not ctx.pv:
        return None
    b, best = ctx.boards[0], ctx.pv[0]
    if played == best or not b.is_capture(played):
        return None
    s = played.to_square
    mine = see(b, played)
    if best.to_square == s and b.is_capture(best) and best.from_square != played.from_square:
        diff = see(b, best) - mine
        if diff >= EXCHANGE_GAIN:
            return Hit("exchange_order", _sym(b, best.from_square), (chess.square_name(s),), diff, 0)
        return None
    zwischen = ctx.boards[1].is_check() or (b.is_capture(best) and best.to_square != s)
    if zwischen and len(ctx.pv) > 2 and ctx.pv[2].to_square == s and ctx.boards[2].is_capture(ctx.pv[2]):
        diff = line_gain(b, ctx.pv, GAIN_PLIES) - mine
        if diff >= EXCHANGE_GAIN:
            return Hit("exchange_order", _sym(b, best.from_square), (chess.square_name(s),), diff, 0)
    return None


def greek_gift(ctx: Ctx, i: int) -> Hit | None:
    """**Greek Gift** (Index 0): Läufer schlägt mit Schach auf h7 (Weiß; König g8) bzw. h2 (Schwarz; König g1);
    ein eigener Springer erreicht g5 bzw. g4 (schon im nächsten Zug möglich oder in der Linie gespielt) und die Dame
    h5 bzw. h4 (ebenso). Ertrag: die Linie steht für den Angreifer ≥ ``MIN_GAIN`` (Bewertung) oder setzt matt –
    Material zählt hier nicht, das Opfer kostet ja eine Figur."""
    if i != 0 or not ctx.pv:
        return None
    b, a, mv = ctx.boards[0], ctx.boards[1], ctx.pv[0]
    white = ctx.attacker == chess.WHITE
    h, king_sq, n_sq, q_sq = (
        (chess.H7, chess.G8, chess.G5, chess.H5) if white else (chess.H2, chess.G1, chess.G4, chess.H4)
    )
    if mv.to_square != h or b.piece_type_at(mv.from_square) != chess.BISHOP or not b.is_capture(mv):
        return None
    if not a.is_check() or b.king(not ctx.attacker) != king_sq:
        return None
    later = ctx.pv[2:6]
    knight = any(n_sq in a.attacks(s) for s in a.pieces(chess.KNIGHT, ctx.attacker)) or any(
        m.to_square == n_sq and ctx.boards[k + 2].piece_type_at(m.from_square) == chess.KNIGHT
        for k, m in enumerate(later)
    )
    queen = any(
        q_sq in a.attacks(s) or chess.square_file(s) == chess.square_file(q_sq)
        for s in a.pieces(chess.QUEEN, ctx.attacker)
    ) or any(
        m.to_square == q_sq and ctx.boards[k + 2].piece_type_at(m.from_square) == chess.QUEEN
        for k, m in enumerate(later)
    )
    if not (knight and queen):
        return None
    if mate_ply(ctx) is not None:
        gain = MATE_CP
    elif ctx.line is not None:
        gain = int((1 if white else -1) * ctx.line.white_cp())
    else:
        gain = line_gain(b, ctx.pv, GAIN_PLIES)
    if gain < MIN_GAIN:
        return None
    return Hit("greek_gift", "B", (chess.square_name(h),), min(gain, MATE_CP), 0)


DETECTORS: dict[str, Callable[[Ctx, int], Hit | None]] = {
    "greek_gift": greek_gift,
    "back_rank": back_rank,
    "mate": mate,
    "double_check": double_check,
    "discovered": discovered,
    "fork": fork,
    "skewer": skewer,
    "pin": pin,
    "overload": overload,
    "hanging": hanging,
    "exchange_order": exchange_order,
}


def detect(ctx: Ctx) -> list[Hit]:
    """Alle Motive der Linie (je Motiv höchstens ein Treffer, der früheste). Angreiferzüge an PV-Index 0 und 2."""
    hits: dict[str, Hit] = {}
    for i in range(0, min(SCAN_PLIES, len(ctx.pv)), 2):
        for name, fn in DETECTORS.items():
            if name in hits:
                continue
            h = fn(ctx, i)
            if h is not None:
                hits[name] = h
    return [hits[m] for m in MOTIFS if m in hits]
