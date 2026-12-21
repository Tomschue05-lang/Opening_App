"""Halbzüge einer Partie für ``fact_move``: FEN, Stellungs-Hash, Uhr, Material, Phase. Rein, ohne Datenbank.

- **Stellung vor dem Zug:** ``fen_before``, ``hash_before``, Material und Phase beschreiben die Stellung, in der der
  Zug gespielt wurde. So ist jede Zeile für sich vollständig (Stellung + Zug = Stellung danach, z. B. für
  Opfer-Erkennung in L5/L6). ``hash_after`` verweist zusätzlich auf die Stellung danach, auch für den letzten Zug.
- **Hash:** Polyglot-Zobrist (``chess.polyglot.zobrist_hash``), 64 Bit, ohne Zugzähler: Zugumstellungen ergeben
  denselben Hash, wie ``book.epd_of``. Schlüssel für die geteilten Bewertungen in ``fact_eval``.
- **Uhr:** ``%clk`` aus dem PGN, Restzeit nach dem Zug in Millisekunden. Verbrauchte Zeit = vorige Restzeit desselben
  Spielers (am Anfang die Grundzeit) + Inkrement − Restzeit; bei Daily (Zeit je Zug) Zeit je Zug − Restzeit.
- **Phase** (``PHASE_RULE``), angelehnt an den Lichess-„Divider“ (ohne „mixedness“): Mittelspiel ab der ersten
  Stellung mit höchstens 10 Leicht- und Schwerfiguren oder einer Grundreihe mit weniger als 4 eigenen Figuren;
  Endspiel ab der ersten Stellung mit höchstens 6 Leicht- und Schwerfiguren. Die Phase geht nie zurück.
"""

from __future__ import annotations

import io
from dataclasses import dataclass, field
from datetime import UTC, datetime

import chess
import chess.pgn
import chess.polyglot

PHASE_RULE = "divider-lite-1"
MAX_INT32 = 2**31 - 1

# chess.com-Ergebniscodes der Seite, die nicht gewonnen hat -> Abbruchart
TERMINATIONS = {
    "checkmated": "checkmate",
    "resigned": "resignation",
    "timeout": "timeout",
    "abandoned": "abandoned",
    "agreed": "agreement",
    "repetition": "repetition",
    "stalemate": "stalemate",
    "insufficient": "insufficient_material",
    "50move": "fifty_moves",
    "timevsinsufficient": "timeout_vs_insufficient",
}


def termination(white_code: str | None, black_code: str | None) -> str:
    """Abbruchart aus den chess.com-Codes beider Seiten (bei Remis gleich, sonst zählt der Verlierer)."""
    for code in (white_code, black_code):
        if code and code != "win":
            return TERMINATIONS.get(code, "other")
    return "other"


@dataclass(frozen=True)
class TimeControl:
    raw: str
    base_seconds: int | None
    increment_seconds: int | None
    per_move: bool  # Daily: '1/86400' = 1 Zug je 86400 s, beginnt bei jedem Zug neu

    def key(self, time_class: str) -> str:
        return f"{time_class}|{self.raw}"


def parse_time_control(raw: str | None) -> TimeControl:
    """'180+2' -> 180 s + 2 s; '600' -> 600 s; '1/86400' -> 86400 s je Zug; sonst unbekannt (None)."""
    raw = (raw or "").strip()
    try:
        if "/" in raw:
            moves, secs = raw.split("/", 1)
            if moves.strip() == "1":
                return TimeControl(raw, int(secs), 0, True)
        elif "+" in raw:
            base, inc = raw.split("+", 1)
            return TimeControl(raw, int(base), int(inc), False)
        elif raw.isdigit():
            return TimeControl(raw, int(raw), 0, False)
    except ValueError:
        pass
    return TimeControl(raw, None, None, False)


def material(board: chess.Board) -> tuple[int, int]:
    """Material (Bauer 1, Springer/Läufer 3, Turm 5, Dame 9) von Weiß und Schwarz."""
    out = []
    for side in board.occupied_co[chess.WHITE], board.occupied_co[chess.BLACK]:
        out.append(
            (board.pawns & side).bit_count()
            + 3 * ((board.knights | board.bishops) & side).bit_count()
            + 5 * (board.rooks & side).bit_count()
            + 9 * (board.queens & side).bit_count()
        )
    return out[0], out[1]


def phase_of(board: chess.Board, previous: str = "opening") -> str:
    """Phase der Stellung nach ``PHASE_RULE``; ``previous`` ist die Phase der Stellung davor (geht nie zurück)."""
    if previous == "endgame":
        return previous
    pieces = (board.knights | board.bishops | board.rooks | board.queens).bit_count()
    if pieces <= 6:
        return "endgame"
    if previous == "middlegame":
        return previous
    sparse = (board.occupied_co[chess.WHITE] & chess.BB_RANK_1).bit_count() < 4 or (
        board.occupied_co[chess.BLACK] & chess.BB_RANK_8
    ).bit_count() < 4
    return "middlegame" if pieces <= 10 or sparse else "opening"


@dataclass
class Replay:
    # Je Halbzug: (ply, color, san, uci, fen_before, hash_before, hash_after, clock_ms, time_spent_ms,
    #              material_w, material_b, phase) in der Spaltenreihenfolge von MOVE_COLUMNS ab ``ply``
    moves: list[tuple] = field(default_factory=list)
    final_fen: str = ""
    start_time: datetime | None = None
    clocks: bool = False  # mindestens ein Zug mit %clk


MOVE_COLUMNS = (
    "ply",
    "color",
    "san",
    "uci",
    "fen_before",
    "hash_before",
    "hash_after",
    "clock_ms",
    "time_spent_ms",
    "material_w",
    "material_b",
    "phase",
)


def _utc_start(headers: chess.pgn.Headers) -> datetime | None:
    date, time = headers.get("UTCDate", ""), headers.get("UTCTime", "")
    try:
        return datetime.strptime(f"{date} {time}", "%Y.%m.%d %H:%M:%S").replace(tzinfo=UTC)
    except ValueError:
        return None


def replay(pgn: str, sans: list[str], tc: TimeControl) -> Replay:
    """Spielt die Partie nach und liefert die Halbzüge.

    ``sans`` sind die Züge aus ``chesscom.parse_game`` (dieselbe Schreibweise wie in der App). Das PGN wird nur für
    Uhrzeiten und den Partiebeginn gelesen; passt es nicht zu ``sans``, gibt es die Züge ohne Uhr.
    """
    out = Replay()
    clocks: list[float | None] = [None] * len(sans)
    moves: list[chess.Move] | None = None
    try:
        game = chess.pgn.read_game(io.StringIO(pgn))
    except Exception:  # noqa: BLE001 (kaputtes PGN: Züge ohne Uhr)
        game = None
    if game is not None:
        out.start_time = _utc_start(game.headers)
        nodes = list(game.mainline())
        if len(nodes) == len(sans):
            moves = [n.move for n in nodes]
            clocks = [n.clock() for n in nodes]

    board = chess.Board()
    base_ms = tc.base_seconds * 1000 if tc.base_seconds is not None else None
    inc_ms = (tc.increment_seconds or 0) * 1000
    last: dict[bool, int | None] = {chess.WHITE: base_ms, chess.BLACK: base_ms}
    h_before = chess.polyglot.zobrist_hash(board)
    phase = "opening"
    for ply, san in enumerate(sans):
        move = moves[ply] if moves is not None else board.parse_san(san)
        color = board.turn
        fen = board.fen()
        mw, mb = material(board)
        phase = phase_of(board, phase)
        board.push(move)
        h_after = chess.polyglot.zobrist_hash(board)

        clock_ms = spent_ms = None
        clk = clocks[ply]
        if clk is not None and 0 <= clk * 1000 <= MAX_INT32:
            clock_ms = round(clk * 1000)
            out.clocks = True
            prev = base_ms if tc.per_move else last[color]
            if prev is not None:
                spent_ms = max(0, min(MAX_INT32, prev + (0 if tc.per_move else inc_ms) - clock_ms))
        last[color] = clock_ms

        out.moves.append(
            (
                ply,
                "w" if color == chess.WHITE else "b",
                san,
                move.uci(),
                fen,
                h_before,
                h_after,
                clock_ms,
                spent_ms,
                mw,
                mb,
                phase,
            )
        )
        h_before = h_after
    out.final_fen = board.fen()
    return out
