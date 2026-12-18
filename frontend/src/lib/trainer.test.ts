// Testet die Trainingslogik gegen die echten Inhalte (Backend muss laufen: uv run trainer --api-only).
import { describe, expect, it, vi } from 'vitest';
import { Chess } from 'chess.js';
import { Trainer } from './trainer.svelte';
import { variationTree, type MixedData, type Opening } from './api';

const BASE: string = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.API ?? 'http://127.0.0.1:8000';
const get = async <T>(p: string): Promise<T> => (await fetch(BASE + p)).json();

/** Spielt den erwarteten Zug (über SAN → from/to). */
function play(t: Trainer, san: string) {
  const m = new Chess(t.fen).move(san);
  return t.userMove(m.from, m.to);
}

describe('Trainer', () => {
  it('spielt eine Variation durch, lehnt falsche Züge ab und vergibt Sterne', async () => {
    vi.useFakeTimers();
    const o = await get<Opening>('/api/openings/pirc');
    const v = o.variations.find((x) => x.id === 'g1')!;
    const t = new Trainer(variationTree(v), { side: v.side, mixed: false });
    vi.runAllTimers(); // 1.e4 vom Gegner
    expect(t.played.map((p) => p.san)).toEqual(['e4']);
    expect(t.userTurn).toBe(true);

    // falscher Zug: zurückgenommen, Fehler gezählt, Alternative erkannt (1...e5 ist "ok")
    expect(play(t, 'e5')).toBe(false);
    expect(t.errors).toBe(1);
    expect(t.feedback?.kind).toBe('bad');
    expect(t.feedback?.text).toMatch(/auch spielbar/);
    expect(t.played.length).toBe(1);

    // Tipps in drei Stufen
    t.hint();
    expect(t.feedback?.text).toMatch(/Bauernzug/);
    t.hint();
    expect(t.shapes[0].orig).toBe('d7');
    t.hint();
    expect(t.shapes[0].dest).toBe('d6');

    expect(play(t, 'd6')).toBe(true);
    expect(t.feedback?.kind).toBe('good');
    expect(t.feedback?.text).toMatch(/Kontrolliert e5/);

    while (t.phase === 'play') {
      vi.runAllTimers();
      if (t.phase === 'play' && t.userTurn) expect(play(t, v.moves[t.played.length].san)).toBe(true);
    }
    vi.runAllTimers();
    expect(t.phase).toBe('done');
    expect(t.ends).toEqual([{ opening: 'pirc', variation: 'g1' }]);
    expect(t.stars).toBe(1); // 1 Fehler + 3 Tipps
    expect(t.sanHistory).toEqual(v.moves.map((m) => m.san));
    vi.useRealTimers();
  });

  it('spielt vorgespielte Züge (start) automatisch', async () => {
    const o = await get<Opening>('/api/openings/pirc');
    const v = o.variations.find((x) => x.start > 0);
    if (!v) return;
    const t = new Trainer(variationTree(v), { side: v.side, mixed: false, start: v.start, opponentDelay: 0 });
    expect(t.played.slice(0, v.start).every((p) => p.pre)).toBe(true);
    expect(t.feedback?.title).toMatch(/vorgespielt/);
  });

  it('gemischter Modus: jede Runde endet in einer Variation, alle Repertoire-Züge werden angenommen', async () => {
    vi.useFakeTimers();
    const d = await get<MixedData>('/api/mixed');
    for (let round = 0; round < 40; round++) {
      const side = round % 2 ? 'w' : 'b';
      const t = new Trainer(d.trees[side], { side, mixed: true });
      // Wir laufen parallel durch den Baum und spielen jeweils eine zufällige Repertoire-Antwort
      let node = d.trees[side];
      for (let i = 0; i < 200 && t.phase === 'play'; i++) {
        vi.runAllTimers();
        if (t.phase !== 'play') break;
        // Knoten entlang der gespielten Züge bestimmen
        node = d.trees[side];
        for (const p of t.played) node = node.children.find((c) => c.san === p.san)!;
        const pick = node.children[Math.floor(Math.random() * node.children.length)];
        expect(play(t, pick.san!)).toBe(true);
      }
      expect(t.phase).toBe('done');
      expect(t.ends.length).toBeGreaterThan(0);
      expect(t.errors).toBe(0);
      expect(t.stars).toBe(3);
    }
    vi.useRealTimers();
  });
});
