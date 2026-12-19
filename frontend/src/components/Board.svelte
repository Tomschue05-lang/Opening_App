<script lang="ts">
  // Schachbrett auf Basis von chessground (dem Brett von Lichess, GPLv3).
  // Pfeile, Felder und Zug-Symbole zeichnet ein eigenes SVG darüber, im Stil von chess.com.
  // Rechtsklick (ziehen) zeichnet selbst Pfeile: ohne Taste orange, Shift grün, Strg rot, Alt blau.
  // Rechtsklick auf ein Feld färbt es ein, Linksklick löscht alles Selbstgezeichnete.
  import { onDestroy, onMount } from 'svelte';
  import { Chessground } from '@lichess-org/chessground';
  import type { Api } from '@lichess-org/chessground/api';
  import type { Color, Key } from '@lichess-org/chessground/types';
  import '@lichess-org/chessground/assets/chessground.base.css';
  import '@lichess-org/chessground/assets/chessground.brown.css';
  import '@lichess-org/chessground/assets/chessground.cburnett.css';
  import { COLORS, type Badge, type Shape, type ShapeColor } from '../lib/shapes';

  interface Props {
    fen: string;
    orientation: Color;
    turnColor: Color;
    /** Wer ziehen darf. undefined = niemand. */
    movable?: Color | 'both';
    dests: Map<Key, Key[]>;
    lastMove?: [Key, Key];
    check?: boolean;
    shapes?: Shape[];
    badge?: Badge;
    /** Erzwingt ein Neusetzen der Stellung, auch wenn sich die FEN nicht geändert hat. */
    version?: number;
    premove?: boolean;
    onmove: (from: Key, to: Key) => void;
    /** Selbst gezeichnete Pfeile (Rechtsklick). Bindbar, damit die Seite sie lesen und umfärben kann (Plan-Quiz). */
    drawn?: Shape[];
  }

  let { fen, orientation, turnColor, movable, dests, lastMove, check = false, shapes = [], badge, version = 0, premove = false, onmove, drawn = $bindable([]) }: Props = $props();

  let wrap: HTMLDivElement;
  let el: HTMLDivElement;
  let cg: Api | undefined;

  onMount(() => {
    cg = Chessground(el, {
      fen,
      orientation,
      coordinates: true,
      animation: { enabled: true, duration: 180 },
      highlight: { lastMove: true, check: true },
      movable: { free: false, showDests: true, events: { after: (o, d) => onmove(o, d) } },
      premovable: { enabled: true },
      drawable: { enabled: false, visible: false },
      disableContextMenu: true,
    });
    // Ändert sich die Brettgröße (Vollbild an/aus, Fenster ziehen), rechnet chessground die
    // Figurenpositionen sonst nicht neu und die Figuren rutschen zusammen.
    let frame = 0;
    resizeObs = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => cg?.redrawAll());
    });
    resizeObs.observe(el);
  });

  let resizeObs: ResizeObserver | undefined;
  onDestroy(() => {
    resizeObs?.disconnect();
    cg?.destroy();
  });

  $effect(() => {
    void version;
    if (!cg) return;
    cg.set({
      fen,
      orientation,
      turnColor,
      lastMove,
      check: check ? turnColor : false,
      movable: {
        color: movable,
        dests: movable === 'both' || movable === turnColor ? dests : new Map(),
      },
      premovable: { enabled: premove },
    });
    if (premove && movable === turnColor) cg.playPremove();
  });

  // ---------- selbst gezeichnete Pfeile ----------
  let drawing = $state<{ orig: string; dest: string; color: ShapeColor } | null>(null);

  // Neue Stellung: Selbstgezeichnetes verschwindet
  $effect(() => {
    void fen;
    drawn = [];
  });

  function squareAt(e: MouseEvent): string | null {
    const r = wrap.getBoundingClientRect();
    const cx = Math.floor(((e.clientX - r.left) / r.width) * 8);
    const cy = Math.floor(((e.clientY - r.top) / r.height) * 8);
    if (cx < 0 || cx > 7 || cy < 0 || cy > 7) return null;
    const file = orientation === 'white' ? cx : 7 - cx;
    const rank = orientation === 'white' ? 7 - cy : cy;
    return 'abcdefgh'[file] + (rank + 1);
  }

  function colorFor(e: MouseEvent): ShapeColor {
    if (e.altKey) return 'blue';
    if (e.ctrlKey || e.metaKey) return 'red';
    if (e.shiftKey) return 'green';
    return 'orange';
  }

  function onmousedown(e: MouseEvent) {
    if (e.button === 0) {
      drawn = [];
      return;
    }
    if (e.button !== 2) return;
    const sq = squareAt(e);
    if (!sq) return;
    e.preventDefault();
    drawing = { orig: sq, dest: sq, color: colorFor(e) };
  }

  function onwindowmove(e: MouseEvent) {
    if (!drawing) return;
    const sq = squareAt(e);
    if (sq) drawing = { ...drawing, dest: sq };
  }

  function onwindowup(e: MouseEvent) {
    if (!drawing || e.button !== 2) return;
    const d = drawing;
    drawing = null;
    const dest = d.dest === d.orig ? undefined : d.dest;
    const i = drawn.findIndex((s) => s.orig === d.orig && s.dest === dest);
    if (i >= 0 && drawn[i].color === d.color) drawn = drawn.filter((_, j) => j !== i);
    else drawn = [...drawn.filter((_, j) => j !== i), { orig: d.orig, dest, color: d.color }];
  }

  // ---------- Geometrie (Einheit: ein Feld, Brett 0..8) ----------
  function pos(sq: string): [number, number] {
    const f = sq.charCodeAt(0) - 97;
    const r = Number(sq[1]) - 1;
    return orientation === 'white' ? [f, 7 - r] : [7 - f, r];
  }

  const SHAFT = 0.19; // Breite des Schafts
  const HEAD_W = 0.5; // Breite der Spitze
  const HEAD_L = 0.4; // Länge der Spitze
  const START = 0.3; // Abstand des Pfeilanfangs von der Feldmitte
  const TIP = 0.06; // Spitze endet knapp vor der Feldmitte (die Rundung der Ecken ragt sonst darüber)
  const fid = `cg-shadow-${Math.random().toString(36).slice(2, 8)}`; // eindeutige Filter-ID

  /** Linienzug (Punkte) und Spitze eines Pfeils. Springerzüge werden als „L“ gezeichnet. */
  function arrow(orig: string, dest: string) {
    const [x1, y1] = pos(orig).map((v) => v + 0.5);
    const [x2, y2] = pos(dest).map((v) => v + 0.5);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const knight = (Math.abs(dx) === 1 && Math.abs(dy) === 2) || (Math.abs(dx) === 2 && Math.abs(dy) === 1);
    const pts: [number, number][] = [];
    let from: [number, number];
    if (knight) {
      // erst das lange Bein, dann das kurze
      const corner: [number, number] = Math.abs(dx) > Math.abs(dy) ? [x2, y1] : [x1, y2];
      const l1 = Math.hypot(corner[0] - x1, corner[1] - y1);
      pts.push([x1 + ((corner[0] - x1) / l1) * START, y1 + ((corner[1] - y1) / l1) * START], corner);
      from = corner;
    } else {
      const l = Math.hypot(dx, dy);
      pts.push([x1 + (dx / l) * START, y1 + (dy / l) * START]);
      from = [x1, y1];
    }
    const lx = x2 - from[0];
    const ly = y2 - from[1];
    const ll = Math.hypot(lx, ly);
    const [ux, uy] = [lx / ll, ly / ll];
    const [tx, ty] = [x2 - ux * TIP, y2 - uy * TIP]; // Spitze
    const [bx, by] = [tx - ux * HEAD_L, ty - uy * HEAD_L]; // Fuß der Spitze
    pts.push([bx + ux * 0.05, by + uy * 0.05]); // leicht überlappen, damit keine Lücke bleibt
    const head = [
      [tx, ty],
      [bx - uy * (HEAD_W / 2), by + ux * (HEAD_W / 2)],
      [bx + uy * (HEAD_W / 2), by - ux * (HEAD_W / 2)],
    ];
    const fmt = (p: number[][]) => p.map((q) => q.map((v) => v.toFixed(3)).join(',')).join(' ');
    return { line: fmt(pts), head: fmt(head) };
  }

  const all = $derived<Shape[]>([...shapes, ...drawn, ...(drawing && drawing.dest !== drawing.orig ? [drawing] : [])]);
  const squares = $derived(all.filter((s) => !s.dest));
  const arrows = $derived(all.filter((s) => s.dest && s.dest !== s.orig));
  // Felder färbt chessground ein, damit sie wie bei chess.com unter den Figuren liegen
  $effect(() => {
    const m = new Map<Key, string>();
    for (const s of squares) m.set(s.orig as Key, `mark-${s.color}${s.faint ? ' faint' : ''}`);
    cg?.set({ highlight: { custom: m } });
  });
  const badgeAt = $derived(badge ? pos(badge.square) : null);
</script>

<svelte:window onmousemove={onwindowmove} onmouseup={onwindowup} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="wrap" bind:this={wrap} onmousedowncapture={onmousedown} oncontextmenu={(e) => e.preventDefault()}>
  <div class="board" bind:this={el}></div>
  <svg class="shapes" viewBox="0 0 8 8" aria-hidden="true">
    <defs>
      <!-- weicher Schatten, damit Pfeile und Symbole über dem Brett schweben -->
      <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0.025" stdDeviation="0.03" flood-color="#000" flood-opacity="0.35" />
      </filter>
    </defs>
    {#each arrows as s (`${s.orig}${s.dest}${s.color}${s.faint ? 'f' : ''}`)}
      {@const a = arrow(s.orig, s.dest!)}
      <!-- Gruppe mit Deckkraft: überlappende Teile werden nicht dunkler -->
      <g opacity={s.faint ? 0.5 : 0.9} filter="url(#{fid})">
        <g class="arrow">
          <polyline points={a.line} fill="none" stroke={COLORS[s.color]} stroke-width={SHAFT} stroke-linejoin="round" stroke-linecap="round" />
          <polygon points={a.head} fill={COLORS[s.color]} stroke={COLORS[s.color]} stroke-width="0.07" stroke-linejoin="round" />
        </g>
      </g>
    {/each}
    {#if badge && badgeAt}
      {#key `${badge.square}${badge.kind}`}
        <g transform="translate({badgeAt[0] + 0.84} {badgeAt[1] + 0.16})" filter="url(#{fid})">
          <g class="badge {badge.kind}">
            <circle r="0.19" />
            {#if badge.kind === 'good'}
              <path d="M-0.085 0.004 L-0.022 0.066 L0.092 -0.058" />
            {:else if badge.kind === 'book'}
              <path d="M0 -0.07 L0 0.08 M0 -0.07 C-0.04 -0.09 -0.08 -0.09 -0.1 -0.08 L-0.1 0.06 C-0.08 0.05 -0.04 0.05 0 0.08 C0.04 0.05 0.08 0.05 0.1 0.06 L0.1 -0.08 C0.08 -0.09 0.04 -0.09 0 -0.07" />
            {:else if badge.kind === 'bad'}
              <path d="M-0.065 -0.065 L0.065 0.065 M0.065 -0.065 L-0.065 0.065" />
            {:else}
              <path d="M0 -0.09 L0 0.02" />
              <circle class="dot" cy="0.075" r="0.024" />
            {/if}
          </g>
        </g>
      {/key}
    {/if}
  </svg>
</div>

<style>
  .wrap {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
    container-type: inline-size; /* cqi = Prozent der Brettbreite, für Koordinaten und Rahmen */
  }
  .board {
    width: 100%;
    height: 100%;
  }
  /* eigene Brettfarben statt des braunen Bretts von chessground */
  .board :global(cg-board) {
    background: repeating-conic-gradient(var(--sq-dark) 0 25%, var(--sq-light) 0 50%) 0 0 / 25% 25%;
  }

  /* ---------- Koordinaten wie bei chess.com: Zahlen oben links in der linken Spalte,
     Buchstaben unten rechts in der unteren Reihe, klein geschrieben, in der Gegenfarbe des Feldes ---------- */
  .board :global(coords) {
    font-family: var(--font);
    font-size: max(0.625rem, 2.3cqi);
    font-weight: 700;
    line-height: 1;
    opacity: 1;
  }
  .board :global(coords.ranks) {
    left: 0;
    top: 0;
    width: 12.5%;
    height: 100%;
  }
  .board :global(coords.ranks coord) {
    transform: none;
    flex: 0 0 12.5%;
    padding: 0.3em 0 0 0.3em;
  }
  .board :global(coords.files) {
    left: 0;
    bottom: 0;
    width: 100%;
    height: auto;
    text-transform: none;
    text-align: right;
  }
  .board :global(coords.files coord) {
    flex: 0 0 12.5%;
    padding: 0 0.3em 0.25em 0;
  }
  /* Weiß unten: a1 ist dunkel. Zahlen in der a-Linie, Buchstaben in der 1. Reihe */
  .wrap :global(.orientation-white coords.ranks coord:nth-child(odd)),
  .wrap :global(.orientation-white coords.files coord:nth-child(odd)),
  .wrap :global(.orientation-black coords.ranks coord:nth-child(even)),
  .wrap :global(.orientation-black coords.files coord:nth-child(even)) {
    color: var(--sq-light);
  }
  .wrap :global(.orientation-white coords.ranks coord:nth-child(even)),
  .wrap :global(.orientation-white coords.files coord:nth-child(even)),
  .wrap :global(.orientation-black coords.ranks coord:nth-child(odd)),
  .wrap :global(.orientation-black coords.files coord:nth-child(odd)) {
    color: var(--sq-dark);
  }

  /* ---------- markierte Felder: ganzes Feld halbtransparent eingefärbt, ohne Rahmen, unter den Figuren ---------- */
  .board :global(square[class*='mark-']) {
    background: color-mix(in srgb, var(--mark) 55%, transparent);
  }
  .board :global(square.mark-orange) {
    --mark: #ffa600;
  }
  .board :global(square.mark-green) {
    --mark: #7fcf3a;
  }
  .board :global(square.mark-red) {
    --mark: #f2545b;
  }
  .board :global(square.mark-blue) {
    --mark: #3fa9f5;
  }
  .board :global(square.faint) {
    background: color-mix(in srgb, var(--mark) 28%, transparent);
  }

  /* ---------- letzter Zug, Auswahl, mögliche Züge ---------- */
  .board :global(cg-board square.last-move) {
    background-color: rgb(255 236 80 / 0.42);
  }
  .board :global(cg-board square.selected) {
    background-color: rgb(255 236 80 / 0.6);
  }
  /* Zielfelder als dezente dunkle Punkte, Schlagfelder als Ring (statt grüner Punkte, die auf Grün verschwinden) */
  .board :global(cg-board square.move-dest),
  .board :global(cg-board square.premove-dest) {
    background: radial-gradient(rgb(20 30 25 / 0.24) 17%, transparent 18%);
  }
  .board :global(cg-board square.move-dest.oc),
  .board :global(cg-board square.premove-dest.oc) {
    background: radial-gradient(transparent 76%, rgb(20 30 25 / 0.24) 77%);
  }
  .board :global(cg-board square.move-dest:hover) {
    background: rgb(255 236 80 / 0.42);
  }
  .board :global(cg-board square.current-premove) {
    background-color: rgb(63 169 245 / 0.4);
  }

  /* ---------- Pfeile und Symbole ---------- */
  .shapes {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    overflow: visible;
    z-index: 3; /* über den Figuren, unter einer gerade gezogenen Figur */
  }
  .arrow {
    animation: arrow-in 0.16s ease-out;
  }
  @keyframes arrow-in {
    from {
      opacity: 0;
    }
  }
  .badge {
    transform-box: fill-box;
    transform-origin: center;
    animation: badge-in 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  @keyframes badge-in {
    from {
      transform: scale(0.4);
      opacity: 0;
    }
  }
  .badge > circle {
    stroke: #fff;
    stroke-width: 0.035;
  }
  .badge path {
    fill: none;
    stroke: #fff;
    stroke-width: 0.048;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .badge .dot {
    fill: #fff;
    stroke: none;
  }
  .badge.good > circle {
    fill: #5fb54a;
  }
  .badge.bad > circle {
    fill: #ef4444;
  }
  .badge.book > circle {
    fill: #6b7a72;
  }
  .badge.alt > circle {
    fill: #f2b21b;
  }
  @media (prefers-reduced-motion: reduce) {
    .arrow,
    .badge {
      animation: none;
    }
  }
</style>
