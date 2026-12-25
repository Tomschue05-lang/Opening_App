"""Lädt die gepflegten Openings aus content/ und baut daraus das Datenmodell.

Ein Opening ist ein Ordner mit einer ``opening.toml`` und einer PGN-Datei pro Variation
(so wie chess.com sie exportiert). Das Format ist in ``content/README.md`` beschrieben.
"""

from __future__ import annotations

import contextlib
import hashlib
import io
import json
import os
import pickle
import re
import threading
import tomllib
from collections.abc import Iterator
from dataclasses import asdict, dataclass, field, replace
from pathlib import Path

import chess
import chess.pgn

from . import progress_store

# NAGs, die eine Nebenvariante als Fehler kennzeichnen: ? ?? ?!
BAD_NAGS = {chess.pgn.NAG_MISTAKE, chess.pgn.NAG_BLUNDER, chess.pgn.NAG_DUBIOUS_MOVE}

# Pfeilfarben aus PGN ([%cal Gd2d4]) -> Bedeutung in der App
ARROW_KIND = {"green": "plan", "red": "threat", "yellow": "key", "blue": "engine"}

HINT_RE = re.compile(r"\[%hint\s+(.*?)\]", re.S)
# Fallback für Editoren, die unbekannte [%...]-Befehle entfernen: "Tipp: ..." am Ende des Kommentars
HINT_TEXT_RE = re.compile(r"(?:^|\s)Tipp:\s*(.+)$", re.S)
LEFTOVER_CMD_RE = re.compile(r"\[%[a-z]+[^\]]*\]")
# Pfeile und Felder in Plänen der Zusammenfassung: "Lb2 drückt auf f6 [%cal Gb2f6] [%csl Ge5]"
PLAN_CMD_RE = re.compile(r"\[%(cal|csl)\s+([^\]]*)\]")
PLAN_MAX_WORDS = 10  # Leitlinie: Pläne als kurze Stichpunkte (ca. 8 Wörter)
QUIZ_MAX_WORDS = 14  # Plan-Quiz: die Frage ist ein kurzer Satz
PLAN_MAX_ITEMS = 3
PIECE_DE = {
    chess.PAWN: "Bauer",
    chess.KNIGHT: "Springer",
    chess.BISHOP: "Läufer",
    chess.ROOK: "Turm",
    chess.QUEEN: "Dame",
    chess.KING: "König",
}


@dataclass
class Alternative:
    san: str
    uci: str
    verdict: str  # "ok" = auch gut, aber nicht diese Linie; "bad" = Fehler
    comment: str = ""
    arrows: list[list[str]] = field(default_factory=list)  # [von, nach, art]
    marks: list[str] = field(default_factory=list)
    line: list[str] = field(default_factory=list)  # Fortsetzung in SAN, zum Durchspielen


@dataclass
class Move:
    ply: int  # 0-basiert: Index des Halbzugs in der Zugfolge
    san: str
    uci: str
    color: str  # "w" | "b"
    fen_before: str
    comment: str = ""
    hint: str = ""
    arrows: list[list[str]] = field(default_factory=list)  # [von, nach, art]
    marks: list[str] = field(default_factory=list)  # hervorgehobene Felder
    alternatives: list[Alternative] = field(default_factory=list)


@dataclass
class Summary:
    why: str = ""
    my_ideas: list[str] = field(default_factory=list)
    opponent_ideas: list[str] = field(default_factory=list)
    continuation: str = ""


@dataclass
class Variation:
    id: str
    opening: str
    title: str
    group: str
    side: str  # "w" | "b": die Seite, die der Lernende spielt
    intro: str
    start: int  # so viele Halbzüge werden vorgespielt
    moves: list[Move]
    summary: Summary
    draft: bool = False
    # Plan-Quiz am Ende der Linie: Frage mit der Lösung als [%cal …] (Endstellung),
    # z. B. "Wohin springt der Sg3? [%cal Gg3f5]"
    quiz: str = ""
    custom: bool = False  # eigene Linie aus „Meine Partien“ (data/eigene-linien), löschbar


@dataclass
class Group:
    id: str
    name: str
    description: str = ""


@dataclass
class Opening:
    id: str
    name: str
    side: str
    description: str
    groups: list[Group]
    variations: list[Variation]
    draft: bool = False
    # Unter-Opening: liegt eine Ebene tiefer unter einem anderen Opening (z. B. Alapin unter Sizilianisch),
    # erscheint aber trotzdem auf der Startseite. parent_group: Gruppe des Eltern-Openings, in der es steht.
    parent: str = ""
    parent_group: str = ""
    parent_name: str = ""
    children: list[dict] = field(default_factory=list)
    # Übersichtsseite (overview.md): Text- und Brett-Blöcke, siehe load_overview
    guide: list[dict] = field(default_factory=list)
    # Meistgespielte Züge und Linien (stats.json, erzeugt mit ``trainer stats``)
    stats: dict = field(default_factory=dict)
    # Platz im Repertoire-Baum (SAN), wenn die gemeinsamen Züge aller Variationen zu früh enden (``position``)
    position: list[str] = field(default_factory=list)

    def root_moves(self, max_plies: int = 10) -> list[Move]:
        """Züge bis zur Grundstellung des Openings, sein Platz im Repertoire-Baum: ``position`` aus der opening.toml,
        sonst die gemeinsamen Züge aller Variationen (höchstens `max_plies` Halbzüge). Eigene Linien zählen nicht mit:
        Eine Abweichung aus einer gespielten Partie soll das Opening nicht verschieben."""
        lines = [v.moves for v in self.variations if v.moves and not v.custom]
        for m in lines:
            if self.position and [x.san for x in m[: len(self.position)]] == self.position:
                return m[: len(self.position)]
        if not lines:
            return []
        n = 0
        while (
            n < max_plies and n < len(lines[0]) - 1 and all(len(m) > n and m[n].uci == lines[0][n].uci for m in lines)
        ):
            n += 1
        return lines[0][:n]

    def preview_fen(self) -> str:
        """Grundstellung des Openings (nach `root_moves`), leer ohne Variationen."""
        line = next((v.moves for v in self.variations if v.moves), None)
        if line is None:
            return ""
        board = chess.Board()
        for m in self.root_moves():
            board.push_uci(m.uci)
        return board.fen()

    def overview(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "side": self.side,
            "description": self.description,
            "draft": self.draft,
            "variation_count": len(self.variations),
            "fen": self.preview_fen(),
            # Platz im Repertoire-Baum: die Züge bis zur Grundstellung
            "line": [{"san": m.san, "uci": m.uci} for m in self.root_moves()],
            "groups": [asdict(g) for g in self.groups],
            "parent": self.parent,
            "parent_name": self.parent_name,
        }

    def child_ref(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "side": self.side,
            "description": self.description,
            "variation_count": len(self.variations),
            "group": self.parent_group,
        }

    def to_dict(self) -> dict:
        return {**asdict(self), "line": [{"san": m.san, "uci": m.uci} for m in self.root_moves()]}


@dataclass
class Issue:
    level: str  # "error" | "warning"
    where: str
    message: str

    def __str__(self) -> str:
        return f"[{self.level}] {self.where}: {self.message}"


class ContentError(Exception):
    pass


def _side(value: str) -> str:
    v = value.strip().lower()
    if v in ("w", "white", "weiß", "weiss"):
        return "w"
    if v in ("b", "black", "schwarz"):
        return "b"
    raise ContentError(f"Unbekannte Seite: {value!r} (erlaubt: white, black)")


def _parse_comment(raw: str) -> tuple[str, str]:
    """Trennt einen PGN-Kommentar in (Idee, Tipp)."""
    hint = ""
    m = HINT_RE.search(raw)
    if m:
        hint = m.group(1).strip()
        raw = HINT_RE.sub("", raw)
    else:
        m = HINT_TEXT_RE.search(raw)
        if m:
            hint = m.group(1).strip()
            raw = raw[: m.start()]
    text = LEFTOVER_CMD_RE.sub("", raw)
    return " ".join(text.split()), " ".join(hint.split())


def _shapes(node: chess.pgn.ChildNode) -> tuple[list[list[str]], list[str]]:
    arrows, marks = [], []
    for a in node.arrows():
        tail, head = chess.square_name(a.tail), chess.square_name(a.head)
        if tail == head:
            marks.append(tail)
        else:
            arrows.append([tail, head, ARROW_KIND.get(a.color, "plan")])
    return arrows, marks


def parse_variation_pgn(text: str, where: str, issues: list[Issue]) -> list[Move]:
    game = chess.pgn.read_game(io.StringIO(text))
    if game is None:
        raise ContentError(f"{where}: keine Partie im PGN gefunden")
    for err in game.errors:
        issues.append(Issue("error", where, f"PGN-Fehler: {err}"))

    moves: list[Move] = []
    node: chess.pgn.GameNode = game
    board = game.board()  # läuft mit; node.board() spielt jedes Mal alle Züge ab der Grundstellung nach
    ply = 0
    while node.variations:
        main = node.variations[0]
        comment, hint = _parse_comment(" ".join(main.comments))
        arrows, marks = _shapes(main)
        alts = []
        for alt in node.variations[1:]:
            alt_comment, _ = _parse_comment(" ".join(alt.comments))
            verdict = "bad" if alt.nags & BAD_NAGS else "ok"
            line = [n.san() for n in alt.mainline()]
            alts.append(Alternative(board.san(alt.move), alt.move.uci(), verdict, alt_comment, *_shapes(alt), line))
        moves.append(
            Move(
                ply=ply,
                san=board.san(main.move),
                uci=main.move.uci(),
                color="w" if board.turn == chess.WHITE else "b",
                fen_before=board.fen(),
                comment=comment,
                hint=hint,
                arrows=arrows,
                marks=marks,
                alternatives=alts,
            )
        )
        board.push(main.move)
        node = main
        ply += 1
    if not moves:
        issues.append(Issue("error", where, "PGN enthält keine Züge"))
    return moves


def load_opening(folder: Path, issues: list[Issue] | None = None) -> Opening:
    issues = issues if issues is not None else []
    meta_path = folder / "opening.toml"
    try:
        meta = tomllib.loads(meta_path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise ContentError(f"{meta_path} fehlt") from None
    except tomllib.TOMLDecodeError as e:
        raise ContentError(f"{meta_path}: {e}") from None

    oid = folder.name
    side = _side(meta.get("side", "white"))
    groups = [Group(g["id"], g["name"], g.get("description", "")) for g in meta.get("groups", [])]
    group_ids = {g.id for g in groups}
    variations: list[Variation] = []
    seen: set[str] = set()

    for v in meta.get("variations", []):
        vid = v.get("id") or Path(v["file"]).stem
        where = f"{oid}/{vid}"
        if vid in seen:
            issues.append(Issue("error", where, "doppelte Variations-ID"))
            continue
        seen.add(vid)
        pgn_path = folder / v["file"]
        if not pgn_path.exists():
            issues.append(Issue("error", where, f"PGN-Datei {v['file']} fehlt"))
            continue
        moves = parse_variation_pgn(pgn_path.read_text(encoding="utf-8"), where, issues)
        group = v.get("group", "")
        if groups and group not in group_ids:
            issues.append(Issue("warning", where, f"unbekannte Gruppe {group!r}"))
        s = v.get("summary", {})
        variations.append(
            Variation(
                id=vid,
                opening=oid,
                title=v.get("title", vid),
                group=group,
                side=_side(v["side"]) if "side" in v else side,
                intro=v.get("intro", ""),
                start=int(v.get("start", 0)),
                moves=moves,
                summary=Summary(
                    why=s.get("why", ""),
                    my_ideas=list(s.get("my_ideas", [])),
                    opponent_ideas=list(s.get("opponent_ideas", [])),
                    continuation=s.get("continuation", ""),
                ),
                draft=bool(v.get("draft", meta.get("draft", False))),
                quiz=str(v.get("quiz", "")),
            )
        )

    return Opening(
        id=oid,
        name=meta.get("name", oid),
        side=side,
        description=meta.get("description", ""),
        groups=groups,
        variations=variations,
        draft=bool(meta.get("draft", False)),
        parent=meta.get("parent", ""),
        parent_group=meta.get("parent_group", ""),
        guide=load_overview(folder / "overview.md", oid, side, issues),
        stats=_load_stats(folder / "stats.json", oid, issues),
        position=_tree_position(str(meta.get("position", "")), variations, oid, issues),
    )


def _tree_position(text: str, variations: list[Variation], oid: str, issues: list[Issue]) -> list[str]:
    """``position`` aus der opening.toml als SAN-Züge; mindestens eine Variation muss durch diese Stellung gehen."""
    sans = _san_moves(text)
    if sans and not any([m.san for m in v.moves[: len(sans)]] == sans for v in variations):
        issues.append(Issue("error", oid, f"position {text!r}: keine Variation beginnt mit diesen Zügen"))
        return []
    return sans


def _load_stats(path: Path, oid: str, issues: list[Issue]) -> dict:
    if not path.exists():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        issues.append(Issue("warning", f"{oid}/stats.json", f"nicht lesbar: {e}"))
        return {}


# ───────── Übersichtsseite (overview.md)

BOARD_BLOCK_RE = re.compile(r"^```brett[ \t]*\n(.*?)^```[ \t]*$", re.S | re.M)


def _san_moves(text: str) -> list[str]:
    """'1.e4 e5 2.Nf3' -> ['e4', 'e5', 'Nf3'] (Zugnummern und Ergebnis werden ignoriert)."""
    out = []
    for tok in text.replace(".", ". ").split():
        if re.fullmatch(r"\d+\.+|\*|1-0|0-1|1/2-1/2", tok):
            continue
        out.append(tok)
    return out


def check_diagram_shapes(board: chess.Board, side: str, text: str) -> list[str]:
    """Pfeile eines Diagramms: grün = Figur der eigenen Seite, rot = des Gegners, orange/blau = beliebig."""
    msgs = []
    opp = "b" if side == "w" else "w"
    for kind, items in PLAN_CMD_RE.findall(text):
        for item in (x.strip() for x in items.split(",")):
            if not item:
                continue
            owner = {"G": side, "R": opp}.get(item[0])
            if kind == "cal" and owner is None and re.fullmatch(r"[YBO][a-h][1-8][a-h][1-8]", item):
                # beliebige Seite: Figur muss nur existieren und ziehen können
                piece = board.piece_at(chess.parse_square(item[1:3]))
                owner = ("w" if piece.color == chess.WHITE else "b") if piece else side
            msgs += check_plan_shapes(board, owner or side, f"[%{kind} {item}]")
    return msgs


def load_overview(path: Path, oid: str, side: str, issues: list[Issue]) -> list[dict]:
    """Liest overview.md: Markdown-Text mit Brett-Diagrammen in ```brett-Blöcken.

    Ein Brett-Block hat die Zeilen ``züge:`` (SAN ab Grundstellung), ``pfeile:`` ([%cal …] [%csl …]),
    ``text:`` (Bildunterschrift) und optional ``seite: weiß|schwarz`` (Blickrichtung)."""
    if not path.exists():
        return []
    raw = path.read_text(encoding="utf-8")
    where = f"{oid}/overview.md"
    blocks: list[dict] = []
    pos = 0
    for n, m in enumerate(BOARD_BLOCK_RE.finditer(raw), 1):
        if raw[pos : m.start()].strip():
            blocks.append({"type": "text", "md": raw[pos : m.start()].strip()})
        pos = m.end()
        fields: dict[str, str] = {}
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                fields[k.strip().lower()] = v.strip()
        board = chess.Board()
        last: list[str] = []
        ok = True
        for san in _san_moves(fields.get("züge", "")):
            try:
                mv = board.push_san(san)
                last = [chess.square_name(mv.from_square), chess.square_name(mv.to_square)]
            except ValueError:
                issues.append(Issue("error", where, f"Brett {n}: ungültiger Zug {san!r}"))
                ok = False
                break
        shapes = fields.get("pfeile", "")
        if ok:
            for msg in check_diagram_shapes(board, side, shapes):
                issues.append(Issue("error", where, f"Brett {n}: {msg}"))
        orient = _side(fields["seite"]) if "seite" in fields else side
        blocks.append(
            {
                "type": "board",
                "fen": board.fen(),
                "last_move": last,
                "shapes": shapes,
                "caption": fields.get("text", ""),
                "orientation": orient,
            }
        )
    if raw[pos:].strip():
        blocks.append({"type": "text", "md": raw[pos:].strip()})
    return blocks


def _files(folder: str | Path) -> Iterator[os.DirEntry]:
    """Alle Dateien unter ``folder``. ``scandir`` statt ``rglob``: Das läuft bei jedem API-Aufruf über rund 700 Dateien
    und dauert so knapp 3 statt 11 ms."""
    try:
        with os.scandir(folder) as entries:
            for e in entries:
                if e.is_dir(follow_symlinks=False):
                    yield from _files(e.path)
                elif e.is_file():
                    yield e
    except OSError:  # Ordner fehlt oder verschwindet gerade
        return


def content_signature(content_dir: Path, *extra: Path | None) -> tuple:
    sig = []
    for d in (content_dir, *extra):
        if d is None:
            continue
        for e in _files(d):
            try:
                st = e.stat()
            except OSError:
                continue
            sig.append((e.path, st.st_mtime_ns, st.st_size))
    return tuple(sorted(sig))


_CODE = hashlib.sha256(Path(__file__).read_bytes()).hexdigest()  # geänderter Lader: Platten-Cache gilt nicht
_loaded: dict[str, tuple[tuple, Opening, list[Issue]]] = {}  # Ordner -> (Signatur, Opening, Probleme)


def _load_cached(folder: Path, issues: list[Issue]) -> Opening:
    """``load_opening`` mit Cache je Ordner, im Speicher und in ``data/inhalte-cache``: Alle Openings zu parsen dauert
    über 20 s, nach einer Änderung (oder einem Neustart) wird so nur das geänderte Opening neu gelesen."""
    key = str(folder.resolve())
    sig = (_CODE, content_signature(folder))
    hit = _loaded.get(key)
    if hit is None or hit[0] != sig:
        path = progress_store.data_dir() / "inhalte-cache" / f"{hashlib.sha256(key.encode()).hexdigest()[:32]}.pickle"
        hit = None
        with contextlib.suppress(Exception):  # fehlt oder ist kaputt: neu parsen
            hit = pickle.loads(path.read_bytes())  # noqa: S301 (selbst geschriebene Datei im eigenen Datenordner)
        if hit is None or hit[0] != sig:
            own: list[Issue] = []
            hit = (sig, load_opening(folder, own), own)
            with contextlib.suppress(OSError):  # ohne Platte bleibt der Speicher
                path.parent.mkdir(parents=True, exist_ok=True)
                tmp = path.with_suffix(f".{os.getpid()}-{threading.get_ident()}.tmp")
                tmp.write_bytes(pickle.dumps(hit))
                tmp.replace(path)
        _loaded[key] = hit
    issues.extend(hit[2])
    o = hit[1]
    # load_all hängt Unter-Openings und eigene Linien an diese Listen: der Eintrag im Cache bleibt unberührt
    return replace(o, groups=list(o.groups), variations=list(o.variations), children=[])


def load_all(
    content_dir: Path, issues: list[Issue] | None = None, custom_dir: Path | None = None
) -> dict[str, Opening]:
    """Alle Openings aus content/; mit ``custom_dir`` dazu die eigenen Linien (Gruppe „Aus deinen Partien“)."""
    issues = issues if issues is not None else []
    openings: dict[str, Opening] = {}
    for folder in sorted(p for p in content_dir.iterdir() if (p / "opening.toml").exists()):
        try:
            openings[folder.name] = _load_cached(folder, issues)
        except ContentError as e:
            issues.append(Issue("error", folder.name, str(e)))
    if custom_dir is not None:
        from .custom_lines import attach  # hier importiert: custom_lines nutzt dieses Modul

        attach(openings, custom_dir, issues)
    # Unter-Openings mit ihrem Eltern-Opening verknüpfen und direkt dahinter einsortieren
    for o in openings.values():
        if not o.parent:
            continue
        parent = openings.get(o.parent)
        if parent is None:
            issues.append(Issue("error", o.id, f"Eltern-Opening {o.parent!r} gibt es nicht"))
            o.parent = ""
            continue
        if parent.parent:
            issues.append(Issue("error", o.id, "Unter-Openings dürfen nur eine Ebene tief sein"))
        if o.parent_group and o.parent_group not in {g.id for g in parent.groups}:
            issues.append(Issue("warning", o.id, f"unbekannte Gruppe {o.parent_group!r} in {parent.id}"))
        o.parent_name = parent.name
        parent.children.append(o.child_ref())
    ordered: dict[str, Opening] = {}
    for o in openings.values():
        if not o.parent:
            ordered[o.id] = o
            for c in o.children:
                ordered[c["id"]] = openings[c["id"]]
    return ordered


# ───────── Repertoire-Baum für den gemischten Modus


def _node(move: Move | None) -> dict:
    n: dict = {"children": [], "ends": []}
    if move:
        n.update(
            san=move.san,
            uci=move.uci,
            color=move.color,
            comment=move.comment,
            hint=move.hint,
            arrows=move.arrows,
            marks=move.marks,
            alternatives=[asdict(a) for a in move.alternatives],
        )
    return n


def _stat_counts(stats: dict, path: list[str]) -> dict[str, int]:
    """Partien je Folgezug nach `path` (SAN ab Grundstellung) aus stats.json (`moves` an der Wurzel, `lines` tiefer)."""
    root = stats.get("root") or []
    if path[: len(root)] != root:
        return {}
    rel = path[len(root) :]
    out: dict[str, int] = {}
    if not rel:
        for m in stats.get("moves", []):
            out[m["san"]] = out.get(m["san"], 0) + int(m.get("games", 0))
        return out
    for ln in stats.get("lines", []):
        mv = ln.get("moves", [])
        if len(mv) > len(rel) and mv[: len(rel)] == rel:
            out[mv[len(rel)]] = out.get(mv[len(rel)], 0) + int(ln.get("games", 0))
    return out


def _add_weights(node: dict, path: list[str], stats: dict[str, dict], opening_ids: dict[int, set[str]]) -> None:
    """Hängt an jedes Kind eines Gegner-Verzweigungsknotens `weight` (Summe der Geschwister = 1), wenn Daten da sind."""
    kids = node["children"]
    if len(kids) >= 2:
        total: dict[str, int] = {}
        for oid in opening_ids.get(id(node), ()):
            for san, g in _stat_counts(stats.get(oid) or {}, path).items():
                total[san] = total.get(san, 0) + g
        known = [total[c["san"]] for c in kids if total.get(c["san"], 0) > 0]
        if known:
            floor = min(known)  # Kinder ohne Daten zählen wie das seltenste bekannte
            raw = [total.get(c["san"], 0) or floor for c in kids]
            for c, r in zip(kids, raw, strict=False):
                c["weight"] = round(r / sum(raw), 4)
    for c in kids:
        _add_weights(c, path + [c["san"]], stats, opening_ids)


def build_tree(variations: list[Variation], side: str, stats: dict[str, dict] | None = None) -> dict:
    """Führt alle Variationen einer Seite zu einem Zugbaum zusammen.

    Gleiche Zugfolgen teilen sich einen Knoten. Hat das Repertoire an einer Stelle
    zwei eigene Züge, sind beide Kinder und beide werden als richtig akzeptiert.
    ``ends`` nennt die Variationen, die an diesem Knoten fertig sind.
    Mit ``stats`` (Opening-Id -> stats.json) bekommen Kinder einer Verzweigung ein ``weight`` (reale Häufigkeit,
    Summe 1); ohne Daten fehlt das Feld (dann gleich verteilt).
    """
    root = _node(None)
    opening_ids: dict[int, set[str]] = {}
    for v in variations:
        if v.side != side:
            continue
        node = root
        opening_ids.setdefault(id(node), set()).add(v.opening)
        for m in v.moves:
            child = next((c for c in node["children"] if c["uci"] == m.uci), None)
            if child is None:
                child = _node(m)
                node["children"].append(child)
            else:
                # Texte aus späteren Variationen ergänzen, wenn der Knoten noch keine hat
                for k in ("comment", "hint"):
                    if not child[k] and getattr(m, k):
                        child[k] = getattr(m, k)
                known = {a["uci"] for a in child["alternatives"]}
                child["alternatives"] += [asdict(a) for a in m.alternatives if a.uci not in known]
            node = child
            opening_ids.setdefault(id(node), set()).add(v.opening)
        node["ends"].append({"opening": v.opening, "variation": v.id})
    if stats:
        _add_weights(root, [], stats, opening_ids)
    return root


def find_conflicts(variations: list[Variation]) -> list[str]:
    """Stellungen, in denen das Repertoire zwei verschiedene eigene Züge vorsieht."""
    seen: dict[tuple[str, str], dict[str, str]] = {}
    for v in variations:
        for m in v.moves:
            if m.color != v.side:
                continue
            key = (v.side, " ".join(x.uci for x in v.moves[: m.ply]))
            seen.setdefault(key, {}).setdefault(m.san, v.id)
    out = []
    for (_side, _), answers in seen.items():
        if len(answers) > 1:
            out.append(", ".join(f"{san} ({vid})" for san, vid in answers.items()))
    return out


def _reachable(piece: chess.Piece, a: chess.Square, b: chess.Square) -> bool:
    """Kann die Figur von a nach b ziehen oder dorthin wirken, wenn das Brett sonst leer wäre?

    Pläne zeigen Ideen („Lb2 drückt auf g7“), deshalb dürfen Pfeile durch Figuren hindurchgehen.
    Ein Pfeil, den die Figur nie ziehen könnte, ist dagegen ein Tippfehler.
    """
    df = chess.square_file(b) - chess.square_file(a)
    dr = chess.square_rank(b) - chess.square_rank(a)
    if piece.piece_type == chess.PAWN:
        fwd = 1 if piece.color == chess.WHITE else -1
        start = 1 if piece.color == chess.WHITE else 6
        if df == 0:
            return dr == fwd or (dr == 2 * fwd and chess.square_rank(a) == start)
        return abs(df) == 1 and dr == fwd
    if piece.piece_type == chess.KING:
        home = 0 if piece.color == chess.WHITE else 7
        castle = dr == 0 and abs(df) == 2 and chess.square_rank(a) == home and chess.square_file(a) == 4
        return castle or max(abs(df), abs(dr)) == 1
    empty = chess.Board(None)
    empty.set_piece_at(a, piece)
    return bool(empty.attacks_mask(a) & chess.BB_SQUARES[b])


def check_plan_shapes(board: chess.Board, owner: str, text: str) -> list[str]:
    """Prüft Pfeile und Felder eines Plans gegen die Endstellung. owner: Seite, deren Plan es ist ("w"/"b")."""
    msgs = []
    names = {"w": "Weiß", "b": "Schwarz"}
    for kind, items in PLAN_CMD_RE.findall(text):
        for item in (x.strip() for x in items.split(",")):
            if not item:
                continue
            color, sq = item[0], item[1:]
            if color not in "GRYBO":
                msgs.append(f"unbekannte Farbe in {item} (G, R, Y oder B)")
            if kind == "csl":
                if not re.fullmatch(r"[a-h][1-8]", sq):
                    msgs.append(f"ungültiges Feld {item}")
                continue
            if not re.fullmatch(r"[a-h][1-8][a-h][1-8]", sq):
                msgs.append(f"ungültiger Pfeil {item}")
                continue
            a, b = chess.parse_square(sq[:2]), chess.parse_square(sq[2:])
            piece = board.piece_at(a)
            arrow = f"Pfeil {sq[:2]}-{sq[2:]}"
            if piece is None:
                msgs.append(f"{arrow}: auf {sq[:2]} steht in der Endstellung keine Figur")
            elif ("w" if piece.color == chess.WHITE else "b") != owner:
                msgs.append(f"{arrow}: die Figur auf {sq[:2]} gehört nicht {names[owner]}")
            elif not _reachable(piece, a, b):
                msgs.append(f"{arrow}: {PIECE_DE[piece.piece_type]} auf {sq[:2]} kann nicht nach {sq[2:]}")
    return msgs


def validate(content_dir: Path, custom_dir: Path | None = None) -> list[Issue]:
    """Prüft content/ und (mit ``custom_dir``) die eigenen Linien; Probleme dort sind nur Warnungen mit Dateipfad."""
    issues: list[Issue] = []
    openings = load_all(content_dir, issues, custom_dir)
    for o in openings.values():
        for v in o.variations:
            if v.custom:
                own: list[Issue] = []
                _validate_variation(v, f"{o.id}/{v.id}", own)
                for m in v.moves:  # Pfeil am Zug: muss von einer Figur des Ziehenden ausgehen und passen
                    for a, b, _ in m.arrows:
                        for msg in check_plan_shapes(chess.Board(m.fen_before), m.color, f"[%cal G{a}{b}]"):
                            own.append(Issue("error", "", f"Zug {m.san}: {msg}"))
                path = custom_dir / o.id / f"{v.id}.pgn" if custom_dir else Path(v.id)
                issues += [Issue("warning", str(path), i.message) for i in own]
                continue
            _validate_variation(v, f"{o.id}/{v.id}", issues, curated=True)
        for c in find_conflicts(o.variations):
            issues.append(
                Issue(
                    "warning", o.id, f"zwei eigene Züge in derselben Stellung: {c} – im gemischten Modus gelten beide"
                )
            )
    return issues


def _validate_variation(v: Variation, where: str, issues: list[Issue], curated: bool = False) -> None:  # noqa: C901 (Bestand, Aufteilen wäre ein Umbau)
    """Legalität, Pfeile und (nur bei gepflegten Inhalten) Tipps, Zusammenfassung und Länge der Pläne."""
    mine = [m for m in v.moves[v.start :] if m.color == v.side]
    if not mine:
        issues.append(Issue("error", where, "keine Züge für den Lernenden"))
    missing = [m.san for m in mine if not m.hint]
    if missing and curated:
        issues.append(Issue("warning", where, f"{len(missing)} eigene Züge ohne Tipp"))
    if curated and not (v.summary.why or v.summary.my_ideas):
        issues.append(Issue("warning", where, "keine Zusammenfassung"))
    # Pläne: kurz, höchstens drei, Pfeile passend zur Endstellung
    final = chess.Board()
    for m in v.moves:
        final.push_uci(m.uci)
    opp = "b" if v.side == "w" else "w"
    for owner, label, ideas in ((v.side, "Plan", v.summary.my_ideas), (opp, "Gegner-Plan", v.summary.opponent_ideas)):
        if len(ideas) > PLAN_MAX_ITEMS:
            issues.append(Issue("warning", where, f"{len(ideas)} {label}e, höchstens {PLAN_MAX_ITEMS}"))
        for idea in ideas:
            plain = " ".join(PLAN_CMD_RE.sub("", idea).split())
            if len(plain.split()) > PLAN_MAX_WORDS:
                issues.append(Issue("warning", where, f"{label} zu lang ({len(plain.split())} Wörter): {plain}"))
            for msg in check_plan_shapes(final, owner, idea):
                issues.append(Issue("error", where, f"{label} „{plain}“: {msg}"))
    if v.quiz:
        plain = " ".join(PLAN_CMD_RE.sub("", v.quiz).split())
        if not plain:
            issues.append(Issue("error", where, "Quiz ohne Frage"))
        elif len(plain.split()) > QUIZ_MAX_WORDS:
            issues.append(Issue("warning", where, f"Quiz-Frage zu lang ({len(plain.split())} Wörter): {plain}"))
        arrows = [i for k, items in PLAN_CMD_RE.findall(v.quiz) if k == "cal" for i in items.split(",") if i.strip()]
        if not arrows:
            issues.append(Issue("error", where, "Quiz ohne Lösung: ein Pfeil [%cal …] fehlt"))
        if any(k == "csl" for k, _ in PLAN_CMD_RE.findall(v.quiz)):
            issues.append(Issue("warning", where, "Quiz: markierte Felder [%csl …] zählen nicht als Lösung"))
        for msg in check_plan_shapes(final, v.side, v.quiz):
            issues.append(Issue("error", where, f"Quiz „{plain}“: {msg}"))
    # Pfeile in Zugkommentaren müssen von einer Figur ausgehen (vor oder nach dem Zug)
    for m in v.moves:
        before = chess.Board(m.fen_before)
        after = before.copy()
        after.push_uci(m.uci)
        for a, b, _ in m.arrows:
            sq = chess.parse_square(a)
            if before.piece_at(sq) is None and after.piece_at(sq) is None:
                issues.append(
                    Issue("warning", where, f"Kommentar zu {m.san}: Pfeil {a}-{b} beginnt auf einem leeren Feld")
                )
    for m in v.moves:
        for alt in m.alternatives:
            if alt.uci == m.uci:
                issues.append(Issue("error", where, f"Alternative {alt.san} ist der Hauptzug"))
