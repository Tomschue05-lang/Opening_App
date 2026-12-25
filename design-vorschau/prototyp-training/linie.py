"""Erzeugt linie.js aus content/ruy-lopez/marshall.pgn samt Bewertungen. Start: uv run python design-vorschau/prototyp-training/linie.py"""
import json, re
from pathlib import Path
import chess.engine, chess.pgn
from opening_trainer import accuracy
here = Path(__file__).parent
game = chess.pgn.read_game(open("content/ruy-lopez/marshall.pgn", encoding="utf-8"))
node, js = accuracy.find_engine()
out = []
with chess.engine.SimpleEngine.popen_uci([node, str(js)]) as eng:
    for n in game.mainline():
        c = " ".join(n.comments)
        arrows = [[a[0], a[1:3], a[3:5]] for m in re.findall(r"\[%cal ([^\]]+)\]", c) for a in m.split(",")]
        hint = re.search(r"\[%hint ([^\]]+)\]", c)
        text = re.sub(r"\[%\w+ [^\]]*\]", "", c).strip()
        cp = eng.analyse(n.board(), chess.engine.Limit(depth=14))["score"].white().score(mate_score=1000)
        out.append(dict(san=n.san(), text=text, arrows=arrows, hint=hint[1] if hint else "", ev=round(cp / 100, 1)))
(here / "linie.js").write_text("export const LINIE = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(len(out), [o["ev"] for o in out])
