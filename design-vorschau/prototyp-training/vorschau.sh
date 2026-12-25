#!/bin/sh
# Kopiert den Prototyp in den dist-Ordner des Servers, der auf Port 8000 läuft (er kann aus einem Worktree stammen).
# `npm run build` löscht ihn dort, dann erneut ausführen.
cd "$(dirname "$0")" && sh iso/baue.sh || exit 1
PID=$(ss -ltnp | grep '127.0.0.1:8000 ' | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)
ROOT=$(readlink "/proc/$PID/cwd") || { echo 'Kein Server auf 8000'; exit 1; }
D=$ROOT/frontend/dist/prototyp
mkdir -p "$D" && cp -r *.html *.css *.js *.woff2 pieces "$D"/ && echo "$D"
