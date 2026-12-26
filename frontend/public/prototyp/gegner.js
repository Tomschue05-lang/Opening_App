// Gegner für die Partie nach der Eröffnung: spielt wie ein Anfänger. Er entwickelt, schlägt, was frei steht, und übersieht manchmal etwas.
import { WERT, beute } from './grund.js';

/** Ein Zug für die Seite am Zug. zufall ist austauschbar, damit Tests immer dasselbe Ergebnis sehen. */
export function antwort(c, zufall = Math.random) {
  const zuege = c.moves({ verbose: true }), halb = c.moveNumber();
  const blind = zufall() < 0.22; // übersieht diesmal, was du danach schlagen kannst
  const note = (m) => {
    let n = zufall() * 0.9;
    if (m.san.endsWith('#')) return 99;
    if (m.captured) n += WERT[m.captured];
    if (m.promotion) n += m.promotion === 'q' ? 8 : -5;
    if (!blind) { c.move(m); n -= beute(c)[0]?.wert ?? 0; c.undo(); }
    const grund = m.color === 'w' ? '1' : '8';
    if ('nb'.includes(m.piece) && m.from[1] === grund) n += 0.8;
    if (/[kq]/.test(m.flags)) n += 1.5; else if (m.piece === 'k') n -= 1.2;
    if (halb < 12 && 'qr'.includes(m.piece)) n -= 0.5;
    if (m.piece === 'p' && /[de][45]/.test(m.to)) n += 0.5;
    if (m.piece === 'n' && /[ah]/.test(m.to)) n -= 0.4;
    if (m.san.endsWith('+')) n += 0.2;
    return n;
  };
  return zuege.map((m) => [note(m), m]).sort((a, b) => b[0] - a[0])[0]?.[1] ?? null;
}
