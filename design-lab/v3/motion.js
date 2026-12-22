/* Bewegung: jedes Element hat eine Kennung und ein Ziel. Neue Ziele biegen laufende Bewegungen um, nichts springt.
   Kritisch gedämpfte Feder, geschlossen gelöst: schnell los, weich an, kein Überschwingen. Die Schleife ruht, sobald alles steht. */
export const calm = matchMedia("(prefers-reduced-motion: reduce)");
export const items = new Map();
const K = ["x", "y", "s", "o"];
let raf = 0, last = 0, now = 0, draw = () => {};
export const onDraw = (f) => { draw = f; };
const put = (it) => { if (!it.el) return; const c = it.cur; it.el.style.transform = `translate(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px) scale(${c.s.toFixed(4)})`; it.el.style.opacity = c.o > .995 ? "" : c.o.toFixed(3); };
/** Ziel setzen. from = Startwerte, falls das Element neu ist. w = Tempo (größer ist schneller), delay in ms. */
export function move(key, to, { el = null, from = {}, w = 12, delay = 0, snap = false } = {}) {
  let it = items.get(key);
  if (!it) { it = { key, el, cur: { x: 0, y: 0, s: 1, o: 1, ...to, ...from }, v: { x: 0, y: 0, s: 0, o: 0 }, to: {} }; items.set(key, it); it.fresh = true; }
  if (it.out && it.el) { it.el.inert = false; it.el.style.pointerEvents = ""; }
  it.to = { x: 0, y: 0, s: 1, o: 1, ...to }; it.w = w; it.at = performance.now() + (it.fresh ? delay : 0); it.out = false; it.fresh = false;
  if (snap || calm.matches) { Object.assign(it.cur, it.to); it.v = { x: 0, y: 0, s: 0, o: 0 }; }
  put(it); wake(); return it;
}
/** Ausblenden und entfernen, unterwegs zu (x, y, s). */
export function leave(key, to = {}, w = 16) {
  const it = items.get(key); if (!it || it.out) return; it.out = true; it.at = 0; it.w = w; it.to = { ...it.to, ...to, o: 0 };
  if (it.el) { it.el.inert = true; it.el.style.pointerEvents = "none"; }
  if (calm.matches) { it.el?.remove(); items.delete(key); } wake();
}
export function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
export const busy = () => !!raf;
function tick(t) {
  now = t; const dt = Math.min(.04, Math.max(0, (t - last) / 1000)); last = t; let live = false;
  for (const it of items.values()) {
    if (it.at > now) { live = true; continue; }
    let on = false;
    for (const k of K) {
      const d = it.cur[k] - it.to[k], v = it.v[k], eps = k === "x" || k === "y" ? .05 : .001;
      if (Math.abs(d) < eps && Math.abs(v) < eps * 20) { if (d) { it.cur[k] = it.to[k]; on = true; } it.v[k] = 0; continue; }
      const w = k === "o" ? it.w * 1.3 : it.w, e = Math.exp(-w * dt), q = v + w * d;
      it.cur[k] = it.to[k] + (d + q * dt) * e; it.v[k] = (v - w * q * dt) * e; on = true;
    }
    if (on) { put(it); live = true; }
    if (it.out && it.cur.o < .02) { it.el?.remove(); items.delete(it.key); live = true; }
  }
  if (draw(now)) live = true;
  raf = live ? requestAnimationFrame(tick) : 0;
}
