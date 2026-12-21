"""L6b: Güte der Taktik-Erkennung an der Lichess-Stichprobe (CC0), Mindestwerte je Motiv (Stand `t2`)."""

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import measure_tactics as mt  # noqa: E402

# (Mindestpräzision, Mindesttrefferquote), knapp unter dem gemessenen Wert. Unter dem Ziel (80 % / 60 %): overload.
MIN = {
    "fork": (0.95, 0.85),
    "pin": (0.85, 0.60),
    "skewer": (0.95, 0.85),
    "discovered": (0.85, 0.55),
    "double_check": (0.95, 0.90),
    "back_rank": (0.85, 0.95),
    "hanging": (0.85, 0.85),
    "overload": (0.65, 0.05),
    "mate": (0.95, 0.95),
}


@pytest.fixture(scope="module")
def stat():
    return mt.measure()


def test_sample_small_enough():
    assert 0 < len(mt.load()) <= 600


@pytest.mark.parametrize("motif", MIN)
def test_motif_quality(stat, motif):
    p, r = MIN[motif]
    assert stat[motif]["precision"] >= p, stat[motif]
    assert stat[motif]["recall"] >= r, stat[motif]
