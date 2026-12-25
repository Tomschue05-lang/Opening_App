// Die drei Favoriten: Zugband, Linie, Spiel. Jede hat EINEN Träger der Bewegung.
import { LINIE, N, OWN, TITLE, de, mv, nr } from './training.js';
import { INOUT, OUT, play, reduced } from './brett.js';
import { h } from './teile.js';

const setSay = (el, s) => { el.innerHTML = '<strong></strong><span></span>'; el.children[0].textContent = s.head; el.children[1].textContent = s.text; el.classList.toggle('bad', !!s.bad); };
const result = (g) => `${'★'.repeat(g.stars)}${'☆'.repeat(3 - g.stars)}  ${g.errors} Fehler, ${g.helps} Tipps`;
export const img = (pc) => pc.firstElementChild;
export const back = (b, m, pc, dur) => b.slide(pc, [{ transform: b.tf(m.to), offset: 0.3 }, { transform: b.tf(m.to), offset: 0.5, easing: INOUT }, b.tf(m.from)], { duration: dur, easing: OUT });
const own = (b) => [...b.at].filter(([sq]) => b.chess.get(sq)?.color === 'w');
const still = (b) => b.at.forEach((pc) => img(pc).getAnimations().forEach((a) => a.cancel()));
export const score = (g) => `${g.errors} Fehler, ${g.helps} Tipps.`;
export const fill = (el, s, extra = '') => { el.children[0].textContent = s.head; el.children[1].textContent = extra + s.text; el.classList.toggle('bad', !!s.bad); el.classList.toggle('long', s.head.length > 9); };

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

/** Linie: Eine Linie zeigt vom Feld zum Satz, und ein Rahmen schließt sich mit jedem eigenen Zug. */
export function linie(p) {
  const el = h(`<section class="v linie"><div class="col"><div class="mark"><div class="say" role="status"><strong></strong><span></span></div><i></i></div></div><div class="bw">
    <svg class="rim" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="${OWN}" d="M0 100V0H100V100H0"/></svg></div></section>`);
  const b = p.boardApi, q = (s) => el.querySelector(s), mark = q('.mark'), rim = q('.rim path');
  q('.bw').append(p.board, p.ev.el);
  q('.say').append(p.plans.el);
  q('.col').append(p.acts.el);
  const goTo = (sq) => { const y = sq ? b.xy(sq)[1] : 4; mark.style.setProperty('--y', y + 0.5); mark.classList.toggle('low', y > 2); };
  return {
    el,
    stop() { rim.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel()); },
    render(g) {
      const i = g.cur - 1;
      fill(q('.say'), g.say, g.done && g.view === null && !g.watch ? score(g) + ' ' : '');
      goTo(i >= 0 ? mv(i).to : null);
      mark.classList.toggle('bad', !!g.note?.bad);
      rim.style.strokeDashoffset = OWN - Math.ceil(g.cur / 2);
      rim.classList.toggle('none', !g.cur);
      play(q('.say'), [{ opacity: 0.25 }, { opacity: 1 }], { duration: 160 });
    },
    right() {},
    // Die Linie springt rot auf das falsche Feld und zittert.
    wrong(m, pc) {
      goTo(m.to);
      back(b, m, pc, 380);
      play(q('.mark i'), [0, 1, -1, 0.6, 0].map((k) => ({ translate: `0 ${k * 9}px` })), { duration: 260 });
    },
    // Der Rahmen ist zu: Er zieht sich kräftig zusammen und atmet nach außen aus.
    finish(skip) {
      if (skip) return;
      play(rim, [{ strokeWidth: 0.4 }, { strokeWidth: 2.6, offset: 0.25 }, { strokeWidth: 0.4 }], { duration: 760, easing: INOUT });
      const ring = h('<div class="ring"></div>');
      q('.bw').append(ring);
      const a = play(ring, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.16)', opacity: 0 }], { duration: 700, delay: 200, easing: OUT, fill: 'backwards' });
      if (a) a.finished.catch(() => {}).then(() => ring.remove());
      else ring.remove();
    },
  };
}

/** Spiel: federnde Figuren, Serie, Sterne. */
export function spiel(p) {
  const el = h(`<section class="v spiel"><div class="bw"></div><div class="col"><div class="bar" role="img">${'<i></i>'.repeat(OWN)}</div><div class="card"><div class="stars" hidden role="img">${'<svg viewBox="0 0 24 24"><path d="M12 2.6l2.8 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.8 3.2 1.3-6.5L2.6 9.4l6.6-.8z"/></svg>'.repeat(3)}</div><div class="say" role="status"><strong></strong><span></span></div></div><p class="combo"><b>0</b> in Folge</p></div></section>`);
  const b = p.boardApi, q = (s) => el.querySelector(s), bw = q('.bw'), segs = [...q('.bar').children], stars = [...q('.stars').children];
  bw.append(p.board, p.ev.el);
  q('.card').append(p.plans.el);
  q('.col').append(p.acts.el);
  let combo = 0, g;
  const count = (n) => { combo = n; q('.combo b').textContent = n; q('.combo').classList.toggle('on', n > 1); };
  const pop = (x, k = 1.3) => play(x, [{ transform: 'none' }, { transform: `scale(${k})`, offset: 0.35 }, { transform: 'none' }], { duration: 260, easing: OUT });
  const bits = () => el.querySelectorAll('.bit').forEach((x) => x.remove());
  return {
    el,
    stop() { still(b); bits(); },
    jump() { if (!g.ply) count(0); },
    render(x) {
      g = x;
      const over = g.done && g.view === null && !g.watch, n = Math.ceil(g.cur / 2);
      fill(q('.say'), g.say, over ? score(g) + ' ' : '');
      q('.stars').hidden = !over;
      q('.stars').setAttribute('aria-label', `${g.stars} von 3 Sternen`);
      stars.forEach((s, i) => s.classList.toggle('on', i < g.stars));
      segs.forEach((s, i) => (s.className = i < n ? 'd' : i === n && g.note?.bad ? 'x' : ''));
      q('.bar').setAttribute('aria-label', `${n} von ${OWN} eigenen Zügen`);
      q('.combo').hidden = over || g.watch || !g.ply;
    },
    right(m, pc) {
      play(img(pc), [{ transform: 'scale(0.86, 1.16)' }, { transform: 'scale(1.2, 0.82)', offset: 0.4 }, { transform: 'scale(0.94, 1.08)', offset: 0.7 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
      count(combo + 1);
      pop(q('.combo b'), 1.45);
      pop(segs[Math.ceil(g.ply / 2) - 1], 1.35);
    },
    // Das ganze Brett schüttelt den Kopf, die Serie ist weg.
    wrong(m, pc) {
      back(b, m, pc, 360);
      play(p.board, [0, -10, 9, -6, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 300 });
      count(0);
    },
    finish(skip) {
      if (skip || reduced()) return;
      stars.slice(0, g.stars).forEach((s, i) => play(s, [{ transform: 'scale(0) rotate(-50deg)' }, { transform: 'scale(1.35) rotate(8deg)', offset: 0.6 }, { transform: 'none' }], { duration: 380, delay: i * 150, easing: OUT, fill: 'backwards' }));
      own(b).forEach(([sq, pc]) => play(img(pc), [{ transform: 'none' }, { transform: 'translateY(-34%) scale(0.94, 1.1)', offset: 0.4, easing: 'ease-in' }, { transform: 'scale(1.14, 0.84)', offset: 0.8 }, { transform: 'none' }], { duration: 440, delay: b.xy(sq)[0] * 45, easing: OUT }));
      const [cx, cy] = b.xy(mv(g.ply - 1).to);
      for (let i = 0; i < 26; i++) {
        const c = h(`<i class="bit k${i % 4}"></i>`), w = (i / 26) * 2 * Math.PI, r = 180 + (i * 67) % 210;
        c.style.left = cx * 12.5 + 5 + '%';
        c.style.top = cy * 12.5 + 5 + '%';
        bw.append(c);
        const x = Math.cos(w) * r, y = Math.sin(w) * r - 90;
        c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px, ${y}px) rotate(${i * 50}deg)`, opacity: 1, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${x * 1.15}px, ${y + 260}px) rotate(${i * 95}deg)`, opacity: 0 }], { duration: 1150, easing: OUT }).onfinish = () => c.remove();
      }
    },
  };
}
