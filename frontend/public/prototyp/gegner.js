// Gegner für die Partie nach der Eröffnung: Maia mit 1100, also Züge wie ein Mensch. Ohne Maia zieht ein einfacher Ersatz, der
// entwickelt, schlägt, was frei steht, und manchmal eine Kleinigkeit übersieht. Dame und Turm stellt keiner von beiden einfach ein.
import { WERT, beute } from './grund.js';
import { api } from './api.js';

const ELO = 1100, AB = 10; // vor Halbzug 10 kennt Maia keine Stellungen
export const vorladen = () => api('maia/warmup', 'POST').catch(() => {});

/** Alle Züge außer denen, die unnötig einen Turm oder mehr verschenken: [{ m, weg }], weg = was du danach schlagen kannst. */
function auswahl(c) {
  const roh = c._moves(), l = c.moves({ verbose: true }).map((m, i) => { c._makeMove(roh[i]); const weg = beute(c)[0]?.wert ?? 0; c._undoMove(); return { m, weg, n: Math.max(0, weg - (WERT[m.captured] ?? 0)) }; });
  const min = Math.min(...l.map((x) => x.n));
  return l.filter((x) => x.n < min + 5);
}
export const brauchbar = (c) => auswahl(c).map((x) => x.m);

/** Der Zug des Gegners. Antwortet Maia nicht in vier Sekunden (oder gar nicht), zieht der Ersatz. */
export async function gegnerzug(c) {
  if ((c.moveNumber() - 1) * 2 + (c.turn() === 'b') < AB) return antwort(c);
  const l = brauchbar(c), uci = (m) => m.from + m.to + (m.promotion ?? '');
  const u = await Promise.race([api('maia/move', 'POST', { fen: c.fen(), elo: ELO, elo_self: ELO, restrict: l.map(uci) }).then((r) => r.uci, () => null), new Promise((ok) => setTimeout(ok, 4000))]);
  return l.find((m) => uci(m) === u) ?? antwort(c);
}

/** Der Ersatz: ein Zug für die Seite am Zug. zufall ist austauschbar, damit Tests immer dasselbe Ergebnis sehen. */
export function antwort(c, zufall = Math.random) {
  const zuege = auswahl(c), halb = c.moveNumber();
  const blind = zufall() < 0.22; // übersieht diesmal, was du danach schlagen kannst
  const note = ({ m, weg }) => {
    let n = zufall() * 0.9;
    if (m.san.endsWith('#')) return 99;
    if (m.captured) n += WERT[m.captured];
    if (m.promotion) n += m.promotion === 'q' ? 8 : -5;
    if (!blind) n -= weg;
    const grund = m.color === 'w' ? '1' : '8';
    if ('nb'.includes(m.piece) && m.from[1] === grund) n += 0.8;
    if (/[kq]/.test(m.flags)) n += 1.5; else if (m.piece === 'k') n -= 1.2;
    if (halb < 12 && 'qr'.includes(m.piece)) n -= 0.5;
    if (m.piece === 'p' && /[de][45]/.test(m.to)) n += 0.5;
    if (m.piece === 'n' && /[ah]/.test(m.to)) n -= 0.4;
    if (m.san.endsWith('+')) n += 0.2;
    return n;
  };
  return zuege.map((x) => [note(x), x.m]).sort((a, b) => b[0] - a[0])[0]?.[1] ?? null;
}
