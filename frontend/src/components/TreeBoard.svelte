<script lang="ts">
  // Leichtes Brett für den Repertoire-Baum: klein auf den Karten, groß in der Mitte. Figuren behalten ihr Element und
  // gleiten von Feld zu Feld. Ein Klick auf das Zielfeld spielt den Zug sofort; Figur wählen oder ziehen geht auch.
  // Ein Klick auf ein markiertes Feld des letzten Zugs nimmt ihn zurück.
  import '../assets/pieces/staunty/staunty.css';
  import { pieceAt, turnOf, type Position } from '../lib/position';
  import { arrowPoints } from '../lib/shapes';
  import type { Side } from '../lib/api';

  let {
    position,
    side = 'w',
    moves: ucis = [],
    active,
    label = '',
    onpick,
    onhover,
    onmiss,
    onback,
  }: {
    position: Position;
    /** Seite unten */
    side?: Side;
    /** Züge (UCI), die von hier weiterführen: Pfeile und anklickbare Zielfelder */
    moves?: string[];
    /** hervorgehobener Zug (UCI) */
    active?: string;
    /** Bildbeschreibung; ohne ist das Brett Schmuck (Karten) */
    label?: string;
    onpick?: (uci: string) => void;
    onhover?: (uci: string) => void;
    /** Zug, der nicht weiterführt */
    onmiss?: (from: string, to: string) => void;
    /** Letzten Zug zurücknehmen; ohne ist hier Anfang */
    onback?: () => void;
  } = $props();

  let el: HTMLElement;
  let picked = $state('');
  let drag = $state<{ square: string; x: number; y: number; dx: number; dy: number; on: boolean; again: boolean } | null>(null);
  let missed = $state<string[]>([]);
  /** Was ein Klick unter dem Zeiger täte: Zug (UCI), 'back' oder nichts. Nur dieser Pfeil ist kräftig. */
  let over = $state('');

  const live = $derived(!!onpick);
  const moves = $derived(ucis.map((uci) => ({ uci, from: uci.slice(0, 2), to: uci.slice(2, 4) })));
  const flip = $derived(side === 'b');
  const orientation = $derived(flip ? 'black' : 'white');
  const RANKS = [0, 1, 2, 3, 4, 5, 6, 7];

  /** Spalte und Reihe auf dem Bildschirm (0 bis 7) */
  const place = (square: string): [number, number] => {
    const f = square.charCodeAt(0) - 97;
    const r = Number(square[1]) - 1;
    return flip ? [7 - f, r] : [f, 7 - r];
  };
  const at = (square: string) => {
    const [x, y] = place(square);
    return `translate(${x * 100}%, ${y * 100}%)`;
  };
  const strong = $derived(over || active);
  const arrows = $derived([...moves].sort((a, b) => Number(a.uci === strong) - Number(b.uci === strong)));
  const targets = $derived(picked ? moves.filter((m) => m.from === picked) : []);

  // Neue Stellung: Auswahl und Marken der alten verfallen
  $effect(() => {
    void position;
    picked = '';
    missed = [];
    over = '';
  });

  function squareAt(e: PointerEvent): string {
    const r = el.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * 8);
    const y = Math.floor(((e.clientY - r.top) / r.height) * 8);
    if (x < 0 || y < 0 || x > 7 || y > 7) return '';
    return String.fromCharCode(97 + (flip ? 7 - x : x)) + (flip ? y + 1 : 8 - y);
  }
  const own = (square: string) => pieceAt(position, square)?.side === turnOf(position);
  /** Zug auf dieses Feld: bei mehreren der hervorgehobene, sonst der erste (größter Ast) */
  const moveTo = (square: string, from = '') => {
    const hits = moves.filter((m) => m.to === square && (!from || m.from === from));
    return hits.find((m) => m.uci === active) ?? hits[0];
  };
  /** Markiertes Feld, das den letzten Zug zurücknimmt. Zeigt ein Pfeil dorthin (meist Schlagen), geht es dort weiter; das
      andere Feld des Zugs ist dann immer frei. */
  const undoes = (square: string) => !!onback && !!position.last?.includes(square) && !moveTo(square);

  /** Zweiter Klick eines Doppelklicks: Er träfe schon das neue Brett und höbe den ersten gleich wieder auf. */
  let acted: PointerEvent | undefined;
  const twice = (e: PointerEvent) =>
    !!acted && e.timeStamp - acted.timeStamp < 400 && Math.hypot(e.clientX - acted.clientX, e.clientY - acted.clientY) < 16;

  function attempt(from: string, to: string) {
    const move = moveTo(to, from);
    picked = '';
    if (move) onpick?.(move.uci);
    else {
      missed = [from, to];
      onmiss?.(from, to);
    }
  }

  /** Feld gewählt: Zielfeld spielt den Zug, markiertes Feld nimmt den letzten zurück, eine eigene Figur wird ausgewählt (dann true). */
  function press(square: string, e: PointerEvent): boolean {
    missed = [];
    if (picked && square !== picked && !own(square)) {
      attempt(picked, square);
      return false;
    }
    const move = picked ? undefined : moveTo(square);
    const back = !picked && undoes(square);
    if (move || back) acted = e;
    if (move) onpick?.(move.uci);
    else if (back) onback?.();
    else picked = own(square) ? square : '';
    return !move && !!picked;
  }
  let tap = ''; // Finger liegt auf diesem Feld

  function down(e: PointerEvent) {
    if (!live || e.button) return;
    const square = squareAt(e);
    // Finger: erst beim Loslassen, denn mit dem Finger auf dem Brett scrollt man auch die Seite
    if (e.pointerType === 'touch') tap = square;
    else if (square && !twice(e)) {
      const again = picked === square;
      if (!press(square, e)) return;
      drag = { square, x: e.clientX, y: e.clientY, dx: 0, dy: 0, on: false, again };
      el.setPointerCapture(e.pointerId);
    }
  }
  function move(e: PointerEvent) {
    if (!live) return;
    if (drag) {
      const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
      if (drag.on || Math.hypot(dx, dy) > 5) drag = { ...drag, dx, dy, on: true };
      return;
    }
    const square = squareAt(e);
    const hit = moveTo(square) ?? moves.find((m) => m.from === square);
    over = hit?.uci ?? (!picked && undoes(square) ? 'back' : '');
    el.style.cursor = over || own(square) ? 'pointer' : '';
    if (hit && hit.uci !== active) onhover?.(hit.uci);
  }
  function up(e: PointerEvent) {
    if (tap && tap === squareAt(e) && !twice(e)) {
      if (picked === tap) picked = '';
      else press(tap, e);
    }
    tap = '';
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.on) {
      if (d.again) picked = '';
      return;
    }
    const to = squareAt(e);
    if (to && to !== d.square) attempt(d.square, to);
    else picked = '';
  }
</script>

<!-- Maus und Finger; per Tastatur führen die Karten daneben zu denselben Zügen -->
<div
  bind:this={el}
  class="tb"
  class:live
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : 'true'}
  title={over === 'back' ? 'Zug zurücknehmen' : undefined}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointerleave={() => (over = '')}
  onpointercancel={() => {
    drag = null;
    tap = '';
  }}
>
  {#if live}
    <div class="coords" aria-hidden="true">
      {#each RANKS as i (i)}
        <span class="rank" class:dark={i % 2 === 0} style:top="{i * 12.5}%">{flip ? i + 1 : 8 - i}</span>
        <span class="file" class:dark={i % 2 === 1} style:left="{i * 12.5}%">{'abcdefgh'[flip ? 7 - i : i]}</span>
      {/each}
    </div>
  {/if}
  {#if position.last}
    {#each position.last as square (square)}<i class="sq last" style:transform={at(square)}></i>{/each}
  {/if}
  {#if picked}<i class="sq last" style:transform={at(picked)}></i>{/if}
  {#each missed as square (square)}<i class="sq miss" style:transform={at(square)}></i>{/each}
  <!-- Dreht sich das Brett, stehen die Figuren sofort richtig, statt alle quer hinüberzugleiten -->
  {#key flip}
    {#each position.pieces as p (p.id)}
      {@const held = drag?.on && drag.square === p.square && !p.gone ? drag : null}
      <i
        class="piece"
        class:gone={p.gone}
        class:held={!!held}
        data-piece={p.side + p.role}
        style:transform={held ? `translate(${held.dx}px, ${held.dy}px) ${at(p.square)}` : at(p.square)}
      ></i>
    {/each}
  {/key}
  {#each targets as m (m.uci)}<i class="sq dot" style:transform={at(m.to)}></i>{/each}
  {#if arrows.length || over === 'back'}
    <svg viewBox="0 0 8 8" aria-hidden="true">
      {#each arrows as m (m.uci)}
        <polygon points={arrowPoints(m.from, m.to, orientation)} class:on={m.uci === strong} />
      {/each}
      {#if over === 'back' && position.last}
        <polygon class="on back" points={arrowPoints(position.last[1], position.last[0], orientation)} />
      {/if}
    </svg>
  {/if}
</div>

<style>
  .tb {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: var(--r-board);
    background: repeating-conic-gradient(var(--sq-dark) 0 25%, var(--sq-light) 0 50%) 0 0 / 25% 25%;
    user-select: none;
  }
  .tb.live {
    touch-action: manipulation;
  }
  .sq,
  .piece {
    position: absolute;
    inset: 0 auto auto 0;
    width: 12.5%;
    height: 12.5%;
    pointer-events: none;
  }
  .piece {
    /* einzeln, sonst setzt die Kurzform das Bild aus staunty.css zurück */
    background-position: center;
    background-size: 90%;
    background-repeat: no-repeat;
    transition: transform var(--dur-2) var(--ease-out);
  }
  .piece.gone {
    opacity: 0;
    transition: opacity var(--dur-1) var(--ease-out);
  }
  .piece.held {
    z-index: 2;
    transition: none;
    filter: drop-shadow(var(--e-drag));
  }
  .last {
    background: var(--hl-last);
  }
  .miss {
    background: color-mix(in srgb, var(--bad) 65%, transparent);
  }
  .dot {
    background: radial-gradient(circle, var(--dot-legal) 28%, transparent 30%);
  }
  svg {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  polygon {
    fill: var(--arrow-tree);
    opacity: 0.3;
    transition: opacity var(--dur-1) var(--ease-out);
    animation: show var(--dur-1) var(--ease-out) backwards;
  }
  @keyframes show {
    from {
      opacity: 0;
    }
  }
  polygon.on {
    opacity: 0.92;
  }
  polygon.back {
    fill: var(--arrow-back);
    opacity: 0.78;
  }
  .coords span {
    position: absolute;
    color: var(--sq-light);
    font: 600 clamp(0.625rem, 2.2cqmin, 0.75rem) / 1 var(--font);
    pointer-events: none;
  }
  .coords .dark {
    color: var(--sq-dark);
  }
  .rank {
    left: 0.6%;
    padding-top: 0.5%;
  }
  .file {
    bottom: 0.6%;
    width: 12.5%;
    padding-right: 0.6%;
    text-align: right;
  }
</style>
