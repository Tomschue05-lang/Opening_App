#!/bin/sh
# Macht aus Kernel und Figur ein Modul für den Prototyp (die App-CSP verbietet Inline-Skripte).
cd "$(dirname "$0")"
H=~/.local/share/skill-bibliothek/hairline/skills/hairline-create
{ cat $H/kernel.js; echo 'let figure; const hairline = (f) => { figure = f; };'; echo '{'; cat schachbrett.js; echo '}'; echo 'export { HL, figure };'; } > ../../../frontend/public/prototyp/iso.js
