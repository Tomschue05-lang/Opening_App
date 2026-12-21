"""L6b: Güte der Taktik-Erkennung (``warehouse/tactics.py``) an Lichess-Puzzles messen.

Daten: Lichess-Puzzle-Datenbank, CC0 (https://database.lichess.org/#puzzles).
Stichprobe: tests/fixtures/lichess-puzzles-sample.csv.

  uv run python scripts/measure_tactics.py                 # misst die gespeicherte Stichprobe (offline)
  uv run python scripts/measure_tactics.py --build ROHDATEI.csv   # Stichprobe neu ziehen (erste Zeilen der Lichess-CSV)

Je Puzzle: FEN nach dem ersten Zug des Gegners, Lösungslinie = ``Moves[1:]`` (Angreifer zuerst).
Positiv = Lichess-Thema vorhanden, negativ = Thema fehlt (Etikettenrauschen möglich: ein Puzzle ohne „fork“ kann
trotzdem eine Gabel enthalten, das drückt die gemessene Präzision).
"""

from __future__ import annotations

import csv
import random
import sys
from pathlib import Path

import chess

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))
from opening_trainer.warehouse import tactics as tc  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SAMPLE = ROOT / "tests" / "fixtures" / "lichess-puzzles-sample.csv"
LICENSE = "# Lichess-Puzzle-Datenbank (https://database.lichess.org/#puzzles), CC0. Auswahl: measure_tactics.py --build"
N = 30
# Motiv → Lichess-Themen (positiv). exchange_order und greek_gift haben kein Lichess-Thema.
THEMES = {
    "fork": {"fork"},
    "pin": {"pin"},
    "skewer": {"skewer"},
    "discovered": {"discoveredAttack"},
    "double_check": {"doubleCheck"},
    "back_rank": {"backRankMate"},
    "hanging": {"hangingPiece"},
    "overload": {"deflection", "attraction"},
    "mate": {"mateIn1", "mateIn2", "mateIn3"},
}


def _negative_ok(motif: str, themes: set[str]) -> bool:
    if motif == "mate":
        return not any(t.startswith("mate") or t == "mate" for t in themes)
    return not themes & THEMES[motif]


def build(raw: Path) -> None:
    rng = random.Random(6)  # noqa: S311  (nur Auswahl, keine Kryptografie)
    rows = []
    with raw.open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            if 1000 <= int(r["Rating"]) <= 2000:
                b = chess.Board(r["FEN"])
                mv = r["Moves"].split()
                b.push_uci(mv[0])
                rows.append((r["PuzzleId"], b.fen(), " ".join(mv[1:]), r["Rating"], set(r["Themes"].split())))
    picked: dict[str, dict] = {}
    for motif in THEMES:
        pos = [x for x in rows if x[4] & THEMES[motif]]
        neg = [x for x in rows if _negative_ok(motif, x[4])]
        for sign, pool in (("+", pos), ("-", neg)):
            for x in rng.sample(pool, N):
                d = picked.setdefault(x[0], {"row": x, "for": []})
                d["for"].append(motif + sign)
    SAMPLE.parent.mkdir(parents=True, exist_ok=True)
    with SAMPLE.open("w", encoding="utf-8", newline="") as f:
        f.write(LICENSE + "\n")
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["PuzzleId", "FEN", "PV", "Rating", "Themes", "For"])
        for pid, d in picked.items():
            _, fen, pv, rating, themes = d["row"]
            w.writerow([pid, fen, pv, rating, " ".join(sorted(themes)), " ".join(d["for"])])
    print(f"{len(picked)} Puzzles gespeichert: {SAMPLE}")


def load() -> list[dict]:
    with SAMPLE.open(encoding="utf-8", newline="") as f:
        f.readline()  # Lizenzzeile
        return list(csv.DictReader(f))


def measure(rows: list[dict] | None = None) -> dict[str, dict[str, float]]:
    rows = rows if rows is not None else load()
    stat = {m: {"tp": 0, "fp": 0, "fn": 0, "tn": 0} for m in THEMES}
    for r in rows:
        ctx = tc.make_ctx(chess.Board(r["FEN"]), r["PV"].split())
        found = {h.motif for h in tc.detect(ctx)}
        for tag in r["For"].split():
            motif, sign = tag[:-1], tag[-1]
            hit = motif in found
            key = ("tp" if hit else "fn") if sign == "+" else ("fp" if hit else "tn")
            stat[motif][key] += 1
    for s in stat.values():
        s["precision"] = s["tp"] / (s["tp"] + s["fp"]) if s["tp"] + s["fp"] else 0.0
        s["recall"] = s["tp"] / (s["tp"] + s["fn"]) if s["tp"] + s["fn"] else 0.0
    return stat


def table(stat: dict[str, dict[str, float]]) -> str:
    out = ["| Motiv | TP | FN | FP | TN | Präzision | Trefferquote |", "|---|---|---|---|---|---|---|"]
    for m, s in stat.items():
        out.append(
            f"| {m} | {s['tp']} | {s['fn']} | {s['fp']} | {s['tn']} | {s['precision']:.0%} | {s['recall']:.0%} |"
        )
    return "\n".join(out)


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--build":
        build(Path(sys.argv[2]))
    print(table(measure()))
