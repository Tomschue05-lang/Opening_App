// Fokus-Ebene für alle Designs: Hell bleibt das umkämpfte Feld und wer daran beteiligt ist.
import { OUT, play } from './brett.js';
import { mv } from './training.js';
import { h } from './teile.js';

const pic = (c, t) => `<img alt="" src="pieces/${c}${t.toUpperCase()}.svg">`;

export function kampf(b) {
  const el = h('<div class="fight" role="img"><b></b><em>Weiß</em><div class="w"></div><em>Schwarz</em><div class="s"></div></div>');
  const dim = h(`<div class="dim">${'<i></i>'.repeat(64)}</div>`), key = h('<div class="key"></div>');
  b.pcs.before(dim, key);
  b.el.addEventListener('pointerdown', () => b.el.classList.add('free')); // wer zieht oder malt, sieht das ganze Brett
  const team = (box, side, list) => {
    const have = [...box.children].map((x) => x.dataset.sq);
    if (have.join() === list.join()) return;
    box.replaceChildren(...list.map((sq) => h(`<span data-sq="${sq}">${pic(side, b.chess.get(sq).type)}</span>`)));
    // Erst einfügen, dann bewegen: Vor dem Einfügen gestartet, bliebe die Einblendung im ersten Bild stehen.
    for (const x of box.children) if (!have.includes(x.dataset.sq)) play(x, [{ transform: 'scale(0.9) translateY(6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: OUT });
  };
  return {
    el,
    key,
    render(g) {
      const k = g.key, f = g.folge;
      b.el.classList.remove('free');
      el.hidden = !k;
      key.classList.toggle('no', !k);
      let on = null, from = null;
      if (k) {
        const { w, s } = g.kampf;
        // Ohne Beteiligte gibt es nichts hervorzuheben, dann reicht der Rahmen.
        if (w.length + s.length) { on = new Set([k, ...w, ...s, ...g.idee.flatMap((a) => [a.slice(0, 2), a.slice(2)])]); from = k; } else el.hidden = true;
        key.style.transform = b.tf(k);
        el.querySelector('b').textContent = k;
        team(el.querySelector('.w'), 'w', w);
        team(el.querySelector('.s'), 'b', s);
        el.setAttribute('aria-label', `Um ${k}: Weiß ${w.length}, Schwarz ${s.length}`);
      } else if (f && !g.quiet) {
        from = mv(g.cur - 1).to;
        on = new Set([from, ...f.f]);
      }
      const [kx, ky] = from ? b.xy(from) : [0, 0];
      [...dim.children].forEach((d, i) => {
        const cx = i % 8, cy = i >> 3;
        d.style.transitionDelay = on ? `${Math.min(140, Math.hypot(cx - kx, cy - ky) * 18)}ms` : '0ms';
        d.className = !on || on.has(b.name(cx, cy)) ? '' : 'd';
      });
      b.at.forEach((pc, sq) => pc.classList.toggle('faint', !!on && !on.has(sq)));
    },
    /** Falscher Zug: Das Feld, um das es geht, meldet sich. */
    call(sq) {
      const t = b.tf(sq);
      play(key, [{ transform: `${t} scale(1)` }, { transform: `${t} scale(1.3)`, offset: 0.35 }, { transform: `${t} scale(1)` }], { duration: 420, delay: 160, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' });
    },
  };
}
