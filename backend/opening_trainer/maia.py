"""Maia-2 als menschlich spielender Gegner (optional, Extra ``maia``).

Maia-2 (CSSLab, MIT-Lizenz) sagt voraus, welchen Zug ein Mensch einer
bestimmten Elo spielen würde. Das Paket bringt PyTorch mit und ist deshalb ein
optionales Extra: ``uv run --extra maia trainer`` (``.python-version`` legt Python 3.12 fest). Ohne das
Paket importiert dieses Modul trotzdem fehlerfrei; ``available()`` sagt dann,
warum Maia fehlt, und der Endpunkt antwortet mit 503.

Erkenntnisse aus dem Spike (ANFORDERUNGEN 7.1):

- Elo wird in 11 Stufen verarbeitet; alles unter 1100 bzw. ab 2000 wird still
  gekappt. Darum klemmen wir auf ``ELO_MIN``..``ELO_MAX``.
- Maia-2 ist ohne die ersten 10 Halbzüge jeder Partie trainiert und spielt dort
  Unsinn (nach 1.e4 e5 z. B. Ke2). Vor ``MIN_PLY`` entscheidet deshalb nie Maia,
  sondern das Repertoire (siehe ``choose_book`` und der Endpunkt in ``app.py``).
- Bei Matt oder Patt darf ``inference_each`` nicht aufgerufen werden (ValueError).
- maia2 schreibt Fortschritt mit ``print``/gdown nach stdout; das lenken wir nach
  stderr um.
"""

from __future__ import annotations

import contextlib
import hashlib
import importlib.util
import logging
import os
import random
import sys
import threading
import time
from collections.abc import Callable, Iterable
from dataclasses import dataclass, field
from pathlib import Path

import chess

log = logging.getLogger(__name__)

ELO_MIN = 1100
ELO_MAX = 2000
MIN_PLY = 10
TOP_K = 8
PY_OK = sys.version_info < (3, 13)  # maia2/torch 2.8: nur Python 3.11/3.12
MIN_P = 0.01

INSTALL_HINT = (
    "Maia ist nicht installiert. Starten mit: uv run --extra maia trainer "
    "(lädt PyTorch, ca. 1,4 GB; beim ersten Zug wird das Modell geladen, ca. 280 MB)."
)

#: Ordner für die Modell-Datei (``rapid_model.pt``), per Umgebungsvariable änderbar.
MODEL_DIR_ENV = "OPENING_TRAINER_MAIA_DIR"
#: ``rapid`` (Standard) oder ``blitz``.
MODEL_TYPE_ENV = "OPENING_TRAINER_MAIA_TYPE"

#: Überschreibt die erwartete SHA-256 der Gewichtsdatei (z. B. nach einem Modell-Update).
SHA256_ENV = "OPENING_TRAINER_MAIA_SHA256"

#: Erwartete SHA-256 der Gewichtsdateien je Modelltyp. Die Dateien sind Pickles (torch.load):
#: Eine manipulierte Datei könnte beim Laden beliebigen Code ausführen, deshalb wird vor dem
#: Laden geprüft. Der Wert für ``rapid`` stammt aus der von maia2 heruntergeladenen
#: ``rapid_model.pt`` (279704570 Byte, Stand 12.4.2024), nicht aus einer offiziellen Quelle
#: (es gibt keine veröffentlichte Prüfsumme). Für ``blitz`` ist keiner hinterlegt: dort
#: muss ``OPENING_TRAINER_MAIA_SHA256`` gesetzt sein, sonst wird nicht geladen.
EXPECTED_SHA256: dict[str, str] = {
    "rapid": "65aae8465eed5e65df66a24ea7370715579f9e5435098d06fe18bdb1e267e997",
}

log = logging.getLogger(__name__)

#: Rohe Vorhersage: (fen, elo der Seite am Zug, elo des Gegners) -> ({uci: p}, Gewinnchance Weiß)
RawPredictor = Callable[[str, int, int], "tuple[dict[str, float], float]"]


def model_dir() -> Path:
    env = os.environ.get(MODEL_DIR_ENV)
    return Path(env) if env else Path.home() / ".cache" / "opening-trainer" / "maia2"


def expected_sha256(mtype: str) -> str | None:
    """Erwartete Prüfsumme (Umgebungsvariable vor Konstante), kleingeschrieben."""
    env = os.environ.get(SHA256_ENV, "").strip().lower()
    return env or EXPECTED_SHA256.get(mtype)


def file_sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_weights(path: Path, mtype: str | None = None) -> None:
    """Wirft RuntimeError, wenn die SHA-256 der Gewichtsdatei nicht stimmt (vor dem Laden)."""
    mtype = mtype or model_type()
    expected = expected_sha256(mtype)
    if not expected:
        msg = (
            f"Keine Prüfsumme für das Maia-Modell '{mtype}' hinterlegt; "
            f"Laden verweigert. {SHA256_ENV} setzen, um eine zu erlauben."
        )
        log.error(msg)
        raise RuntimeError(msg)
    actual = file_sha256(Path(path))
    if actual != expected:
        msg = (
            f"Maia-Gewichte {Path(path).name} haben die falsche SHA-256 "
            f"({actual}, erwartet {expected}); Datei wird nicht geladen."
        )
        log.error(msg)
        raise RuntimeError(msg)


@contextlib.contextmanager
def _verified_torch_load(torch_module):
    """Prüft jede per ``torch.load`` geladene Datei vor dem Entpickeln.

    maia2 lädt die Gewichte intern mit ``torch.load`` (Pickle, ``weights_only`` lässt sich
    von außen nicht setzen und würde das Konfigurationsobjekt im Checkpoint ablehnen).
    Der Wrapper greift auch direkt nach dem Download. Läuft unter dem Engine-Lock.
    """
    original = torch_module.load

    def checked(f, *args, **kwargs):
        if isinstance(f, str | os.PathLike):
            verify_weights(Path(f))
        else:
            raise RuntimeError("Maia-Gewichte ohne Dateipfad werden nicht geladen.")
        return original(f, *args, **kwargs)

    torch_module.load = checked
    try:
        yield
    finally:
        torch_module.load = original


def model_type() -> str:
    return os.environ.get(MODEL_TYPE_ENV, "rapid")


def clamp_elo(elo: float | int) -> int:
    return int(min(ELO_MAX, max(ELO_MIN, round(elo))))


def ply_of(board: chess.Board) -> int:
    """Halbzüge seit der Grundstellung laut FEN (Zugzähler und Seite am Zug)."""
    return (board.fullmove_number - 1) * 2 + (1 if board.turn == chess.BLACK else 0)


def _has_module(name: str) -> bool:
    if name in sys.modules:
        return sys.modules[name] is not None
    try:
        return importlib.util.find_spec(name) is not None
    except (ImportError, ValueError):
        return False


#: Nach einem Ladefehler frühestens nach so vielen Sekunden neu versuchen (Warmup versucht sofort).
RETRY_AFTER_S = 60.0


def available() -> tuple[bool, str]:
    """(verfügbar, Grund). Importiert nichts Schweres und wirft nie."""
    if _engine.error and not _engine.can_retry():
        return False, _engine.error
    return _installed()


def _installed() -> tuple[bool, str]:
    """Sind Python-Version und Pakete in Ordnung (ohne den letzten Ladefehler zu beachten)?"""
    if not PY_OK:
        return False, (
            f"Maia-2 braucht Python 3.11 oder 3.12 (läuft: {sys.version_info.major}."
            f"{sys.version_info.minor}). " + INSTALL_HINT
        )
    for mod in ("maia2", "torch"):
        if not _has_module(mod):
            return False, INSTALL_HINT
    return True, ""


@dataclass
class _Engine:
    """Lädt Maia beim ersten Zug, genau einmal (Singleton mit Lock)."""

    lock: threading.Lock = field(default_factory=threading.Lock)
    predictor: RawPredictor | None = None
    error: str = ""
    error_at: float = 0.0  # time.monotonic() des letzten Ladefehlers
    loading: bool = False

    def can_retry(self) -> bool:
        """Ist der letzte Ladefehler alt genug für einen neuen Versuch?"""
        return time.monotonic() - self.error_at >= RETRY_AFTER_S

    def get(self, force: bool = False) -> RawPredictor:
        # ``loading`` ist true, solange ein Thread das Modell lädt (Status für die Ladeanzeige)
        with self.lock:
            if self.predictor is None:
                if self.error and not force and not self.can_retry():
                    raise RuntimeError(self.error)
                self.loading = True
                try:
                    self.predictor = _load_predictor()
                    self.error = ""
                except (
                    Exception
                ) as e:  # Download/Ladefehler: merken, erst nach RETRY_AFTER_S oder per Warmup neu versuchen
                    log.warning("Maia konnte nicht geladen werden: %s", e, exc_info=True)
                    self.error = "Maia konnte nicht geladen werden. Bitte später erneut versuchen."
                    self.error_at = time.monotonic()
                    raise RuntimeError(self.error) from e
                finally:
                    self.loading = False
            return self.predictor

    def reset(self) -> None:
        with self.lock:
            self.predictor = None
            self.error = ""
            self.error_at = 0.0


_engine = _Engine()
_infer_lock = threading.Lock()


def _load_predictor() -> RawPredictor:
    """Lädt maia2 und das Modell. Lädt die Datei herunter, falls sie fehlt."""
    with contextlib.redirect_stdout(sys.stderr):
        import torch
        from maia2 import inference, model

        torch.set_num_threads(max(1, min(4, os.cpu_count() or 1)))
        d = model_dir()
        d.mkdir(parents=True, exist_ok=True)
        with _verified_torch_load(torch):
            m = model.from_pretrained(type=model_type(), device="cpu", save_root=str(d))
        prepared = inference.prepare()

    def predict(fen: str, elo_self: int, elo_oppo: int) -> tuple[dict[str, float], float]:
        with _infer_lock, contextlib.redirect_stdout(sys.stderr):
            return inference.inference_each(m, prepared, fen, elo_self, elo_oppo)

    return predict


def is_loading() -> bool:
    """Wird das Modell gerade geladen (Download oder Einlesen)?"""
    return _engine.loading


def is_ready() -> bool:
    """Ist das Modell schon geladen?"""
    return _engine.predictor is not None


def warmup() -> None:
    """Lädt das Modell vorab (für Hintergrundaufgaben); Fehler stehen danach in ``available()``."""
    if _installed()[0]:
        with contextlib.suppress(RuntimeError):
            _engine.get(force=True)  # ausdrücklicher Warmup: ein alter Fehler sperrt nicht


def reset() -> None:
    """Vergisst das geladene Modell (für Tests)."""
    _engine.reset()


def predict(fen: str, elo_opp: int, elo_self: int) -> dict:
    """Zugwahrscheinlichkeiten von Maia für die Seite am Zug.

    ``elo_opp`` ist die Elo des Gegners, also von Maia, die gerade zieht;
    ``elo_self`` die des Lernenden. Beide werden auf 1100..2000 geklemmt.

    Rückgabe: ``{"probs": [(uci, p), ...] absteigend, nur legale Züge,
    "win_prob": Gewinnchance für Weiß 0..1}``. ValueError bei ungültiger FEN
    oder wenn die Partie vorbei ist; RuntimeError, wenn Maia fehlt.
    """
    board = chess.Board(fen)  # ValueError bei ungültiger FEN
    if board.is_game_over(claim_draw=False):
        raise ValueError("Die Partie ist beendet (Matt oder Patt), es gibt keinen Zug.")
    ok, reason = available()
    if not ok:
        raise RuntimeError(reason)
    raw, win_prob = _engine.get()(board.fen(), clamp_elo(elo_opp), clamp_elo(elo_self))
    legal = {m.uci() for m in board.legal_moves}
    probs = sorted(((u, float(p)) for u, p in raw.items() if u in legal), key=lambda x: -x[1])
    return {"probs": probs, "win_prob": float(win_prob)}


def _sample(cands: list[tuple[str, float]], temperature: float, rng: random.Random) -> str:
    if temperature <= 0 or len(cands) == 1:
        return max(cands, key=lambda x: x[1])[0]
    weights = [p ** (1.0 / temperature) for _, p in cands]
    if sum(weights) <= 0:
        return rng.choice(cands)[0]
    return rng.choices([u for u, _ in cands], weights=weights, k=1)[0]


def choose(
    probs: list[tuple[str, float]],
    temperature: float,
    rng: random.Random,
    restrict: Iterable[str] | None = None,
) -> str:
    """Wählt einen Zug aus einer Maia-Verteilung.

    - Ohne ``restrict``: die 8 wahrscheinlichsten Züge, Züge unter 1 % fallen weg
      (der wahrscheinlichste bleibt immer). ``temperature=1`` zieht nach der
      Verteilung von Maia (menschlich gestreut), ``0`` immer den
      wahrscheinlichsten Zug, Werte dazwischen bzw. darüber schärfen bzw.
      glätten die Verteilung (``p ** (1/T)``).
    - Mit ``restrict`` (Liste von UCI-Zügen): nur diese Züge, nach Maia neu
      gewichtet (ohne 1 %-Schwelle, damit seltene Repertoire-Antworten möglich
      bleiben). Gibt es keine Überschneidung mit ``probs`` oder haben alle
      Wahrscheinlichkeit 0, wird gleich verteilt unter ``restrict`` gewählt.
    """
    ranked = sorted(probs, key=lambda x: -x[1])
    if restrict is not None:
        allowed = list(dict.fromkeys(restrict))
        if not allowed:
            raise ValueError("restrict ist leer")
        keep = set(allowed)
        cands = [(u, p) for u, p in ranked if u in keep and p > 0][:TOP_K]
        if not cands:
            return rng.choice(allowed)
        return _sample(cands, temperature, rng)
    if not ranked:
        raise ValueError("keine Züge zur Auswahl")
    top = ranked[:TOP_K]
    cands = [top[0]] + [(u, p) for u, p in top[1:] if p >= MIN_P]
    return _sample(cands, temperature, rng)


def choose_book(
    moves: list[str],
    temperature: float,
    rng: random.Random,
    weights: dict[str, float] | None = None,
) -> tuple[str, list[tuple[str, float]]]:
    """Wahl vor Halbzug 10: unter den Repertoire-Antworten, ohne Maia.

    Gleich verteilt oder nach ``weights`` (z. B. Lichess-Häufigkeiten); die
    Temperatur wirkt wie bei ``choose``. Rückgabe: (Zug, normierte Verteilung).
    """
    moves = list(dict.fromkeys(moves))
    if not moves:
        raise ValueError("keine Repertoire-Züge")
    raw = [max(0.0, float((weights or {}).get(u, 0.0 if weights else 1.0))) for u in moves]
    if sum(raw) <= 0:
        raw = [1.0] * len(moves)
    total = sum(raw)
    dist = sorted(((u, w / total) for u, w in zip(moves, raw, strict=False)), key=lambda x: -x[1])
    cands = [(u, p) for u, p in dist if p > 0]
    return _sample(cands, temperature, rng), dist
