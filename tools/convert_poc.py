"""Einmalige Umwandlung der POC (pirc-lernapp.html) in content/pirc/ (PGN + opening.toml).

Aufruf:  uv run python tools/convert_poc.py
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import chess
import chess.pgn

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "pirc-lernapp.html"
OUT = ROOT / "content" / "pirc"

COLOR = {"p": "green", "t": "red", "h": "yellow", "e": "blue"}


def q(s: str) -> str:
    """TOML-String (JSON-Escapes sind in TOML-Basic-Strings gültig)."""
    return json.dumps(s, ensure_ascii=False)


def task_to_pgn(t: dict) -> str:
    game = chess.pgn.Game()
    game.headers["Event"] = t["title"]
    game.headers["Site"] = "Opening-Trainer"
    for k in ("Date", "Round", "White", "Black", "Result"):
        game.headers[k] = {"Date": "????.??.??", "Result": "*"}.get(k, "?")
    notes, hints, ok, alt = t.get("notes", {}), t.get("hints", {}), t.get("ok", {}), t.get("alt", {})

    node: chess.pgn.GameNode = game
    for i, san in enumerate(t["moves"]):
        board = node.board()
        move = board.parse_san(san)
        key = str(i + 1)  # POC: Notizen hängen an der Anzahl gespielter Halbzüge

        # Nebenvarianten (Alternativen zum Zug dieser Linie) zuerst, damit der Hauptzug Variante 0 ist
        child = node.add_variation(move)
        alt_here = alt.get(key, {})
        alt_sans = list(dict.fromkeys(list(ok.get(key, [])) + list(alt_here)))
        for a in alt_sans:
            try:
                am = board.parse_san(a)
            except ValueError:
                print(f"  {t['id']}: Alternative {a} nach Halbzug {i} illegal, übersprungen", file=sys.stderr)
                continue
            if am == move:
                continue
            v = node.add_variation(am)
            if a in alt_here:
                v.comments = [alt_here[a]]
            if a not in ok.get(key, []):
                v.nags.add(chess.pgn.NAG_DUBIOUS_MOVE)

        n = notes.get(key)
        parts = []
        if n:
            parts.append(n["t"])
            arrows = [
                chess.pgn.Arrow(chess.parse_square(a), chess.parse_square(b), color=COLOR.get(k, "green"))
                for a, b, k, *_ in n.get("a", [])
            ] + [
                chess.pgn.Arrow(chess.parse_square(s), chess.parse_square(s), color="yellow")
                for s in n.get("m", [])
            ]
            child.set_arrows(arrows)
        if key in hints:
            parts.append(f"[%hint {hints[key]}]")
        child.comments = [" ".join(parts)] if parts else []
        node = child

    return str(game.accept(chess.pgn.StringExporter(columns=100))) + "\n"


def main() -> None:
    html = SRC.read_text(encoding="utf-8")
    data = json.loads(re.search(r'<script id="data" type="application/json">(.*?)</script>', html, re.S).group(1))
    OUT.mkdir(parents=True, exist_ok=True)

    toml = [
        'name = "Pirc-Verteidigung"',
        'side = "black"',
        q_line("description", "1.e4 d6 2.d4 Sf6 3.Sc3 g6: Schwarz lässt Weiß das große Zentrum und greift es "
               "später mit ...e5 oder ...c5 an. Übernommen aus der POC (9 Level, 40 Zugfolgen)."),
        "",
    ]
    for lv in data["levels"]:
        toml += ["[[groups]]", f'id = "l{lv["n"]}"', f"name = {q(lv['name'])}", f"description = {q(lv['sub'])}", ""]

    for t in data["tasks"]:
        fname = f"{t['id']}.pgn"
        (OUT / fname).write_text(task_to_pgn(t), encoding="utf-8")
        toml += [
            "[[variations]]",
            f'id = "{t["id"]}"',
            f'file = "{fname}"',
            f'group = "l{t["lvl"]}"',
            f"title = {q(t['title'])}",
            f"intro = {q(t['intro'])}",
        ]
        if t["side"] != "b":
            toml.append('side = "white"')
        if t.get("start"):
            toml.append(f"start = {t['start']}")
        plans = t.get("plans", {})
        toml += [
            "[variations.summary]",
            'why = ""',
            "my_ideas = [" + ", ".join(q(p) for p in plans.get("me", [])) + "]",
            "opponent_ideas = [" + ", ".join(q(p) for p in plans.get("opp", [])) + "]",
            'continuation = ""',
            "",
        ]
    (OUT / "opening.toml").write_text("\n".join(toml), encoding="utf-8")
    print(f"{len(data['tasks'])} Variationen nach {OUT} geschrieben")


def q_line(key: str, value: str) -> str:
    return f"{key} = {q(value)}"


if __name__ == "__main__":
    main()
