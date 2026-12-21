"""KI-Chat zur Stellung (Task F1): lokal mit Qwen über Ollama oder mit Claude über die Anthropic-API.

Grundsatz: **Das Sprachmodell rechnet nicht.** Bewertung und beste Züge kommen von Stockfish (läuft im
Browser, das Frontend schickt die Ergebnisse mit). Material, Angriffe, Fesselungen, Mattdrohungen und die
Bauernstruktur berechnet dieses Modul mit python-chess. Das Modell formuliert nur und soll nur Züge nennen,
die in diesem Kontext stehen. Alles in deutscher Notation (K D T L S, 0-0). Beide Anbieter bekommen denselben
Systemprompt mit denselben Fakten (``build_messages``).

Nichts verraten: Solange der Lernende eine Linie selbst spielt (Training, Phase ``play``), bekommt das Modell
keine Züge für die Seite des Lernenden (weder Stockfish noch Drohungen) und die Anweisung, keine zu nennen.

Umgebungsvariablen:

- ``TRAINER_LLM_MODEL``: Ollama-Modell, Standard ``qwen3.5:9b`` (z. B. ``qwen3:8b``, für schwächere Rechner
  ``qwen3.5:4b``)
- ``OLLAMA_HOST``: Adresse von Ollama, Standard ``http://127.0.0.1:11434``
- ``TRAINER_CLAUDE_MODEL``: Claude-Modell, Standard ``claude-opus-5-5``
- ``TRAINER_CLAUDE_EFFORT``: Denktiefe von Claude (``low`` … ``max``), Standard ``medium``
- Anmeldung bei Claude wie beim Anthropic-SDK üblich: ``ant auth login`` oder ``ANTHROPIC_API_KEY``. Der
  Schlüssel bleibt im Backend; er wird weder ans Frontend gegeben noch geloggt.
"""

from __future__ import annotations

import contextlib
import json
import os
import re
import shutil
import time
from collections.abc import AsyncIterator, Callable
from typing import Any, Literal
from urllib.parse import urlsplit

import chess
import httpx
from pydantic import BaseModel, Field, field_validator

Provider = Literal["ollama", "claude"]

DEFAULT_MODEL = "qwen3.5:9b"
MODEL_ENV = "TRAINER_LLM_MODEL"
HOST_ENV = "OLLAMA_HOST"
DEFAULT_HOST = "http://127.0.0.1:11434"
NUM_CTX = 8192
KEEP_ALIVE = "15m"
#: Eher nüchtern (wenig Temperatur), damit das Modell bei den Fakten bleibt.
OPTIONS = {"num_ctx": NUM_CTX, "temperature": 0.4, "top_p": 0.8, "top_k": 20}

CLAUDE_MODEL = "claude-opus-5-5"
CLAUDE_MODEL_ENV = "TRAINER_CLAUDE_MODEL"
CLAUDE_EFFORT_ENV = "TRAINER_CLAUDE_EFFORT"
CLAUDE_MAX_TOKENS = 2000  # Kostenbremse (G5/S2)

MAX_HISTORY = 10  # Nachrichten im Verlauf, die mitgeschickt werden
MAX_HISTORY_CHARS = 12000

#: Für Tests: eigener httpx-Transport (z. B. ``httpx.MockTransport``) statt einer echten Verbindung zu Ollama.
TRANSPORT: httpx.AsyncBaseTransport | None = None


# --------------------------------------------------------------------------- Anfrage

#: Gleichzeitige Chat-Anfragen (O3): jede belegt ein Modell bzw. kostet Token; bei voll gibt es 429.
MAX_CONCURRENT_CHATS = 2
_active_chats = 0


def try_acquire_chat() -> bool:
    global _active_chats
    if _active_chats >= MAX_CONCURRENT_CHATS:
        return False
    _active_chats += 1
    return True


def release_chat() -> None:
    global _active_chats
    _active_chats = max(0, _active_chats - 1)


async def with_slot(it: AsyncIterator[bytes]) -> AsyncIterator[bytes]:
    """Reicht den Strom durch und gibt den Chat-Platz am Ende (auch bei Abbruch) wieder frei."""
    try:
        async for chunk in it:
            yield chunk
    finally:
        release_chat()


def _short(items: list[str], n: int) -> list[str]:
    """Jeder Listeneintrag höchstens ``n`` Zeichen (``max_length`` der Liste gilt nur für die Länge)."""
    if any(len(x) > n for x in items):
        raise ValueError(f"Eintrag länger als {n} Zeichen")
    return items


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=6000)
    #: Stellung, auf die sich eine Frage bezieht („Stellung nach 7…Lg4“)
    label: str = Field("", max_length=80)


class EngineLine(BaseModel):
    cp: int | None = None  # Centipawns aus Sicht von Weiß
    mate: int | None = None  # Matt in n Zügen, positiv: Weiß setzt matt
    pv: list[str] = Field(default_factory=list, max_length=40)  # UCI (je Zug höchstens 5 Zeichen)

    @field_validator("pv")
    @classmethod
    def _pv_len(cls, v: list[str]) -> list[str]:
        return _short(v, 5)


class EngineInfo(BaseModel):
    depth: int = 0
    lines: list[EngineLine] = Field(default_factory=list, max_length=5)
    #: Nullzug-Suche: was der Gegner der Seite am Zug spielen würde, wenn sie passen müsste
    threat: EngineLine | None = None


class Summary(BaseModel):
    why: str = Field("", max_length=2000)
    my_ideas: list[str] = Field(default_factory=list, max_length=10)  # je Eintrag höchstens 500 Zeichen
    opponent_ideas: list[str] = Field(default_factory=list, max_length=10)
    continuation: str = Field("", max_length=2000)

    @field_validator("my_ideas", "opponent_ideas")
    @classmethod
    def _ideas_len(cls, v: list[str]) -> list[str]:
        return _short(v, 500)


class ChatContext(BaseModel):
    fen: str = Field(max_length=120)
    side: Literal["w", "b"] = "w"  # Seite des Lernenden
    moves: list[str] = Field(default_factory=list, max_length=600)  # SAN ab Grundstellung bis zur Stellung
    label: str = Field("", max_length=80)
    mode: Literal["train", "watch", "analysis"] = "train"
    phase: Literal["play", "done"] = "play"
    mixed: bool = False
    off_line: bool = False  # Stellung gehört nicht (mehr) zur gelernten Linie
    opening: str = Field("", max_length=200)
    variation: str = Field("", max_length=300)
    intro: str = Field("", max_length=2000)
    summary: Summary | None = None
    comment: str = Field("", max_length=4000)  # Kommentar zum letzten Zug
    engine: EngineInfo | None = None

    @field_validator("moves")
    @classmethod
    def _moves_len(cls, v: list[str]) -> list[str]:
        return _short(v, 12)  # SAN, längster Zug etwa „exd8=Q+“


def spoiler_free(ctx: ChatContext) -> bool:
    """Training, Linie läuft noch: keine Züge für den Lernenden verraten."""
    return ctx.mode == "train" and ctx.phase == "play"


# --------------------------------------------------------------------------- Notation

VALUE = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}
LETTER = {chess.PAWN: "", chess.KNIGHT: "S", chess.BISHOP: "L", chess.ROOK: "T", chess.QUEEN: "D", chess.KING: "K"}
NAME = {
    chess.PAWN: ("Bauern", "einen Bauern"),
    chess.KNIGHT: ("Springer", "einen Springer"),
    chess.BISHOP: ("Läufer", "einen Läufer"),
    chess.ROOK: ("Türme", "einen Turm"),
    chess.QUEEN: ("Damen", "eine Dame"),
}
COLOR_NAME = {chess.WHITE: "Weiß", chess.BLACK: "Schwarz"}
_DE = str.maketrans({"N": "S", "B": "L", "R": "T", "Q": "D"})


def de(san: str) -> str:
    """Englische SAN in deutsche Notation: N→S, B→L, R→T, Q→D, O-O→0-0."""
    return san.replace("O-O-O", "0-0-0").replace("O-O", "0-0").translate(_DE)


def line_text(board: chess.Board, moves: list[chess.Move]) -> str:
    """Züge ab einer Stellung mit Zugnummern: „9.h3 Lxf3 10.Dxf3“ bzw. „9...Lxf3 10.Dxf3“."""
    b = board.copy(stack=False)
    parts = []
    for i, m in enumerate(moves):
        san = de(b.san(m))
        if b.turn == chess.WHITE:
            parts.append(f"{b.fullmove_number}.{san}")
        else:
            parts.append(f"{b.fullmove_number}...{san}" if i == 0 else san)
        b.push(m)
    return " ".join(parts)


def parse_pv(board: chess.Board, pv: list[str], limit: int = 8) -> list[chess.Move]:
    """UCI-Züge ab einer Stellung, bis zum ersten ungültigen Zug."""
    b = board.copy(stack=False)
    out: list[chess.Move] = []
    for u in pv[:limit]:
        try:
            m = chess.Move.from_uci(u)
        except ValueError:
            break
        if m not in b.legal_moves:
            break
        out.append(m)
        b.push(m)
    return out


def replay(moves: list[str], fen: str) -> list[chess.Move] | None:
    """Die Züge ab der Grundstellung, wenn sie genau zur Stellung führen, sonst None."""
    b = chess.Board()
    out: list[chess.Move] = []
    for san in moves:
        try:
            m = b.parse_san(san)
        except ValueError:
            return None
        out.append(m)
        b.push(m)
    target = chess.Board(fen)
    if b.board_fen() != target.board_fen() or b.turn != target.turn:
        return None
    return out


def score_num(cp: int | None, mate: int | None) -> int | None:
    if mate is not None:
        return 10000 - mate if mate > 0 else -10000 - mate
    return cp


def _num(cp: int) -> str:
    sign = "+" if cp > 0 else "−" if cp < 0 else ""
    return f"{sign}{abs(cp) / 100:.2f}".replace(".", ",")


def _pawns(cp: int) -> str:
    return f"{abs(cp) / 100:.1f}".replace(".", ",").removesuffix(",0")


def eval_words(cp: int | None, mate: int | None) -> str:
    """Bewertung aus Sicht von Weiß in Worten, mit der Zahl in Klammern."""
    if mate is not None:
        if mate == 0:
            return "Matt auf dem Brett"
        who = "Weiß" if mate > 0 else "Schwarz"
        n = abs(mate)
        return f"{who} setzt in {n} {'Zug' if n == 1 else 'Zügen'} matt"
    if cp is None:
        return "unbekannt"
    who = "Weiß" if cp > 0 else "Schwarz"
    a = abs(cp)
    if a < 30:
        text = "ausgeglichen"
    elif a < 70:
        text = f"{who} steht etwas besser, etwa ein halber Bauer"
    elif a < 130:
        text = f"{who} steht besser, etwa ein Bauer"
    elif a < 300:
        text = f"{who} steht deutlich besser, etwa {_pawns(cp)} Bauern"
    elif a < 800:
        text = f"{who} steht klar auf Gewinn, etwa {_pawns(cp)} Bauern"
    else:
        text = f"{who} steht auf Gewinn"
    return f"{text} ({_num(cp)} aus Sicht von Weiß)"


# --------------------------------------------------------------------------- Fakten mit python-chess

_START = {
    chess.KNIGHT: {chess.B1, chess.G1},
    chess.BISHOP: {chess.C1, chess.F1},
    chess.ROOK: {chess.A1, chess.H1},
    chess.QUEEN: {chess.D1},
}
_MINOR_HOME = {chess.B1: chess.KNIGHT, chess.G1: chess.KNIGHT, chess.C1: chess.BISHOP, chess.F1: chess.BISHOP}
_DIAG = [(1, 1), (1, -1), (-1, 1), (-1, -1)]
_ORTHO = [(1, 0), (-1, 0), (0, 1), (0, -1)]


def _home(sq: int, color: chess.Color) -> int:
    return sq if color == chess.WHITE else chess.square_mirror(sq)


def _value(board: chess.Board, sq: int) -> int:
    """Materialwert der Figur auf ``sq`` (die Felder, die hier geprüft werden, sind immer besetzt)."""
    pt = board.piece_type_at(sq)
    return VALUE[pt] if pt is not None else 0


def piece_name(board: chess.Board, sq: int) -> str:
    """„Sf3“ für Figuren, „Bauer e4“ für Bauern."""
    p = board.piece_at(sq)
    name = chess.square_name(sq)
    if p is None:
        return name
    return f"Bauer {name}" if p.piece_type == chess.PAWN else f"{LETTER[p.piece_type]}{name}"


def piece_list(board: chess.Board, color: chess.Color) -> str:
    pieces = [
        f"{LETTER[pt]}{chess.square_name(s)}"
        for pt in (chess.KING, chess.QUEEN, chess.ROOK, chess.BISHOP, chess.KNIGHT)
        for s in sorted(board.pieces(pt, color))
    ]
    pawns = sorted(board.pieces(chess.PAWN, color), key=lambda s: (chess.square_file(s), chess.square_rank(s)))
    return f"{', '.join(pieces)}; Bauern: {', '.join(chess.square_name(s) for s in pawns) or 'keine'}"


def material(board: chess.Board) -> str:
    diffs = []
    for pt in (chess.QUEEN, chess.ROOK, chess.BISHOP, chess.KNIGHT, chess.PAWN):
        d = len(board.pieces(pt, chess.WHITE)) - len(board.pieces(pt, chess.BLACK))
        if d:
            many, one = NAME[pt]
            diffs.append(f"{'Weiß' if d > 0 else 'Schwarz'} hat {one if abs(d) == 1 else f'{abs(d)} {many}'} mehr")
    total = sum(VALUE[pt] * (len(board.pieces(pt, chess.WHITE)) - len(board.pieces(pt, chess.BLACK))) for pt in VALUE)
    if not diffs:
        text = "ausgeglichen (gleiche Figuren und Bauern)"
    else:
        if total == 0:
            bal = "insgesamt ausgeglichen"
        else:
            n = abs(total)
            bal = f"insgesamt {'Weiß' if total > 0 else 'Schwarz'} {n} Bauerneinheit{'' if n == 1 else 'en'} vorn"
        text = f"{'; '.join(diffs)} ({bal})"
    pair = [
        c
        for c in chess.COLORS
        if len(board.pieces(chess.BISHOP, c)) >= 2 and len(board.pieces(chess.BISHOP, not c)) < 2
    ]
    if pair:
        text += f". {COLOR_NAME[pair[0]]} hat das Läuferpaar"
    return text


def king_info(board: chess.Board, color: chess.Color) -> str:
    k = board.king(color)
    if k is None:
        return "kein König"
    rights = []
    if board.has_kingside_castling_rights(color):
        rights.append("0-0")
    if board.has_queenside_castling_rights(color):
        rights.append("0-0-0")

    def rook(s: int) -> bool:
        h = _home(s, color)
        return board.piece_type_at(h) == chess.ROOK and board.color_at(h) == color

    text = f"König auf {chess.square_name(k)}"
    if rights:
        text += f", Rochade noch möglich ({' und '.join(rights)})"
    elif k in (_home(chess.G1, color), _home(chess.H1, color)) and (rook(chess.F1) or rook(chess.E1)):
        text += " (kurz rochiert)"
    elif k in (_home(chess.C1, color), _home(chess.B1, color)) and (rook(chess.D1) or rook(chess.E1)):
        text += " (lang rochiert)"
    else:
        text += ", keine Rochade mehr möglich"
    return text


def development(board: chess.Board, color: chess.Color) -> str:
    home = [
        f"{LETTER[pt]}{chess.square_name(_home(s, color))}"
        for s, pt in _MINOR_HOME.items()
        if board.piece_type_at(_home(s, color)) == pt and board.color_at(_home(s, color)) == color
    ]
    return "alle Leichtfiguren entwickelt" if not home else f"noch auf dem Ausgangsfeld: {', '.join(home)}"


def attacked(board: chess.Board, color: chess.Color) -> list[str]:
    """Figuren von ``color``, die ungedeckt oder von einer schwächeren Figur angegriffen sind."""
    out = []
    for sq in chess.SquareSet(board.occupied_co[color]):
        pt = board.piece_type_at(sq)
        if pt is None or pt == chess.KING:
            continue
        defenders = board.attackers(color, sq)
        att = [a for a in board.attackers(not color, sq) if not (board.piece_type_at(a) == chess.KING and defenders)]
        if not att:
            continue
        low = min(_value(board, a) or 100 for a in att)
        if not defenders:
            tag = "ungedeckt"
        elif low < VALUE[pt]:
            tag = "von einer schwächeren Figur angegriffen"
        else:
            continue
        names = ", ".join(piece_name(board, a) for a in sorted(att))
        out.append(
            f"{COLOR_NAME[color]}: {piece_name(board, sq)} wird von {COLOR_NAME[not color]} ({names}) "
            f"angegriffen, {tag}"
        )
    return out


def loose(board: chess.Board, color: chess.Color) -> list[str]:
    """Figuren außerhalb ihres Ausgangsfelds ohne Deckung, die (noch) nicht angegriffen sind."""
    out = []
    for pt in (chess.QUEEN, chess.ROOK, chess.BISHOP, chess.KNIGHT):
        start = {_home(s, color) for s in _START[pt]}
        for sq in board.pieces(pt, color):
            if sq not in start and not board.attackers(color, sq) and not board.attackers(not color, sq):
                out.append(piece_name(board, sq))
    return out


def pins(board: chess.Board, color: chess.Color) -> list[str]:
    """Gefesselte Figuren von ``color``: an den König oder an eine wertvollere Figur."""
    out = []
    for sq in chess.SquareSet(board.occupied_co[not color]):
        pt = board.piece_type_at(sq)
        if pt not in (chess.BISHOP, chess.ROOK, chess.QUEEN):
            continue
        dirs = _DIAG if pt == chess.BISHOP else _ORTHO if pt == chess.ROOK else _DIAG + _ORTHO
        for df, dr in dirs:
            f, r = chess.square_file(sq) + df, chess.square_rank(sq) + dr
            first = None
            while 0 <= f < 8 and 0 <= r < 8:
                s = chess.square(f, r)
                p = board.piece_at(s)
                if p:
                    if first is None:
                        if p.color != color or p.piece_type == chess.KING:
                            break
                        first = s
                    else:
                        if p.color == color and (
                            p.piece_type == chess.KING or VALUE[p.piece_type] > _value(board, first)
                        ):
                            target = "den König" if p.piece_type == chess.KING else piece_name(board, s)
                            out.append(
                                f"{COLOR_NAME[color]}: {piece_name(board, first)} ist durch {piece_name(board, sq)} "
                                f"({COLOR_NAME[not color]}) an {target} gefesselt"
                            )
                        break
                f, r = f + df, r + dr
    return out


def mate_threats(board: chess.Board) -> list[str]:
    """Matt in einem Zug für die Seite, die nicht am Zug ist (als ob die Seite am Zug passen müsste)."""
    if board.is_check() or board.is_game_over():
        return []
    b = board.copy(stack=False)
    b.push(chess.Move.null())
    out = []
    for m in list(b.legal_moves):
        san = line_text(b, [m])
        b.push(m)
        if b.is_checkmate():
            out.append(san)
        b.pop()
    return out[:3]


def _passed(board: chess.Board, sq: int, color: chess.Color) -> bool:
    f, r = chess.square_file(sq), chess.square_rank(sq)
    for e in board.pieces(chess.PAWN, not color):
        ef, er = chess.square_file(e), chess.square_rank(e)
        if abs(ef - f) <= 1 and (er > r if color == chess.WHITE else er < r):
            return False
    return True


def pawn_structure(board: chess.Board) -> list[str]:
    out = []
    files = "abcdefgh"
    for color in (chess.WHITE, chess.BLACK):
        pawns = sorted(board.pieces(chess.PAWN, color))
        pf = [chess.square_file(s) for s in pawns]
        doubled = sorted({files[f] for f in pf if pf.count(f) > 1})
        isolated = [chess.square_name(s) for s in pawns if not any(abs(chess.square_file(s) - o) == 1 for o in pf)]
        passed = [chess.square_name(s) for s in pawns if _passed(board, s, color)]
        parts = []
        if doubled:
            parts.append(f"Doppelbauern auf der {', '.join(doubled)}-Linie")
        if isolated:
            parts.append(f"isolierte Bauern {', '.join(isolated)}")
        if passed:
            parts.append(f"Freibauern {', '.join(passed)}")
        out.append(f"{COLOR_NAME[color]}: {'; '.join(parts) if parts else 'keine Doppel-, isolierten oder Freibauern'}")
    wf = {chess.square_file(s) for s in board.pieces(chess.PAWN, chess.WHITE)}
    bf = {chess.square_file(s) for s in board.pieces(chess.PAWN, chess.BLACK)}
    text = f"Offene Linien: {', '.join(files[f] for f in range(8) if f not in wf and f not in bf) or 'keine'}"
    half_w = [files[f] for f in range(8) if f not in wf and f in bf]
    half_b = [files[f] for f in range(8) if f in wf and f not in bf]
    if half_w:
        text += f"; halboffen für Weiß: {', '.join(half_w)}"
    if half_b:
        text += f"; halboffen für Schwarz: {', '.join(half_b)}"
    out.append(text)
    return out


def board_facts(board: chess.Board) -> list[str]:
    """Fakten zur Stellung (python-chess), Zeile für Zeile."""
    out = [
        f"Am Zug: {COLOR_NAME[board.turn]} (Zug {board.fullmove_number})",
        f"Figuren Weiß: {piece_list(board, chess.WHITE)}",
        f"Figuren Schwarz: {piece_list(board, chess.BLACK)}",
        f"Material: {material(board)}",
    ]
    if board.is_checkmate():
        return [*out, f"{COLOR_NAME[board.turn]} ist matt. Die Partie ist vorbei."]
    if board.is_stalemate():
        return [*out, f"Patt: {COLOR_NAME[board.turn]} hat keinen legalen Zug. Die Partie ist remis."]
    if board.is_check():
        by = ", ".join(piece_name(board, s) for s in board.checkers())
        out.append(f"Schach: {COLOR_NAME[board.turn]} steht im Schach durch {by}")
    out.append(f"Könige: Weiß {king_info(board, chess.WHITE)}; Schwarz {king_info(board, chess.BLACK)}")
    out.append(f"Entwicklung: Weiß {development(board, chess.WHITE)}; Schwarz {development(board, chess.BLACK)}")
    att = attacked(board, board.turn) + attacked(board, not board.turn)
    if att:
        out.append("Angegriffene Figuren:")
        out += [f"- {a}" for a in att]
    else:
        out.append("Angegriffene Figuren: keine, die ungedeckt oder von einer schwächeren Figur angegriffen sind")
    pinned = pins(board, chess.WHITE) + pins(board, chess.BLACK)
    if pinned:
        out.append("Fesselungen:")
        out += [f"- {p}" for p in pinned]
    lo = [f"{x} (Weiß)" for x in loose(board, chess.WHITE)] + [f"{x} (Schwarz)" for x in loose(board, chess.BLACK)]
    if lo:
        out.append(f"Ungedeckte Figuren (nicht angegriffen): {', '.join(lo)}")
    out.append("Bauernstruktur:")
    out += [f"- {p}" for p in pawn_structure(board)]
    return out


# --------------------------------------------------------------------------- Prompt (für beide Anbieter)

SYSTEM = """Du bist ein erfahrener, geduldiger Schachtrainer in einer Lern-App für Eröffnungen. Du erklärst dem Lernenden die Stellung, die gerade auf seinem Brett steht: wer besser steht und warum, welche Pläne beide Seiten haben und was droht.

So arbeitest du:
- Du rechnest keine Varianten selbst. Alles Konkrete steht unten unter „Fakten zur Stellung“: Bewertung und beste Züge von Stockfish, dazu Material, Angriffe, Fesselungen, Drohungen und Bauernstruktur von python-chess. Diese Fakten stimmen. Stütze dich auf sie und auf allgemeine Schachprinzipien.
- Nenne nur Züge, die wörtlich in den Fakten stehen (bisherige Züge, beste Züge mit Hauptvarianten, Drohungen). Erfinde keine Züge, keine Varianten und keine Figurenstellungen. Eine Figur steht nur dort, wo sie laut Figurenliste steht; prüfe das, bevor du über eine Figur sprichst.
- Behaupte keinen Angriff, keine Drohung und keine Fesselung, die nicht unter „Angegriffene Figuren“, „Fesselungen“, „Drohung“ oder „Mattdrohung“ steht. Steht dort „keine“, dann gibt es keine.
- Wer besser steht, sagt allein die Stockfish-Bewertung. Ohne Bewertung sag, dass du es nicht sicher weißt.
- Wenn die Fakten eine Frage nicht beantworten, sag das ehrlich, statt zu raten.
- Deutsche Notation: K König, D Dame, T Turm, L Läufer, S Springer, Bauernzüge ohne Buchstaben (e4, exd5), Rochade 0-0 und 0-0-0. Schreibe Züge fett, z. B. **9.h3** oder **Sf3**.
- Bewertungen in Worten, z. B. „Weiß steht etwas besser, etwa ein halber Bauer“, nicht als nackte Zahl.
- Antworte auf Deutsch und sprich den Lernenden mit „du“ an; „du“ ist immer die Seite, die er spielt (steht unter „Lernsituation“). Beantworte die Frage im ersten Satz, danach die Begründung. Ausführlich, aber klar gegliedert (etwa 150 bis 300 Wörter): kurze Absätze, Stichpunkte mit „- “, bei längeren Antworten Zwischenüberschriften mit „### “. Keine Tabellen, keine nummerierten Listen.
- Fragen beginnen mit der Stellung, auf die sie sich beziehen, in eckigen Klammern, z. B. [Stellung nach 7…Lg4]. Die Fakten unten gelten für die aktuelle Stellung; frühere Fragen im Verlauf können eine andere Stellung meinen."""

SPOILER = """- Wichtig: Der Lernende spielt diese Linie gerade selbst und soll seine Züge allein finden. Verrate keinen Zug für {me}, weder den nächsten noch spätere: keine Notation wie „...d6“ oder „Sf6“, keine Zielfelder („der Springer nach f6“, „den Bauern nach d6“), auch keine „typischen“ Züge aus der Eröffnungstheorie. Erkläre Ideen, Pläne und Gefahren allgemein in Worten (z. B. „das Zentrum angreifen“, „den König in Sicherheit bringen“). Züge des Gegners aus den Fakten darfst du nennen. Fragt der Lernende nach seinem nächsten Zug, verweise freundlich auf den Button „Tipp“ unter dem Brett."""

SPOILER_END = """Erinnerung: Nenne keinen Zug und kein Zielfeld für {me}. Nur Ideen in Worten."""


def _clean(text: str, limit: int = 600) -> str:
    """Texte aus den Inhalten: Pfeil-, Feld- und Tipp-Markierungen entfernen, Leerraum glätten, kürzen."""
    t = re.sub(r"\[%(?:cal|csl|hint)[^\]]*\]", "", text or "")
    t = re.sub(r"\s+", " ", t).strip()
    return t if len(t) <= limit else t[: limit - 1].rsplit(" ", 1)[0] + " …"


_MODE = {
    (
        "train",
        "play",
    ): "Modus: Training. Der Lernende spielt die Linie gerade Zug für Zug selbst, sie ist noch nicht fertig.",
    ("train", "done"): "Modus: Training. Die Linie ist geschafft.",
    ("watch", "play"): "Modus: Ansehen. Der Lernende sieht sich die Linie Zug für Zug an.",
    ("watch", "done"): "Modus: Ansehen. Der Lernende sieht sich die Linie Zug für Zug an.",
    ("analysis", "play"): "Modus: Analyse. Der Lernende untersucht die Stellung frei.",
    ("analysis", "done"): "Modus: Analyse. Der Lernende untersucht die Stellung frei.",
}


def _situation(ctx: ChatContext) -> list[str]:
    me = "Weiß" if ctx.side == "w" else "Schwarz"
    opp = "Schwarz" if ctx.side == "w" else "Weiß"
    out = []
    if ctx.opening:
        out.append(f"Opening: {ctx.opening}" + (" (gemischtes Training)" if ctx.mixed else ""))
    elif ctx.mixed:
        out.append("Gemischtes Training über mehrere Openings")
    out.append(f"Der Lernende spielt {me} („du“ = {me}, „der Gegner“ = {opp}).")
    if ctx.variation:
        out.append(f"Variation: {ctx.variation}")
    out.append(_MODE[(ctx.mode, ctx.phase)])
    if ctx.off_line:
        out.append("Die Stellung gehört nicht mehr zur gelernten Linie (andere oder weitere Züge).")
    if ctx.intro:
        out.append(f"Aufgabe der Linie: {_clean(ctx.intro)}")
    s = ctx.summary
    if s and not spoiler_free(ctx):
        if s.why:
            out.append(f"Kernidee der Linie: {_clean(s.why)}")
        if s.my_ideas:
            out.append(f"Pläne für {me} (Endstellung der Linie): " + "; ".join(_clean(x, 200) for x in s.my_ideas))
        if s.opponent_ideas:
            out.append(
                f"Pläne für {opp} (Endstellung der Linie): " + "; ".join(_clean(x, 200) for x in s.opponent_ideas)
            )
        if s.continuation:
            out.append(f"So geht es nach der Linie weiter: {_clean(s.continuation)}")
    if ctx.comment:
        out.append(f"Kommentar zum letzten Zug: {_clean(ctx.comment)}")
    return out


def _engine_facts(ctx: ChatContext, board: chess.Board) -> list[str]:
    e = ctx.engine
    hide = spoiler_free(ctx)
    learner = chess.WHITE if ctx.side == "w" else chess.BLACK
    if board.is_game_over():
        return []
    if not e or not e.lines:
        return ["Stockfish: keine Bewertung verfügbar."]
    best = e.lines[0]
    out = [f"Stockfish (Tiefe {e.depth}):", f"- Bewertung: {eval_words(best.cp, best.mate)}"]
    if hide:
        out.append("- Beste Züge: werden nicht genannt, weil der Lernende die Linie gerade selbst spielt.")
    else:
        out.append(f"- Beste Züge für {COLOR_NAME[board.turn]}:")
        for i, line in enumerate(e.lines[:3], 1):
            pv = parse_pv(board, line.pv)
            if pv:
                out.append(
                    f"  {i}. {line_text(board, pv[:1])}: {eval_words(line.cp, line.mate)}. "
                    f"Hauptvariante: {line_text(board, pv)}"
                )
    t = e.threat
    threat_side = not board.turn
    if t and t.pv and not board.is_check() and not (hide and threat_side == learner):
        nb = board.copy(stack=False)
        nb.push(chess.Move.null())
        pv = parse_pv(nb, t.pv, 6)
        if pv:
            who = COLOR_NAME[threat_side]
            now, then = score_num(best.cp, best.mate), score_num(t.cp, t.mate)
            gain = None if now is None or then is None else (then - now) * (1 if threat_side == chess.WHITE else -1)
            if t.mate is not None and (t.mate > 0) == (threat_side == chess.WHITE):
                verdict = f"{who} droht Matt."
            elif gain is not None and gain >= 150:
                verdict = "Das ist eine ernste Drohung."
            elif gain is not None and gain >= 60:
                verdict = "Das ist eine Drohung, auf die man achten sollte."
            else:
                out.append(f"- Drohung: {who} droht im Moment nichts Konkretes (keine akute Drohung).")
                return out
            out.append(
                f"- Drohung (Nullzug-Analyse): Müsste {COLOR_NAME[board.turn]} jetzt passen, spielte {who} "
                f"{line_text(nb, pv[:1])} (Hauptvariante: {line_text(nb, pv)}; "
                f"danach {eval_words(t.cp, t.mate)}). {verdict}"
            )
    return out


def facts_text(ctx: ChatContext) -> str:
    """Alle Fakten zur Stellung als Text für den Systemprompt. ValueError bei ungültiger Stellung."""
    try:
        board = chess.Board(ctx.fen)
    except ValueError as e:
        raise ValueError(f"Ungültige FEN: {e}") from e
    if not board.is_valid():
        raise ValueError("Die Stellung ist nicht gültig.")
    out = ["Fakten zur Stellung", "", "Lernsituation", *_situation(ctx), ""]
    out += [f"Aktuelle Stellung: {ctx.label}" if ctx.label else "Aktuelle Stellung", f"FEN: {board.fen()}"]
    hist = replay(ctx.moves, ctx.fen) if ctx.moves else None
    if hist:
        out.append(f"Bisherige Züge: {line_text(chess.Board(), hist)}")
        before = chess.Board()
        for m in hist[:-1]:
            before.push(m)
        out.append(f"Letzter Zug: {line_text(before, hist[-1:])}")
    elif not ctx.moves and board.board_fen() == chess.Board().board_fen():
        out.append("Bisherige Züge: keine (Grundstellung)")
    out += board_facts(board)
    learner_threatens = (not board.turn) == (ctx.side == "w")
    mt = [] if spoiler_free(ctx) and learner_threatens else mate_threats(board)
    if mt:
        out.append(
            f"Mattdrohung: Müsste {COLOR_NAME[board.turn]} passen, "
            f"setzte {COLOR_NAME[not board.turn]} mit {', '.join(mt)} matt."
        )
    # Stockfish vor den Einzelheiten zum Brett, damit die Bewertung nicht untergeht
    i = out.index(f"Am Zug: {COLOR_NAME[board.turn]} (Zug {board.fullmove_number})")
    out[i:i] = [*_engine_facts(ctx, board), ""]
    return "\n".join(out)


def system_prompt(ctx: ChatContext) -> str:
    """Regeln plus Fakten: derselbe Text für Qwen und Claude."""
    rules = SYSTEM
    if spoiler_free(ctx):
        rules += "\n" + SPOILER.format(me="Weiß" if ctx.side == "w" else "Schwarz")
    end = "\n\n" + SPOILER_END.format(me="Weiß" if ctx.side == "w" else "Schwarz") if spoiler_free(ctx) else ""
    return rules + "\n\n" + facts_text(ctx) + end


def _history(messages: list[ChatMessage]) -> list[dict]:
    out: list[dict] = []
    total = 0
    for m in reversed(messages[-MAX_HISTORY:]):
        content = m.content.strip()
        if not content:
            continue
        if m.role == "user" and m.label:
            content = f"[{m.label}] {content}"
        if out and total + len(content) > MAX_HISTORY_CHARS:
            break
        out.append({"role": m.role, "content": content})
        total += len(content)
    out.reverse()
    while out and out[0]["role"] != "user":
        out.pop(0)
    return out


def build_prompt(ctx: ChatContext, messages: list[ChatMessage]) -> tuple[str, list[dict]]:
    """Systemprompt (Regeln + Fakten) und Verlauf, für beide Anbieter. ValueError bei ungültiger Anfrage."""
    if not messages or messages[-1].role != "user" or not messages[-1].content.strip():
        raise ValueError("Die letzte Nachricht muss eine Frage sein.")
    return system_prompt(ctx), _history(messages)


def _ndjson(obj: dict) -> bytes:
    return (json.dumps(obj, ensure_ascii=False) + "\n").encode()


# --------------------------------------------------------------------------- Ollama (lokal)


def model_name() -> str:
    return os.environ.get(MODEL_ENV, "").strip() or DEFAULT_MODEL


def host() -> str:
    """OLLAMA_HOST wie bei Ollama: auch ohne Schema und Port („127.0.0.1“, „0.0.0.0:11434“)."""
    raw = os.environ.get(HOST_ENV, "").strip() or DEFAULT_HOST
    u = urlsplit(raw if "://" in raw else f"http://{raw}")
    name = u.hostname or "127.0.0.1"
    if name in ("0.0.0.0", "::"):  # noqa: S104 (Vergleich, kein Bind: Wildcard wird zu Loopback)
        name = "127.0.0.1"
    if ":" in name:
        name = f"[{name}]"
    return f"{u.scheme or 'http'}://{name}:{u.port or 11434}"


def _client(timeout: float | httpx.Timeout) -> httpx.AsyncClient:
    return httpx.AsyncClient(base_url=host(), timeout=timeout, transport=TRANSPORT)


def has_model(model: str, names: set[str]) -> bool:
    return model in names or (":" not in model and f"{model}:latest" in names)


async def ollama_status() -> dict:
    """Läuft Ollama, und ist das Modell da? Sonst available False und die Befehle zur Einrichtung."""
    model = model_name()
    try:
        async with _client(2.5) as c:
            r = await c.get("/api/tags")
            r.raise_for_status()
            tags = r.json().get("models", [])
    except (httpx.HTTPError, ValueError):
        installed = shutil.which("ollama") is not None
        return {
            "available": False,
            "model": model,
            "reason": "Ollama ist installiert, läuft aber nicht."
            if installed
            else "Ollama ist noch nicht installiert.",
            "install": ([] if installed else ["brew install ollama"]) + ["ollama serve", f"ollama pull {model}"],
        }
    names = {n for t in tags for n in (t.get("name"), t.get("model")) if n}
    if not has_model(model, names):
        return {
            "available": False,
            "model": model,
            "reason": f"Ollama läuft, aber das Modell {model} fehlt noch.",
            "install": [f"ollama pull {model}"],
        }
    return {"available": True, "model": model, "reason": "", "install": []}


async def warmup() -> None:
    """Lädt das lokale Modell schon in den Speicher (gleiche num_ctx wie im Chat, sonst lädt Ollama neu)."""
    with contextlib.suppress(httpx.HTTPError):
        async with _client(httpx.Timeout(5.0, read=180.0)) as c:
            await c.post(
                "/api/generate", json={"model": model_name(), "keep_alive": KEEP_ALIVE, "options": {"num_ctx": NUM_CTX}}
            )


def _ollama_error(code: int, body: str, model: str) -> str:
    try:
        msg = json.loads(body).get("error", body)
    except (ValueError, AttributeError):
        msg = body
    if code == 404 or "not found" in str(msg):
        return f"Das Modell {model} ist nicht geladen. Im Terminal: ollama pull {model}"
    return f"Ollama meldet einen Fehler ({code}): {str(msg)[:300]}"


class _ThinkFilter:
    """Entfernt einen <think>…</think>-Block am Anfang, falls ein Modell trotz think=false nachdenkt."""

    def __init__(self) -> None:
        self.buf = ""
        self.state = "start"

    def feed(self, s: str) -> str:
        if self.state == "text":
            return s
        self.buf += s
        if self.state == "start":
            head = self.buf.lstrip()
            if len(head) < len("<think>") and "<think>".startswith(head):
                return ""
            if not head.startswith("<think>"):
                self.state = "text"
                out, self.buf = self.buf, ""
                return out
            self.state = "think"
        i = self.buf.find("</think>")
        if i < 0:
            return ""
        self.state = "text"
        out, self.buf = self.buf[i + len("</think>") :].lstrip(), ""
        return out

    def flush(self) -> str:
        out = self.buf if self.state != "think" else ""
        self.buf = ""
        return out


async def stream_ollama(system: str, history: list[dict]) -> AsyncIterator[bytes]:  # noqa: C901 (Bestand, Aufteilen wäre ein Umbau)
    """Ollama-Antwort als NDJSON: ``{"delta": …}`` je Stück, zuletzt ``{"done": true, …}`` oder ``{"error": …}``."""
    model = model_name()
    payload = {
        "model": model,
        "messages": [{"role": "system", "content": system}, *history],
        "stream": True,
        "think": False,
        "keep_alive": KEEP_ALIVE,
        "options": OPTIONS,
    }
    t0 = time.perf_counter()
    first: float | None = None
    think = _ThinkFilter()
    try:
        async with (
            _client(httpx.Timeout(10.0, read=180.0)) as c,
            c.stream("POST", "/api/chat", json=payload) as r,
        ):
            if r.status_code != 200:
                body = (await r.aread()).decode(errors="replace")
                yield _ndjson({"error": _ollama_error(r.status_code, body, model)})
                return
            async for raw in r.aiter_lines():
                if not raw.strip():
                    continue
                try:
                    data = json.loads(raw)
                except ValueError:
                    continue
                if data.get("error"):
                    yield _ndjson({"error": f"Ollama meldet einen Fehler: {data['error']}"})
                    return
                delta = think.feed((data.get("message") or {}).get("content") or "")
                if data.get("done"):
                    delta += think.flush()
                if delta:
                    if first is None:
                        first = time.perf_counter() - t0
                    yield _ndjson({"delta": delta})
                if data.get("done"):
                    yield _ndjson(_done("ollama", model, t0, first, data.get("eval_count")))
                    return
            rest = think.flush()
            if rest:
                yield _ndjson({"delta": rest})
            yield _ndjson(_done("ollama", model, t0, first, None))
    except httpx.ConnectError:
        yield _ndjson({"error": "Ollama ist nicht erreichbar. Läuft „ollama serve“?"})
    except httpx.HTTPError as e:
        yield _ndjson({"error": f"Die Verbindung zu Ollama wurde unterbrochen ({type(e).__name__})."})


def _done(provider: str, model: str, t0: float, first: float | None, tokens: int | None) -> dict:
    return {
        "done": True,
        "provider": provider,
        "model": model,
        "first_token_s": round(first, 2) if first is not None else None,
        "total_s": round(time.perf_counter() - t0, 2),
        "tokens": tokens,
    }


# --------------------------------------------------------------------------- Claude (API)


def claude_model() -> str:
    return os.environ.get(CLAUDE_MODEL_ENV, "").strip() or CLAUDE_MODEL


def claude_effort() -> str:
    e = os.environ.get(CLAUDE_EFFORT_ENV, "").strip().lower()
    return e if e in ("low", "medium", "high", "xhigh", "max") else "medium"


def _new_claude_client() -> Any:
    import anthropic

    return anthropic.AsyncAnthropic()


#: Für Tests austauschbar: liefert einen ``AsyncAnthropic``-Client (Anmeldung aus Umgebung oder ``ant``-Profil).
claude_client: Callable[[], Any] = _new_claude_client


def _has_credentials(client: Any) -> bool:
    return bool(
        getattr(client, "api_key", None) or getattr(client, "auth_token", None) or getattr(client, "credentials", None)
    )


async def claude_status() -> dict:
    model = claude_model()
    install = ["ant auth login", "oder ANTHROPIC_API_KEY setzen"]
    try:
        client = claude_client()
    except ImportError:
        return {
            "available": False,
            "model": model,
            "reason": "Das Paket anthropic fehlt (uv sync).",
            "install": ["uv sync"],
        }
    except Exception:  # Anmeldedaten nicht lesbar (z. B. kaputtes Profil)
        return {
            "available": False,
            "model": model,
            "reason": "Die Anmeldung bei Claude ließ sich nicht lesen.",
            "install": install,
        }
    try:
        if not _has_credentials(client):
            return {
                "available": False,
                "model": model,
                "reason": "Keine Anmeldung für die Claude-API gefunden.",
                "install": install,
            }
        return {"available": True, "model": model, "reason": "", "install": []}
    finally:
        close = getattr(client, "close", None)
        if close:
            with contextlib.suppress(Exception):
                await close()


def _claude_error(e: Exception) -> str:
    import anthropic

    if isinstance(e, anthropic.AuthenticationError):
        return (
            "Claude lehnt die Anmeldung ab. Im Terminal neu anmelden: ant auth login (oder ANTHROPIC_API_KEY prüfen)."
        )
    if isinstance(e, anthropic.PermissionDeniedError):
        return "Dieser Zugang darf das Claude-Modell nicht nutzen."
    if isinstance(e, anthropic.NotFoundError):
        return f"Das Claude-Modell {claude_model()} ist nicht verfügbar."
    if isinstance(e, anthropic.RateLimitError):
        return "Claude ist gerade ausgelastet (Rate-Limit). Bitte gleich noch einmal fragen."
    if isinstance(e, anthropic.APIStatusError):
        if e.status_code >= 500:
            return f"Claude ist gerade nicht erreichbar (Serverfehler {e.status_code}). Bitte später noch einmal."
        return f"Claude meldet einen Fehler ({e.status_code})."
    if isinstance(e, anthropic.APIConnectionError):
        return "Keine Verbindung zur Claude-API. Bist du online?"
    return f"Claude hat nicht geantwortet ({type(e).__name__})."


async def stream_claude(system: str, history: list[dict]) -> AsyncIterator[bytes]:
    """Antwort von Claude als NDJSON, gleiches Format wie ``stream_ollama``."""
    import anthropic

    model = claude_model()
    t0 = time.perf_counter()
    first: float | None = None
    try:
        client = claude_client()
    except Exception as e:  # noqa: BLE001
        yield _ndjson({"error": _claude_error(e)})
        return
    try:
        async with client.beta.messages.stream(
            model=model,
            max_tokens=CLAUDE_MAX_TOKENS,
            system=system,
            messages=history,
            output_config={"effort": claude_effort()},
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
        ) as s:
            async for text in s.text_stream:
                if text:
                    if first is None:
                        first = time.perf_counter() - t0
                    yield _ndjson({"delta": text})
            final = await s.get_final_message()
        if final.stop_reason == "refusal":
            yield _ndjson(
                {"delta": "\n\nZu dieser Frage möchte Claude keine Antwort geben. Frag gern anders zur Stellung."}
            )
        elif final.stop_reason == "max_tokens":
            yield _ndjson({"delta": "\n\n(Die Antwort wurde gekürzt.)"})
        usage = getattr(final, "usage", None)
        yield _ndjson(
            _done("claude", getattr(final, "model", model) or model, t0, first, getattr(usage, "output_tokens", None))
        )
    except (anthropic.APIError, anthropic.APIConnectionError) as e:
        yield _ndjson({"error": _claude_error(e)})
    finally:
        close = getattr(client, "close", None)
        if close:
            with contextlib.suppress(Exception):
                await close()


# --------------------------------------------------------------------------- beide


async def status() -> dict:
    return {"providers": {"ollama": await ollama_status(), "claude": await claude_status()}}


def stream(provider: Provider, system: str, history: list[dict]) -> AsyncIterator[bytes]:
    return stream_claude(system, history) if provider == "claude" else stream_ollama(system, history)
