// Gemeinsame Teile der drei Varianten: Aktionen, Pläne am Ende, das Blatt „Mehr“ und der Schlussbildschirm.
import { AB, FOLGE, LINIE, M, N, PLAN, TITLE, de, meins, nr, opts } from './training.js';
import { HL, figure } from './iso.js';

export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
const fmt = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', ',');

/** Knöpfe unter dem Brett: im Training Tipp und Zug zeigen, danach Weiter und Nochmal. */
export function actions(g, onEnd, setWatch) {
  const el = h('<div class="acts"></div>');
  const btn = (label, fn, cls = '', key = '') => {
    const b = h(`<button class="btn ${cls}"${key ? ` aria-keyshortcuts="${key}" title="${label} (${key})"` : ''}>${label}</button>`);
    b.onclick = fn;
    return b;
  };
  const more = h('<button class="btn" popovertarget="mehr">Mehr</button>');
  const play = [btn('Tipp', () => g.hint(), '', 'H'), btn('Zug zeigen', () => g.reveal(), '', 'Z')];
  const end = [btn('Weiter', onEnd, 'pri'), btn('Nochmal', () => g.restart())];
  const ask = [btn('Überspringen', () => g.skip())];
  const back = [btn('Zurück zur Stellung', () => g.go(g.ply), 'pri')];
  const arrow = (label, key, d, n) => {
    const b = h(`<button class="btn sq" aria-label="${label}" title="${label} (${key})"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${d}"/></svg></button>`);
    b.onclick = () => g.go(g.cur + n);
    return b;
  };
  const prev = arrow('Zug zurück', 'Pfeil links', 'M12.5 4 6.5 10l6 6', -1), next = arrow('Zug vor', 'Pfeil rechts', 'M7.5 4l6 6-6 6', 1);
  const train = btn('Jetzt üben', () => setWatch(false)), look = [prev, next, train];
  const first = [...play, btn('Erst ansehen', () => setWatch(true), '', 'A')];
  let mode = null;
  return {
    el,
    render() {
      const m = g.watch ? look : g.view !== null && g.view < N ? back : g.done ? end : g.q ? ask : g.ply ? play : first;
      if (m !== mode) el.replaceChildren(...(mode = m), more);
      prev.disabled = !g.cur;
      next.disabled = g.cur >= M;
      train.classList.toggle('pri', g.watch && g.ply >= N);
      play.forEach((b) => (b.disabled = !g.myTurn && !g.timer));
    },
  };
}

/** Nach der Linie: erst die Pläne, dann die nächsten Züge. Das Brett zeigt immer nur die gewählte Zeile. */
export function plans(g) {
  const el = h('<div class="plans" hidden></div>'), plan = [], zug = [];
  if (PLAN.ideen.length) el.append(h('<h3>Pläne</h3>'));
  PLAN.ideen.forEach((x, k) => {
    const b = h(`<button><i class="stein ${x.ich === meins(0) ? 'w' : 'b'}" role="img" aria-label="${x.ich ? 'Du' : 'Gegner'}"></i><span></span></button>`);
    b.lastChild.textContent = x.text;
    b.onclick = () => g.zeigPlan(k);
    b.onpointerenter = () => { if (g.cur === N && (g.planNr ?? 0) !== k) g.zeigPlan(k); };
    plan.push(b);
    el.append(b);
  });
  if (FOLGE.length) el.append(h('<h3>So geht es weiter</h3>'));
  FOLGE.forEach((x, k) => {
    const b = h(`<button><b>${nr(N + k)} ${de(x.san)}</b> ${x.text}</button>`);
    b.onclick = () => g.go(g.cur === N + k + 1 ? N : N + k + 1);
    zug.push(b);
    el.append(b);
  });
  return { el, render() { el.hidden = g.cur < N; plan.forEach((b, k) => b.setAttribute('aria-pressed', g.cur === N && (g.planNr ?? 0) === k)); zug.forEach((b, k) => b.setAttribute('aria-pressed', g.cur === N + k + 1)); } };
}

export function evalBar() {
  const el = h('<div class="ev" hidden role="img"><i></i><b></b></div>');
  return {
    el,
    render(g) {
      el.hidden = !opts.ev;
      const v = g.cur ? LINIE[Math.min(g.cur, N) - 1].ev : 0.3;
      el.firstElementChild.style.transform = `scaleY(${1 / (1 + 10 ** (-v / 4))})`;
      el.lastElementChild.textContent = fmt(v);
      el.setAttribute('aria-label', `Bewertung ${fmt(v)}`);
    },
  };
}

/** Das Blatt „Mehr“: alles, was sonst links und rechts vom Brett stand. */
export function sheet(g, { onEnd, rerender }) {
  const el = h(`<aside id="mehr" popover aria-label="Mehr">
    <div class="sh"><h2>${TITLE}</h2><button class="btn" popovertarget="mehr" popovertargetaction="hide">Schließen</button></div>
    <h3>Züge</h3><div class="mv"></div>
    <h3>Optionen</h3>
    <label><input type="checkbox" data-o="ev">Bewertung anzeigen</label>
    <label><input type="checkbox" data-o="both">Gegnerzüge selbst ziehen</label>
    <label><input type="checkbox" data-o="sound">Ton</label>
    <div class="row"><button class="btn" data-a="flip">Brett drehen</button><button class="btn" data-a="new">Neu starten</button>${AB ? '<button class="btn" data-a="null">Von Zug 1</button>' : ''}</div>
    <h3>KI-Chat</h3>
    <form><input class="in" aria-label="Frage zur Stellung" placeholder="Frage zur Stellung"><button class="btn">Senden</button></form>
    <p class="ans" role="status"></p>
    <h3>Nur im Prototyp</h3>
    <div class="row"><button class="btn" data-a="last">Zum letzten Zug</button><button class="btn" data-a="end">Schlussbildschirm</button></div>
  </aside>`);
  const q = (s) => el.querySelector(s), close = () => el.hidePopover();
  el.querySelectorAll('[data-o]').forEach((c) => {
    c.checked = opts[c.dataset.o];
    c.onchange = () => {
      opts[c.dataset.o] = c.checked;
      if (c.dataset.o === 'both' && !c.checked && !meins(g.ply) && !g.timer && !g.done) g.reply();
      rerender();
    };
  });
  const act = {
    flip: () => { g.settle(); g.board.turn(); g.show(); },
    new: () => { close(); g.restart(); },
    null: () => { close(); g.restart(0); },
    last: () => { close(); g.restart(N - 1); },
    end: () => { close(); onEnd(); },
  };
  el.querySelectorAll('[data-a]').forEach((b) => (b.onclick = act[b.dataset.a]));
  q('form').onsubmit = (e) => { e.preventDefault(); q('.ans').textContent = 'Im Prototyp antwortet der Chat nicht. In der App steht hier der KI-Chat.'; };
  el.addEventListener('toggle', (e) => { if (e.newState === 'open') { list(); el.querySelectorAll('[data-o]').forEach((c) => { c.checked = opts[c.dataset.o]; }); } });
  function list() {
    q('.mv').replaceChildren(...LINIE.slice(0, g.ply).map((p, i) => {
      const b = h(`<button${g.cur === i + 1 ? ' aria-current="true"' : ''}><span>${i % 2 ? '' : nr(i)}</span>${de(p.san)}</button>`);
      b.onclick = () => { g.go(i + 1); list(); };
      return b;
    }));
    if (!g.ply) q('.mv').textContent = 'Noch kein Zug';
  }
  return el;
}

/** Schlussbildschirm mit dem isometrischen Brett. */
export function endScreen(root, again) {
  root.innerHTML = `<section class="end"><div class="et"><h1>1 neue Linie gelernt</h1><p>${TITLE}, Ruy Lopez</p>
    <div class="acts"><a class="btn pri" href="/#/o/ruy-lopez">Zurück zum Opening</a><button class="btn">Nochmal üben</button></div></div>
    <div class="fig"><div class="iso" data-hairline-theme="dark"></div><output aria-hidden="true"></output></div></section>`;
  root.querySelector('button').onclick = again;
  const stage = root.querySelector('.iso'), out = root.querySelector('output');
  HL.inject(document);
  stage.setAttribute('data-hairline', figure.name);
  stage.setAttribute('role', 'img');
  stage.setAttribute('aria-label', 'Isometrisches Schachbrett, die Felder heben sich unter der Maus');
  const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
  const read = { set textContent(v) { out.textContent = v === 'rest' ? '' : v; } };
  return figure.mount({ stage, svg, read }, figure.range[1]);
}
