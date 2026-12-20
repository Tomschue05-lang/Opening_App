// Falsche Züge ohne gepflegte Alternative: der Trainer meldet sie für die Engine-Erklärung (I4).
import { describe, expect, it } from 'vitest';
import { Trainer } from './trainer.svelte';
import type { TreeNode } from './api';

// 1.e4 (Lernender, Weiß) e5 – mit gepflegter Alternative 1.d4 („auch spielbar“)
const tree = (): TreeNode => ({
  children: [
    {
      san: 'e4',
      uci: 'e2e4',
      color: 'w',
      alternatives: [{ uci: 'd2d4', san: 'd4', verdict: 'ok', comment: '' }],
      children: [{ san: 'e5', uci: 'e7e5', color: 'b', children: [], ends: [{ opening: 'x', variation: 'y' }] }],
      ends: [],
    },
  ],
  ends: [],
});

describe('Trainer: falscher Zug für die Engine', () => {
  it('meldet einen ungepflegten Zug und nimmt die Erklärung an', () => {
    const t = new Trainer(tree(), { side: 'w', mixed: false });
    expect(t.userMove('g2', 'g4')).toBe(false);
    expect(t.errors).toBe(1);
    const w = t.wrong!;
    expect(w).toMatchObject({ uci: 'g2g4', san: 'g4', ref: 'e2e4' });
    t.explainWrong(w.id, { kind: 'bad', text: 'Erlaubt Matt in 2', arrow: { from: 'e7', to: 'e5' } });
    expect(t.feedback?.text).toBe('Erlaubt Matt in 2');
    expect(t.shapes.find((s) => s.dest)).toMatchObject({ orig: 'e7', dest: 'e5', color: 'red' });
  });

  it('kleiner Abstand: neutraler Ton, kein Pfeil', () => {
    const t = new Trainer(tree(), { side: 'w', mixed: false });
    t.userMove('c2', 'c4');
    t.explainWrong(t.wrong!.id, { kind: 'ok', text: 'Auch spielbar, aber hier lernst du einen anderen Zug.' });
    expect(t.feedback?.kind).toBe('info');
    expect(t.shapes).toEqual([]);
    expect(t.badge?.kind).toBe('alt');
  });

  it('verspätete Erklärung nach dem nächsten Versuch verfällt', () => {
    const t = new Trainer(tree(), { side: 'w', mixed: false });
    t.userMove('g2', 'g4');
    const id = t.wrong!.id;
    t.userMove('h2', 'h4');
    t.explainWrong(id, { kind: 'bad', text: 'alt', arrow: { from: 'e7', to: 'e5' } });
    expect(t.feedback?.text).not.toBe('alt');
    t.hint();
    expect(t.wrong).toBeNull();
  });

  it('gepflegte Alternativen und Perfektionieren melden nichts', () => {
    const t = new Trainer(tree(), { side: 'w', mixed: false });
    t.userMove('d2', 'd4');
    expect(t.wrong).toBeNull();
    const p = new Trainer(tree(), { side: 'w', mixed: false, assist: false, strict: true });
    p.userMove('g2', 'g4');
    expect(p.wrong).toBeNull();
    expect(p.phase).toBe('failed');
  });
});
