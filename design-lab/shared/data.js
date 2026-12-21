/* Design-Lab: gemeinsame Beispieldaten und Helfer (ES-Modul).
   BEISPIELDATEN: Namen und Züge sind echt, Häufigkeit, Gewinnquote und Lernstand sind deterministisch erzeugt (kein Netz, kein API).
   Import:  import * as D from "./shared/data.js";   */
import { Chess } from "../lib/chess.js";

/* [name, eco, side, "SAN SAN ..."]  side = aus wessen Sicht gelernt wird */
const RAW = [
  ["Italian Game", "C50", "w", "e4 e5 Nf3 Nc6 Bc4"],
  ["Giuoco Piano", "C53", "w", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3"],
  ["Evans Gambit", "C51", "w", "e4 e5 Nf3 Nc6 Bc4 Bc5 b4"],
  ["Two Knights Defense", "C55", "b", "e4 e5 Nf3 Nc6 Bc4 Nf6"],
  ["Fried Liver Attack", "C57", "w", "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7"],
  ["Ruy Lopez", "C60", "w", "e4 e5 Nf3 Nc6 Bb5"],
  ["Berlin Defense", "C65", "b", "e4 e5 Nf3 Nc6 Bb5 Nf6"],
  ["Marshall Attack", "C89", "b", "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5"],
  ["Scotch Game", "C45", "w", "e4 e5 Nf3 Nc6 d4"],
  ["Scotch Gambit", "C44", "w", "e4 e5 Nf3 Nc6 d4 exd4 Bc4"],
  ["Ponziani Opening", "C44", "w", "e4 e5 Nf3 Nc6 c3"],
  ["Petrov Defense", "C42", "b", "e4 e5 Nf3 Nf6"],
  ["Philidor Defense", "C41", "b", "e4 e5 Nf3 d6"],
  ["Latvian Gambit", "C40", "b", "e4 e5 Nf3 f5"],
  ["King's Gambit", "C30", "w", "e4 e5 f4"],
  ["Vienna Game", "C25", "w", "e4 e5 Nc3"],
  ["Vienna Gambit", "C29", "w", "e4 e5 Nc3 Nf6 f4"],
  ["Danish Gambit", "C21", "w", "e4 e5 d4 exd4 c3"],
  ["Center Game", "C22", "w", "e4 e5 d4 exd4 Qxd4"],
  ["Bishop's Opening", "C23", "w", "e4 e5 Bc4"],
  ["Sicilian Defense", "B20", "b", "e4 c5"],
  ["Sicilian: Najdorf", "B90", "b", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6"],
  ["Sicilian: Dragon", "B70", "b", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6"],
  ["Sicilian: Sveshnikov", "B33", "b", "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5"],
  ["Sicilian: Alapin", "B22", "w", "e4 c5 c3"],
  ["Sicilian: Closed", "B23", "w", "e4 c5 Nc3"],
  ["French Defense", "C00", "b", "e4 e6"],
  ["French: Advance", "C02", "b", "e4 e6 d4 d5 e5"],
  ["French: Winawer", "C15", "b", "e4 e6 d4 d5 Nc3 Bb4"],
  ["French: Tarrasch", "C03", "b", "e4 e6 d4 d5 Nd2"],
  ["Caro-Kann Defense", "B10", "b", "e4 c6"],
  ["Caro-Kann: Advance", "B12", "b", "e4 c6 d4 d5 e5"],
  ["Caro-Kann: Classical", "B18", "b", "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5"],
  ["Caro-Kann: Fantasy", "B12", "w", "e4 c6 d4 d5 f3"],
  ["Scandinavian Defense", "B01", "b", "e4 d5"],
  ["Scandinavian: Main Line", "B01", "b", "e4 d5 exd5 Qxd5 Nc3 Qa5"],
  ["Pirc Defense", "B07", "b", "e4 d6 d4 Nf6 Nc3 g6"],
  ["Pirc: Austrian Attack", "B09", "b", "e4 d6 d4 Nf6 Nc3 g6 f4"],
  ["Modern Defense", "B06", "b", "e4 g6"],
  ["Alekhine's Defense", "B02", "b", "e4 Nf6"],
  ["Englund Gambit", "A40", "b", "d4 e5"],
  ["Queen's Gambit", "D06", "w", "d4 d5 c4"],
  ["QG Declined", "D30", "b", "d4 d5 c4 e6"],
  ["QG Accepted", "D20", "b", "d4 d5 c4 dxc4"],
  ["Slav Defense", "D10", "b", "d4 d5 c4 c6"],
  ["Semi-Slav", "D43", "b", "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6"],
  ["Nimzo-Indian", "E20", "b", "d4 Nf6 c4 e6 Nc3 Bb4"],
  ["Queen's Indian", "E12", "b", "d4 Nf6 c4 e6 Nf3 b6"],
  ["King's Indian Defense", "E60", "b", "d4 Nf6 c4 g6"],
  ["King's Indian: Classical", "E90", "b", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O"],
  ["Grünfeld Defense", "D70", "b", "d4 Nf6 c4 g6 Nc3 d5"],
  ["Benoni Defense", "A60", "b", "d4 Nf6 c4 c5 d5 e6"],
  ["Benko Gambit", "A57", "b", "d4 Nf6 c4 c5 d5 b5"],
  ["Budapest Gambit", "A51", "b", "d4 Nf6 c4 e5"],
  ["Old Indian Defense", "A53", "b", "d4 Nf6 c4 d6"],
  ["Dutch Defense", "A80", "b", "d4 f5"],
  ["London System", "D02", "w", "d4 d5 Nf3 Nf6 Bf4"],
  ["Colle System", "D05", "w", "d4 d5 Nf3 Nf6 e3"],
  ["Catalan Opening", "E01", "w", "d4 Nf6 c4 e6 g3"],
  ["Trompowsky Attack", "A45", "w", "d4 Nf6 Bg5"],
  ["English Opening", "A10", "w", "c4"],
  ["English: Symmetrical", "A30", "w", "c4 c5"],
  ["English: Four Knights", "A28", "w", "c4 e5 Nc3 Nf6 Nf3 Nc6"],
  ["Réti Opening", "A04", "w", "Nf3"],
  ["Réti: Gambit", "A09", "w", "Nf3 d5 c4"],
  ["King's Indian Attack", "A07", "w", "Nf3 d5 g3"],
  ["Bird's Opening", "A02", "w", "f4"],
  ["Larsen's Opening", "A01", "w", "b3"],
  ["Grob Opening", "A00", "w", "g4"],
  ["Polish Opening", "A00", "w", "b4"],
  ["Hungarian Opening", "A00", "w", "g3"],
  ["Hungarian: Fianchetto", "A00", "w", "g3 d5 Bg2 e5"],
  ["Hungarian: Reti-Hybrid", "A00", "w", "g3 Nf6 Bg2 g6"],
];

export const FIRST = [
  { san: "e4", name: "König-Bauer", key: "1.e4" },
  { san: "d4", name: "Dame-Bauer", key: "1.d4" },
  { san: "c4", name: "Englisch", key: "1.c4" },
  { san: "Nf3", name: "Réti", key: "1.Nf3" },
  { san: "g3", name: "Hyper-Modern", key: "1.g3" },
];

/* --- deterministischer Zufall --- */
export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rnd(seed) { let x = hash(String(seed)) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

export const OPENINGS = RAW.map(([name, eco, side, mv], i) => {
  const moves = mv.split(" ");
  const r = rnd(name);
  const popular = ["Italian Game", "Ruy Lopez", "Sicilian Defense", "French Defense", "Caro-Kann Defense", "Queen's Gambit", "King's Indian Defense", "English Opening", "London System", "Scandinavian Defense", "Sicilian: Najdorf", "Slav Defense"].includes(name);
  const games = Math.round((popular ? 90000 : 4000) * (0.3 + r() * 1.7) * (1 / (1 + moves.length * 0.18)));
  const edge = (r() - 0.5) * 8;
  const draw = 26 + r() * 22;
  const w = Math.round(100 - draw - (50 - draw / 2 - edge + 0));
  return {
    id: "o" + i, name, eco, side: side === "w" ? "white" : "black", moves, ply: moves.length,
    games, white: Math.round(50 - draw / 2 + edge), draw: Math.round(draw), black: Math.round(50 - draw / 2 - edge),
    mastery: popular ? r() * 0.9 : r() < 0.55 ? 0 : r() * 0.8,   // 0..1 Lernstand
    due: r() < 0.22 ? Math.ceil(r() * 9) : 0,                    // fällige Wiederholungen
    lines: 2 + Math.floor(r() * 14),
    _w: w,
  };
});

/* --- Zugbaum: alle Openings zu einem Baum; jeder Knoten kennt Pfad, FEN, Openings darunter --- */
export function buildTree() {
  const root = { id: "", san: null, ply: 0, parent: null, kids: [], here: [], all: [], fen: new Chess().fen(), path: [] };
  for (const o of OPENINGS) {
    let n = root; n.all.push(o);
    o.moves.forEach((san, i) => {
      let k = n.kids.find((c) => c.san === san);
      if (!k) {
        const ch = new Chess(n.fen);
        const m = ch.move(san);
        k = { id: n.id + "/" + san, san, uci: m.from + m.to, from: m.from, to: m.to, ply: n.ply + 1, parent: n, kids: [], here: [], all: [], fen: ch.fen(), path: [...n.path, san] };
        n.kids.push(k);
      }
      n = k; n.all.push(o);
      if (i === o.moves.length - 1) n.here.push(o);
    });
  }
  const walk = (n) => {
    n.games = n.all.reduce((s, o) => s + o.games, 0);
    n.kids.sort((a, b) => b.all.reduce((s, o) => s + o.games, 0) - a.all.reduce((s, o) => s + o.games, 0));
    n.kids.forEach(walk);
    const r = rnd(n.id || "root");
    const e = (r() - 0.5) * 6, d = 28 + r() * 20;
    n.pct = { w: Math.round(50 - d / 2 + e), d: Math.round(d), b: Math.round(50 - d / 2 - e) };
    n.mastery = n.all.length ? n.all.reduce((s, o) => s + o.mastery, 0) / n.all.length : 0;
    n.due = n.all.reduce((s, o) => s + o.due, 0);
  };
  walk(root);
  return root;
}
export function nodeAt(root, path) { let n = root; for (const s of path) { n = n.kids.find((c) => c.san === s); if (!n) return null; } return n; }
export function moveLabel(node) { return node.ply % 2 ? Math.ceil(node.ply / 2) + "." + node.san : Math.ceil(node.ply / 2) + "…" + node.san; }
export function pgn(path) { return path.map((s, i) => (i % 2 ? "" : (i / 2 + 1) + ".") + s).join(" "); }
export function search(q, list = OPENINGS) {
  q = q.trim().toLowerCase(); if (!q) return [];
  return list.map((o) => {
    const hay = (o.name + " " + o.eco + " " + o.moves.join(" ")).toLowerCase();
    let s = 0; if (o.name.toLowerCase().startsWith(q)) s = 3; else if (o.name.toLowerCase().includes(q)) s = 2; else if (hay.includes(q)) s = 1;
    return [s, o];
  }).filter((x) => x[0]).sort((a, b) => b[0] - a[0] || b[1].games - a[1].games).map((x) => x[1]);
}
export const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(n);

/* --- Brett als SVG-String. opts: {size, arrows:[{from,to,color,w}], flip, last:[from,to], coords}
   Farben kommen aus CSS-Variablen (--sq-l, --sq-d, --piece-w, --piece-b), gehen also mit dem Theme mit. --- */
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
export function boardSVG(fen, opts = {}) {
  const { arrows = [], flip = false, last = null, coords = true } = opts;
  const ch = new Chess(fen), rows = ch.board();
  const sq = (f, r) => (flip ? [7 - f, 7 - r] : [f, r]);
  const xy = (name) => { const f = name.charCodeAt(0) - 97, r = 8 - +name[1]; const [a, b] = sq(f, r); return [a * 100 + 50, b * 100 + 50]; };
  let s = `<svg viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg" class="board-svg" role="img" aria-label="Schachbrett">`;
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const [a, b] = sq(f, r);
    s += `<rect x="${a * 100}" y="${b * 100}" width="100" height="100" fill="var(${(f + r) % 2 ? "--sq-d" : "--sq-l"})"/>`;
  }
  if (last) for (const q of last) { const [x, y] = xy(q); s += `<rect x="${x - 50}" y="${y - 50}" width="100" height="100" fill="var(--a3)" opacity=".28"/>`; }
  if (coords) for (let i = 0; i < 8; i++) {
    const [a] = sq(i, 7), [, b] = sq(0, i);
    s += `<text x="${a * 100 + 6}" y="794" font-size="20" fill="var(--dim)" font-family="var(--font)" opacity=".7">${"abcdefgh"[i]}</text>`;
    s += `<text x="788" y="${b * 100 + 24}" font-size="20" text-anchor="end" fill="var(--dim)" font-family="var(--font)" opacity=".7">${8 - i}</text>`;
  }
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const p = rows[r][f]; if (!p) continue;
    const [a, b] = sq(f, r), white = p.color === "w";
    s += `<text x="${a * 100 + 50}" y="${b * 100 + 76}" font-size="82" text-anchor="middle" font-family="'DejaVu Sans','Noto Sans Symbols2','Segoe UI Symbol',sans-serif" fill="var(${white ? "--piece-w" : "--piece-b"})" stroke="${white ? "#000" : "var(--bg)"}" stroke-width="2.4" paint-order="stroke" style="filter:drop-shadow(0 0 calc(7px * var(--glow)) ${white ? "var(--piece-w)" : "var(--piece-b)"})">${GLYPH[p.type]}&#xFE0E;</text>`;
  }
  arrows.forEach((ar, i) => {
    const [x1, y1] = xy(ar.from), [x2, y2] = xy(ar.to), w = ar.w || 16, col = ar.color || "var(--a1)";
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, hd = w * 2.3;
    const ex = x2 - ux * hd * 0.9, ey = y2 - uy * hd * 0.9;
    s += `<g class="arrow" style="color:${col};filter:drop-shadow(0 0 calc(9px * var(--glow)) ${col})" opacity="${ar.o ?? 0.9}">` +
      `<line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
      `<polygon points="${x2},${y2} ${ex - uy * hd * 0.72},${ey + ux * hd * 0.72} ${ex + uy * hd * 0.72},${ey - ux * hd * 0.72}" fill="${col}"/></g>`;
  });
  return s + "</svg>";
}
export const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/* Pfeile als SVG-Fragment (viewBox 0 0 800 800), für Overlays. */
export function arrowsSVG(arrows = [], flip = false) {
  const xy = (name) => { let f = name.charCodeAt(0) - 97, r = 8 - +name[1]; if (flip) { f = 7 - f; r = 7 - r; } return [f * 100 + 50, r * 100 + 50]; };
  return arrows.map((ar) => {
    const [x1, y1] = xy(ar.from), [x2, y2] = xy(ar.to), w = ar.w || 16, col = ar.color || "var(--a1)";
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, hd = w * 2.3;
    const ex = x2 - ux * hd * 0.9, ey = y2 - uy * hd * 0.9;
    return `<g style="color:${col};filter:drop-shadow(0 0 calc(9px * var(--glow)) ${col})" opacity="${ar.o ?? 0.9}"><line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
      `<polygon points="${x2},${y2} ${ex - uy * hd * 0.72},${ey + ux * hd * 0.72} ${ex + uy * hd * 0.72},${ey - ux * hd * 0.72}" fill="${col}"/></g>`;
  }).join("");
}
