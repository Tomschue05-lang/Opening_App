// Zugband: Das Band trägt die Bewegung. Bei einer Frage füllt die gelbe Kerbe das ganze Fenster.
import { M, N, TITLE, de, mv, nr } from './training.js';
import { OUT, play, reduced } from './brett.js';
import { put, say as frage } from './designs.js';
import { kampf } from './kampf.js';
import { h } from './teile.js';

const setSay = (el, s) => { el.innerHTML = '<strong></strong><span></span>'; el.children[0].textContent = s.head; el.children[1].textContent = s.text; el.classList.toggle('bad', !!s.bad); };
/** Zugband: Der Zug steht groß da, das Band trägt die Bewegung. */
export function zugband(p) {
  const el = h(`<section class="v zug"><div class="bw"></div><div class="col"><p class="title"><a href="/#/o/ruy-lopez">Ruy Lopez</a>${TITLE}</p><div class="win"><div class="slot"></div><div class="band"></div><div class="full"></div></div><div class="txt" role="status"></div><div class="foot"></div></div></section>`);
  const [bw, col] = el.children, slot = el.querySelector('.slot'), band = el.querySelector('.band'), txt = el.querySelector('.txt'), say = h('<div class="say"></div>');
  const b = p.board, k = kampf(b), ask = frage(), full = el.querySelector('.full');
  bw.append(p.ev.el, b.el);
  full.append(ask);
  txt.append(say, k.el, p.plans.el);
  col.querySelector('.foot').append(p.acts.el);
  const rows = Array.from({ length: M }, (_, i) => {
    const r = h(`<button class="r"><span>${nr(i)}</span> <b>${de(mv(i).san)}</b></button>`);
    r.onclick = () => g.go(i + 1);
    return r;
  });
  const last = h('<div class="stars"></div>'); // Ergebnis in der Kerbe, bis die Fortsetzung läuft
  band.append(...rows, last);
  let g, raf = 0;
  // Lage auf dem Band: d = 0 in der Kerbe, d = 1 der letzte Zug (groß), danach die Geschichte.
  const mix = (a, b, x) => a + (b - a) * x;
  const lay = (pos, live) => {
    rows.forEach((r, i) => {
      const d = pos - i, a = Math.max(0, d);
      const y = a < 1 ? mix(0, -92, a) : a < 2 ? mix(-92, -140, a - 1) : -140 - (a - 2) * 38;
      const s = a < 1 ? mix(0.62, 1, a) : a < 2 ? mix(1, 0.4, a - 1) : 0.4;
      r.style.transform = `translateY(${y}px) scale(${s})`;
      r.style.opacity = d <= -1 ? 0 : d < 0 ? 1 + d : a < 2 ? 1 : Math.max(0, 0.75 - (a - 2) * 0.07);
      r.style.visibility = d <= -1 || d > 12 ? 'hidden' : '';
      r.classList.toggle('open', live && !g.watch && i === pos);
      if (i === N && live && pos === N) r.style.visibility = 'hidden';
      r.classList.toggle('cur', Math.abs(d) < 0.5);
      r.tabIndex = i < pos ? 0 : -1;
    });
  };
  const stop = () => { if (!raf) return; cancelAnimationFrame(raf); raf = 0; band.classList.remove('run'); g.paint(); };
  return {
    el,
    stop,
    render(x) {
      g = x;
      lay(g.cur, true);
      last.textContent = g.watch ? 'Endstellung' : 'Geschafft';
      last.hidden = g.cur !== N;
      slot.className = 'slot' + (!g.myTurn && !g.watch && g.cur < N ? ' wait' : g.cur === M ? ' leer' : '');
      full.classList.toggle('on', !!g.q);
      full.inert = !g.q;
      if (g.q) put(ask, g.say);
      say.hidden = !!g.q;
      setSay(say, g.say);
      if (g.cur >= N || (!g.note && g.ply)) say.children[0].textContent = ''; // steht schon groß im Band
      k.render(g);
    },
    jump() { band.classList.add('run'); lay(g.cur, true); void band.offsetWidth; band.classList.remove('run'); },
    // Das Band rückt eine Kerbe weiter (Übergang in CSS, dadurch jederzeit umlenkbar).
    right() { play(slot, [{ transform: 'scale(0.97)' }, { transform: 'scale(1)' }], { duration: 160, easing: OUT }); },
    // Das Band klemmt: ruckt an, kommt nicht durch, fällt zurück.
    wrong(m, pc) {
      g.board.slide(pc, [{ transform: g.board.tf(m.to), offset: 0.35 }, g.board.tf(m.from)], { duration: 240, easing: OUT });
      k.call(g.key);
      play(band, [{ transform: 'translateY(0)' }, { transform: 'translateY(-26px)', offset: 0.28 }, { transform: 'translateY(-20px)', offset: 0.42 }, { transform: 'translateY(5px)', offset: 0.75 }, { transform: 'translateY(0)' }], { duration: 280, easing: OUT });
      play(slot, [{ backgroundColor: 'var(--bad)' }, { backgroundColor: 'var(--bad)', offset: 0.6 }, { backgroundColor: 'var(--now)' }], { duration: 460 });
    },
    // Das ganze Band läuft einmal durch die Kerbe.
    finish(skip) {
      if (skip || reduced()) return;
      const t0 = performance.now();
      band.classList.add('run');
      const f = (now) => {
        const x = Math.min(1, (now - t0) / 1200), e = x < 0.5 ? 4 * x ** 3 : 1 - 4 * (1 - x) ** 3;
        lay(e * N, false);
        if (x < 1) raf = requestAnimationFrame(f);
        else { raf = 0; band.classList.remove('run'); g.paint(); }
      };
      raf = requestAnimationFrame(f);
    },
  };
}

