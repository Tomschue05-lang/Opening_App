#!/usr/bin/env bash
# Kopiert design-lab/ nach frontend/dist/design-lab/ (der Server auf Port 8000 liefert nur frontend/dist aus;
# ein "npm run build" löscht den Ordner wieder, dann einfach erneut ausführen).
set -euo pipefail
cd "$(dirname "$0")"
DEST=../frontend/dist/design-lab
mkdir -p "$DEST"
rsync -a --delete --exclude 'publish.sh' --exclude '*.md' ./ "$DEST"/
echo "veröffentlicht: http://127.0.0.1:8000/design-lab/index.html"
