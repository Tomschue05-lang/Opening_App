// Linie und Kapitel. Was sich bewegt, erklärt etwas: das Feld, die Frage, den Stand der Geschichte.
import { AB, N, OWN, de, meins, mv, nr } from './training.js';
import { INOUT, OUT, play, reduced } from './brett.js';
import { kampf } from './kampf.js';
import { isKnightMove } from './shapes.js';
import { h } from './teile.js';

const NS = 'http://www.w3.org/2000/svg';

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
  el.classList.toggle('viel', s.text.length > 110);
  el.classList.toggle('ask', !!s.ask);
  el.dataset.k = s.ask ?? '';
  // Kurz nach dem Gegnerzug, sonst geht die Frage in dessen Bewegung unter.
  if (s.ask && !asked) play(el, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 320, delay: 160, easing: OUT, fill: 'backwards' });
  else for (const x of s.ask ? [b] : [a, b]) play(x, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 180, easing: OUT }); // die Fragefläche selbst bleibt stehen
}

/** Pfeile im Schema von Linie: ein Strich mit Kontur, rechte Winkel beim Springer, die Spitze endet vor der Figur.
 *  Farbe = Farbe der Figur. Blass = wer sonst noch beteiligt ist: nur ein dünner Strich ohne Spitze. */
export function strich(s, b) {
  const mitte = (q) => b.xy(q).map((n) => n + 0.5), a = mitte(s.orig), z = mitte(s.dest), weg = [a];
  if (isKnightMove(s.orig, s.dest)) weg.push(Math.abs(z[0] - a[0]) > Math.abs(z[1] - a[1]) ? [z[0], a[1]] : [a[0], z[1]]);
  weg.push(z);
  const zu = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) / l) * d, p[1] + ((q[1] - p[1]) / l) * d]; };
  const vor = weg.at(-2), nach = weg[1], tip = zu(z, vor, 0.16), fuss = zu(z, vor, s.faint ? 0.3 : 0.44), n = zu([0, 0], [-(z[1] - vor[1]), z[0] - vor[0]], 0.17);
  weg[0] = zu(a, nach, 0.36);
  weg[weg.length - 1] = fuss;
  const f = (p) => p.map((v) => v.toFixed(3)).join(' '), d = 'M' + weg.map(f).join('L');
  const kopf = s.faint ? '' : `M${f(tip)}L${f([fuss[0] + n[0], fuss[1] + n[1]])}L${f([fuss[0] - n[0], fuss[1] - n[1]])}Z`;
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', `ar ${s.k ?? 'own'} ${s.color}${s.faint ? ' faint' : ''}`);
  g.dataset.d = d;
  g.innerHTML = `<path class="rand" d="${d}"/><path class="rand kopf" d="${kopf}"/><path class="zug" pathLength="1" d="${d}"/><path class="kopf" d="${kopf}"/>`;
  return g;
}

/** Text über die Linie, wenn sie unten liegt und er dort Platz hat. Sonst liefe langer Text unter die Kopfzeile. */
export function tief(mark, text, y) { mark.classList.remove('low'); mark.classList.toggle('low', y > 3 && text.offsetHeight + 24 < ((y + 0.5) / 8) * mark.parentElement.offsetHeight); }

/** Linie: Sie führt vom Satz genau auf das Feld, um das es geht. */
export function linie(p) {
  const el = h(`<section class="v linie"><div class="tools"></div><div class="bw"><svg class="rim" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="${OWN}" d="M100 100H0V0H100V100"/></svg></div><div class="col"><div class="mark"><i></i></div></div></section>`);
  const b = p.board, q = (s) => el.querySelector(s), mark = q('.mark'), rim = q('.rim path'), text = say(), k = kampf(b);
  const ptr = h('<div class="ptr"></div>');
  b.pcs.before(ptr);
  b.pfeil = strich;
  q('.bw').append(b.el, p.ev.el);
  mark.append(text);
  text.append(k.el, p.plans.el);
  const merk = merke(p.g);
  q('.tools').append(merk.el, p.acts.el);
  const point = (sq, home) => {
    const [x, y] = sq ? b.xy(sq) : [7, 0];
    ptr.style.setProperty('--y', y);
    ptr.style.setProperty('--n', sq ? 7 - x : 0);
    mark.style.setProperty('--y', home ? 0 : y); // am Ende bleibt die Liste stehen, nur die Linie wandert
    tief(mark, text, home ? 0 : y);
  };
  return {
    el,
    stop() { rim.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel()); el.querySelectorAll('.halo').forEach((x) => x.remove()); },
    render(g) {
      put(text, g.say);
      k.render(g);
      point(g.q ? g.q.s[0] : (g.key ?? (g.quiet ? null : (g.folge ?? g.plan)?.f[0])), g.cur >= N);
      el.classList.toggle('err', !!g.note?.bad);
      merk.render(g);
      let zahl = 0;
      for (let i = AB; i < Math.min(g.cur, N); i++) zahl += meins(i);
      rim.style.strokeDashoffset = OWN - zahl;
    },
    right() {},
    wrong(m, pc) { back(b, m, pc); k.call(p.g.key); },
    // Der Rahmen hat sich mit dem letzten Zug geschlossen und atmet einmal aus.
    finish(skip) {
      if (skip || reduced()) return;
      merk.finish();
      play(rim, [{ strokeWidth: 0.4 }, { strokeWidth: 1.8, offset: 0.3 }, { strokeWidth: 0.4 }], { duration: 700, easing: INOUT });
      const halo = h('<div class="halo"></div>');
      q('.bw').append(halo);
      halo.animate([{ transform: 'none', opacity: 0.9 }, { transform: 'scale(1.09)', opacity: 0 }], { duration: 700, delay: 160, easing: OUT, fill: 'backwards' }).onfinish = () => halo.remove();
    },
  };
}

/** Die Linie als vier Probleme und ihr Plan danach. bis = letzter Halbzug, merk = was davon hängen bleibt. */
export let KAPITEL = [
  { bis: 6, titel: 'e5 unter Druck setzen', merk: 'Sf3 und Lb5 machen e5 schwach' },
  { bis: 14, titel: 'König sichern, e4 halten', merk: 'Te1 deckt e4, Lb3 zielt auf f7' },
  { bis: 22, titel: 'Das Gambit annehmen', merk: 'Zwei Angreifer holen den Bauern e5' },
  { bis: N, titel: 'Den Angriff abwehren', merk: 'g3 sperrt h2, Le3 deckt f2' },
  { bis: Infinity, titel: 'So geht es weiter', merk: '' },
];
export const setzeKapitel = (k) => { KAPITEL = k; };
/** In welchem Kapitel die gezeigte Stellung liegt. */
const jetzt = (g) => { const pos = g.cur >= N ? N : !g.watch && g.view === null ? g.ply : Math.max(0, g.cur - 1); return KAPITEL.findIndex((x) => pos < x.bis); };

/** Merksätze links vom Brett: Oben bleibt stehen, was gelöst ist, die Linie zeigt auf das Kapitel, das dran ist. */
function merke(g0) {
  const el = h('<ol class="merk"></ol>');
  const zeilen = KAPITEL.map((x, i) => {
    const e = h('<li><button><b></b><span></span></button></li>');
    e.firstChild.firstChild.textContent = i + 1;
    e.firstChild.onclick = () => g0.go(i ? KAPITEL[i - 1].bis + (KAPITEL[i].bis === Infinity ? 0 : 1) : AB + 1);
    el.append(e);
    return e;
  });
  let was = null;
  return {
    el,
    render(g) {
      const now = jetzt(g);
      zeilen.forEach((e, i) => {
        const done = i < now, s = e.querySelector('span'), t = done ? KAPITEL[i].merk : KAPITEL[i].titel;
        e.className = done ? 'done' : i === now ? 'now' : '';
        e.firstChild.toggleAttribute('aria-current', i === now);
        e.firstChild.disabled = !g.watch && !g.done && i > now;
        if (s.textContent !== t) { s.textContent = t; if (was !== null) play(s, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 420, easing: OUT }); }
      });
      was = now;
    },
    finish() { zeilen.forEach((e, i) => play(e.querySelector('span'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 420, delay: i * 110, easing: OUT, fill: 'backwards' })); },
  };
}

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
      const now = jetzt(g);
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
