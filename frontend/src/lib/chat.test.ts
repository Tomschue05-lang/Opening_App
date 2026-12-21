import { describe, expect, it } from 'vitest';
import { ndjsonLines } from './api';
import { boldMoves, chatContext, nullMoveFen, pickProvider, positionLabel, renderAnswer } from './chat';

describe('KI-Chat', () => {
  it('beschriftet die Stellung', () => {
    expect(positionLabel([])).toBe('Ausgangsstellung');
    expect(positionLabel(['e4'])).toBe('Stellung nach 1.e4');
    expect(positionLabel(['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'f4', 'Bg7', 'Nf3', 'O-O', 'Bd3', 'Na6', 'O-O', 'Bg4'])).toBe(
      'Stellung nach 7…Lg4',
    );
  });

  it('macht Züge fett, Felder nicht', () => {
    expect(boldMoves('Nach 9.h3 Lxf3 10.Dxf3 steht Weiß gut')).toBe('Nach **9.h3 Lxf3 10.Dxf3** steht Weiß gut');
    expect(boldMoves('Der Bauer auf e4 und Sf3')).toBe('Der Bauer auf e4 und **Sf3**');
    expect(boldMoves('schon **Sf3** fett')).toBe('schon **Sf3** fett');
    expect(boldMoves('Rochade 0-0 und exd5')).toBe('Rochade **0-0** und **exd5**');
  });

  it('rendert Antworten escaped, mit Stichpunkten', () => {
    const html = renderAnswer('## Plan\n1. Erst <b>x</b>\n2. Dann Sf3');
    expect(html).toContain('<h3>Plan</h3>');
    expect(html).toContain('<li>Erst &lt;b&gt;x&lt;/b&gt;</li>');
    expect(html).toContain('<strong>Sf3</strong>');
  });

  it('escaped XSS-Eingaben vollständig (G5/S8)', () => {
    const evil = [
      '<script>alert(1)</script>',
      '"><img src=x onerror=alert(1)>',
      "'><svg onload=alert(1)>",
      '## <img src=x onerror=alert(1)> "Titel"',
      '- <a href="javascript:alert(1)">x</a>',
    ].join('\n');
    const html = renderAnswer(evil);
    expect(html).not.toMatch(/<(script|img|svg|a)\b/i);
    expect(html).not.toContain('"><');
    expect(html).not.toContain("'>");
    expect(html).toContain('&quot;');
    expect(html).toContain('&#39;');
    expect(html).toContain('&lt;script&gt;');
  });

  it('liest NDJSON auch aus Stücken', () => {
    const a = ndjsonLines('{"delta":"Hal');
    expect(a.lines).toEqual([]);
    const b = ndjsonLines(a.rest + 'lo"}\n{"done":true}\n');
    expect(b.lines).toEqual([{ delta: 'Hallo' }, { done: true }]);
  });

  it('Nullzug: Seite wechselt, nicht im Schach', () => {
    expect(nullMoveFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1')).toBe(
      'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    );
    expect(nullMoveFen('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3')).toBeNull();
  });

  it('Kommentar nur, solange die Stellung zur Linie gehört', () => {
    const v = {
      id: 'x',
      opening: 'o',
      title: 'T',
      group: '',
      side: 'b',
      intro: 'I',
      start: 0,
      draft: false,
      summary: { why: '', my_ideas: [], opponent_ideas: [], continuation: '' },
      moves: [
        { san: 'e4', comment: 'Zentrum' },
        { san: 'd6', comment: 'Pirc' },
      ],
    } as never;
    const base = { fen: 'x', side: 'b' as const, mode: 'analysis' as const, phase: 'done' as const, mixed: false, variation: v };
    expect(chatContext({ ...base, moves: ['e4'] }).comment).toBe('Zentrum');
    const off = chatContext({ ...base, moves: ['d4'] });
    expect(off.comment).toBe('');
    expect(off.off_line).toBe(true);
  });

  it('Wiederholen: Linie geheim, kein Opening, keine Variation, keine Texte', () => {
    const v = {
      id: 'x',
      opening: 'o',
      title: 'Geheim',
      group: '',
      side: 'b',
      intro: 'I',
      start: 0,
      draft: false,
      summary: { why: 'W', my_ideas: ['a'], opponent_ideas: [], continuation: '' },
      moves: [{ san: 'e4', comment: 'Zentrum' }],
    } as never;
    const c = chatContext({
      fen: 'x',
      side: 'b',
      moves: ['e4'],
      mode: 'train',
      phase: 'play',
      mixed: false,
      opening: 'Pirc',
      variation: v,
      hideLine: true,
    });
    expect(c).toMatchObject({ opening: '', variation: '', intro: '', summary: null, comment: '', off_line: false });
    expect(JSON.stringify(c)).not.toMatch(/Pirc|Geheim|Zentrum/);
    expect(
      chatContext({ fen: 'x', side: 'b', moves: ['e4'], mode: 'train', phase: 'play', mixed: false, opening: 'Pirc', variation: v })
        .opening,
    ).toBe('Pirc');
  });

  it('wählt den Anbieter: gemerkt, sonst lokal, sonst Claude', () => {
    const st = (o: boolean, c: boolean) => ({
      providers: {
        ollama: { available: o, model: '', reason: '', install: [] },
        claude: { available: c, model: '', reason: '', install: [] },
      },
    });
    expect(pickProvider(st(true, true), 'claude')).toBe('claude');
    expect(pickProvider(st(true, true), null)).toBe('ollama');
    expect(pickProvider(st(false, true), 'ollama')).toBe('claude');
    expect(pickProvider(st(false, false), null)).toBeNull();
  });
});
