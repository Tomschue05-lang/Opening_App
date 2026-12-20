from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.content import load_all


@pytest.fixture(scope="module")
def client():
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent")))


@pytest.fixture(scope="module")
def data():
    return load_all(CONTENT_DIR, [])


def keys(r):
    return set(r.json()["variations"])


def test_mixed_all(client, data):
    r = client.get("/api/mixed")
    assert r.status_code == 200
    assert len(keys(r)) == sum(len(o.variations) for o in data.values())


def test_mixed_openings_list(client, data):
    ids = [o.id for o in data.values() if o.variations][:2]
    r = client.get("/api/mixed", params={"openings": ",".join(ids)})
    assert r.status_code == 200
    assert {k.split("/")[0] for k in keys(r)} == set(ids)


def test_mixed_single_opening_param_still_works(client, data):
    oid = next(o.id for o in data.values() if o.variations)
    r = client.get("/api/mixed", params={"opening": oid})
    assert {k.split("/")[0] for k in keys(r)} == {oid}


def test_mixed_variations(client, data):
    o = next(o for o in data.values() if len(o.variations) > 1)
    want = [f"{o.id}/{v.id}" for v in o.variations[:2]]
    r = client.get("/api/mixed", params={"variations": ",".join(want)})
    assert keys(r) == set(want)


def test_mixed_only_white_gives_white_only(client, data):
    ids = [o.id for o in data.values() if o.side == "w" and o.variations]
    r = client.get("/api/mixed", params={"openings": ",".join(ids)}).json()
    assert r["counts"]["b"] == 0 and r["counts"]["w"] > 0
    assert r["trees"]["b"]["children"] == []


def test_mixed_unknown_ids_404_with_name(client):
    r = client.get("/api/mixed", params={"openings": "gibt-es-nicht"})
    assert r.status_code == 404 and "gibt-es-nicht" in r.json()["detail"]
    r = client.get("/api/mixed", params={"variations": "pirc/nope"})
    assert r.status_code == 404 and "pirc/nope" in r.json()["detail"]
    r = client.get("/api/mixed", params={"variations": "xx/yy"})
    assert r.status_code == 404 and "xx" in r.json()["detail"]
    assert client.get("/api/mixed", params={"opening": "zzz"}).status_code == 404


def test_overview_has_preview_fen(client):
    ops = client.get("/api/openings").json()["openings"]
    assert ops
    for o in ops:
        parts = o["fen"].split()
        assert len(parts) == 6 and len(parts[0].split("/")) == 8, o["id"]
