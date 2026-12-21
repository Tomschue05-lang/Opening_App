#!/usr/bin/env bash
# Schreibt "backend=true|false": Muss der Server-Test für diese Änderung laufen?
# Aufruf: server-betroffen.sh <ref> <basis>. Im Zweifel true.
set -euo pipefail

ref="$1"
basis="$2"
# Nur diese Pfade berühren den Server nicht. Alles andere (auch Unbekanntes) lässt den Test laufen.
ohne_server='^(docs/|frontend/e2e/|frontend/src/|[^/]+\.md$)'
# Ausnahme davon: Diese Dateien lesen die Server-Tests.
doch_server='^frontend/src/lib/accuracy'

if [ "$ref" = "refs/heads/main" ]; then
  echo "backend=true"
  exit 0
fi

dateien=$(git diff --name-only --no-renames "$basis...HEAD")
if [ -z "$dateien" ] || grep -qvE "$ohne_server" <<<"$dateien" || grep -qE "$doch_server" <<<"$dateien"; then
  echo "backend=true"
else
  echo "backend=false"
fi
