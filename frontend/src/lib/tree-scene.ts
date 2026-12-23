// Äste im Repertoire-Baum: misst, wo Brett, Karten, Namen und Zeilen im Layout stehen, und zeichnet die Linien dazwischen.
import { branchLine, trunkLine, type LineShape, type Point } from './branch-line';

interface Box {
  el: HTMLElement;
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Plätze im Layout */
export interface Geometry {
  board: Box;
  cards: (Box & { names: Box[] })[];
  rows: Box[];
  list: Box | null;
}

const all = (root: Element, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];

export function measure(scene: HTMLElement): Geometry | null {
  const box = (el: HTMLElement): Box => {
    let [x, y] = [0, 0];
    for (let at: HTMLElement | null = el; at && at !== scene; at = at.offsetParent as HTMLElement | null) {
      x += at.offsetLeft;
      y += at.offsetTop;
    }
    return { el, key: el.dataset.card ?? el.dataset.row ?? '', x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  const board = scene.querySelector<HTMLElement>('[data-board]');
  const list = scene.querySelector<HTMLElement>('[data-scroll]');
  if (!board) return null;
  return {
    board: box(board),
    cards: all(scene, '[data-card]').map((el) => ({
      ...box(el),
      names: all(scene, `[data-of="${CSS.escape(el.dataset.card ?? '')}"] [data-name]`).map(box),
    })),
    rows: all(scene, '[data-row]').map(box),
    list: list && box(list),
  };
}

export interface Lines {
  /** alle Äste */
  base: string;
  /** Ast zur hervorgehobenen Karte oder Zeile */
  hot: string;
  /** von der hervorgehobenen Karte zu ihren Namen */
  names: string;
}

/** Rechts: vom Brett zu den Karten und von dort zu den Namen dahinter */
function cardLines(geo: Geometry, shape: LineShape, wide: boolean) {
  const b = geo.board;
  const from: Point = { x: b.x + b.w, y: b.y + b.h / 2 };
  const bend = geo.cards[0] ? (from.x + geo.cards[0].x) / 2 : 0;
  // Zu den Namen gehen viele Äste steil durch einen schmalen Spalt. Geschwungen lägen sie als dickes Band übereinander.
  const twig = shape === 'curve' ? 'arc' : shape;
  return geo.cards.map((c) => {
    const to = { x: c.x, y: c.y + c.h / 2 };
    const line = wide ? branchLine(from, to, shape, bend) : trunkLine(8, geo.cards[0].y - 12, to);
    const names = c.names.map((n) => branchLine({ x: c.x + c.w, y: to.y }, { x: n.x, y: n.y + n.h / 2 }, twig));
    return { key: c.key, line, names: names.join('') };
  });
}

/** Links: vom Brett zu den Variationen, die gerade zu sehen sind */
function rowLines(geo: Geometry, shape: LineShape) {
  if (!geo.list) return [];
  const b = geo.board;
  const from: Point = { x: b.x, y: b.y + b.h / 2 };
  const [top, scroll] = [geo.list.y + 4, geo.list.el.scrollTop];
  const bottom = geo.list.y + geo.list.h - 4;
  return geo.rows.flatMap((r) => {
    const y = r.y + r.h / 2 - scroll;
    return y < top || y > bottom ? [] : [{ key: r.key, line: branchLine(from, { x: r.x + r.w, y }, shape), names: '' }];
  });
}

export function linesOf(geo: Geometry, active: string, shape: LineShape, wide: boolean): Lines {
  const lines = [...cardLines(geo, shape, wide), ...(wide ? rowLines(geo, shape) : [])];
  const hot = lines.find((l) => l.key === active);
  return { base: lines.map((l) => l.line + l.names).join(''), hot: hot?.line ?? '', names: hot?.names ?? '' };
}

/** Holt eine Zeile in die Mitte der Liste, wenn sie nicht zu sehen ist. */
export function reveal(geo: Geometry, key: string) {
  const row = geo.rows.find((r) => r.key === key);
  if (!row || !geo.list) return;
  const { el, y, h } = geo.list;
  const top = row.y - y;
  if (top < el.scrollTop || top + row.h > el.scrollTop + h) el.scrollTop = top - (h - row.h) / 2;
}
