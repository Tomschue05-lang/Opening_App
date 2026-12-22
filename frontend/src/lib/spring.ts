// Bewegung im Repertoire-Baum: Jedes Element startet versetzt und läuft per Feder an seinen Platz im Layout zurück.
// Die Feder ist kritisch gedämpft und geschlossen gelöst: schnell los, weich an, kein Überschwingen, unabhängig von der
// Bildrate. Neue Starts biegen eine laufende Bewegung um. Die Bildschleife ruht, sobald alles steht.

export interface Offset {
  /** Versatz zum Platz im Layout in px */
  x: number;
  y: number;
  /** Größe (Ursprung oben links) */
  s: number;
  /** Deckkraft */
  o: number;
}

interface Item {
  el: HTMLElement;
  now: Offset;
  v: Offset;
  /** Tempo: größer ist schneller */
  w: number;
  /** Startzeit (Versatz in einer Reihe) */
  at: number;
}

const REST: Readonly<Offset> = { x: 0, y: 0, s: 1, o: 1 };
const KEYS = ['x', 'y', 's', 'o'] as const;
/** ab hier gilt ein Wert als angekommen */
const NEAR: Offset = { x: 0.05, y: 0.05, s: 0.0005, o: 0.004 };

/** Ein Schritt der kritisch gedämpften Feder: Abstand `d` und Tempo `v` nach `dt` Sekunden. */
export function springStep(d: number, v: number, w: number, dt: number): [number, number] {
  const e = Math.exp(-w * dt);
  const q = v + w * d;
  return [(d + q * dt) * e, (v - w * q * dt) * e];
}

const items = new Map<HTMLElement, Item>();
const listeners = new Set<() => void>();
let raf = 0;
let last = 0;

function put({ el, now }: Item) {
  el.style.transform = `translate(${now.x.toFixed(2)}px, ${now.y.toFixed(2)}px) scale(${now.s.toFixed(4)})`;
  el.style.opacity = now.o > 0.995 ? '' : now.o.toFixed(3);
}

function settle(it: Item) {
  it.el.style.transform = '';
  it.el.style.opacity = '';
  it.el.style.willChange = '';
  items.delete(it.el);
}

/** Bewegt ein Element weiter; true, solange es noch nicht steht. */
function advance(it: Item, dt: number): boolean {
  let live = false;
  for (const k of KEYS) {
    const d = it.now[k] - REST[k];
    if (Math.abs(d) < NEAR[k] && Math.abs(it.v[k]) < NEAR[k] * 20) {
      it.now[k] = REST[k];
      it.v[k] = 0;
      continue;
    }
    const [next, v] = springStep(d, it.v[k], k === 'o' ? it.w * 1.4 : it.w, dt);
    it.now[k] = REST[k] + next;
    it.v[k] = v;
    live = true;
  }
  return live;
}

function frame(t: number) {
  const dt = Math.min(0.04, Math.max(0, (t - last) / 1000));
  last = t;
  for (const it of [...items.values()]) {
    if (it.at > t) continue;
    if (!it.el.isConnected) items.delete(it.el);
    else if (advance(it, dt)) put(it);
    else settle(it);
  }
  for (const f of listeners) f();
  raf = items.size ? requestAnimationFrame(frame) : 0;
}

/** Bildschleife anstoßen; ohne laufende Bewegung zeichnet sie genau ein Bild. */
export function wake() {
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(frame);
}

/** Wird in jedem Bild gerufen, solange sich etwas bewegt (zeichnet die Linien nach). */
export function onFrame(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** `el` erscheint bei `from` und läuft an seinen Platz. `delay` in ms, `w` = Tempo. */
export function glide(el: HTMLElement, from: Partial<Offset>, { w = 10, delay = 0 }: { w?: number; delay?: number } = {}) {
  const old = items.get(el);
  const it: Item = { el, now: { ...REST, ...from }, v: old?.v ?? { x: 0, y: 0, s: 0, o: 0 }, w, at: performance.now() + delay };
  items.set(el, it);
  el.style.transformOrigin = '0 0';
  put(it);
  wake();
}

/** Aktueller Versatz eines Elements (in Ruhe: keiner). */
export const offsetOf = (el: HTMLElement): Readonly<Offset> => items.get(el)?.now ?? REST;

/** Alle Bewegungen sofort beenden (Größe geändert, reduzierte Bewegung). */
export function finish() {
  for (const it of [...items.values()]) settle(it);
  wake();
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Abbild von `el`, das an derselben Stelle ausblendet und dabei um `dx` wegzieht. Das Original kann sofort neuen Inhalt
 * zeigen: Beim Weitergehen ist das alte Brett so gleich weg, statt hinter dem neuen stehen zu bleiben.
 */
export function ghost(el: HTMLElement, layer: HTMLElement, dx: number, ms = 220) {
  const [a, b] = [el.getBoundingClientRect(), layer.getBoundingClientRect()];
  if (!a.width || reducedMotion()) return;
  const copy = el.cloneNode(true) as HTMLElement;
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  copy.removeAttribute('id');
  const scale = a.width / el.offsetWidth;
  Object.assign(copy.style, {
    position: 'absolute',
    left: `${a.left - b.left}px`,
    top: `${a.top - b.top}px`,
    width: `${el.offsetWidth}px`,
    height: `${el.offsetHeight}px`,
    margin: '0',
    transform: `scale(${scale})`,
    transformOrigin: '0 0',
  });
  layer.append(copy);
  // Scrollstand mitnehmen, sonst springt eine gescrollte Liste im Abbild nach oben
  const from = [el, ...el.querySelectorAll<HTMLElement>('[data-scroll]')];
  [copy, ...copy.querySelectorAll<HTMLElement>('[data-scroll]')].forEach((c, i) => (c.scrollTop = from[i].scrollTop));
  const opacity = getComputedStyle(el).opacity;
  copy
    .animate(
      [
        { opacity, transform: `scale(${scale})` },
        { opacity: 0, transform: `translateX(${dx}px) scale(${scale})` },
      ],
      { duration: ms, easing: 'cubic-bezier(0.3, 0, 0.7, 1)', fill: 'forwards' },
    )
    .finished.finally(() => copy.remove());
}
