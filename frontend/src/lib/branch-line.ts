// Äste des Repertoire-Baums als SVG-Pfad. Alle sind gleich dick; nur die Form hängt vom Design ab.

export type LineShape = 'curve' | 'arc' | 'round' | 'cut';
export interface Point {
  x: number;
  y: number;
}

const n = (v: number) => Math.round(v * 10) / 10;

/** Größter Radius je Form: vorn, wo der Ast den Stamm trifft, und hinten am Abzweig */
const RADIUS = { arc: [12, 40], round: [14, 14], cut: [16, 16] };

/**
 * Ast von `a` nach `b`, waagerecht hinaus und hinein; `bend` ist die Stelle, an der er abbiegt (sonst die Mitte).
 * Außer bei `curve` laufen Äste mit gleichem Anfang über einen gemeinsamen Stamm und trennen sich erst am Abzweig.
 */
export function branchLine(a: Point, b: Point, shape: LineShape = 'curve', bend = (a.x + b.x) / 2): string {
  const dy = b.y - a.y;
  const start = `M${n(a.x)} ${n(a.y)}`;
  if (Math.abs(dy) < 1) return `${start}H${n(b.x)}`;
  if (shape === 'curve') return `${start}C${n(bend)} ${n(a.y)} ${n(bend)} ${n(b.y)} ${n(b.x)} ${n(b.y)}`;
  const dir = Math.sign(b.x - a.x);
  const down = Math.sign(dy);
  const [first, last] = RADIUS[shape];
  const r = Math.min(first, Math.abs(dy) / 2, Math.abs(bend - a.x));
  const q = Math.min(last, Math.abs(dy) - r, Math.abs(b.x - bend));
  const before = n(bend - dir * r);
  const after = n(bend + dir * q);
  const [top, bottom] = [n(a.y + down * r), n(b.y - down * q)];
  return shape !== 'cut'
    ? `${start}H${before}Q${n(bend)} ${n(a.y)} ${n(bend)} ${top}V${bottom}Q${n(bend)} ${n(b.y)} ${after} ${n(b.y)}H${n(b.x)}`
    : `${start}H${before}L${n(bend)} ${top}V${bottom}L${after} ${n(b.y)}H${n(b.x)}`;
}

/** Handy: Ast am linken Rand, von oben nach unten und dann nach rechts zur Karte. */
export function trunkLine(x: number, top: number, b: Point): string {
  const r = Math.min(10, Math.max(0, b.x - x), Math.max(0, b.y - top));
  return `M${n(x)} ${n(top)}V${n(b.y - r)}Q${n(x)} ${n(b.y)} ${n(x + r)} ${n(b.y)}H${n(b.x)}`;
}
