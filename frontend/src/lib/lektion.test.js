import { expect, test } from 'vitest';
import { Chess } from '../../public/prototyp/chess.js';
import { bedroht, strafe } from '../../public/prototyp/grund.js';
import { antwort, brauchbar } from '../../public/prototyp/gegner.js';
import { runde } from '../../public/prototyp/lektion.js';
import { HAND } from '../../public/prototyp/handlektionen.js';
import { WEITERE } from '../../public/prototyp/weitere.js';
import { kuerze, lektion } from '../../public/prototyp/lektionen.js';

const ALLE = ['caro-kann', ...Object.keys(HAND), ...Object.keys(WEITERE)];
const spiele = (weg) => {
  const c = new Chess();
  weg.split(' ').forEach((s) => c.move(s));
  return c;
};

test('Runden: erst drei neue Züge, dann je zwei, am Ende der ganze Weg', () => {
  const eigene = [1, 3, 5, 7, 9, 11],
    kennt = new Set();
  const lauf = [];
  for (let i = 0; i < 4; i++) {
    const r = runde(eigene, (x) => kennt.has(x));
    r.neu.forEach((x) => kennt.add(x));
    lauf.push([r.neu.length, r.bis]);
  }
  expect(lauf).toEqual([
    [3, 5],
    [2, 9],
    [1, 11],
    [0, 11],
  ]);
});

test.each(ALLE)('%s: Wege legal, ein Zug je Stellung, zu jedem ein Satz, Pfeile und Fragen zeigen auf Figuren', (id) => {
  const l = lektion({ id, side: 'white' }),
    antwort = new Map();
  for (const [weg, k] of [
    ...[...l.kapitel, ...(l.vertiefen ?? [])].flatMap((k) => k.wege.map((w) => [w, k])),
    ...l.partie.map(([, w]) => [w, null]),
  ]) {
    const c = new Chess();
    weg.split(' ').forEach((s, i) => {
      const wo = `${k?.titel ?? 'Partie'}: ${weg
        .split(' ')
        .slice(0, i + 1)
        .join(' ')}`;
      if (k?.fragen[i]) expect(c.get(k.fragen[i][1]), wo).toBeTruthy();
      for (const [san, [, folge]] of Object.entries(k?.falsch[i] ?? {})) {
        const d = new Chess(c.fen());
        d.move(san);
        if (folge) d.move(folge);
      }
      const pos = c.fen().split(' ').slice(0, 4).join(' '),
        ich = c.turn() === l.side;
      c.move(s);
      if (!ich) return;
      expect(antwort.get(pos) ?? s, wo).toBe(s);
      antwort.set(pos, s);
      const satz = k?.w[i + s] ?? k?.w[s] ?? [...l.kapitel, ...(l.vertiefen ?? [])].find((x) => x.w[s])?.w[s];
      expect(satz, wo).toBeTruthy();
      if (satz[1]) expect(c.get(satz[1].slice(0, 2))?.color, wo).toBe(l.side);
    });
    expect(c.turn(), weg).not.toBe(l.side);
  }
});

test.each(ALLE)('%s, Vertiefen: Jede Linie zweigt mit einem Gegnerzug von ihrem Kapitel ab und bringt drei neue Züge', (id) => {
  const l = lektion({ id, side: 'white' }),
    gegner = l.side === 'w' ? 1 : 0;
  for (const v of l.vertiefen) {
    const a = v.wege[0].split(' '),
      ab = Math.max(...l.kapitel[v.zu].wege.map((w) => w.split(' ')).map((w) => a.findIndex((s, i) => s !== w[i])));
    expect(ab % 2, v.titel).toBe(gegner);
    expect(a.length - ab, v.titel).toBeGreaterThanOrEqual(6);
    for (const s of [v.titel, v.merk, ...Object.values(v.w).map((x) => x[0]), ...Object.values(v.fragen).map((x) => x[0])])
      expect(s.split(' ').length, s).toBeLessThanOrEqual(9);
  }
  expect(new Set(l.vertiefen.map((v) => v.titel)).size).toBe(l.vertiefen.length);
});

test('Kürzen endet mit einem eigenen Zug', () => {
  expect(kuerze(['a', 'b', 'c', 'd', 'e'], 'w', 2)).toEqual(['a', 'b', 'c']);
  expect(kuerze(['a', 'b', 'c', 'd', 'e'], 'b', 9)).toEqual(['a', 'b', 'c', 'd']);
});

test('Folge eines Fehlers: Der Gegner nimmt, was frei steht', () => {
  expect(strafe(spiele('e4 e5 Nf3'), 'Qg5')).toMatchObject({ zug: { san: 'Nxg5' } });
  expect(strafe(spiele('e4 e5'), 'Nf3')).toBeNull();
  expect(bedroht(spiele('e4 d5 exd5 Qxd5 Nc3'))[0].feld).toBe('d5');
});

test('Der Gegner zieht legal, setzt matt, wenn er kann, und spielt mit festem Zufall gleich', () => {
  expect(antwort(spiele('f3 e5 g4'), () => 0.5).san).toBe('Qh4#');
  const c = spiele('e4 c6 Nf3 d5 exd5');
  expect(antwort(c, () => 0.5).san).toBe(antwort(c, () => 0.5).san);
});

test('Der Gegner stellt Dame und Turm nicht ein, solange er anders kann', () => {
  const sans = (weg) => brauchbar(spiele(weg)).map((m) => m.san);
  expect(sans('e4 e5 Nf3')).not.toContain('Qg5'); // der Springer nimmt sie
  expect(sans('e4 e5 Nf3')).not.toContain('Qh4');
  expect(sans('e4 d5 exd5 Qxd5 Nc3')).not.toContain('a6'); // die angegriffene Dame muss weg
  expect(sans('e4 d5 exd5')).toContain('Qxd5'); // ein Damenzug ohne Verlust bleibt erlaubt
  expect(sans('e4 e5')).toHaveLength(29); // nichts hängt groß: alles erlaubt
});
