// Die drei Richtungen. Jede hat EINEN Träger der Bewegung: Figur, Zugband oder Uhr. Alles andere steht still.
import { LINIE, N, OWN, TITLE, at, de, mv, nr } from './training.js';
import { INOUT, OUT, play, reduced } from './brett.js';
import { h } from './teile.js';

const ticks = () => h(`<div class="ticks" role="img">${'<i></i>'.repeat(OWN)}</div>`);
function paintTicks(el, g) {
  const d = Math.ceil(g.cur / 2);
  el.setAttribute('aria-label', `${Math.ceil(g.ply / 2)} von ${OWN} eigenen Zügen`);
  [...el.children].forEach((t, i) => (t.className = i < d ? 'd' : i === d && !g.done ? 'n' : ''));
}
const setSay = (el, s) => { el.innerHTML = '<strong></strong><span></span>'; el.children[0].textContent = s.head; el.children[1].textContent = s.text; el.classList.toggle('bad', !!s.bad); };
const result = (g) => `${'★'.repeat(g.stars)}${'☆'.repeat(3 - g.stars)}  ${g.errors} Fehler, ${g.helps} Tipps`;

/** Demobrett: Die Figur trägt alles. */
export function demobrett(p) {
  const el = h(`<section class="v demo"><div class="mid"><div class="bw"></div></div><div class="note" role="status"></div><div class="foot"></div></section>`);
  const note = el.querySelector('.note'), t = ticks(), say = h('<div class="say"></div>');
  el.querySelector('.bw').append(p.ev.el, p.board);
  note.append(say, p.plans.el);
  el.querySelector('.mid').append(t);
  el.querySelector('.foot').append(p.acts.el);
  let raf = 0, g;
  const stop = () => { if (!raf) return; cancelAnimationFrame(raf); raf = 0; el.classList.remove('run'); g.board.set(at(g.cur)); g.paint(); };
  return {
    el,
    stop,
    render(x) {
      g = x;
      paintTicks(t, g);
      setSay(say, g.say);
      if (g.done && g.view === null && !g.watch) say.children[0].textContent = `Linie geschafft  ${'★'.repeat(g.stars)}${'☆'.repeat(3 - g.stars)}`;
      // Die Notiz steht auf Höhe des Felds, von dem sie spricht.
      const i = g.note ? g.cur - 1 : g.say.ply;
      const row = g.done || i < 0 ? 0 : Math.min(5, g.board.xy(mv(i).to)[1]);
      note.style.setProperty('--row', row);
    },
    // Rastet ein: kommt groß an und schlägt auf dem Feld auf.
    right(m, pc) {
      play(pc.firstElementChild, [{ transform: 'scale(1.16)' }, { transform: 'scale(1.16)', offset: 0.45, easing: OUT }, { transform: 'scale(1)' }], { duration: 190 });
      const [c, w] = g.board.xy(m.to), k = h('<div class="hit"></div>');
      k.style.left = c * 12.5 + '%'; k.style.top = w * 12.5 + '%';
      g.board.marks.append(k);
      const a = play(k, [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: 260 });
      if (a) a.onfinish = () => k.remove(); else k.remove();
    },
    // Rutscht zäh zurück: Das Feld nimmt die Figur nicht an.
    wrong(m, pc) {
      g.board.slide(pc, [{ transform: g.board.tf(m.to), offset: 0.3, easing: INOUT }, g.board.tf(m.from)], { duration: 380, easing: OUT });
    },
    // Die Linie spielt sich im Zeitraffer noch einmal, die Kerben laufen mit.
    finish(skip) {
      if (skip || reduced()) return;
      let i = 0;
      const t0 = performance.now();
      el.classList.add('run');
      g.board.arrows([]); g.board.mark('last', []);
      g.board.set(at(0));
      [...t.children].forEach((c) => (c.className = ''));
      const f = (now) => {
        const x = Math.min(1, (now - t0) / 1250), n = Math.round((x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2) * N);
        while (i < n) { g.board.move(mv(i), at(i + 1), 130); if (i % 2 === 0) t.children[i >> 1].className = 'n'; i++; }
        if (x < 1) raf = requestAnimationFrame(f);
        else { raf = 0; el.classList.remove('run'); g.paint(); }
      };
      raf = requestAnimationFrame(f);
    },
  };
}

/** Zugband: Der Zug steht groß da, das Band trägt die Bewegung. */
export function zugband(p) {
  const el = h(`<section class="v zug"><div class="bw"></div><div class="col"><p class="title"><a href="/#/o/ruy-lopez">Ruy Lopez</a>${TITLE}</p><div class="win"><div class="slot"></div><div class="band"></div></div><div class="txt" role="status"></div><div class="foot"></div></div></section>`);
  const [bw, col] = el.children, slot = el.querySelector('.slot'), band = el.querySelector('.band'), txt = el.querySelector('.txt'), say = h('<div class="say"></div>');
  bw.append(p.ev.el, p.board);
  txt.append(say, p.plans.el);
  col.querySelector('.foot').append(p.acts.el);
  const rows = LINIE.map((l, i) => {
    const b = h(`<button class="r"><span>${nr(i)}</span> <b>${de(l.san)}</b></button>`);
    b.onclick = () => g.go(i + 1);
    return b;
  });
  const last = h('<div class="r"><b></b></div>'); // Zeile nach dem letzten Zug
  band.append(...rows, last);
  let g, raf = 0;
  // Lage auf dem Band: d = 0 in der Kerbe, d = 1 der letzte Zug (groß), danach die Geschichte.
  const mix = (a, b, x) => a + (b - a) * x;
  const lay = (pos, live) => {
    [...rows, last].forEach((r, i) => {
      const d = pos - i, a = Math.max(0, d);
      const y = a < 1 ? mix(0, -92, a) : a < 2 ? mix(-92, -140, a - 1) : -140 - (a - 2) * 38;
      const s = a < 1 ? mix(0.62, 1, a) : a < 2 ? mix(1, 0.4, a - 1) : 0.4;
      r.style.transform = `translateY(${y}px) scale(${s})`;
      r.style.opacity = d <= -1 ? 0 : d < 0 ? 1 + d : a < 2 ? 1 : Math.max(0, 0.75 - (a - 2) * 0.07);
      r.style.visibility = d <= -1 || d > 12 ? 'hidden' : '';
      r.classList.toggle('open', live && !g.watch && i === pos && i < N);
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
      last.firstElementChild.textContent = g.watch ? 'Endstellung' : result(g).split('  ')[0];
      slot.className = 'slot' + (g.done && g.view === null ? ' full' : !g.myTurn && !g.watch ? ' wait' : '');
      setSay(say, g.say);
      if (g.done && g.view === null && !g.watch) say.children[0].textContent = `Linie geschafft, ${g.errors} Fehler`;
      else if (!g.note && g.view === null && g.ply) say.children[0].textContent = '';
    },
    jump() { band.classList.add('run'); lay(g.cur, true); void band.offsetWidth; band.classList.remove('run'); },
    // Das Band rückt eine Kerbe weiter (Übergang in CSS, dadurch jederzeit umlenkbar).
    right() { play(slot, [{ transform: 'scale(0.97)' }, { transform: 'scale(1)' }], { duration: 160, easing: OUT }); },
    // Das Band klemmt: ruckt an, kommt nicht durch, fällt zurück.
    wrong(m, pc) {
      g.board.slide(pc, [{ transform: g.board.tf(m.to), offset: 0.35 }, g.board.tf(m.from)], { duration: 240, easing: OUT });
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

/** Schachuhr: zwei Hebel, die sich gegenseitig heben. Der Text steht bei dem, der gezogen hat. */
export function schachuhr(p) {
  const lever = (c) => `<div class="lever ${c}"><div class="edge"></div><div class="plate"><b></b><span role="status"></span>${c === 'me' ? '<div class="flag"><i></i></div>' : ''}</div></div>`;
  const el = h(`<section class="v uhr"><div class="cl">${lever('op')}<div class="bw"></div>${lever('me')}</div><div class="foot"></div></section>`);
  const [op, me] = el.querySelectorAll('.lever'), flag = el.querySelector('.flag i'), t = ticks(), foot = el.querySelector('.foot');
  el.querySelector('.bw').append(p.ev.el, p.board);
  me.querySelector('.plate').append(t);
  foot.append(p.plans.el, p.acts.el);
  const put = (l, b, s) => { const c = l.querySelector('.plate').children; c[0].textContent = b; c[1].textContent = s; };
  let g;
  return {
    el,
    render(x) {
      g = x;
      const i = g.cur - 1, s = g.say, over = g.done && g.view === null && !g.watch;
      // Beim Ansehen steht der Hebel oben, dessen Zug gerade erklärt wird.
      const mine = g.watch ? i < 0 || i % 2 === 0 : g.ply % 2 === 0;
      el.dataset.turn = over ? 'end' : mine ? 'me' : 'op';
      el.classList.toggle('fallen', !!s.bad);
      const o = i < 0 ? -1 : i % 2 ? i : i - 1, w = i < 0 ? -1 : i % 2 ? i - 1 : i;
      put(op, o < 0 ? 'Schwarz' : de(LINIE[o].san), o < 0 ? '' : LINIE[o].text);
      if (over) put(me, `Linie geschafft  ${'★'.repeat(g.stars)}${'☆'.repeat(3 - g.stars)}`, s.text);
      else if (g.note || g.view !== null) put(me, s.head, s.text);
      else if (i < 0) put(me, g.watch ? TITLE : 'Du ziehst', s.text);
      else if (g.watch) put(me, de(LINIE[w].san), LINIE[w].text || LINIE[w].hint);
      else put(me, mine ? 'Du ziehst' : de(LINIE[w].san), LINIE[w].text);
      paintTicks(t, g);
    },
    right() {}, // Die Hebel kippen über CSS, beide im selben Takt.
    // Dein Hebel geht nicht runter, das Fähnchen fällt.
    wrong(m, pc) {
      g.board.slide(pc, [{ transform: g.board.tf(m.to), offset: 0.35 }, g.board.tf(m.from)], { duration: 240, easing: OUT });
      play(me.querySelector('.plate'), [{ transform: 'translateY(0)' }, { transform: 'translateY(4px)', offset: 0.35 }, { transform: 'translateY(0)' }], { duration: 160, easing: OUT });
      play(flag, [{ transform: 'rotate(-90deg)' }, { transform: 'rotate(14deg)', offset: 0.6 }, { transform: 'rotate(-6deg)', offset: 0.82 }, { transform: 'rotate(0deg)' }], { duration: 300, easing: OUT });
    },
    // Beide Hebel stehen gleich hoch. Danach laufen die Kerben gelb durch, am Ende dichter.
    finish(skip) {
      if (skip || reduced()) return;
      [...t.children].forEach((c, i) =>
        play(c, [{ transform: 'scaleY(1)', backgroundColor: 'var(--ink-on)' }, { transform: 'scaleY(3)', backgroundColor: '#fff', offset: 0.4 }, { transform: 'scaleY(1)', backgroundColor: 'var(--ink-on)' }], { duration: 360, delay: 180 + 640 * Math.sqrt(i / OWN), easing: OUT }));
    },
    stop() { [...t.children].forEach((c) => c.getAnimations().forEach((a) => a.cancel())); },
  };
}
