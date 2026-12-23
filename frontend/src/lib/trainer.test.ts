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
    expect(t.played).toHaveLength(1);

    // Tipps in drei Stufen
    t.hint();
    expect(t.feedback?.text).toMatch(/Bauernzug/);
    t.hint();
    expect(t.shapes[0].orig).toBe('d7');
    t.hint();
    expect(t.shapes[0].dest).toBe('d6');

    expect(play(t, 'd6')).toBe(true);
    expect(t.feedback?.kind).toBe('good');
    expect(t.feedback?.text).toMatch(/kontrolliert e5/i);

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
      for (let i = 0; i < 200 && t.phase === 'play'; i++) {
        vi.runAllTimers();
        if (t.phase !== 'play') break;
        // Knoten entlang der gespielten Züge bestimmen
        let node = d.trees[side];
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
  it('Unterverwandlung aus dem Repertoire wird angenommen (Albin, Lasker-Falle 7...fxg1=S+)', async () => {
    vi.useFakeTimers();
    const o = await get<Opening>('/api/openings/albin');
    const v = o.variations.find((x) => x.id === 'lasker')!;
    const t = new Trainer(variationTree(v), { side: v.side, mixed: false });
    while (t.phase === 'play') {
      vi.runAllTimers();
      if (t.phase === 'play' && t.userTurn) expect(play(t, v.moves[t.played.length].san)).toBe(true);
    }
    expect(t.played.at(-1)?.san).toBe('fxg1=N+');
    expect(t.errors).toBe(0);
    vi.useRealTimers();
  });
  it('ohne Hilfen (assist: false): keine Tipps, keine Kommentare, keine Pfeile', async () => {
    vi.useFakeTimers();
    const o = await get<Opening>('/api/openings/danish-gambit');
    const v = o.variations.find((x) => x.id === 'd-qe7')!;
    const t = new Trainer(variationTree(v), { side: v.side, mixed: false, assist: false, strict: true });
    t.hint();
    t.showMove();
    expect(t.hints).toBe(0);
    expect(t.played).toHaveLength(0);
    expect(play(t, v.moves[0].san)).toBe(true);
    expect(t.feedback?.kind).toBe('good');
    expect(t.feedback?.text).toBeUndefined();
    // Gegnerzug und eigener Zug mit Pfeilen im Kommentar: nichts davon auf dem Brett
    while (t.phase === 'play') {
      vi.runAllTimers();
      expect(t.shapes).toEqual([]);
      if (t.phase === 'play' && t.userTurn) expect(play(t, v.moves[t.played.length].san)).toBe(true);
    }
    expect(t.phase).toBe('done');
    expect(t.stars).toBe(3);
    expect(t.errors + t.hints).toBe(0);
    vi.useRealTimers();
  });

  it('streng (strict: true): der erste falsche Zug beendet den Versuch und zeigt den richtigen Zug', async () => {
    vi.useFakeTimers();
    const o = await get<Opening>('/api/openings/pirc');
    const v = o.variations.find((x) => x.id === 'g1')!;
    const t = new Trainer(variationTree(v), { side: v.side, mixed: false, assist: false, strict: true });
    vi.runAllTimers(); // 1.e4
    expect(play(t, 'e5')).toBe(false); // auch spielbar, aber nicht die Linie
    expect(t.phase).toBe('failed');
    expect(t.expectedMove).toMatchObject({ san: 'd6', from: 'd7', to: 'd6', ply: 1 });
    expect(t.expectedMove?.comment).toMatch(/kontrolliert e5/i);
    expect(t.feedback?.kind).toBe('bad');
    expect(t.feedback?.title).toMatch(/1\.\.\.d6/);
    expect(t.shapes).toContainEqual({ orig: 'd7', dest: 'd6', color: 'green' });
    expect(t.errors).toBe(1);
    expect(t.wrongPlies).toEqual([1]);
    expect(t.userTurn).toBe(false);
    expect(play(t, 'd6')).toBe(false); // nach dem Scheitern geht nichts mehr
    expect(t.played).toHaveLength(1);
    vi.useRealTimers();
  });

  it('ohne Hilfen mit vorgespielten Zügen: laufen automatisch, ohne Kommentar', async () => {
    const o = await get<Opening>('/api/openings/pirc');
    const v = o.variations.find((x) => x.start > 0)!;
    const t = new Trainer(variationTree(v), { side: v.side, mixed: false, start: v.start, opponentDelay: 0, assist: false, strict: true });
    expect(t.played.slice(0, v.start).every((p) => p.pre)).toBe(true);
    expect(t.feedback?.text).toBeUndefined();
    expect(t.shapes).toEqual([]);
  });
});
