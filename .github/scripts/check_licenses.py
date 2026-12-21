#!/usr/bin/env python3
"""Prüft die Lizenzen einer SPDX-SBOM gegen eine Liste GPL-kompatibler Lizenzen (P7).

Aufruf: ``check_licenses.py sbom.spdx.json``. Abweichungen kommen als ``::warning``-Annotation
(GitHub Actions), der Exit-Code bleibt 0 (zunächst nicht blockierend); ``--strict`` gibt 1 zurück.
Ausdrücke wie ``MIT OR Apache-2.0`` gelten, wenn eine Alternative erlaubt ist; bei ``AND`` müssen alle erlaubt sein.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

# Erlaubt (GPLv3-kompatibel), kleingeschrieben. Eintrag mit „*“ am Ende gilt als Präfix (Familie).
ALLOWED = (
    "mit*",
    "mit-0",
    "bsd*",
    "apache-2.0",
    "isc",
    "psf*",
    "python-2.0*",
    "mpl-2.0",
    "lgpl*",
    "gpl*",
    "unlicense",
    "cc0-1.0",
    "0bsd",
    "zlib",
    "blueoak-1.0.0",
    "hpnd*",
    "ofl-1.1*",
    "cc-by-4.0",
    "public-domain",
    "bsl-1.0",
    "x11",
    "curl",
    "openssl",
    "libpng*",
    "sleepycat",
    "bzip2-1.0.6",
)
_TOKEN = re.compile(r"\(|\)|[^\s()]+")
_UNKNOWN = {"", "noassertion", "none"}


def _norm(lic: str) -> str:
    lic = lic.strip().lower()
    lic = re.sub(r"^licenseref-", "", lic)
    lic = re.sub(r"\+$", "", lic)  # „GPL-2.0+“ wie „GPL-2.0“
    return lic


def is_allowed_id(lic: str) -> bool:
    n = _norm(lic)
    return any(n.startswith(a[:-1]) if a.endswith("*") else n == a for a in ALLOWED)


def evaluate(expr: str) -> bool | None:
    """True/False für einen SPDX-Ausdruck; None, wenn keine Lizenz angegeben ist (NOASSERTION, leer)."""
    tokens = _TOKEN.findall(expr or "")
    if not tokens or all(_norm(t) in _UNKNOWN for t in tokens):
        return None
    pos = 0

    def peek() -> str | None:
        return tokens[pos] if pos < len(tokens) else None

    def atom() -> bool:
        nonlocal pos
        t = peek()
        pos += 1
        if t == "(":
            v = or_expr()
            if peek() == ")":
                pos += 1
            return v
        ok = is_allowed_id(t or "")
        if (peek() or "").upper() == "WITH":  # Ausnahme (z. B. Classpath-exception) ändert die Erlaubnis nicht
            pos += 2
        return ok

    def and_expr() -> bool:
        nonlocal pos
        v = atom()
        while (peek() or "").upper() == "AND":
            pos += 1
            v = atom() and v
        return v

    def or_expr() -> bool:
        nonlocal pos
        v = and_expr()
        while (peek() or "").upper() == "OR":
            pos += 1
            v = and_expr() or v
        return v

    return or_expr()


def find_violations(sbom: dict) -> list[tuple[str, str, str]]:
    """(Paket, Version, Lizenz) für alle Pakete mit nicht erlaubter oder fehlender Lizenz."""
    out = []
    for p in sbom.get("packages", []):
        name = p.get("name", "?")
        if name.startswith("Image") or p.get("primaryPackagePurpose") in {"CONTAINER", "FILE"}:
            continue
        lic = next(
            (
                v
                for v in (p.get("licenseConcluded"), p.get("licenseDeclared"))
                if v and v.upper() not in {"NOASSERTION", "NONE"}
            ),
            "",
        )
        if evaluate(lic) is not True:
            out.append((name, p.get("versionInfo", ""), lic or "unbekannt"))
    return out


def main(argv: list[str]) -> int:
    strict = "--strict" in argv
    files = [a for a in argv if not a.startswith("--")]
    if len(files) != 1:
        print("Aufruf: check_licenses.py [--strict] sbom.spdx.json", file=sys.stderr)
        return 2
    sbom = json.loads(Path(files[0]).read_text(encoding="utf-8"))
    bad = find_violations(sbom)
    total = len(sbom.get("packages", []))
    for name, version, lic in sorted(set(bad)):
        print(f"::warning title=Lizenz prüfen::{name} {version}: {lic}")
    print(f"{total} Pakete geprüft, {len(bad)} mit unbekannter oder nicht gelisteter Lizenz.")
    return 1 if strict and bad else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
