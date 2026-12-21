import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location(
    "check_licenses", Path(__file__).parents[1] / ".github" / "scripts" / "check_licenses.py"
)
cl = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cl)


def test_simple_ids():
    assert cl.evaluate("MIT") is True
    assert cl.evaluate("GPL-3.0-or-later") is True
    assert cl.evaluate("BSD-3-Clause") is True
    assert cl.evaluate("Proprietary") is False


def test_expressions():
    assert cl.evaluate("Proprietary OR MIT") is True
    assert cl.evaluate("Proprietary AND MIT") is False
    assert cl.evaluate("(MIT OR Proprietary) AND Apache-2.0") is True
    assert cl.evaluate("GPL-2.0-only WITH Classpath-exception-2.0") is True
    assert cl.evaluate("GPL-2.0+") is True


def test_missing_license():
    assert cl.evaluate("NOASSERTION") is None
    assert cl.evaluate("") is None


def test_find_violations():
    sbom = {
        "packages": [
            {"name": "ok", "versionInfo": "1", "licenseConcluded": "NOASSERTION", "licenseDeclared": "MIT"},
            {"name": "bad", "versionInfo": "2", "licenseDeclared": "SSPL-1.0"},
            {"name": "none", "versionInfo": "3", "licenseDeclared": "NOASSERTION"},
        ]
    }
    assert cl.find_violations(sbom) == [("bad", "2", "SSPL-1.0"), ("none", "3", "unbekannt")]


def test_main_warns_not_fails(tmp_path, capsys):
    f = tmp_path / "s.json"
    f.write_text('{"packages":[{"name":"x","versionInfo":"1","licenseDeclared":"SSPL-1.0"}]}')
    assert cl.main([str(f)]) == 0
    assert "::warning" in capsys.readouterr().out
    assert cl.main(["--strict", str(f)]) == 1
