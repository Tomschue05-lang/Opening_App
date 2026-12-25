import { N, TITLE, Training } from './training.js';
import { actions, endScreen, evalBar, h, plans, sheet } from './teile.js';
import { zugband } from './zugband.js';
import { Lernen } from './lernen.js';
import { antwort, aufstellung, fokus, linie } from './designs.js';

const variants = [zugband, linie, aufstellung, antwort, fokus];
const names = ['zug', 'linie', 'stellung', 'antwort', 'fokus'];
const [skinZug, skin] = document.querySelectorAll('link[data-skin]');
const stage = document.getElementById('stage');
const picker = document.querySelector('.proto-picker');
const highlight = picker.querySelector('.proto-picker-highlight');
const items = [...picker.querySelectorAll('.proto-picker-item:not(.proto-picker-replay)')];
const replay = picker.querySelector('.proto-picker-replay');
const params = new URLSearchParams(location.search);
let current = 0, live = null, g = null, keep = 0, watch = params.has('ansehen');
function setWatch(on) { watch = on; mount(current); }

function clear() { live?.destroy(); live = g = null; stage.replaceChildren(); }
function end() { clear(); live = endScreen(stage, () => mount(current)); }
/** Beim Wechsel bleibt der Spielstand, damit man dieselbe Stellung vergleicht. */
function mount(i, ply = 0) {
  clear();
  const boardEl = document.createElement('div');
  g = new (i ? Lernen : Training)(boardEl, ply, watch);
  const p = { g, board: i ? g.board : boardEl, ev: evalBar(), acts: actions(g, end, setWatch), plans: plans(g) };
  const v = variants[i](p);
  const render = v.render;
  v.render = (x) => { keep = x.ply; render(x); p.acts.render(); p.plans.render(); p.ev.render(x); };
  stage.append(h(`<p class="title"><a href="/#/o/ruy-lopez">Ruy Lopez</a>${TITLE}</p>`), v.el, sheet(g, { onEnd: end, rerender: () => g.paint() }));
  g.start(v);
  live = g;
  window.proto = g; // für die Prüfung im Browser
}

function moveHighlight() {
  const el = items[current];
  highlight.style.width = el.offsetWidth + 'px';
  highlight.style.transform = `translateX(${el.offsetLeft}px)`;
}
function setActive(i, ply) {
  if (i < 0 || i >= variants.length) return;
  current = i;
  document.body.className = 'b-' + names[i];
  // Zugband hat sein eigenes Stylesheet; media statt disabled, damit beide schon geladen sind.
  skinZug.media = i ? 'not all' : 'all';
  skin.media = i ? 'all' : 'not all';
  items.forEach((el, j) => {
    el.toggleAttribute('data-active', j === i);
    if (j === i) el.setAttribute('aria-current', 'true');
    else el.removeAttribute('aria-current');
  });
  moveHighlight();
  const url = new URL(location);
  url.searchParams.set('v', i + 1);
  history.replaceState(null, '', url);
  mount(i, ply);
}
items.forEach((el, i) => el.addEventListener('click', () => setActive(i, keep)));
replay.addEventListener('click', () => mount(current));
window.addEventListener('resize', moveHighlight);
document.addEventListener('keydown', (e) => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const num = parseInt(e.key, 10), k = e.key.toLowerCase();
  if (num >= 1 && num <= variants.length) setActive(num - 1, keep);
  // Abweichung vom Picker: Die Pfeiltasten gehören hier der Linie, wie in der App.
  else if (steps[e.key] && g) { e.preventDefault(); g.go(steps[e.key](g)); }
  else if (k === 'a') setWatch(true);
  else if (k === 'r') mount(current);
  else if (k === 'h') g?.hint();
  else if (k === 'z') g?.reveal();
});

const steps = { ArrowRight: (g) => g.cur + 1, ArrowLeft: (g) => g.cur - 1, ArrowUp: () => 0, ArrowDown: () => N, Home: () => 0, End: () => N };
const requested = parseInt(params.get('v'), 10);
setActive(requested >= 1 && requested <= variants.length ? requested - 1 : 0, Math.min(N, Math.max(0, parseInt(params.get('zug'), 10) || 0)));
if (params.has('ende')) end();
requestAnimationFrame(() => requestAnimationFrame(() => picker.setAttribute('data-ready', '')));
