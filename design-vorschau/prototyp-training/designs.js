// Vier Designs auf dem Lernablauf. Was sich bewegt, erklärt etwas: das Feld, das Ziel, die Drohung, den Kampf.
import { LINIE, N, OWN, at, de, mv } from './training.js';
import { INOUT, OUT, play, reduced } from './brett.js';
import { h } from './teile.js';
import { IDEE } from './lernen.js';

const back = (b, m, pc, dur = 360) => b.slide(pc, [{ transform: b.tf(m.to), offset: 0.3 }, { transform: b.tf(m.to), offset: 0.45, easing: INOUT }, b.tf(m.from)], { duration: dur, easing: OUT });
const over = (g) => g.done && g.view === null && !g.watch;
const under = (b, el) => { b.pcs.before(el); return el; };
const NS = 'http://www.w3.org/2000/svg';
const pic = (c, t) => `<img alt="" src="pieces/${c}${t.toUpperCase()}.svg">`;
const say = () => h('<div class="say" role="status"><strong></strong><span></span></div>');
/** Text wechselt mit kurzem Einblenden, nur wenn er sich ändert. */
function put(el, s) {
  const [a, b] = el.children;
  if (a.textContent === s.head && b.textContent === s.text) return;
  a.textContent = s.head;
  b.textContent = s.text;
  el.classList.toggle('bad', !!s.bad);
  el.classList.toggle('long', s.head.length > 11);
  el.classList.toggle('ask', !!s.ask);
  play(el, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 180, easing: OUT });
}
const line = (cls, x1, y1, x2, y2) => {
  const l = document.createElementNS(NS, 'line');
  Object.entries({ x1, y1, x2, y2, class: cls, pathLength: 1 }).forEach(([k, v]) => l.setAttribute(k, v));
  return l;
};
const layer = (b, cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 8 8'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); return under(b, s); };
const mid = (b, sq) => b.xy(sq).map((n) => n + 0.5);

/** Linie: Sie führt vom Satz genau auf das Feld, um das es geht. */
export function linie(p) {
  const el = h(`<section class="v linie"><div class="tools"></div><div class="bw"><svg class="rim" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="${OWN}" d="M100 100H0V0H100V100"/></svg></div><div class="col"><div class="mark"><i></i></div></div></section>`);
  const b = p.board, q = (s) => el.querySelector(s), mark = q('.mark'), rim = q('.rim path'), text = say();
  const ptr = under(b, h('<div class="ptr"></div>')), box = under(b, h('<div class="box"></div>'));
  q('.bw').append(b.el, p.ev.el);
  mark.append(text);
  text.append(p.plans.el);
  q('.tools').append(p.acts.el);
  const point = (sq) => {
    const [x, y] = sq ? b.xy(sq) : [7, 3];
    for (const e of [ptr, box, mark]) e.style.setProperty('--y', y);
    ptr.style.setProperty('--n', sq ? 7 - x : 0);
    box.style.setProperty('--x', x);
    box.classList.toggle('no', !sq);
    mark.classList.toggle('low', y > 3);
  };
  return {
    el,
    stop() { rim.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel()); el.querySelectorAll('.halo').forEach((x) => x.remove()); },
    render(g) {
      put(text, g.say);
      point(g.key);
      el.classList.toggle('err', !!g.note?.bad);
      rim.style.strokeDashoffset = OWN - Math.ceil(g.cur / 2);
    },
    right() {},
    // Die Linie springt auf das falsche Feld, wird rot und kehrt zum Ziel zurück.
    wrong(m, pc) {
      back(b, m, pc);
      const [x, y] = b.xy(m.to), [kx, ky] = b.xy(p.g.key);
      play(box, [{ transform: `translate(${x * 100}%, ${y * 100}%)` }, { transform: `translate(${x * 100}%, ${y * 100}%)`, offset: 0.45, easing: INOUT }, { transform: `translate(${kx * 100}%, ${ky * 100}%)` }], { duration: 480, easing: OUT });
    },
    // Der Rahmen hat sich mit dem letzten Zug geschlossen und atmet einmal aus.
    finish(skip) {
      if (skip || reduced()) return;
      play(rim, [{ strokeWidth: 0.4 }, { strokeWidth: 1.8, offset: 0.3 }, { strokeWidth: 0.4 }], { duration: 700, easing: INOUT });
      const halo = h('<div class="halo"></div>');
      q('.bw').append(halo);
      halo.animate([{ transform: 'none', opacity: 0.9 }, { transform: 'scale(1.09)', opacity: 0 }], { duration: 700, delay: 160, easing: OUT, fill: 'backwards' }).onfinish = () => halo.remove();
    },
  };
}

/** Wege aller eigenen Figuren, die am Ende auf dem Brett stehen: [[Halbzug, Feld], …]. */
const WEGE = (() => {
  const all = new Map();
  for (const row of at(0).board()) for (const x of row) if (x?.color === 'w') all.set(x.square, { type: x.type, way: [[0, x.square]] });
  for (let i = 0; i < N; i++) {
    const m = mv(i), step = (a, z) => { const w = all.get(a); all.delete(a); w.way.push([i + 1, z]); all.set(z, w); };
    if (m.color === 'b') { if (m.captured) all.delete(m.to); continue; }
    step(m.from, m.to);
    if (m.flags.includes('k')) step('h1', 'f1');
  }
  return [...all].filter(([, w]) => w.way.length > 1).map(([end, w]) => ({ ...w, end }));
})();
const stand = (w, n) => w.way.filter(([i]) => i <= n).at(-1)[1];
const ROLLE = { g1: 'Der König steht sicher.', e1: 'Der Turm hält die e-Linie.', d3: 'Die Dame hilft auf f1 und g3.', e3: 'Der Läufer deckt f2.', b3: 'Der Läufer zielt auf f7.', c3: 'Der Bauer stützt d4.', d4: 'Der Bauer hält das Zentrum.', g3: 'Der Bauer sperrt die Diagonale nach h2.' };

/** Aufstellung: Blass steht da, wohin deine Figuren wollen. Wer den Zug vergisst, liest ihn aus dem Plan. */
export function aufstellung(p) {
  const el = h('<section class="v stellung"><div class="bw"></div><div class="col"><div class="roster"></div></div></section>');
  const b = p.board, q = (s) => el.querySelector(s), text = say(), roster = q('.roster');
  const ghosts = under(b, h('<div class="ghosts"></div>')), ways = layer(b, 'ways');
  q('.bw').append(b.el, p.ev.el);
  roster.before(text);
  roster.after(p.plans.el, p.acts.el);
  const set = WEGE.map((w) => {
    const ghost = h(`<div class="ghost">${pic('w', w.type)}</div>`), icon = h(`<button class="ro" aria-label="${ROLLE[w.end]}">${pic('w', w.type)}<b>${w.end}</b></button>`);
    icon.onpointerenter = icon.onfocus = () => explain(w);
    icon.onpointerleave = icon.onblur = () => explain(null);
    ghosts.append(ghost);
    roster.append(icon);
    return { w, ghost, icon };
  });
  let g, shown = null, home = null;
  const explain = (w) => {
    if (w === shown || !g) return;
    shown = w;
    if (!w) return g.paint();
    const from = stand(w, g.cur);
    b.arrows(from === w.end ? [] : [['Y', from, w.end]]);
    text.children[1].textContent = ROLLE[w.end];
  };
  b.el.addEventListener('pointermove', (e) => {
    if (e.buttons || !g || g.q) return;
    const r = b.el.getBoundingClientRect(), sq = b.name(Math.floor(((e.clientX - r.left) / r.width) * 8), Math.floor(((e.clientY - r.top) / r.height) * 8));
    const hit = set.find((x) => x.w.end === sq && !b.at.has(sq));
    explain(hit && !g.note && !over(g) ? hit.w : null);
  });
  b.el.addEventListener('pointerleave', () => explain(null));
  return {
    el,
    stop() { ways.replaceChildren(); },
    render(x) {
      g = x;
      shown = null;
      put(text, g.say);
      const now = new Set();
      for (const { w, ghost, icon } of set) {
        const there = stand(w, g.cur) === w.end;
        ghost.style.transform = b.tf(w.end);
        ghost.classList.toggle('there', there);
        ghost.classList.toggle('occ', !there && b.at.has(w.end));
        icon.classList.toggle('there', there);
        if (there) now.add(w.end);
      }
      // Neu am Ziel: Die Ecken schnappen um die Figur zu.
      if (home) for (const { w, ghost, icon } of set) if (now.has(w.end) && !home.has(w.end)) {
        play(ghost, [{ transform: `${b.tf(w.end)} scale(1.35)`, opacity: 1 }, { transform: `${b.tf(w.end)} scale(1)`, opacity: 1, offset: 0.4 }, { transform: b.tf(w.end), opacity: 0 }], { duration: 620, delay: 90, easing: OUT });
        play(icon, [{ transform: 'translateY(4px)' }, { transform: 'none' }], { duration: 220, delay: 90, easing: OUT });
      }
      home = now;
    },
    jump() { home = null; },
    right() {},
    // Nach einem Fehler leuchtet der Plan auf: Dorthin wollen deine Figuren.
    wrong(m, pc) {
      back(b, m, pc);
      for (const { ghost } of set) if (!ghost.classList.contains('there')) play(ghost.firstElementChild, [{ opacity: 0.3 }, { opacity: 0.9, offset: 0.3 }, { opacity: 0.9, offset: 0.6 }, { opacity: 0.3 }], { duration: 900, delay: 200, easing: INOUT });
    },
    // Jede Figur zeichnet ihren Weg vom Start bis zum Ziel nach.
    finish(skip) {
      if (skip || reduced()) return;
      b.arrows([]);
      let last;
      WEGE.forEach((w, k) => {
        const pts = w.way.map(([, s]) => mid(b, s)), part = 520 / (pts.length - 1);
        for (let i = 1; i < pts.length; i++) {
          const l = line('way', ...pts[i - 1], ...pts[i]);
          ways.append(l);
          last = l.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], { duration: part, delay: k * 55 + (i - 1) * part, easing: 'linear', fill: 'backwards' });
        }
      });
      last.onfinish = () => { const a = ways.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, delay: 500, easing: OUT }); a.onfinish = () => { if (ways.isConnected) { ways.replaceChildren(); g.paint(); } }; };
    },
  };
}

/** Antwort: Oben sagt Schwarz, was er will, unten steht deine Aufgabe. */
export function antwort(p) {
  const el = h('<section class="v antwort"><div class="side op"><b>Schwarz</b><p><strong></strong> <span></span></p></div><div class="bw"></div><div class="side me"><b>Weiß</b></div></section>');
  const b = p.board, q = (s) => el.querySelector(s), text = say(), op = q('.op p');
  q('.bw').append(b.el, p.ev.el);
  q('.me').append(text, p.acts.el);
  el.append(p.plans.el);
  let g, was = null;
  const grow = () => b.svg.querySelectorAll('.ar.R').forEach((a) => play(a, [{ transform: 'scaleX(0.25)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, delay: 110, easing: OUT, fill: 'backwards' }));
  return {
    el,
    stop() { b.svg.getAnimations({ subtree: true }).forEach((a) => a.cancel()); },
    render(x) {
      g = x;
      const i = g.cur - 1, o = i < 0 ? -1 : i % 2 ? i : i - 1, mine = g.watch || g.view !== null ? i % 2 === 0 : g.ply % 2 === 0;
      const t = o < 0 ? ['', 'Opfert später einen Bauern für Angriff.'] : [de(LINIE[o].san), g.q ? '' : IDEE[o].t];
      if (op.children[0].textContent !== t[0] || op.children[1].textContent !== t[1]) { t.forEach((v, k) => (op.children[k].textContent = v)); play(op, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 180, easing: OUT }); }
      // Beim Blättern spricht unten nur dein letzter Zug, sonst stünde derselbe Satz zweimal da.
      const own = i % 2 ? i - 1 : i, s = (g.watch || g.view !== null) && i > 0 ? { head: de(LINIE[own].san), text: IDEE[own].w } : g.say;
      const goal = !g.note && !g.q && !over(g) && !g.watch && g.view === null && mine;
      put(text, goal ? { head: '', text: IDEE[g.ply].z } : { ...s, head: s.head.replace(/^\d+(\.|…) /, '') });
      el.dataset.turn = over(g) ? 'end' : mine ? 'me' : 'op';
      if (was !== g.cur && i % 2) queueMicrotask(grow);
      was = g.cur;
    },
    right() {},
    // Der Fehler zeigt seine Folge: Schwarz führt die Drohung aus und zieht wieder zurück.
    wrong(m, pc) {
      back(b, m, pc);
      const t = g.threat(), hit = t && b.at.get(t.from);
      if (!hit) return;
      b.slide(hit, [{ transform: b.tf(t.from), offset: 0.3, easing: OUT }, { transform: b.tf(t.to), offset: 0.55 }, { transform: b.tf(t.to), offset: 0.72, easing: INOUT }, b.tf(t.from)], { duration: 1000 });
      const v = b.at.get(t.to);
      if (v && v !== pc) play(v.firstElementChild, [{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0.15, offset: 0.55 }, { opacity: 0.15, offset: 0.75 }, { opacity: 1 }], { duration: 1000 });
    },
    // Jede Drohung der Linie blitzt noch einmal auf und fällt in sich zusammen: alle abgewehrt.
    finish(skip) {
      if (skip || reduced()) return;
      b.arrows(IDEE.flatMap((x, k) => (x.t ? x.a.filter((a) => at(k + 1).get(a.slice(2))?.color === 'w').map((a) => ['R', a.slice(0, 2), a.slice(2)]) : [])));
      const all = [...b.svg.querySelectorAll('.ar')];
      const runs = all.map((a, k) => a.animate([{ transform: 'scaleX(0.25)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.35 }, { transform: 'none', opacity: 1, offset: 0.6, easing: INOUT }, { transform: 'scaleX(0.05)', opacity: 0 }], { duration: 440, delay: 760 * Math.sqrt(k / all.length), easing: OUT, fill: 'both' }));
      Promise.all(runs.map((r) => r.finished)).then(() => { if (over(g)) g.paint(); }, () => {});
    },
  };
}

/** Fokus: Nur das umkämpfte Feld und wer daran beteiligt ist treten hervor. */
export function fokus(p) {
  const el = h('<section class="v fokus"><div class="bw"></div><div class="col"><div class="fight" role="img"><b></b><em>Weiß</em><div class="w"></div><em>Schwarz</em><div class="s"></div></div></div></section>');
  const b = p.board, q = (s) => el.querySelector(s), text = say(), fight = q('.fight');
  const dim = under(b, h(`<div class="dim">${'<i></i>'.repeat(64)}</div>`)), lines = layer(b, 'force'), key = under(b, h('<div class="key"></div>'));
  q('.bw').append(b.el, p.ev.el);
  fight.before(text);
  fight.after(p.plans.el, p.acts.el);
  b.el.addEventListener('pointerdown', () => b.el.classList.add('free')); // wer sucht, sieht das ganze Brett
  let g, timer = 0, before = '';
  const faint = (test) => b.at.forEach((pc, sq) => pc.classList.toggle('faint', test(sq)));
  const team = (box, side, list) => {
    const have = [...box.children].map((x) => x.dataset.sq);
    if (have.join() === list.join()) return;
    box.replaceChildren(...list.map((sq) => h(`<span data-sq="${sq}">${pic(side, b.chess.get(sq).type)}</span>`)));
    // Erst einfügen, dann bewegen: Vor dem Einfügen gestartet, bliebe die Einblendung im ersten Bild stehen.
    for (const x of box.children) if (!have.includes(x.dataset.sq)) play(x, [{ transform: 'scale(0.9) translateY(6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: OUT });
  };
  const free = () => { clearTimeout(timer); b.el.classList.remove('struct'); };
  return {
    el,
    stop() { if (timer) { free(); timer = 0; g.paint(); } },
    render(x) {
      g = x;
      put(text, g.say);
      const k = g.key, c = b.chess;
      b.el.classList.remove('free');
      fight.classList.toggle('no', !k);
      key.classList.toggle('no', !k);
      lines.replaceChildren();
      if (!k) { [...dim.children].forEach((d) => (d.className = '')); faint(() => false); before = ''; return; }
      const w = c.attackers(k, 'w'), s = c.attackers(k, 'b'), on = new Set([k, ...w, ...s]), [kx, ky] = b.xy(k);
      key.style.transform = b.tf(k);
      [...dim.children].forEach((d, i) => {
        const cx = i % 8, cy = i >> 3;
        d.style.transitionDelay = `${Math.min(140, Math.hypot(cx - kx, cy - ky) * 18)}ms`;
        d.className = on.has(b.name(cx, cy)) ? '' : 'd';
      });
      faint((sq) => !on.has(sq));
      for (const [list, cls] of [[w, 'fw'], [s, 'fs']]) for (const sq of list) lines.append(line(cls, ...mid(b, sq), ...mid(b, k)));
      if (before !== k + g.cur) lines.querySelectorAll('line').forEach((l) => play(l, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, delay: 80, easing: OUT, fill: 'backwards' }));
      before = k + g.cur;
      fight.querySelector('b').textContent = k;
      team(fight.querySelector('.w'), 'w', w);
      team(fight.querySelector('.s'), 'b', s);
      fight.setAttribute('aria-label', `Um ${k}: Weiß ${w.length}, Schwarz ${s.length}`);
    },
    right() {},
    // Das Feld selbst antwortet: Hier spielt die Musik, nicht dort.
    wrong(m, pc) {
      back(b, m, pc);
      const t = b.tf(p.g.key);
      play(key, [{ transform: `${t} scale(1)` }, { transform: `${t} scale(1.3)`, offset: 0.35 }, { transform: `${t} scale(1)` }], { duration: 420, delay: 160, easing: INOUT });
    },
    // Die Figuren treten zurück, übrig bleibt die Bauernstruktur der Eröffnung.
    finish(skip) {
      if (skip) return;
      const pawns = [...b.at.keys()].filter((sq) => b.chess.get(sq)?.type === 'p');
      b.arrows([]);
      b.el.classList.add('struct');
      faint((sq) => !pawns.includes(sq));
      lines.replaceChildren();
      for (const sq of pawns) {
        const { color } = b.chess.get(sq);
        for (const a of b.chess.attackers(sq, color).filter((z) => pawns.includes(z))) lines.append(line(color === 'w' ? 'fw' : 'fs', ...mid(b, a), ...mid(b, sq)));
      }
      lines.querySelectorAll('line').forEach((l, i) => play(l, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 320, delay: 180 + i * 45, easing: OUT, fill: 'backwards' }));
      timer = setTimeout(() => { timer = 0; free(); g.paint(); }, 1700);
    },
  };
}
