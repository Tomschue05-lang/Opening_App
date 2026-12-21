// Pfeile, markierte Felder und Zug-Symbole auf dem Brett, im Stil von chess.com.
// Gezeichnet werden sie von Board.svelte als eigenes SVG über dem Brett, nicht von chessground.

import type { ArrowKind } from './api';

export type ShapeColor = 'orange' | 'green' | 'red' | 'blue';

export interface Shape {
  orig: string;
  /** Ohne Ziel wird das Feld eingefärbt, mit Ziel ein Pfeil gezeichnet. */
  dest?: string;
  color: ShapeColor;
  /** Schwächer gezeichnet, z. B. die Engine-Züge 2 bis 4. */
  faint?: boolean;
}

/** Symbol auf dem Zielfeld des letzten Zugs, wie bei chess.com/Chessigma. */
export interface Badge {
  square: string;
  kind: 'good' | 'bad' | 'alt' | 'book';
}

/** Farben der Pfeile und Felder: Tokens aus app.css (--arrow-default, --arrow-good, --arrow-danger, --arrow-alt). */
export const COLORS: Record<ShapeColor, string> = {
  orange: 'var(--arrow-default)',
  green: 'var(--arrow-good)',
  red: 'var(--arrow-danger)',
  blue: 'var(--arrow-alt)',
};

// ---------- Pfeil-Geometrie (Einheit: ein Feld, das Brett läuft von 0 bis 8) ----------

/** Pfeilanfang: Abstand vom Zentrum des Ausgangsfelds Richtung Ziel (damit die Figur gut erkennbar bleibt). */
export const ARROW_START = 0.35;
/** Breite des Schafts. */
export const ARROW_SHAFT = 0.2;
/** Gesamtbreite der Spitze (Flügelbreite). */
export const ARROW_HEAD_W = 0.45;
/** Länge der Spitze. */
const ARROW_HEAD_L = 0.4;

export type Pt = [number, number];

/** Mittelpunkt eines Felds im Brett-Koordinatensystem (0..8), je nach Brettausrichtung. */
export function squareCenter(sq: string, orientation: 'white' | 'black'): Pt {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  const [x, y] = orientation === 'white' ? [f, 7 - r] : [7 - f, r];
  return [x + 0.5, y + 0.5];
}

/** Springerzug? (dann wird der Pfeil als „L“ gezeichnet) */
export function isKnightMove(orig: string, dest: string): boolean {
  const dx = Math.abs(orig.charCodeAt(0) - dest.charCodeAt(0));
  const dy = Math.abs(Number(orig[1]) - Number(dest[1]));
  return (dx === 1 && dy === 2) || (dx === 2 && dy === 1);
}

/**
 * Umriss eines Pfeils als ein einziges geschlossenes Polygon (Punktliste).
 * Gerade Pfeile haben 7 Ecken, Springerpfeile 9 (mit Gehrung am Knick: erst das lange Bein, dann das kurze).
 * Die Spitze liegt exakt auf dem Zentrum des Zielfelds.
 */
export function arrowOutline(orig: string, dest: string, orientation: 'white' | 'black'): Pt[] {
  const a = squareCenter(orig, orientation);
  const t = squareCenter(dest, orientation);
  const way: Pt[] = [a];
  if (isKnightMove(orig, dest)) {
    way.push(Math.abs(t[0] - a[0]) > Math.abs(t[1] - a[1]) ? [t[0], a[1]] : [a[0], t[1]]);
  }
  way.push(t);

  const unit = (p: Pt, q: Pt): Pt => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  };
  const dirs = way.slice(1).map((q, i) => unit(way[i], q));
  const norm = (d: Pt): Pt => [-d[1], d[0]];
  const h = ARROW_SHAFT / 2;

  const start: Pt = [a[0] + dirs[0][0] * ARROW_START, a[1] + dirs[0][1] * ARROW_START];
  const last = dirs[dirs.length - 1];
  const nl = norm(last);
  const base: Pt = [t[0] - last[0] * ARROW_HEAD_L, t[1] - last[1] * ARROW_HEAD_L];
  const w = ARROW_HEAD_W / 2;

  // Versatz einer Ecke zwischen zwei Beinen: Gehrung (bei 90° genau h * (n1 + n2))
  const corner = (i: number, side: 1 | -1): Pt => {
    const n1 = norm(dirs[i - 1]);
    const n2 = norm(dirs[i]);
    const k = (side * h) / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [way[i][0] + (n1[0] + n2[0]) * k, way[i][1] + (n1[1] + n2[1]) * k];
  };
  const n0 = norm(dirs[0]);
  const left: Pt[] = [[start[0] + n0[0] * h, start[1] + n0[1] * h]];
  const right: Pt[] = [[start[0] - n0[0] * h, start[1] - n0[1] * h]];
  for (let i = 1; i < dirs.length; i++) {
    left.push(corner(i, 1));
    right.push(corner(i, -1));
  }
  left.push([base[0] + nl[0] * h, base[1] + nl[1] * h], [base[0] + nl[0] * w, base[1] + nl[1] * w]);
  right.push([base[0] - nl[0] * h, base[1] - nl[1] * h], [base[0] - nl[0] * w, base[1] - nl[1] * w]);
  return [...left, t, ...right.reverse()];
}

/** `points`-Wert für ein SVG-`<polygon>`. */
export function arrowPoints(orig: string, dest: string, orientation: 'white' | 'black'): string {
  return arrowOutline(orig, dest, orientation)
    .map((p) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`)
    .join(' ');
}

/** Welche Farbe welche Art von Pfeil bekommt. */
export const KIND_COLOR: Record<ArrowKind | 'hint' | 'wrong' | 'mark', ShapeColor> = {
  plan: 'green',
  threat: 'red',
  key: 'orange',
  engine: 'blue',
  hint: 'orange',
  wrong: 'red',
  mark: 'orange',
};

/** Kommentar kürzen: Zug-Präfix („6...Sbd7: “) weg, erster Satz als Kern, Rest auf Wunsch. */
export function concise(text: string | undefined): { lead: string; rest: string } {
  if (!text) return { lead: '', rest: '' };
  const t = text.replace(/^\s*\d+\.(\.\.)?\s*\S+:\s*/, '').trim();
  // Satzende = Punkt o. Ä., danach Leerzeichen und Großbuchstabe (nicht „...e5“ oder „Sbd7.“ mitten im Satz)
  const m = t.match(/^(.+?[.!?])(?:\s+(?=[A-ZÄÖÜ„"])|$)(.*)$/s);
  if (!m || m[1].length < 16) return { lead: t, rest: '' };
  return { lead: m[1], rest: m[2].trim() };
}

const LETTER: Record<string, ShapeColor> = { G: 'green', R: 'red', Y: 'orange', B: 'blue', O: 'orange' };

/** Text mit eingebetteten [%cal Gb2g7] / [%csl Ye5] zerlegen: lesbarer Text und Formen fürs Brett. */
export function parseNotes(raw: string): { text: string; shapes: Shape[] } {
  const shapes: Shape[] = [];
  const text = raw
    .replace(/\[%(cal|csl)\s([^\]]*)\]/g, (_, kind: string, list: string) => {
      for (const item of list
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean)) {
        const color = LETTER[item[0]] ?? 'green';
        const sq = item.slice(1);
        if (kind === 'cal' && /^[a-h][1-8][a-h][1-8]$/.test(sq)) shapes.push({ orig: sq.slice(0, 2), dest: sq.slice(2), color });
        if (kind === 'csl' && /^[a-h][1-8]$/.test(sq)) shapes.push({ orig: sq, color });
      }
      return '';
    })
    .replace(/\s{2,}/g, ' ')
    .trim();
  return { text, shapes };
}
