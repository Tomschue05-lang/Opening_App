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

/** Farben der Pfeile und Felder (Farbtöne wie bei chess.com, etwas kräftiger). */
export const COLORS: Record<ShapeColor, string> = {
  orange: '#ffa600',
  green: '#7fcf3a',
  red: '#f2545b',
  blue: '#3fa9f5',
};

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
    .replace(/\[%(cal|csl)\s+([^\]]*)\]/g, (_, kind: string, list: string) => {
      for (const item of list.split(',').map((x) => x.trim()).filter(Boolean)) {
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
