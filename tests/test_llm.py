"""Tests für den KI-Chat (llm.py): Fakten, Prompt, Spoiler-Schutz und Endpunkte.

Laufen ohne Netz, ohne Ollama und ohne Anthropic-Key: Ollama über ``httpx.MockTransport``,
Claude über einen Fake-Client.
"""

import json
from pathlib import Path

import anthropic
import chess
import httpx
import httpx2
import pytest
from fastapi.testclient import TestClient
from opening_trainer import llm
from opening_trainer.app import CONTENT_DIR, create_app

PIRC = ["e4", "d6", "d4", "Nf6", "Nc3", "g6", "f4", "Bg7", "Nf3", "O-O", "Bd3", "Na6", "O-O", "c5", "d5", "Bg4"]
SCHAEFER = ["e4", "e5", "Bc4", "Nc6", "Qh5"]
START = chess.STARTING_FEN


def board_after(sans):
    b = chess.Board()
    for s in sans:
        b.push_san(s)
    return b


def fen_after(sans):
    return board_after(sans).fen()


def ctx(**kw):
    kw.setdefault("fen", START)
    return llm.ChatContext(**kw)


def msgs(*pairs):
    return [
        llm.ChatMessage(role=r, content=c, **({"label": label} if label else {}))
        for r, c, *rest in pairs
        for label in [rest[0] if rest else ""]
    ]


def lines(resp):
    return [json.loads(x) for x in resp.text.splitlines() if x.strip()]


@pytest.fixture(autouse=True)
def clean_env(monkeypatch):
    for k in (
        "ANTHROPIC_API_KEY",
        "ANTHROPIC_AUTH_TOKEN",
        "ANTHROPIC_PROFILE",
        "TRAINER_CLAUDE_MODEL",
        "TRAINER_CLAUDE_EFFORT",
    ):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("TRAINER_LLM_MODEL", "qwen-test:1b")
    monkeypatch.setenv("OLLAMA_HOST", "http://ollama.test:11434")
    monkeypatch.setattr(llm.shutil, "which", lambda _: None)


@pytest.fixture
def client():
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent")))


# --------------------------------------------------------------------------- Notation und Fakten


def test_de_notation():
    assert llm.de("Nf3") == "Sf3"
    assert llm.de("O-O") == "0-0"
    assert llm.de("O-O-O") == "0-0-0"
    assert llm.de("e8=Q") == "e8=D"
    assert llm.de("Bxf7+") == "Lxf7+"


def test_line_text_from_white_and_black():
    b = chess.Board()
    mv = [chess.Move.from_uci(u) for u in ("e2e4", "e7e5", "g1f3")]
    assert llm.line_text(b, mv) == "1.e4 e5 2.Sf3"
    b2 = board_after(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6"])
    b2.push_san("O-O")
    assert llm.line_text(b2, [chess.Move.from_uci("c6c5")]) == "5...c5"
    b3 = board_after(PIRC[:-1])
    assert llm.line_text(b3, [chess.Move.from_uci("c8g4"), chess.Move.from_uci("h2h3")]) == "8...Lg4 9.h3"


def test_eval_words():
    assert "ausgeglichen" in llm.eval_words(10, None)
    assert "halber Bauer" in llm.eval_words(50, None)
    assert llm.eval_words(-50, None).startswith("Schwarz steht etwas besser")
    assert llm.eval_words(None, 3) == "Weiß setzt in 3 Zügen matt"
    assert llm.eval_words(None, -1) == "Schwarz setzt in 1 Zug matt"


def test_pin_bishop_knight_queen():
    facts = "\n".join(llm.board_facts(board_after(PIRC)))
    assert "Fesselungen:" in facts
    assert "Weiß: Sf3 ist durch Lg4 (Schwarz) an Dd1 gefesselt" in facts


def test_unprotected_attacked_piece():
    board = chess.Board("4k3/8/8/8/3q4/8/8/R3K3 w - - 0 1")
    assert any("Weiß: Ta1 wird von Schwarz (Dd4) angegriffen, ungedeckt" in a for a in llm.attacked(board, chess.WHITE))


def test_mate_threat_scholars_mate():
    board = board_after(SCHAEFER)
    assert llm.mate_threats(board) == ["4.Dxf7#"] or any("Dxf7#" in t for t in llm.mate_threats(board))
    text = llm.facts_text(ctx(fen=board.fen(), moves=SCHAEFER, side="b", mode="analysis"))
    assert "Mattdrohung" in text and "Dxf7#" in text


def test_pawn_structure():
    out = "\n".join(llm.pawn_structure(chess.Board("4k3/6pp/8/8/4P3/P7/P7/4K3 w - - 0 1")))
    assert "Doppelbauern auf der a-Linie" in out
    assert "isolierte Bauern" in out and "e4" in out
    assert "Freibauern" in out


def test_material_pawn_difference():
    b = board_after(["e4", "e5", "d4", "exd4", "c3", "dxc3"])
    text = llm.material(b)
    assert "Schwarz hat 2 Bauern mehr" in text


# --------------------------------------------------------------------------- Prompt


def engine(**kw):
    best = llm.EngineLine(cp=30, pv=["e2e4", "e7e5", "g1f3"])
    return llm.EngineInfo(depth=18, lines=[best], **kw)


def test_spoiler_protection_in_play_phase():
    summary = llm.Summary(
        why="Kernidee", my_ideas=["Lb2 drückt auf g7"], opponent_ideas=["Gegner droht"], continuation="weiter"
    )
    threat = llm.EngineLine(cp=20, pv=["e7e5"])
    c = ctx(side="b", mode="train", phase="play", summary=summary, engine=engine(threat=threat))
    system, _ = llm.build_prompt(c, msgs(("user", "Wie geht es weiter?")))
    assert "Beste Züge für" not in system
    facts = system.split("Fakten zur Stellung\n", 1)[1]
    assert "Hauptvariante" not in facts and "1.e4" not in facts.split("Stockfish", 1)[1]
    assert "Verrate keinen Zug" in system
    assert "Lb2 drückt auf g7" not in system and "Pläne für" not in system
    assert "Drohung (Nullzug" not in system


def test_analysis_mode_reveals_moves_and_plans():
    summary = llm.Summary(my_ideas=["Lb2 drückt auf g7"], opponent_ideas=["Gegner droht"])
    threat = llm.EngineLine(cp=20, pv=["e7e5"])
    c = ctx(side="b", mode="analysis", summary=summary, engine=engine(threat=threat))
    system, _ = llm.build_prompt(c, msgs(("user", "Was nun?")))
    assert "Beste Züge für Weiß" in system
    assert "1. 1.e4: " in system and "Hauptvariante: 1.e4 e5 2.Sf3" in system
    assert "Pläne für Schwarz" in system and "Lb2 drückt auf g7" in system
    assert "Drohung" in system  # schwache Drohungen nur als „keine akute Drohung“
    assert "Verrate keinen Zug" not in system


def test_done_phase_reveals_plans():
    summary = llm.Summary(why="Warum", my_ideas=["Plan A"])
    system, _ = llm.build_prompt(
        ctx(mode="train", phase="done", summary=summary, engine=engine()), msgs(("user", "Warum?"))
    )
    assert "Plan A" in system and "Beste Züge für Weiß" in system
    assert "Verrate keinen Zug" not in system


def test_history_label_prefix_and_leading_assistant_dropped():
    m = msgs(
        ("assistant", "Hallo"),
        ("user", "Erste Frage", "Stellung nach 1.e4"),
        ("assistant", "Antwort"),
        ("user", "Zweite"),
    )
    _, hist = llm.build_prompt(ctx(), m)
    assert hist[0] == {"role": "user", "content": "[Stellung nach 1.e4] Erste Frage"}
    assert [h["role"] for h in hist] == ["user", "assistant", "user"]
    assert hist[-1]["content"] == "Zweite"


def test_last_message_must_be_user():
    with pytest.raises(ValueError):
        llm.build_prompt(ctx(), msgs(("user", "Frage"), ("assistant", "Antwort")))
    with pytest.raises(ValueError):
        llm.build_prompt(ctx(), [])


def test_invalid_fen_raises():
    with pytest.raises(ValueError):
        llm.build_prompt(ctx(fen="kaputt"), msgs(("user", "Hi")))


def test_illegal_pv_moves_are_cut():
    c = ctx(mode="analysis", engine=llm.EngineInfo(depth=10, lines=[llm.EngineLine(cp=0, pv=["e2e4", "e2e4", "d7d5"])]))
    system, _ = llm.build_prompt(c, msgs(("user", "Hi")))
    assert "Hauptvariante: 1.e4\n" in system


# --------------------------------------------------------------------------- Endpunkte: Status


def ollama_transport(monkeypatch, handler):
    monkeypatch.setattr(llm, "TRANSPORT", httpx.MockTransport(handler))


class FakeClaudeClient:
    def __init__(self, api_key="sk-test", error=None, stop_reason="end_turn", chunks=("Hallo ", "Welt")):
        self.api_key = api_key
        self.error = error
        self.stop_reason = stop_reason
        self.chunks = chunks
        self.calls = []
        self.closed = False
        self.beta = self
        self.messages = self

    def stream(self, **kw):
        self.calls.append(kw)
        return self

    async def __aenter__(self):
        if self.error:
            raise self.error
        return self

    async def __aexit__(self, *a):
        return False

    @property
    def text_stream(self):
        async def gen():
            for c in self.chunks:
                yield c

        return gen()

    async def get_final_message(self):
        class U:
            output_tokens = 7

        class F:
            stop_reason = self.stop_reason
            model = "claude-opus-5-5"
            usage = U()

        return F()

    async def close(self):
        self.closed = True


def use_claude(monkeypatch, fake):
    monkeypatch.setattr(llm, "claude_client", lambda: fake)
    return fake


def test_status_ollama_not_running(client, monkeypatch):
    def handler(request):
        raise httpx.ConnectError("x", request=request)

    ollama_transport(monkeypatch, handler)
    use_claude(monkeypatch, FakeClaudeClient(api_key=None))
    p = client.get("/api/chat/status").json()["providers"]
    assert p["ollama"]["available"] is False
    assert "ollama serve" in p["ollama"]["install"]
    assert "ollama pull qwen-test:1b" in p["ollama"]["install"]


def test_status_ollama_without_model(client, monkeypatch):
    ollama_transport(monkeypatch, lambda r: httpx.Response(200, json={"models": [{"name": "andere:7b"}]}))
    use_claude(monkeypatch, FakeClaudeClient(api_key=None))
    o = client.get("/api/chat/status").json()["providers"]["ollama"]
    assert o["available"] is False
    assert o["install"] == ["ollama pull qwen-test:1b"]


def test_status_ollama_with_model(client, monkeypatch):
    ollama_transport(monkeypatch, lambda r: httpx.Response(200, json={"models": [{"name": "qwen-test:1b"}]}))
    use_claude(monkeypatch, FakeClaudeClient(api_key=None))
    o = client.get("/api/chat/status").json()["providers"]["ollama"]
    assert o["available"] is True and o["install"] == []


def test_status_claude_without_and_with_login(client, monkeypatch):
    ollama_transport(monkeypatch, lambda r: httpx.Response(200, json={"models": []}))
    use_claude(monkeypatch, FakeClaudeClient(api_key=None))
    c = client.get("/api/chat/status").json()["providers"]["claude"]
    assert c["available"] is False and c["install"][0] == "ant auth login"
    use_claude(monkeypatch, FakeClaudeClient(api_key="sk-x"))
    c = client.get("/api/chat/status").json()["providers"]["claude"]
    assert c["available"] is True and c["model"] == "claude-opus-5-5"


def test_warmup_posts_generate(client, monkeypatch):
    seen = []

    def handler(request):
        seen.append((request.url.path, json.loads(request.content)))
        return httpx.Response(200, json={})

    ollama_transport(monkeypatch, handler)
    assert client.post("/api/chat/warmup").json() == {"ok": True}
    assert seen and seen[0][0] == "/api/generate"
    assert seen[0][1]["options"] == {"num_ctx": 8192} and seen[0][1]["keep_alive"] == "15m"


# --------------------------------------------------------------------------- Endpunkte: Chat


def body(provider="ollama", **ctx_kw):
    return {
        "messages": [{"role": "user", "content": "Wer steht besser?"}],
        "context": {"fen": fen_after(["e4"]), "side": "w", "mode": "analysis", **ctx_kw},
        "provider": provider,
    }


def nd(*objs):
    return ("\n".join(json.dumps(o) for o in objs) + "\n").encode()


def test_chat_ollama_streams_and_payload(client, monkeypatch):
    sent = {}

    def handler(request):
        sent.update(json.loads(request.content))
        return httpx.Response(
            200,
            content=nd(
                {"message": {"content": "Weiß "}, "done": False},
                {"message": {"content": "steht gut."}, "done": False},
                {"message": {"content": ""}, "done": True, "eval_count": 5},
            ),
        )

    ollama_transport(monkeypatch, handler)
    out = lines(client.post("/api/chat", json=body()))
    assert [o["delta"] for o in out if "delta" in o] == ["Weiß ", "steht gut."]
    assert out[-1]["done"] is True and out[-1]["provider"] == "ollama" and out[-1]["tokens"] == 5
    assert sent["think"] is False
    assert sent["options"]["num_ctx"] == 8192
    assert sent["keep_alive"] == "15m"
    assert sent["model"] == "qwen-test:1b"
    assert sent["messages"][0]["role"] == "system" and "Fakten zur Stellung" in sent["messages"][0]["content"]


def test_chat_ollama_strips_think_block(client, monkeypatch):
    ollama_transport(
        monkeypatch,
        lambda r: httpx.Response(
            200,
            content=nd(
                {"message": {"content": "<thi"}},
                {"message": {"content": "nk>grübel</think>\n\nAntwort"}},
                {"message": {"content": "!"}, "done": True},
            ),
        ),
    )
    text = "".join(o.get("delta", "") for o in lines(client.post("/api/chat", json=body())))
    assert text == "Antwort!"


def test_chat_ollama_model_missing(client, monkeypatch):
    ollama_transport(monkeypatch, lambda r: httpx.Response(404, json={"error": "model 'qwen-test:1b' not found"}))
    out = lines(client.post("/api/chat", json=body()))
    assert len(out) == 1 and "ollama pull qwen-test:1b" in out[0]["error"]


def test_chat_ollama_unreachable(client, monkeypatch):
    def handler(request):
        raise httpx.ConnectError("x", request=request)

    ollama_transport(monkeypatch, handler)
    out = lines(client.post("/api/chat", json=body()))
    assert len(out) == 1 and "nicht erreichbar" in out[0]["error"]


def test_chat_claude_streams_with_expected_kwargs(client, monkeypatch):
    fake = use_claude(monkeypatch, FakeClaudeClient())
    out = lines(client.post("/api/chat", json=body("claude")))
    assert [o["delta"] for o in out if "delta" in o] == ["Hallo ", "Welt"]
    assert out[-1]["done"] is True and out[-1]["provider"] == "claude" and out[-1]["tokens"] == 7
    kw = fake.calls[0]
    assert kw["model"] == "claude-opus-5-5"
    assert kw["output_config"] == {"effort": "medium"}
    assert kw["betas"] == ["server-side-fallback-2026-07-01"]
    assert kw["fallbacks"] == "default"
    assert "thinking" not in kw and "temperature" not in kw
    assert "Fakten zur Stellung" in kw["system"]
    assert kw["messages"][-1]["role"] == "user"
    assert fake.closed


def test_chat_claude_model_env(client, monkeypatch):
    monkeypatch.setenv("TRAINER_CLAUDE_MODEL", "claude-sonnet-5-5")
    fake = use_claude(monkeypatch, FakeClaudeClient())
    client.post("/api/chat", json=body("claude"))
    assert fake.calls[0]["model"] == "claude-sonnet-5-5"


def test_chat_claude_refusal(client, monkeypatch):
    use_claude(monkeypatch, FakeClaudeClient(stop_reason="refusal", chunks=()))
    out = lines(client.post("/api/chat", json=body("claude")))
    assert "keine Antwort geben" in out[0]["delta"]
    assert out[-1]["done"] is True


def test_chat_claude_auth_error(client, monkeypatch):
    resp = httpx2.Response(401, request=httpx2.Request("POST", "https://api.anthropic.com"))
    err = anthropic.AuthenticationError(message="x", response=resp, body=None)
    use_claude(monkeypatch, FakeClaudeClient(error=err))
    out = lines(client.post("/api/chat", json=body("claude")))
    assert len(out) == 1 and "ant auth login" in out[0]["error"]


def test_chat_invalid_fen_is_400(client):
    b = body()
    b["context"]["fen"] = "kaputt"
    assert client.post("/api/chat", json=b).status_code == 400


def test_chat_last_message_assistant_is_400(client):
    b = body()
    b["messages"].append({"role": "assistant", "content": "Antwort"})
    assert client.post("/api/chat", json=b).status_code == 400
