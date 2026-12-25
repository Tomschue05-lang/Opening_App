// Linie und Kapitel. Was sich bewegt, erklärt etwas: das Feld, die Frage, den Stand der Geschichte.
import { N, OWN, de, mv, nr } from './training.js';
import { INOUT, OUT, play, reduced } from './brett.js';
import { kampf } from './kampf.js';
import { h } from './teile.js';

const back = (b, m, pc, dur = 360) => b.slide(pc, [{ transform: b.tf(m.to), offset: 0.3 }, { transform: b.tf(m.to), offset: 0.45, easing: INOUT }, b.tf(m.from)], { duration: dur, easing: OUT });
export const say = () => h('<div class="say" role="status"><strong></strong><span></span></div>');
/** Text wechselt mit kurzem Einblenden, nur wenn er sich ändert. Eine Frage klappt als Fläche auf. */
export function put(el, s) {
  const [a, b] = el.children, asked = el.classList.contains('ask');
  if (a.textContent === s.head && b.textContent === s.text) return;
  a.textContent = s.head;
  b.textContent = s.text;
  el.classList.toggle('bad', !!s.bad);
  el.classList.toggle('long', s.head.length > 11);
  el.classList.toggle('ask', !!s.ask);
  el.dataset.k = s.ask ?? '';
  // Kurz nach dem Gegnerzug, sonst geht die Frage in dessen Bewegung unter.
  if (s.ask && !asked) play(el, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 320, delay: 160, easing: OUT, fill: 'backwards' });
  else for (const x of s.ask ? [b] : [a, b]) play(x, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 180, easing: OUT }); // die Fragefläche selbst bleibt stehen
}

/** Linie: Sie führt vom Satz genau auf das Feld, um das es geht. */
export function linie(p) {
  const el = h(`<section class="v linie"><div class="tools"></div><div class="bw"><svg class="rim" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="${OWN}" d="M100 100H0V0H100V100"/></svg></div><div class="col"><div class="mark"><i></i></div></div></section>`);
  const b = p.board, q = (s) => el.querySelector(s), mark = q('.mark'), rim = q('.rim path'), text = say(), k = kampf(b);
  const ptr = h('<div class="ptr"></div>');
  b.pcs.before(ptr);
  q('.bw').append(b.el, p.ev.el);
  mark.append(text);
  text.append(k.el, p.plans.el);
  q('.tools').append(p.acts.el);
  const point = (sq, home) => {
    const [x, y] = sq ? b.xy(sq) : [7, 0];
    ptr.style.setProperty('--y', y);
    ptr.style.setProperty('--n', sq ? 7 - x : 0);
    mark.style.setProperty('--y', home ? 0 : y); // am Ende bleibt die Liste stehen, nur die Linie wandert
    mark.classList.toggle('low', !home && y > 3);
  };
  return {
    el,
    stop() { rim.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel()); el.querySelectorAll('.halo').forEach((x) => x.remove()); },
    render(g) {
      put(text, g.say);
      k.render(g);
      point(g.q ? g.q.s[0] : (g.key ?? (g.quiet ? null : g.folge?.f[0])), g.cur >= N);
      el.classList.toggle('err', !!g.note?.bad);
      rim.style.strokeDashoffset = OWN - Math.ceil(Math.min(g.cur, N) / 2);
    },
    right() {},
    wrong(m, pc) { back(b, m, pc); k.call(p.g.key); },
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

/** Die Linie als vier Probleme und ihr Plan danach. bis = letzter Halbzug, merk = was davon hängen bleibt. */
const KAPITEL = [
  { bis: 6, titel: 'e5 unter Druck setzen', merk: 'Sf3 und Lb5 machen e5 schwach' },
  { bis: 14, titel: 'König sichern, e4 halten', merk: 'Te1 deckt e4, Lb3 zielt auf f7' },
  { bis: 22, titel: 'Das Gambit annehmen', merk: 'Zwei Angreifer holen den Bauern e5' },
  { bis: N, titel: 'Den Angriff abwehren', merk: 'g3 sperrt h2, Le3 deckt f2' },
  { bis: Infinity, titel: 'So geht es weiter', merk: '' },
];
/** Kapitel: Du siehst, welches Problem gerade dran ist. Ist es gelöst, bleibt ein Merksatz stehen. */
export function kapitel(p) {
  const el = h('<section class="v kapitel"><div class="bw"></div><div class="col"><div class="list"><div class="open"><div class="zuege"></div></div></div></div></section>');
  const b = p.board, q = (s) => el.querySelector(s), list = q('.list'), open = q('.open'), zuege = q('.zuege'), text = say(), k = kampf(b);
  q('.bw').append(b.el, p.ev.el);
  open.append(text, k.el, p.plans.el);
  q('.col').append(p.acts.el);
  const heads = KAPITEL.map((x, i) => {
    const e = h(`<button class="kh"><b>${i + 1}</b><span></span></button>`);
    e.onclick = () => p.g.go(i ? KAPITEL[i - 1].bis + (i < 4 ? 1 : 0) : 1);
    list.append(e);
    return e;
  });
  let was = null;
  return {
    el,
    stop() { heads.forEach((e) => e.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel())); },
    render(g) {
      const pos = g.cur >= N ? N : !g.watch && g.view === null ? g.ply : Math.max(0, g.cur - 1), now = KAPITEL.findIndex((x) => pos < x.bis);
      heads.forEach((e, i) => {
        const done = i < now, t = done ? KAPITEL[i].merk : KAPITEL[i].titel;
        e.classList.toggle('done', done);
        e.classList.toggle('now', i === now);
        e.toggleAttribute('aria-current', i === now);
        e.disabled = !g.watch && !g.done && i > now;
        e.style.setProperty('--i', i);
        e.classList.toggle('after', i > now);
        if (e.lastElementChild.textContent !== t) { e.lastElementChild.textContent = t; if (was !== null) play(e.lastElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: OUT }); }
      });
      open.style.setProperty('--i', now);
      const start = now ? KAPITEL[now - 1].bis : 0;
      zuege.hidden = g.cur >= N;
      zuege.replaceChildren(...Array.from({ length: Math.max(0, Math.min(g.done || g.watch ? KAPITEL[now].bis : g.ply, KAPITEL[now].bis, N) - start) }, (_, j) => {
        const i = start + j, e = h(`<button${g.cur === i + 1 ? ' aria-current="true"' : ''}>${i % 2 && j ? '' : `<i>${nr(i)}</i> `}${de(mv(i).san)}</button>`);
        e.onclick = () => g.go(i + 1);
        return e;
      }));
      put(text, g.say);
      k.render(g);
      if (was !== null && was !== now) play(open, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 80, easing: OUT, fill: 'backwards' });
      was = now;
    },
    jump() { was = null; },
    right() {},
    wrong(m, pc) { back(b, m, pc); k.call(p.g.key); },
    // Die vier Merksätze leuchten der Reihe nach auf: Das war die Geschichte der Linie.
    finish(skip) {
      if (skip || reduced()) return;
      heads.slice(0, 4).forEach((e, i) => play(e, [{ backgroundColor: 'var(--acc)', color: 'var(--on)' }, { backgroundColor: 'var(--acc)', color: 'var(--on)', offset: 0.45 }, {}], { duration: 800, delay: i * 170, easing: OUT }));
    },
  };
}
