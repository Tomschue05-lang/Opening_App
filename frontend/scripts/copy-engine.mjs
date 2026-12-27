// Kopiert Stockfish (WASM, lite single-threaded) nach public/engine, damit es lokal ausgeliefert wird.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
const src = new URL('../node_modules/stockfish/bin/', import.meta.url);
const dst = new URL('../public/engine/', import.meta.url);
mkdirSync(dst, { recursive: true });
for (const f of ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm']) copyFileSync(new URL(f, src), new URL(f, dst));
// Der Server startet dieselbe Datei mit Node; ohne dies gilt sie wegen frontend/package.json als ES-Modul und stürzt ab.
writeFileSync(new URL('package.json', dst), '{"type":"commonjs"}\n');
console.log('Stockfish nach public/engine kopiert');
