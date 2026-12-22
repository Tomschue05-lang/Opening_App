#!/usr/bin/env bash
# Veröffentlicht das ganze Design-Lab samt v2/ nach frontend/dist/design-lab/ (nutzt ../publish.sh, das v2/ schon mitkopiert).
# Ein "npm run build" löscht den Ordner, dann einfach erneut ausführen.
set -euo pipefail
cd "$(dirname "$0")"
../publish.sh >/dev/null
echo "veröffentlicht: http://127.0.0.1:8000/design-lab/v2/index.html"
