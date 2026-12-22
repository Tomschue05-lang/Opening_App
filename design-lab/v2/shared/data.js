/* Daten für Design-Lab 2: baut auf ../../shared/data.js (73 Beispiel-Openings) auf und ergänzt,
   was die Oberflächen brauchen: Familie, Lernstand-Stufe, Trainingslinie, Idee, deutsche Notation, Filter. */
import * as Base from "../../shared/data.js";
import { Chess } from "../../lib/chess.js";
import { LINES } from "./lines.js";
export { Chess };
export const { hash, rnd, nodeAt, el } = Base;

export const FAMILIES = [
  { id: "open", name: "Offene Spiele", key: "1.e4 e5" },
  { id: "sic", name: "Sizilianisch", key: "1.e4 c5" },
  { id: "semi", name: "Halboffen", key: "1.e4, andere" },
  { id: "queen", name: "Damenbauer", key: "1.d4" },
  { id: "ind", name: "Indisch", key: "1.d4 Sf6" },
  { id: "flank", name: "Flanke", key: "1.c4, 1.Sf3, andere" },
];
export const STATES = [{ id: 0, name: "Neu" }, { id: 1, name: "Lernen" }, { id: 2, name: "Sicher" }, { id: 3, name: "Gemeistert" }];
const famOf = (m) => m[0] === "e4" ? (m[1] === "e5" ? "open" : m[1] === "c5" ? "sic" : "semi") : m[0] === "d4" ? (m[1] === "Nf6" ? "ind" : "queen") : "flank";

export const OPENINGS = Base.OPENINGS;
for (const o of OPENINGS) {
  if (o.due && !o.mastery) o.mastery = .1 + (hash(o.name) % 20) / 100;  // wer Fälliges hat, hat schon geübt
  if (o.name === "Hungarian: Reti-Hybrid") o.name = "Hungarian: Réti Hybrid";
  const l = LINES[o.name] || LINES["Hungarian: Reti-Hybrid"];
  o.line = [...o.moves, ...l[0].split(" ")]; o.idea = l[1];
  o.fam = famOf(o.moves); o.family = FAMILIES.find((f) => f.id === o.fam);
  o.last = o.mastery ? 1 + (hash(o.eco + o.name) % 28) : null;  // Tage seit der letzten Übung
}
/** Lernstand-Stufe 0 Neu, 1 Lernen, 2 Sicher, 3 Gemeistert (live, ändert sich nach dem Training) */
export const state = (o) => !o.mastery ? 0 : o.mastery < .4 ? 1 : o.mastery < .7 ? 2 : 3;
export const pct = (o) => Math.round(o.mastery * 100);
export const MAX_GAMES = Math.max(...OPENINGS.map((o) => o.games));
/** Häufigkeit 0..100 als Wurzel: sonst wären 60 von 73 Balken unsichtbar */
export const freq = (o) => Math.sqrt(o.games / MAX_GAMES) * 100;
export const fmt = (n) => n.toLocaleString("de-DE");
export const short = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " Mio." : n >= 1e4 ? Math.round(n / 1e3) + " Tsd." : fmt(n);

/** Deutsche Notation: Nf3 -> Sf3, O-O -> 0-0 */
const DE = { K: "K", Q: "D", R: "T", B: "L", N: "S" };
export const de = (san) => san.startsWith("O") ? san.replaceAll("O", "0") : san.replace(/[KQRBN]/g, (c) => DE[c]);
export const moveLabel = (san, i) => (i % 2 ? Math.ceil((i + 1) / 2) + "…" : i / 2 + 1 + ".") + de(san);   // i = Index ab 0
export const pgn = (moves) => moves.map((s, i) => (i % 2 ? "" : i / 2 + 1 + ".") + de(s)).join(" ");
export const buildTree = Base.buildTree;

export const FILTERS = [
  { id: "all", name: "Alle", test: () => true }, { id: "white", name: "Weiß", test: (o) => o.side === "white" }, { id: "black", name: "Schwarz", test: (o) => o.side === "black" },
  { id: "due", name: "Fällig", test: (o) => o.due > 0 }, { id: "new", name: "Neu", test: (o) => !o.mastery },
];
const norm = (s) => s.toLowerCase().replace(/['’]/g, "").replace(/\b\d+\.+\s*/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9+#=-]+/g, " ").trim();
const hay = new Map(OPENINGS.map((o) => [o, { n: norm(o.name), all: norm(`${o.name} ${o.eco} ${o.family.name} ${o.moves.map(de).join(" ")} ${o.moves.join(" ")}`), pgn: norm(o.moves.map(de).join(" ")), san: norm(o.moves.join(" ")) }]));
/** Treffer sortiert: Namensanfang, Wortanfang, Rest. Findet Name, ECO, Familie und Zugfolge (deutsch oder englisch). */
export function search(q, list = OPENINGS) {
  const s = norm(q); if (!s) return list;
  const words = s.split(" ");
  return list.map((o) => { const h = hay.get(o); const sc = h.n.startsWith(s) ? 4 : h.n.includes(" " + s) ? 3 : h.n.includes(s) ? 2 : h.pgn.startsWith(s) || h.san.startsWith(s) ? 1.5 : words.every((w) => h.all.includes(w)) ? 1 : 0; return [sc, o]; })
    .filter((x) => x[0]).sort((a, b) => b[0] - a[0] || b[1].games - a[1].games).map((x) => x[1]);
}
export const apply = ({ filter = "all", q = "" }) => search(q, OPENINGS.filter(FILTERS.find((f) => f.id === filter).test));

/** Pfeile zu den Fortsetzungen ab einer Zugfolge: orange = nächster Zug der Linie, blau = weitere Openings im Baum. */
const root = Base.buildTree();
export function arrowsFor(o, ply = o.moves.length) {
  const ch = new Chess(), out = [], pos = o.line.slice(0, ply); pos.forEach((m) => ch.move(m));
  const next = o.line[ply];
  const node = nodeAt(root, pos);
  for (const k of node ? node.kids.slice(0, 3) : []) if (k.san !== next) out.push({ from: k.from, to: k.to, color: "var(--ar-alt)" });
  if (next) { const m = ch.move(next); out.push({ from: m.from, to: m.to, color: "var(--ar-key)" }); }
  return out;
}
/** Openings, die direkt aus diesem hervorgehen */
export const children = (o) => OPENINGS.filter((x) => x !== o && x.ply > o.ply && o.moves.every((m, i) => x.moves[i] === m)).sort((a, b) => b.games - a.games);
