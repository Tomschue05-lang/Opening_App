// Reine Logik für die Umwandlungs-Auswahl (Dame, Turm, Läufer, Springer): testbar ohne Brett.
import { Chess, type Square } from 'chess.js';

export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

/** Reihenfolge der Auswahl, vom Zielfeld zur Brettmitte. */
export const PROMOTION_PIECES: readonly PromotionPiece[] = ['q', 'r', 'b', 'n'];

export const PROMOTION_NAMES: Record<PromotionPiece, string> = { q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer' };

/** Ist der Zug von `from` nach `to` eine Bauernumwandlung? Liefert die Farbe des Bauern, sonst null. */
export function promotionColor(fen: string, from: string, to: string): 'w' | 'b' | null {
  const p = new Chess(fen).get(from as Square);
  if (p?.type !== 'p') return null;
  return (p.color === 'w' && to[1] === '8') || (p.color === 'b' && to[1] === '1') ? p.color : null;
}

/** Zug-Objekt für chess.js mit der gewählten Figur. */
export function promotionMove(from: string, to: string, piece: PromotionPiece) {
  return { from, to, promotion: piece };
}

export interface PickerLayout {
  /** Spalte auf dem Bildschirm, 0 = links */
  col: number;
  /** Bildschirmzeile des Zielfelds: 0 (oben) oder 7 (unten); die Leiste wächst von dort zur Brettmitte */
  edgeRow: 0 | 7;
}

/** Wo die Leiste steht: über dem Zielfeld, ausgehend von der Brettkante. */
export function pickerLayout(to: string, orientation: 'white' | 'black'): PickerLayout {
  const file = 'abcdefgh'.indexOf(to[0]);
  const rank = Number(to[1]) - 1;
  const col = orientation === 'white' ? file : 7 - file;
  const row = orientation === 'white' ? 7 - rank : rank;
  return { col, edgeRow: row <= 3 ? 0 : 7 };
}

/** Pfeiltasten und Pos1/Ende in der Leiste (Index in PROMOTION_PIECES). */
export function nextIndex(i: number, key: string, n = PROMOTION_PIECES.length): number {
  if (key === 'ArrowDown' || key === 'ArrowRight') return (i + 1) % n;
  if (key === 'ArrowUp' || key === 'ArrowLeft') return (i - 1 + n) % n;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return i;
}
