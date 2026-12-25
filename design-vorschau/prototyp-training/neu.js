// Drei weitere Richtungen: Karten, Klapptafel, Mosaik.
import { LINIE, OWN, TITLE, de, nr } from './training.js';
import { INOUT, OUT, play, reduced } from './brett.js';
import { h } from './teile.js';
import { back, fill, score } from './favoriten.js';

const isOver = (g) => g.done && g.view === null && !g.watch;

/** Karten: Jeder Zug ist eine Karte, die auf den Stapel fliegt. Helle Karten sind deine, dunkle die des Gegners. */
export function karten(p) {
  const el = h(`<section class="v karten"><div class="bw"></div><div class="col"><div class="say sr" role="status"><strong></strong><span></span></div><div class="table" aria-hidden="true"><div class="pile me"></div><div class="pile op"></div></div></div></section>`);
  const q = (s) => el.querySelector(s), b = p.boardApi, table = q('.table');
  q('.bw').append(p.board, p.ev.el);
  q('.col').append(p.plans.el, p.acts.el);
  const seen = { me: new Map(), op: new Map() };
  let note = null, notes = 0;
  const card = (cls, no, head, text, i) => {
    const c = h(`<div class="kc ${cls}"><i></i><strong></strong><span></span></div>`);
    [no, head, text].forEach((t, k) => (c.children[k].textContent = t));
    c.classList.toggle('long', head.length > 5);
    c.style.rotate = `${(((i * 37) % 7) - 3) * 0.8}deg`;
    return c;
  };
  // Stapel abgleichen: neue Karte fliegt ein, zurückgenommene fliegt weg, bei Sprüngen liegt alles sofort.
  const lay = (side, want) => {
    const pile = q('.pile.' + side), have = seen[side], keys = want.map((w) => w[0]).slice(-4);
    const gone = [...have].filter(([k]) => !want.some((w) => w[0] === k)), fresh = want.slice(-4).filter(([k]) => !have.has(k));
    for (const [k, c] of have) if (!keys.includes(k)) {
      have.delete(k);
      const a = gone.length === 1 && gone[0][0] === k ? play(c, [{ transform: 'none', opacity: 1 }, { transform: 'translate(40%, -30%) rotate(12deg)', opacity: 0 }], { duration: 150, easing: 'ease-in' }) : null;
      if (a) a.onfinish = () => c.remove();
      else c.remove();
    }
    for (const [k, ...args] of want.slice(-4)) if (!have.has(k)) {
      const c = card(...args);
      have.set(k, c);
      if (fresh.length === 1) { pile.append(c); play(c, [{ transform: `translate(${side === 'me' ? -55 : 70}%, -35%) rotate(${side === 'me' ? -16 : 16}deg) scale(1.08)`, opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'none', opacity: 1 }], { duration: 230, easing: OUT }); }
    }
    // Reihenfolge herstellen, falls unten im Stapel wieder Karten auftauchen
    if (fresh.length > 1 || gone.length) pile.prepend(...keys.map((k) => have.get(k)));
  };
  const fan = () => el.querySelectorAll('.fan').forEach((x) => x.remove());
  return {
    el,
    stop: fan,
    render(g) {
      const s = g.say, over = isOver(g);
      fill(q('.say'), s, over ? score(g) + ' ' : '');
      if (g.note !== note) { note = g.note; notes++; }
      const me = [['start', 'w', '', TITLE, 'Schwarz opfert einen Bauern für Angriff, du hältst ihn aus.', 3]], op = [];
      for (let i = 0; i < g.cur; i++) (i % 2 ? op : me).push([i, i % 2 ? 's' : 'w', nr(i), de(LINIE[i].san), LINIE[i].text || (g.watch && !(i % 2) ? LINIE[i].hint : ''), i]);
      if (note) me.push(['n' + notes, note.bad ? 'w r' : 'w y', '', note.head, note.text, notes]);
      if (over) me.push(['end', 'w y', `${OWN} von ${OWN}`, 'Geschafft', `${score(g)} ${s.text}`, 2]);
      table.classList.toggle('over', over);
      lay('me', me);
      lay('op', op);
    },
    right() {},
    // Die rote Karte landet und zuckt.
    wrong(m, pc) {
      back(b, m, pc, 380);
      play(q('.pile.me').lastElementChild, [{ transform: 'translateY(-30%) scale(1.06)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.3 }, ...[-9, 8, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x / 4}deg)` }))], { duration: 400, easing: 'ease-out' });
    },
    // Alle eigenen Karten fächern sich auf und kommen wieder zusammen.
    finish(skip) {
      if (skip || reduced()) return;
      for (let k = 0; k < OWN; k++) {
        const c = card('w fan', nr(k * 2), de(LINIE[k * 2].san), '', 3), a = (k / (OWN - 1) - 0.5) * 118;
        c.style.rotate = '';
        table.append(c);
        const out = `rotate(${a}deg) translateY(-62%) scale(0.62)`;
        c.animate([{ transform: 'none' }, { transform: out, offset: 0.4, easing: 'linear' }, { transform: out, offset: 0.62, easing: INOUT }, { transform: 'none' }], { duration: 1150, delay: k * 14, easing: OUT, fill: 'backwards' }).onfinish = () => c.remove();
      }
    },
  };
}

/** Klapptafel: Züge klappen Buchstabe für Buchstabe um wie am Bahnsteig. */
export function klapptafel(p) {
  const cells = (n) => '<div class="flap"><i class="t"></i><i class="b"></i><i class="t l"></i><i class="b l"></i></div>'.repeat(n);
  const el = h(`<section class="v tafel"><div class="col"><div class="show" aria-hidden="true"><p>Zug</p><div class="fr no">${cells(2)}<span>von ${OWN}</span></div><p>Weiß</p><div class="fr me">${cells(6)}</div><p>Schwarz</p><div class="fr op">${cells(6)}</div></div><div class="say" role="status"><strong></strong><span></span></div></div><div class="bw"></div></section>`);
  const q = (s) => el.querySelector(s), b = p.boardApi, POOL = 'KDTLSabcdefgh12345678';
  q('.bw').append(p.board, p.ev.el);
  q('.col').append(p.plans.el, p.acts.el);
  const flaps = [...el.querySelectorAll('.flap')].map((f, n) => {
    const [t, bo, lt, lb] = f.children;
    let cur = '', goal = '', run = 0;
    const show = (c) => { cur = c; for (const x of [t, bo, lt, lb]) x.textContent = c; };
    const kill = () => { run++; lt.getAnimations().concat(lb.getAnimations()).forEach((a) => a.cancel()); };
    // Eine Klappe: oben fällt das alte Zeichen, unten kommt das neue an.
    const step = (list, id, dur) => {
      const next = list.shift(), old = cur;
      cur = next;
      t.textContent = lb.textContent = next;
      bo.textContent = lt.textContent = old;
      lb.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(90deg)', offset: 0.5 }, { transform: 'none' }], { duration: dur });
      lt.animate([{ transform: 'none' }, { transform: 'rotateX(-90deg)', offset: 0.5 }, { transform: 'rotateX(-90deg)' }], { duration: dur }).onfinish = () => {
        if (id !== run) return;
        bo.textContent = lt.textContent = next;
        if (list.length) step(list, id, dur);
      };
    };
    return (c, more = 0) => {
      if (c === goal && !more) return;
      goal = c;
      kill();
      if (reduced()) return show(c);
      show(cur);
      const k = more || 1 + (n % 3);
      step([...Array.from({ length: k }, (_, i) => POOL[(n * 7 + i * 5 + c.charCodeAt(0) || 0) % POOL.length]), c], run, more ? 74 : 66);
    };
  });
  const write = (from, len, text, more = 0) => { for (let i = 0; i < len; i++) flaps[from + i](text[i] ?? '', more && more + i); };
  let won = false;
  return {
    el,
    render(g) {
      const i = g.cur - 1, over = isOver(g), w = i < 0 ? -1 : i - (i % 2), n = Math.ceil(g.cur / 2);
      if (!over) won = false;
      fill(q('.say'), g.say, over ? score(g) + ' ' : '');
      write(0, 2, n < 10 ? ['', String(n)] : String(n));
      const note = g.note && g.note.head.split(' ')[0];
      q('.fr.me').classList.toggle('bad', !!g.note?.bad);
      q('.fr.me').classList.toggle('tip', !!note && !g.note.bad);
      if (won) return;
      write(2, 6, note ?? (w < 0 ? '' : de(LINIE[w].san)));
      write(8, 6, i > 0 && i % 2 ? de(LINIE[i].san) : '');
    },
    right() {},
    // Die Zeile klemmt und rattert.
    wrong(m, pc) {
      back(b, m, pc, 380);
      play(q('.fr.me'), [0, -5, 4, -4, 3, -2, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 320, delay: 90 });
    },
    // Alle Klappen laufen durch und bleiben auf „Linie fertig“ stehen.
    finish(skip) { won = true; write(2, 6, 'Linie', skip ? 0 : 6); write(8, 6, 'fertig', skip ? 0 : 9); },
  };
}

/** Mosaik: Jeder richtige Zug setzt ein Teil. Ist die Linie geschafft, ist das Bild fertig. */
export function mosaik(p) {
  const ORDER = [5, 14, 0, 11, 6, 3, 9, 12, 1, 15, 8, 2, 13, 7, 4, 10]; // so bleibt das Motiv bis zum Schluss offen
  const el = h(`<section class="v mosaik"><div class="bw"></div><div class="col"><div class="pic" role="img">${'<i></i>'.repeat(OWN)}</div><div class="say" role="status"><strong></strong><span></span></div></div></section>`);
  const q = (s) => el.querySelector(s), b = p.boardApi, pic = q('.pic'), tiles = [...pic.children];
  q('.bw').append(p.board, p.ev.el);
  q('.col').append(p.plans.el, p.acts.el);
  tiles.forEach((t, i) => { t.style.backgroundPosition = `${((i % 4) / 3) * 100}% ${((i >> 2) / 3) * 100}%`; });
  let g;
  const clear = () => { pic.querySelectorAll('.lost').forEach((x) => x.remove()); tiles.forEach((t) => t.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel())); };
  return {
    el,
    stop: clear,
    render(x) {
      g = x;
      const n = Math.ceil(g.cur / 2);
      fill(q('.say'), g.say, isOver(g) ? score(g) + ' ' : '');
      ORDER.forEach((t, i) => tiles[t].classList.toggle('on', i < n));
      pic.classList.toggle('full', n === OWN);
      pic.setAttribute('aria-label', `${n} von ${OWN} Teilen`);
    },
    right() {},
    // Das Teil passt nicht: Es setzt an, rutscht ab und fällt.
    wrong(m, pc) {
      back(b, m, pc, 380);
      const t = ORDER[Math.ceil(g.ply / 2)], c = h('<i class="lost"></i>');
      c.style.left = (t % 4) * 25 + '%';
      c.style.top = (t >> 2) * 25 + '%';
      pic.append(c);
      const a = play(c, [{ transform: 'scale(1.4)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.2 }, { transform: 'rotate(9deg)', offset: 0.36 }, { transform: 'rotate(5deg)', offset: 0.46, easing: 'ease-in' }, { transform: 'translateY(260%) rotate(64deg)', opacity: 0 }], { duration: 620, easing: OUT });
      if (a) a.onfinish = () => c.remove();
      else c.remove();
    },
    // Eine Welle dreht jedes Teil einmal um, danach steht das Bild ohne Fugen da.
    finish(skip) {
      if (skip) return;
      tiles.forEach((t, i) => play(t, [{ transform: 'none' }, { transform: 'scale(0.1, 1.08)', offset: 0.35 }, { transform: 'scale(1.1)', offset: 0.7 }, { transform: 'none' }], { duration: 480, delay: ((i % 4) + (i >> 2)) * 95, easing: INOUT }));
    },
  };
}
