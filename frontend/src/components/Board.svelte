<script lang="ts">
  // Schachbrett auf Basis von chessground (dem Brett von Lichess, GPLv3).
  // Pfeile, Felder und Zug-Symbole zeichnet ein eigenes SVG darüber, im Stil von chess.com.
  // Rechtsklick (ziehen) zeichnet selbst Pfeile: ohne Taste orange, Shift grün, Strg rot, Alt blau.
  // Rechtsklick auf ein Feld färbt es ein, Linksklick löscht alles Selbstgezeichnete.
  import { onDestroy, onMount, untrack } from 'svelte';
  import { Chessground } from '@lichess-org/chessground';
  import type { Api } from '@lichess-org/chessground/api';
  import type { Color, Key, PieceNode } from '@lichess-org/chessground/types';
  import '@lichess-org/chessground/assets/chessground.base.css';
  import '../assets/pieces/staunty/staunty.css';
  import PromotionPicker from './PromotionPicker.svelte';
  import { promotionColor, type PromotionPiece } from '../lib/promotion';
  import { COLORS, arrowPoints, squareCenter, type Badge, type Shape, type ShapeColor } from '../lib/shapes';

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
    /** Vorausziehen erlaubt. Bei false verfällt ein wartender Vorauszug, aber nur, wenn `movable` eine feste Farbe ist. */
    premove?: boolean;
    /** `promotion` kommt nur mit `choosePromotion` und ist dann die gewählte Figur. */
    onmove: (from: Key, to: Key, promotion?: PromotionPiece) => void;
    /** Bei Umwandlung erst die Figur wählen lassen (Gegen Maia, Puzzles, Analyse). Aus: Seite entscheidet selbst. */
    choosePromotion?: boolean;
    /** Selbst gezeichnete Pfeile (Rechtsklick). Bindbar, damit die Seite sie lesen und umfärben kann (Plan-Quiz). */
    drawn?: Shape[];
    // ---------- Zeichen der Lernseite ----------
    /** Feld der eigenen Figur, die ziehen soll: Rahmen. */
    figure?: string;
    /** Feld, auf das sie ziehen soll: ganzes Feld gefärbt. */
    target?: string;
    /** Felder in Gefahr: rote Ecken. */
    danger?: string[];
    /** Falsch angeklickte Felder: ganzes Feld rot. */
    wrong?: string[];
    /** Den Zug figure → target einmal hin und zurück vormachen. */
    demo?: boolean;
    /** Gesetzt = eine Frage ist offen: Jeder Klick meldet nur das Feld, ziehen kann niemand. */
    onsquare?: (sq: string) => void;
  }

  let {
    fen,
    orientation,
    turnColor,
    movable,
    dests,
    lastMove,
    check = false,
    shapes = [],
    badge,
    version = 0,
    premove = false,
    onmove,
    choosePromotion = false,
    drawn = $bindable([]),
    figure,
    target,
    danger = [],
    wrong = [],
    demo = false,
    onsquare,
  }: Props = $props();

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
      movable: { free: false, showDests: true, events: { after: (o, d) => handleMove(o, d) } },
      premovable: { enabled: true },
      // keine halbtransparente Geisterfigur am Ursprungsfeld: das Feld bleibt leer, die Figur folgt dem Cursor
      draggable: { showGhost: false },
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

  // Offene Umwandlung: der Bauer steht schon auf dem Zielfeld, der Zug wird erst nach der Wahl gemeldet
  let pending = $state<{ from: Key; to: Key; color: 'w' | 'b'; fen: string } | null>(null);

  function handleMove(from: Key, to: Key) {
    const color = choosePromotion ? promotionColor(fen, from, to) : null;
    if (color) pending = { from, to, color, fen };
    else onmove(from, to);
  }
  function pick(piece: PromotionPiece) {
    const p = pending;
    pending = null;
    if (p) onmove(p.from, p.to, piece);
  }
  function cancelPick() {
    pending = null;
    sync(); // Bauer zurück aufs Ausgangsfeld
  }
  // Nur eine andere Stellung von außen (z. B. anderer Zug in der Zugliste) bricht eine offene Wahl ab.
  // Neue Pfeile, Bewertungen oder Zugziele (laufende Analyse) lassen sie offen.
  $effect(() => {
    const f = fen;
    if (untrack(() => pending)?.fen !== f && untrack(() => pending)) pending = null;
  });

  const asking = $derived(!!onsquare);

  $effect(() => {
    void version;
    sync();
  });

  function sync() {
    // Während der Wahl steht der Bauer auf dem Zielfeld: kein Neusetzen, sonst springt er zurück
    if (!cg || untrack(() => pending)) return;
    cg.set({
      fen,
      orientation,
      turnColor,
      lastMove,
      check: check ? turnColor : false,
      movable: {
        color: asking ? undefined : movable,
        dests: movable === 'both' || movable === turnColor ? dests : new Map(),
      },
      premovable: { enabled: premove },
    });
    // Mit der Frage enden auch Auswahl, gezogene Figur und Vorauszug
    if (asking) cg.cancelMove();
    else if (premove && movable === turnColor) cg.playPremove();
    // Ohne feste eigene Farbe (Rückblick und Analyse im Training) wartet der Vorauszug wie bisher weiter
    else if (!premove && (movable === 'white' || movable === 'black')) cg.cancelPremove();
  }

  // ---------- Zug vormachen ----------
  // Als Text, damit nur ein echter Wechsel neu startet und nicht jede neue Anzeige der Seite
  const demoMove = $derived(demo && figure && target ? `${figure} ${target} ${fen}` : '');
  let stopDemo = () => {};
  $effect(() => {
    if (!demoMove || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const [from, to] = demoMove.split(' ');
    let run: Animation | undefined;
    // Erst nach der Zuganimation: Vorher kann chessground die Figuren-Elemente noch tauschen
    const wait = setTimeout(() => {
      const piece = [...el.querySelectorAll<PieceNode>('piece:not(.dragging)')].find((p) => p.cgKey === from);
      const [x0, y0] = squareCenter(from, orientation);
      const [x1, y1] = squareCenter(to, orientation);
      const there = `${(x1 - x0) * 100}% ${(y1 - y0) * 100}%`;
      // `translate` statt `transform`: Das gehört chessground
      run = piece?.animate(
        { translate: ['0% 0%', there, there, '0% 0%'], offset: [0, 0.4, 0.62, 1], easing: 'ease-in-out', zIndex: [8, 8] },
        1300,
      );
    }, 200);
    stopDemo = () => {
      clearTimeout(wait);
      run?.cancel();
    };
    return stopDemo;
  });

  // ---------- Frage: Klick aufs Feld ----------
  let hover = $state<string | null>(null);
  let pressed: string | null = null;

  // Zeiger-Ereignisse statt click: chessground unterdrückt den click beim Tippen auf Figuren. Gemeldet wird nur, wer auf
  // demselben Feld drückt und loslässt; wer beim Öffnen der Frage noch zieht, antwortet damit nicht.
  function onpointerdown(e: PointerEvent) {
    if (e.button === 0) stopDemo();
    pressed = asking && e.button === 0 ? squareAt(e) : null;
  }
  function onpointerup(e: PointerEvent) {
    const sq = pressed;
    pressed = null;
    if (sq && sq === squareAt(e)) onsquare?.(sq);
  }
  function onpointermove(e: PointerEvent) {
    hover = asking && e.pointerType !== 'touch' ? squareAt(e) : null;
  }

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

  // ---------- Geometrie (Einheit: ein Feld, Brett 0..8; Formen berechnet lib/shapes.ts) ----------
  function pos(sq: string): [number, number] {
    const [x, y] = squareCenter(sq, orientation);
    return [x - 0.5, y - 0.5];
  }
  const fid = `cg-shadow-${Math.random().toString(36).slice(2, 8)}`; // eindeutige Filter-ID (nur für die Symbole)

  const all = $derived<Shape[]>([...shapes, ...drawn, ...(drawing && drawing.dest !== drawing.orig ? [drawing] : [])]);
  const squares = $derived(all.filter((s) => !s.dest));
  const arrows = $derived(all.filter((s) => s.dest && s.dest !== s.orig));
  // Felder färbt chessground ein, damit sie wie bei chess.com unter den Figuren liegen
  $effect(() => {
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- lokal, geht nur an chessground (kein Zustand)
    const m = new Map<Key, string>();
    for (const s of squares) m.set(s.orig as Key, `mark-${s.color}${s.faint ? ' faint' : ''}`);
    const cue = (sq: string | null | undefined, name: string) => {
      if (sq) m.set(sq as Key, `${m.get(sq as Key) ?? ''} cue-${name}`.trim());
    };
    cue(figure, 'figure');
    cue(target, 'target');
    for (const sq of danger) cue(sq, 'danger');
    for (const sq of wrong) cue(sq, 'wrong');
    cue(asking ? hover : null, 'hover');
    cg?.set({ highlight: { custom: m } });
  });
  const badgeAt = $derived(badge ? pos(badge.square) : null);
</script>

<svelte:window onmousemove={onwindowmove} onmouseup={onwindowup} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class={['wrap', { asking }]}
  bind:this={wrap}
  onmousedowncapture={onmousedown}
  oncontextmenu={(e) => e.preventDefault()}
  {onpointerdown}
  {onpointerup}
  {onpointermove}
  onpointerleave={() => (hover = null)}
>
  <div class="board" bind:this={el}></div>
  <svg class="shapes" viewBox="0 0 8 8" aria-hidden="true">
    <defs>
      <!-- weicher Schatten nur für die Zug-Symbole -->
      <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0.025" stdDeviation="0.03" style:flood-color="var(--e-color)" flood-opacity="0.35" />
      </filter>
    </defs>
    {#each arrows as s (`${s.orig}${s.dest}${s.color}${s.faint ? 'f' : ''}${orientation}`)}
      <!-- ein einziges geschlossenes Polygon je Pfeil: keine Nähte bei Transparenz, kein Schatten, keine Kontur -->
      <polygon
        class="arrow"
        points={arrowPoints(s.orig, s.dest!, orientation)}
        style:fill={COLORS[s.color]}
        style:opacity={s.faint ? 0.45 : 0.8}
      />
    {/each}
    {#if badge && badgeAt}
      {#key `${badge.square}${badge.kind}`}
        <g transform="translate({badgeAt[0] + 0.84} {badgeAt[1] + 0.16})" filter="url(#{fid})">
          <g class="badge {badge.kind}">
            <circle r="0.19" />
            {#if badge.kind === 'good'}
              <path d="M-0.085 0.004 L-0.022 0.066 L0.092 -0.058" />
            {:else if badge.kind === 'book'}
              <path
                d="M0 -0.07 L0 0.08 M0 -0.07 C-0.04 -0.09 -0.08 -0.09 -0.1 -0.08 L-0.1 0.06 C-0.08 0.05 -0.04 0.05 0 0.08 C0.04 0.05 0.08 0.05 0.1 0.06 L0.1 -0.08 C0.08 -0.09 0.04 -0.09 0 -0.07"
              />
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
  {#if pending}
    <PromotionPicker to={pending.to} color={pending.color} {orientation} onpick={pick} oncancel={cancelPick} />
  {/if}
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
  /* chessground rundet die Brettgröße auf Vielfache von 8 Geräte-Pixeln ab; dann wäre das Brett kleiner als der Rahmen
     und Pfeile, Symbole und die Evaluationsleiste säßen nicht bündig. Das Brett füllt deshalb immer den ganzen Rahmen. */
  .board :global(cg-container) {
    width: 100% !important;
    height: 100% !important;
  }
  /* Brettfarben aus den Tokens (--board-light / --board-dark), keine Lücken zwischen den Feldern */
  .board :global(cg-board) {
    background: repeating-conic-gradient(var(--board-dark) 0 25%, var(--board-light) 0 50%) 0 0 / 25% 25%;
  }

  /* ---------- Koordinaten wie bei chess.com: Zahlen oben links in der linken Spalte, Buchstaben unten rechts
     in der unteren Reihe, klein und fett, in der Gegenfarbe des Feldes. Alle Maße wachsen mit dem Brett (cqi);
     der Abstand zur Feldkante beträgt ca. 5 % der Feldbreite (12,5cqi). ---------- */
  .board :global(coords) {
    font-family: var(--font);
    font-size: max(0.625rem, 2.2cqi);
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
    padding: 0.7cqi 0 0 0.7cqi;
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
    padding: 0 0.7cqi 0.7cqi 0;
  }
  /* Weiß unten: a1 ist dunkel. Zahlen in der a-Linie, Buchstaben in der 1. Reihe */
  .wrap :global(.orientation-white coords.ranks coord:nth-child(odd)),
  .wrap :global(.orientation-white coords.files coord:nth-child(odd)),
  .wrap :global(.orientation-black coords.ranks coord:nth-child(even)),
  .wrap :global(.orientation-black coords.files coord:nth-child(even)) {
    color: var(--board-light);
  }
  .wrap :global(.orientation-white coords.ranks coord:nth-child(even)),
  .wrap :global(.orientation-white coords.files coord:nth-child(even)),
  .wrap :global(.orientation-black coords.ranks coord:nth-child(odd)),
  .wrap :global(.orientation-black coords.files coord:nth-child(odd)) {
    color: var(--board-dark);
  }

  /* ---------- markierte Felder: ganzes Feld halbtransparent eingefärbt, ohne Rahmen, unter den Figuren ---------- */
  .board :global(square[class*='mark-']) {
    background: color-mix(in srgb, var(--mark) 55%, transparent);
  }
  .board :global(square.mark-orange) {
    --mark: var(--arrow-default);
  }
  .board :global(square.mark-green) {
    --mark: var(--arrow-good);
  }
  .board :global(square.mark-red) {
    --mark: var(--arrow-danger);
  }
  .board :global(square.mark-blue) {
    --mark: var(--arrow-alt);
  }
  .board :global(square.faint) {
    background: color-mix(in srgb, var(--mark) 28%, transparent);
  }

  /* ---------- letzter Zug, Auswahl, mögliche Züge ----------
     Jede Hervorhebung ist ein einzelnes Overlay (background-color). Punkte und Ringe liegen als background-image
     darüber, ohne die Farbe darunter zu ersetzen: so entstehen keine trüben Doppelflächen. */
  .board :global(cg-board square.last-move) {
    background-color: var(--hl-last);
  }
  .board :global(cg-board square.selected) {
    background-color: var(--hl-select);
  }
  /* Leeres Zielfeld: Punkt (Durchmesser ca. 30 % des Felds); Schlagfeld: hohler Ring am Feldrand */
  .board :global(cg-board square.move-dest),
  .board :global(cg-board square.premove-dest) {
    background-image: radial-gradient(circle closest-side, var(--dot-legal) 0 29%, transparent 32%);
  }
  .board :global(cg-board square.move-dest.oc),
  .board :global(cg-board square.premove-dest.oc) {
    background-image: radial-gradient(circle closest-side, transparent 0 80%, var(--dot-legal) 83% 98%, transparent 100%);
  }
  .board :global(cg-board square.move-dest:hover) {
    background-color: var(--hl-select);
  }
  .board :global(cg-board square.current-premove) {
    background-color: color-mix(in srgb, var(--arrow-alt) 40%, transparent);
  }
  .board :global(cg-board square.check) {
    background-image: radial-gradient(
      circle closest-side,
      var(--arrow-danger) 0,
      color-mix(in srgb, var(--arrow-danger) 70%, transparent) 30%,
      transparent 95%
    );
  }

  /* ---------- Zeichen der Lernseite: Rahmen = diese Figur zieht, volles Feld = dorthin, rote Ecken = in Gefahr ---------- */
  .board :global(cg-board square.cue-figure) {
    box-shadow: inset 0 0 0 0.9cqi var(--arrow-default);
  }
  .board :global(cg-board square.cue-target) {
    background-color: color-mix(in srgb, var(--arrow-default) 80%, transparent);
  }
  .board :global(cg-board square.cue-wrong) {
    background-color: color-mix(in srgb, var(--arrow-danger) 80%, transparent);
  }
  .board :global(cg-board square.cue-danger)::before {
    content: '';
    position: absolute;
    inset: 0;
    --c: linear-gradient(var(--badge-bad) 0 0);
    --l: 34% 0.9cqi;
    --h: 0.9cqi 34%;
    background:
      var(--c) 0 0 / var(--l),
      var(--c) 0 0 / var(--h),
      var(--c) 100% 0 / var(--l),
      var(--c) 100% 0 / var(--h),
      var(--c) 0 100% / var(--l),
      var(--c) 0 100% / var(--h),
      var(--c) 100% 100% / var(--l),
      var(--c) 100% 100% / var(--h);
    background-repeat: no-repeat;
  }

  /* ---------- offene Frage: Rahmen ums Brett, Fadenkreuz, Feld unter der Maus umrandet ---------- */
  .asking::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 3; /* über den Figuren */
    pointer-events: none;
    /* outline zählt nicht zur Größe: Nichts verschiebt sich, nichts läuft über */
    outline: 0.375rem solid var(--acc);
    animation: arrow-in var(--dur-2) var(--ease-out);
  }
  .wrap.asking :global(cg-board) {
    cursor: crosshair;
  }
  .board :global(cg-board square.cue-hover) {
    /* zweite Linie in der Seitenfarbe: Das Grün von „Dunkel“ hebt sich allein kaum vom dunklen Feld ab */
    box-shadow:
      inset 0 0 0 0.9cqi var(--acc),
      inset 0 0 0 1.3cqi var(--bg);
  }
  /* Schmal füllt das Brett die Breite: Rahmen nach innen, sonst fehlen seine Seiten */
  @media (max-width: 1023px) {
    .asking::after {
      outline-offset: -0.375rem;
    }
    /* Koordinaten rücken mit, sonst schneidet der Rahmen sie an */
    .wrap.asking :global(coords.ranks) {
      translate: 0.375rem 0.375rem;
    }
    .wrap.asking :global(coords.files) {
      translate: -0.375rem -0.375rem;
    }
  }

  /* ---------- Figuren beim Ziehen: folgen dem Cursor mit kleinem Schatten, keine Geisterfigur ---------- */
  .board :global(.cg-wrap piece.ghost) {
    display: none;
  }
  .board :global(cg-board piece.dragging) {
    will-change: transform;
    filter: drop-shadow(var(--e-drag));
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
    animation: arrow-in var(--dur-1) var(--ease-out);
  }
  @keyframes arrow-in {
    from {
      opacity: 0;
    }
  }
  .badge {
    transform-box: fill-box;
    transform-origin: center;
    animation: badge-in var(--dur-2) var(--spring);
  }
  @keyframes badge-in {
    from {
      transform: scale(0.4);
      opacity: 0;
    }
  }
  .badge > circle {
    stroke: var(--badge-ink);
    stroke-width: 0.035;
  }
  .badge path {
    fill: none;
    stroke: var(--badge-ink);
    stroke-width: 0.048;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .badge .dot {
    fill: var(--badge-ink);
    stroke: none;
  }
  .badge.good > circle {
    fill: var(--badge-good);
  }
  .badge.bad > circle {
    fill: var(--badge-bad);
  }
  .badge.book > circle {
    fill: var(--badge-book);
  }
  .badge.alt > circle {
    fill: var(--badge-alt);
  }
  @media (prefers-reduced-motion: reduce) {
    .arrow,
    .badge,
    .asking::after {
      animation: none;
    }
  }
</style>
