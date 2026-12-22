// Repertoire-Baum der Startseite: Alle Openings hängen an ihrer Zugfolge (`line`), gemeinsame Züge sind ein Ast.
// Gehalten wird nur dort, wo sich der Weg teilt oder ein Opening beginnt; Züge dazwischen laufen durch. Reine Logik.
import type { OpeningOverview, Side } from './api';
import { de, moveNo } from './chess';
import { playUci, START, type Position } from './position';

export type SideFilter = 'all' | Side;

export interface Branch {
  /** SAN-Züge ab der Grundstellung, mit Leerzeichen: „e4 e5 Nf3“ */
  id: string;
  san: string;
  uci: string;
  path: string[];
  parent: Branch | null;
  kids: Branch[];
  /** Openings, die genau hier beginnen */
  here: OpeningOverview[];
  /** alle Openings ab hier, `here` eingeschlossen */
  all: OpeningOverview[];
  position: Position;
  /** Name der Stellung laut Buch, sonst der des Wegs dorthin */
  name: string;
}

const branch = (parent: Branch | null, san: string, uci: string, names: Record<string, string>): Branch => {
  const path = parent ? [...parent.path, san] : [];
  const id = path.join(' ');
  return {
    id,
    san,
    uci,
    path,
    parent,
    kids: [],
    here: [],
    all: [],
    position: parent ? playUci(parent.position, uci) : START,
    name: names[id] ?? parent?.name ?? '',
  };
};

const lines = (b: Branch) => b.all.reduce((n, o) => n + o.variation_count, 0);

/** Baum aus allen Openings mit Variationen; die größten Äste und Openings stehen zuerst. */
export function buildTree(openings: OpeningOverview[], names: Record<string, string> = {}): Branch {
  const root = branch(null, '', '', {});
  for (const o of [...openings].sort((a, b) => b.variation_count - a.variation_count)) {
    if (!o.line.length) continue;
    let at = root;
    at.all.push(o);
    for (const { san, uci } of o.line) {
      let next = at.kids.find((k) => k.san === san);
      if (!next) {
        next = branch(at, san, uci, names);
        at.kids.push(next);
      }
      next.all.push(o);
      at = next;
    }
    at.here.push(o);
  }
  const sort = (b: Branch) => {
    b.kids.sort((x, y) => lines(y) - lines(x));
    b.kids.forEach(sort);
  };
  sort(root);
  return root;
}

const shown = (o: OpeningOverview, side: SideFilter) => side === 'all' || o.side === side;

export const openingsIn = (b: Branch, side: SideFilter = 'all') => b.all.filter((o) => shown(o, side));
export const openingsAt = (b: Branch, side: SideFilter = 'all') => b.here.filter((o) => shown(o, side));
export const kidsOf = (b: Branch, side: SideFilter = 'all') => b.kids.filter((k) => k.all.some((o) => shown(o, side)));

/** Nächster Halt ab `b`: weiter bis zu einem Opening oder einer Verzweigung. */
export function stopOf(b: Branch, side: SideFilter = 'all'): Branch {
  let at = b;
  while (!openingsAt(at, side).length) {
    const kids = kidsOf(at, side);
    if (kids.length !== 1) break;
    at = kids[0];
  }
  return at;
}

const isStop = (b: Branch, side: SideFilter) => !b.parent || !!openingsAt(b, side).length || kidsOf(b, side).length !== 1;

/** Alle Halte von der Grundstellung bis `b` (beide eingeschlossen). */
export function stopsTo(b: Branch, side: SideFilter = 'all'): Branch[] {
  const out: Branch[] = [b];
  for (let at = b.parent; at; at = at.parent) if (isStop(at, side)) out.unshift(at);
  return out;
}

/** Knoten zu einer Zugfolge, null wenn sie nicht im Baum liegt. */
export function branchAt(root: Branch, path: string[]): Branch | null {
  let at: Branch | undefined = root;
  for (const san of path) at = at?.kids.find((k) => k.san === san);
  return at ?? null;
}

export const branchOf = (root: Branch, opening: string): Branch | null => {
  const o = root.all.find((x) => x.id === opening);
  return o
    ? branchAt(
        root,
        o.line.map((m) => m.san),
      )
    : null;
};

/** Liegt `b` hinter `a` (oder ist es selbst)? */
export const isBelow = (a: Branch, b: Branch) => a.path.every((san, i) => b.path[i] === san);

/** Eine Bewegung im Baum: zurück, weiter oder zu einem anderen Opening derselben Stellung. */
export interface Leg {
  branch: Branch;
  hop: 'up' | 'down' | 'side';
  /** Karte (Kennung), aus der das neue Brett wächst */
  via?: string;
}

/**
 * Bewegungen vom Halt `from` bis ans Ende von `way` (alle Halte ab der Grundstellung): erst zurück bis zur letzten
 * gemeinsamen Stelle, dann in einem Zug ans Ziel. So bleibt auch ein weiter Sprung aus der Suche kurz.
 */
export function journey(from: Branch, way: Branch[]): Leg[] {
  let i = 0;
  while (i + 1 < way.length && isBelow(way[i + 1], from)) i++;
  const branch = way[way.length - 1];
  const on: Leg[] = i + 1 < way.length ? [{ branch, hop: 'down', via: way[i + 1].id }] : [];
  if (way[i].id !== from.id) return [{ branch: way[i], hop: 'up' }, ...on];
  return on.length ? on : [{ branch, hop: 'side' }];
}

/** Züge in deutscher Notation mit Zugnummern, z. B. „2.Sf3 Sc6“; `from` ist der erste Halbzug (0-basiert). */
export const movesText = (sans: string[], from: number) =>
  sans.map((san, i) => ((from + i) % 2 === 0 || i === 0 ? moveNo(from + i) : '') + de(san)).join(' ');

/** Züge zwischen zwei Halten. */
export const stepText = (from: Branch, to: Branch) => movesText(to.path.slice(from.path.length), from.path.length);

/** Buchname ohne den Zusatz hinter dem Doppelpunkt („Indian Defense: Normal Variation“ → „Indian Defense“). */
export const familyName = (name: string) => name.split(':')[0].trim();

/** Kurzer Kartenname: bei „Caro-Kann Defense: Alien Gambit“ nur der Teil hinter dem Doppelpunkt. */
export function shortName(name: string): string {
  const i = name.indexOf(':');
  return (i > 0 && name.slice(i + 1).trim()) || name;
}
