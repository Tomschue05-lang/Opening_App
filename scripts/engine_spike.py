"""P12-Spike: Engine-Durchsatz und Kosten (WASM über Node gegen natives Stockfish, python-chess als UCI-Treiber).

Nur Messung, kein Produktionscode. Aufruf (Warehouse nur lesend):
  uv run python scripts/engine_spike.py --db data/warehouse.duckdb --native /pfad/stockfish
  -n 150 --crit 12 --procs 8 --out ergebnis.json
"""

from __future__ import annotations

import argparse
import json
import math
import os
import random
import shutil
import statistics
import sys
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import chess
import chess.engine

ROOT = Path(__file__).resolve().parents[1]
WASM_JS = Path(os.environ.get("WASM_JS", ROOT / "frontend/node_modules/stockfish/bin/stockfish-19-lite-single.js"))
HASH = 32


def win(cp: float) -> float:
    c = max(-1000.0, min(1000.0, cp))
    return 50 + 50 * (2 / (1 + math.exp(-0.00368208 * c)) - 1)


def load_positions(db: str, n: int, seed: int) -> list[dict]:
    import duckdb

    con = duckdb.connect(db, read_only=True)
    rows = con.sql(
        "select hash_before, any_value(fen_before), min(ply) from fact_move group by 1 order by 1"
    ).fetchall()
    total = len(rows)
    random.Random(seed).shuffle(rows)
    pos = [{"hash": str(h), "fen": f} for h, f, _ in rows if not chess.Board(f).is_game_over()][:n]
    return pos, total


def spawn(kind: str, native: str | None, threads: int = 1) -> chess.engine.SimpleEngine:
    if kind == "wasm":
        node = shutil.which("node")
        eng = chess.engine.SimpleEngine.popen_uci([node, str(WASM_JS)], cwd=str(WASM_JS.parent))
        eng.configure({"Hash": HASH})
    else:
        eng = chess.engine.SimpleEngine.popen_uci([native])
        eng.configure({"Hash": HASH, "Threads": threads})
    return eng


def analyse(eng, fen: str, depth: int, multipv: int) -> dict:
    board = chess.Board(fen)
    t = time.perf_counter()
    infos = eng.analyse(board, chess.engine.Limit(depth=depth), multipv=multipv, game=object())
    dt = time.perf_counter() - t
    out = []
    for i in infos:
        s = i["score"].white()
        out.append(
            {
                "cp": s.score(mate_score=10000),
                "move": i["pv"][0].uci() if i.get("pv") else None,
                "nodes": i.get("nodes"),
            }
        )
    return {"lines": out, "t": dt}


def worker(args):
    kind, native, fens, depth, multipv, threads = args
    eng = spawn(kind, native, threads)
    res = []
    for f in fens:
        res.append(analyse(eng, f, depth, multipv))
    eng.quit()
    return res


def run(kind, native, positions, depth, multipv, procs, threads=1):
    """Gibt (Ergebnisse in Eingabereihenfolge, Wanduhrzeit) zurück."""
    fens = [p["fen"] for p in positions]
    chunks = [fens[i::procs] for i in range(procs)]
    t = time.perf_counter()
    with ProcessPoolExecutor(procs) as ex:
        parts = list(ex.map(worker, [(kind, native, c, depth, multipv, threads) for c in chunks]))
    wall = time.perf_counter() - t
    res = [None] * len(fens)
    for k, part in enumerate(parts):
        for j, r in enumerate(part):
            res[k + j * procs] = r
    return res, wall


def rss_mb(kind, native) -> float:
    """Resident-Speicher eines Engineprozesses nach einer Stellung (MB)."""
    import subprocess

    eng = spawn(kind, native)
    analyse(eng, chess.STARTING_FEN, 12, 1)
    pid = eng.transport.get_pid()
    out = subprocess.run(["ps", "-o", "rss=", "-p", str(pid)], capture_output=True, text=True).stdout.strip()  # noqa: S603, S607
    eng.quit()
    return int(out) / 1024 if out else float("nan")


def compare(a, b):
    d = [abs(x["lines"][0]["cp"] - y["lines"][0]["cp"]) for x, y in zip(a, b, strict=False)]
    dw = [abs(win(x["lines"][0]["cp"]) - win(y["lines"][0]["cp"])) for x, y in zip(a, b, strict=False)]
    same = sum(x["lines"][0]["move"] == y["lines"][0]["move"] for x, y in zip(a, b, strict=False)) / len(a)
    return {
        "cp_median": statistics.median(d),
        "cp_mean": statistics.mean(d),
        "cp_p90": sorted(d)[int(0.9 * (len(d) - 1))],
        "win_mean": statistics.mean(dw),
        "win_p90": sorted(dw)[int(0.9 * (len(dw) - 1))],
        "same_best": same,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", required=True)
    ap.add_argument("--native", required=True)
    ap.add_argument("-n", type=int, default=150)
    ap.add_argument("--crit", type=int, default=12, help="Stellungen für Tiefe 18 MultiPV 3")
    ap.add_argument("--procs", type=int, default=8)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--out", default="engine_spike.json")
    a = ap.parse_args()

    pos, total_unique = load_positions(a.db, a.n, a.seed)
    R: dict = {"n": len(pos), "unique_in_db": total_unique}
    R["rss_mb"] = {"wasm": rss_mb("wasm", None), "native": rss_mb("native", a.native)}
    print("rss", R["rss_mb"], flush=True)

    # d12, 1 Prozess und N Prozesse (Stichprobe für 1 Prozess kleiner)
    small = pos[: max(20, a.n // 3)]
    for kind in ("wasm", "native"):
        r1, w1 = run(kind, a.native, small, 12, 1, 1)
        rn, wn = run(kind, a.native, pos, 12, 1, a.procs)
        R[f"{kind}_d12"] = {
            "single_pos_per_s": len(small) / w1,
            "multi_pos_per_s": len(pos) / wn,
            "procs": a.procs,
            "median_s": statistics.median(x["t"] for x in r1),
            "res": rn,
            "single_res": r1,
        }
        print(kind, "d12", R[f"{kind}_d12"]["single_pos_per_s"], R[f"{kind}_d12"]["multi_pos_per_s"], flush=True)

    # Determinismus bei Threads=1: zweiter Lauf auf denselben Stellungen (frischer Prozess)
    for kind in ("wasm", "native"):
        again, _ = run(kind, a.native, small, 12, 1, 1)
        base = R[f"{kind}_d12"]["single_res"]
        R[f"{kind}_determinism"] = sum(
            [x["lines"][0]["cp"], x["lines"][0]["move"]] == [y["lines"][0]["cp"], y["lines"][0]["move"]]
            for x, y in zip(base, again, strict=False)
        ) / len(small)
        # und: dasselbe Ergebnis bei 1 Prozess und bei N Prozessen (Verteilung egal)?
        multi = R[f"{kind}_d12"]["res"]
        idx = {p["fen"]: i for i, p in enumerate(pos)}
        R[f"{kind}_determinism_1_vs_n"] = sum(
            base[i]["lines"][0]["cp"] == multi[idx[p["fen"]]]["lines"][0]["cp"] for i, p in enumerate(small)
        ) / len(small)
    print("det", R["wasm_determinism"], R["native_determinism"], flush=True)

    # Übereinstimmung d12 wasm gegen native
    R["cmp_d12"] = compare(R["wasm_d12"]["res"], R["native_d12"]["res"])
    print(R["cmp_d12"], flush=True)

    # Kritische Stellungen: d12-Sprung der Gewinnchance >= 10 % (Zug im Spiel) -> Anteil schätzen
    crit_fens = pos[: a.crit]
    for kind in ("wasm", "native"):
        t = []
        res = []
        eng = spawn(kind, a.native)
        for p in crit_fens:
            r = analyse(eng, p["fen"], 18, 3)
            res.append(r)
            t.append(r["t"])
        eng.quit()
        R[f"{kind}_d18mpv3"] = {
            "median_s": statistics.median(t),
            "mean_s": statistics.mean(t),
            "max_s": max(t),
            "res": res,
        }
        print(kind, "d18", R[f"{kind}_d18mpv3"]["median_s"], flush=True)
    R["cmp_d18"] = compare(R["wasm_d18mpv3"]["res"], R["native_d18mpv3"]["res"])
    # native mit 4 Threads bei d18 (Wanduhr), nur Information
    eng = spawn("native", a.native, 4)
    t4 = [analyse(eng, p["fen"], 18, 3)["t"] for p in crit_fens]
    eng.quit()
    R["native_d18mpv3_threads4_median_s"] = statistics.median(t4)

    # Sprünge: Anteil der Züge (fact_move: hash_before -> hash_after) mit Verlust >= 10 % Gewinnchance aus d12 native
    R["jump_share"] = jump_share(a, R)

    for k in list(R):
        if isinstance(R[k], dict) and "res" in R[k]:
            R[k].pop("res")
            R[k].pop("single_res", None)
    Path(a.out).write_text(json.dumps(R, indent=1, default=str))
    print(json.dumps(R, indent=1, default=str))


def jump_share(a, R, k=60):
    """Stichprobe zusammenhängender Zugpaare (Stellung vor und nach dem Zug) mit nativem d12."""
    import duckdb

    con = duckdb.connect(a.db, read_only=True)
    rows = con.sql(
        "select fen_before, uci, color, by_me from fact_move where ply between 6 and 30 "
        "using sample 400 rows (reservoir, 7)"
    ).fetchall()[:k]
    eng = spawn("native", a.native)
    losses = []
    for fen, uci, _color, _by_me in rows:
        b = chess.Board(fen)
        before = analyse(eng, fen, 12, 1)["lines"][0]["cp"]
        b.push_uci(uci)
        if b.is_game_over():
            continue
        after = analyse(eng, b.fen(), 12, 1)["lines"][0]["cp"]
        sign = 1 if fen.split()[1] == "w" else -1
        losses.append(win(sign * before) - win(sign * after))
    eng.quit()
    n = len(losses)
    return {"n": n, "share_ge10": sum(x >= 10 for x in losses) / n, "share_ge5": sum(x >= 5 for x in losses) / n}


if __name__ == "__main__":
    sys.exit(main())
