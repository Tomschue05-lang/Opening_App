// Auftritte im Repertoire-Baum: wo Brett, Karten und Zeilen herkommen, wohin das Alte verschwindet und wie die Äste
// dazwischen verlaufen. Die Elemente stehen fest im Layout (CSS); hier geht es nur um den Weg dorthin.
import { branchLine, trunkLine, type LineShape, type Point } from './branch-line';
import { ghost, glide, offsetOf } from './spring';

interface Box {
  el: HTMLElement;
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Plätze im Layout, gemessen ohne laufende Bewegung */
export interface Geometry {
  board: Box;
  cards: (Box & { names: Box[] })[];
  rows: Box[];
  /** Überschriften der Gruppen in der Liste */
  heads: Box[];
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
    heads: list ? all(list, 'h2').map(box) : [],
    list: list && box(list),
  };
}

/** Kasten samt laufendem Versatz */
function live(b: Box) {
  const o = offsetOf(b.el);
  return { x: b.x + o.x, y: b.y + o.y, w: b.w * o.s, h: b.h * o.s };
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
  const b = live(geo.board);
  const from: Point = { x: b.x + b.w, y: b.y + b.h / 2 };
  const bend = geo.cards[0] ? (from.x + geo.cards[0].x) / 2 : 0;
  // Zu den Namen gehen viele Äste steil durch einen schmalen Spalt. Geschwungen lägen sie als dickes Band übereinander.
  const twig = shape === 'curve' ? 'arc' : shape;
  return geo.cards.map((card) => {
    const c = live(card);
    const to = { x: c.x, y: c.y + c.h / 2 };
    const line = wide ? branchLine(from, to, shape, Math.min(Math.max(bend, from.x), to.x)) : trunkLine(8, geo.cards[0].y - 12, to);
    const names = card.names.map((name) => {
      const n = live(name);
      return branchLine({ x: c.x + c.w, y: to.y }, { x: n.x, y: n.y + n.h / 2 }, twig);
    });
    return { key: card.key, line, names: names.join('') };
  });
}

/** Links: vom Brett zu den Variationen, die gerade zu sehen sind */
function rowLines(geo: Geometry, shape: LineShape) {
  if (!geo.list) return [];
  const b = live(geo.board);
  const from: Point = { x: b.x, y: b.y + b.h / 2 };
  const [top, scroll] = [geo.list.y + 4, geo.list.el.scrollTop];
  const bottom = geo.list.y + geo.list.h - 4;
  return geo.rows.flatMap((row) => {
    const r = live(row);
    const y = r.y + r.h / 2 - scroll;
    return y < top || y > bottom ? [] : [{ key: row.key, line: branchLine(from, { x: r.x + r.w, y }, shape), names: '' }];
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

export type Hop = 'first' | 'down' | 'up' | 'side';

/** Wo das Alte stand, als es verschwand */
export interface Departure {
  board?: DOMRect;
  /** kleines Brett auf der Karte, auf die geklickt wurde */
  mini?: DOMRect;
}

/**
 * Blendet das Alte aus: nach links, wenn es weitergeht, sonst nach rechts. Beim Zurückgehen bleibt das Brett weg, es
 * schrumpft gleich auf seine Karte. `card` = Karte, die zum neuen Brett wird; ihr Platz im Abbild bleibt leer.
 */
export function leave(scene: HTMLElement, layer: HTMLElement, hop: Hop, card: string): Departure {
  const back = hop === 'up';
  const board = scene.querySelector<HTMLElement>('[data-board]')?.getBoundingClientRect();
  const mini = hop === 'down' ? scene.querySelector<HTMLElement>(`[data-card="${CSS.escape(card)}"] [data-mini]`) : null;
  const rect = mini?.getBoundingClientRect();
  if (mini) mini.style.visibility = 'hidden';
  for (const el of all(scene, '[data-part]')) {
    if (el.dataset.part !== 'board') ghost(el, layer, back ? 24 : -32, 150);
    else if (!back) ghost(el, layer, -96, 240);
  }
  if (mini) mini.style.visibility = '';
  return { board, mini: rect };
}

interface Entrance {
  hop: Hop;
  /** von hier wächst das Brett (Karte, auf die geklickt wurde) */
  from?: DOMRect;
  /** Karte, auf die das alte Brett zurückschrumpft, und wo es stand */
  home?: { key: string; from: DOMRect };
}

/** Versatz, mit dem `el` genau über `rect` liegt */
function over(el: HTMLElement, rect: DOMRect) {
  const r = el.getBoundingClientRect();
  return { x: rect.left - r.left, y: rect.top - r.top, s: rect.width / (r.width || 1) };
}

const FIRST = 70;
const STEP = 34;
/** So weit stehen Texte anfangs zur Mitte versetzt. Mehr sähe wuchtiger aus, aber dann liegen sie unterwegs übereinander. */
const SPREAD = 0.16;

/** Lässt das Neue auftreten: Das Brett kommt von der Karte (oder von links zurück), alles andere fächert sich aus ihm auf. */
export function enter(geo: Geometry, { hop, from, home }: Entrance) {
  const { board } = geo;
  if (from) glide(board.el, over(board.el, from), { w: 9.5 });
  else if (hop === 'up') glide(board.el, { x: -72, o: 0 }, { w: 11 });
  else if (hop === 'first') glide(board.el, { x: board.w * 0.02, y: board.w * 0.02, s: 0.96, o: 0 }, { w: 11 });
  else glide(board.el, { x: 96, o: 0 }, { w: 11 });

  const middle = board.y + board.h / 2;
  geo.cards.forEach((c, i) => {
    const delay = FIRST + Math.min(i, 9) * STEP;
    const mini = home?.key === c.key ? c.el.querySelector<HTMLElement>('[data-mini]') : null;
    // Die Karte des alten Bretts steht schon da, sonst schiene es beim Schrumpfen durch
    if (mini && home) glide(mini, over(mini, home.from), { w: 9.5 });
    else glide(c.el, { x: board.x + board.w - c.x - 48, y: (middle - c.y - c.h / 2) * 0.92, s: 0.72, o: 0 }, { delay });
    for (const n of c.names) glide(n.el, { x: -40, y: (c.y + c.h / 2 - n.y - n.h / 2) * SPREAD, o: 0 }, { delay: delay + 130 });
  });
  enterRows(geo);
}

/** Variationen fächern sich vom Brett nach links auf; auch, wenn sie erst nachladen. */
export function enterRows(geo: Geometry) {
  if (!geo.list) return;
  const { board, list } = geo;
  const middle = board.y + board.h / 2;
  const seen = [...geo.rows, ...geo.heads]
    .filter((r) => r.y + r.h > list.y + list.el.scrollTop && r.y < list.y + list.el.scrollTop + list.h)
    .sort((a, b) => a.y - b.y);
  seen.forEach((r, i) => {
    glide(r.el, { x: 72, y: (middle - r.y - r.h / 2) * SPREAD, o: 0 }, { delay: FIRST + Math.min(i, 14) * 22 });
  });
}
