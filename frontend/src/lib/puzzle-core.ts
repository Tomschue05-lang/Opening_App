// Reine Logik der Opening-Puzzles (ohne Svelte-Runes, ohne Browser-Zugriff): man steht mitten in einem Opening
// und findet den Buchzug. Die Stellungen entstehen aus den Repertoire-Bäumen von GET /api/mixed.

import type { MixedData, Side, TreeNode } from './api';
import { pickBranch } from './branch-pick';

/** Höchstens so viele eigene Züge je Puzzle (oder bis die Linie endet). */
export const MAX_OWN = 3;
export const MAX_STATS = 2000;
/** So viele zuletzt gezeigte Startstellungen kommen nicht erneut (ausgenommen die Wiedervorlage). */
export const RECENT = 10;
/** Anteil, mit dem früher nicht sauber gelöste Stellungen vorgezogen werden. */
export const AGAIN_SHARE = 0.3;

export interface PuzzleContext {
  opening?: string;
  openingName?: string;
  variation?: string;
  title?: string;
}

export interface Puzzle {
  key: string;
  side: Side;
  /** Knoten nach der Wurzel bis einschließlich Startstellung */
  path: TreeNode[];
  /** letzter von `path` bzw. die Wurzel */
  start: TreeNode;
  context: PuzzleContext;
}

export interface PuzzleStat {
  n: number;
  ok: number;
  last: string; // YYYY-MM-DD
  again: boolean;
}

export interface PuzzleData {
  stats: Record<string, PuzzleStat>;
  best: number;
  streak: number;
  today: { day: string; n: number; ok: number };
}

export interface PuzzleSession {
  recent: string[];
  queue: { key: string; wait: number }[];
}

export type Judgement = { kind: 'right'; child: TreeNode } | { kind: 'ok-alt' | 'bad-alt' | 'wrong'; comment?: string };

export const emptyPuzzleData = (): PuzzleData => ({ stats: {}, best: 0, streak: 0, today: { day: '', n: 0, ok: 0 } });

export const newSession = (): PuzzleSession => ({ recent: [], queue: [] });

/** Folgen ab dieser Stellung (eigene Seite am Zug) noch mindestens zwei eigene Züge? */
const hasTwoOwnMoves = (node: TreeNode) => node.children.some((own) => own.children.some((reply) => reply.children.length > 0));

function contextOf(keys: Set<string>, data: MixedData): PuzzleContext {
  const refs = [...keys].map((k) => ({ key: k, ref: data.variations[k] })).filter((x) => x.ref);
  const context: PuzzleContext = {};
  if (new Set(refs.map((x) => x.ref.opening)).size !== 1) return context;
  context.opening = refs[0].ref.opening;
  context.openingName = refs[0].ref.opening_name;
  if (refs.length === 1) {
    context.variation = refs[0].key.slice(refs[0].key.indexOf('/') + 1);
    context.title = refs[0].ref.title;
  }
  return context;
}

/**
 * Alle Startstellungen beider Bäume: eigene Seite am Zug, mindestens `minPly` Halbzüge gespielt, noch mindestens
 * zwei eigene Züge. Hat eine Linie keine solche Stelle, zählt die eine Stellung mit nur noch einem eigenen Zug.
 */
export function collectPuzzles(data: MixedData, minPly = 4): Puzzle[] {
  const out: Puzzle[] = [];
  for (const side of ['w', 'b'] as const) {
    const root = data.trees[side];
    if (!root) continue;
    const path: TreeNode[] = [];
    // liefert die Variationen, die im Teilbaum enden
    const walk = (node: TreeNode): Set<string> => {
      const own = node.children[0]?.color === side;
      // path.length < minPly + 2: davor gab es in dieser Linie noch keine eigene Stellung ab minPly
      const take = own && path.length >= minPly && (hasTwoOwnMoves(node) || path.length < minPly + 2);
      const puzzle: Puzzle | null = take
        ? { key: `${side}:${path.map((n) => n.san).join(' ')}`, side, path: [...path], start: node, context: {} }
        : null;
      if (puzzle) out.push(puzzle);
      const keys = new Set(node.ends.map((e) => `${e.opening}/${e.variation}`));
      for (const child of node.children) {
        path.push(child);
        for (const k of walk(child)) keys.add(k);
        path.pop();
      }
      if (puzzle) puzzle.context = contextOf(keys, data);
      return keys;
    };
    walk(root);
  }
  return out;
}

/** Wertet einen eigenen Zug in der Stellung `node`. Alternativen hängen am erwarteten Zug, also an den Kindern. */
export function judgeMove(node: TreeNode, uci: string): Judgement {
  const child = node.children.find((c) => c.uci === uci);
  if (child) return { kind: 'right', child };
  const alts = node.children.flatMap((c) => c.alternatives ?? []).filter((a) => a.uci === uci);
  const alt = alts.find((a) => a.verdict === 'ok') ?? alts[0];
  if (!alt) return { kind: 'wrong' };
  return { kind: alt.verdict === 'ok' ? 'ok-alt' : 'bad-alt', comment: alt.comment || undefined };
}

/** Antwort des Gegners, gewichtet nach Häufigkeit; null am Ende der Linie. */
export function opponentReply(node: TreeNode, rnd: () => number = Math.random): TreeNode | null {
  return node.children.length ? pickBranch(node.children, rnd) : null;
}

/** Auf `MAX_STATS` kürzen: die ältesten fliegen zuerst (nach `last`, dann Einfügereihenfolge), `keep` bleibt. */
export function trimStats(stats: Record<string, PuzzleStat>, keep?: string): Record<string, PuzzleStat> {
  const excess = Object.keys(stats).length - MAX_STATS;
  if (excess <= 0) return stats;
  const drop = new Set(
    Object.entries(stats)
      .filter(([k]) => k !== keep)
      .sort((a, b) => a[1].last.localeCompare(b[1].last))
      .slice(0, excess)
      .map(([k]) => k),
  );
  return Object.fromEntries(Object.entries(stats).filter(([k]) => !drop.has(k)));
}

/** Ergebnis eines Puzzles eintragen; `clean` = ohne Fehlversuch gelöst. Gibt ein neues Objekt zurück. */
export function recordResult(data: PuzzleData, key: string, clean: boolean, today: string): PuzzleData {
  const old = data.stats[key];
  const stat: PuzzleStat = { n: (old?.n ?? 0) + 1, ok: (old?.ok ?? 0) + (clean ? 1 : 0), last: today, again: !clean };
  const streak = clean ? data.streak + 1 : 0;
  const day = data.today.day === today ? data.today : { day: today, n: 0, ok: 0 };
  return {
    stats: trimStats({ ...data.stats, [key]: stat }, key),
    streak,
    best: Math.max(data.best, streak),
    today: { day: today, n: day.n + 1, ok: day.ok + (clean ? 1 : 0) },
  };
}

/** Nach jedem Puzzle: merkt die Stellung und zählt die Wartezeiten herunter; Fehler kommen nach 3–6 anderen wieder. */
export function noteResult(session: PuzzleSession, key: string, clean: boolean, rnd: () => number = Math.random): PuzzleSession {
  const queue = session.queue.filter((q) => q.key !== key).map((q) => ({ key: q.key, wait: Math.max(0, q.wait - 1) }));
  if (!clean) queue.push({ key, wait: 3 + Math.floor(rnd() * 4) });
  return { recent: [...session.recent.filter((k) => k !== key), key].slice(-RECENT), queue };
}

const uniform = <T>(list: T[], rnd: () => number): T => list[Math.min(list.length - 1, Math.floor(rnd() * list.length))];

/** Zufällig, selten gesehene Stellungen bevorzugt. */
function pickRare(list: Puzzle[], data: PuzzleData, rnd: () => number): Puzzle {
  const weights = list.map((p) => 1 / (1 + (data.stats[p.key]?.n ?? 0)));
  let r = rnd() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) {
    r -= weights[i];
    if (r < 0) return list[i];
  }
  return list[list.length - 1];
}

/** Nächstes Puzzle; verändert nichts (die Sitzung pflegt `noteResult`). */
export function pickPuzzle(all: Puzzle[], data: PuzzleData, session: PuzzleSession, rnd: () => number = Math.random): Puzzle | null {
  if (!all.length) return null;
  const byKey = new Map(all.map((p) => [p.key, p]));
  const last = session.recent[session.recent.length - 1];
  const due = session.queue.find((q) => q.wait <= 0 && q.key !== last && byKey.has(q.key));
  if (due) return byKey.get(due.key)!;

  const waiting = new Map(session.queue.map((q) => [q.key, q.wait]));
  const recent = new Set(session.recent);
  let pool = all.filter((p) => !recent.has(p.key) && !waiting.has(p.key));
  if (!pool.length) pool = all.filter((p) => p.key !== last && !waiting.has(p.key)); // Vorrat zu klein
  if (!pool.length) {
    // nur noch wartende Fehler übrig: der mit der kürzesten Wartezeit
    const next = session.queue.filter((q) => q.key !== last && byKey.has(q.key)).sort((a, b) => a.wait - b.wait)[0];
    return next ? byKey.get(next.key)! : all[0];
  }
  const again = pool.filter((p) => data.stats[p.key]?.again);
  if (again.length && rnd() < AGAIN_SHARE) return uniform(again, rnd);
  return pickRare(pool, data, rnd);
}
