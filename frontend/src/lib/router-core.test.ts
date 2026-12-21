import { describe, expect, it } from 'vitest';
import { parse } from './router-core';

describe('router parse', () => {
  it('kennt normale Routen', () => {
    expect(parse('#/o/pirc')).toEqual({ page: 'opening', opening: 'pirc' });
    expect(parse('#/review')).toEqual({ page: 'review' });
  });
  it('dekodiert Prozent-Zeichen', () => {
    expect(parse('#/o/a%20b')).toEqual({ page: 'opening', opening: 'a b' });
  });
  it('kaputte Kodierung fällt auf die Startseite', () => {
    expect(parse('#/o/%E0%A4%A')).toEqual({ page: 'home' });
    expect(parse('#/%')).toEqual({ page: 'home' });
  });
});

describe('router Lizenzen', () => {
  it('kennt #/lizenzen', () => {
    expect(parse('#/lizenzen')).toEqual({ page: 'licenses' });
  });
});
