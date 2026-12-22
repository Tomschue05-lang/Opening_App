#!/usr/bin/env bash
# Kopiert diesen Ordner nach frontend/dist/design-lab/v3/ (der Server auf Port 8000 liefert nur frontend/dist aus;
# "npm run build" löscht ihn, dann erneut ausführen).
set -euo pipefail
cd "$(dirname "$0")"
D=../../frontend/dist/design-lab/v3; mkdir -p "$D"
rsync -a --delete --exclude '*.sh' --exclude '*.mjs' --exclude '*.md' ./ "$D"/
echo "http://127.0.0.1:8000/design-lab/v3/index.html"
