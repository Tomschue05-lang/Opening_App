<script lang="ts">
  // Elo-Regler (Vorbild: Regler für den Denkaufwand in Claude): Linie mit Stufenpunkten, darüber groß die Zahl.
  // Per Tastatur (← → Pos1 Ende), Klick oder Ziehen bedienbar; role="slider".
  let {
    value = $bindable(1500),
    min = 1100,
    max = 2000,
    step = 100,
    label = 'Elo des Gegners',
    onchange,
  }: { value: number; min?: number; max?: number; step?: number; label?: string; onchange?: (v: number) => void } = $props();

  const stops = $derived(Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step));
  const pct = $derived(((value - min) / (max - min)) * 100);
  let track: HTMLDivElement;
  let dragging = $state(false);

  function set(v: number) {
    const c = Math.min(max, Math.max(min, Math.round(v / step) * step));
    if (c !== value) {
      value = c;
      onchange?.(c);
    }
  }
  function fromPointer(e: PointerEvent) {
    const r = track.getBoundingClientRect();
    set(min + ((e.clientX - r.left) / r.width) * (max - min));
  }
  function onkeydown(e: KeyboardEvent) {
    const k: Record<string, number> = { ArrowRight: value + step, ArrowUp: value + step, ArrowLeft: value - step, ArrowDown: value - step, Home: min, End: max, PageUp: value + 3 * step, PageDown: value - 3 * step };
    if (!(e.key in k)) return;
    e.preventDefault();
    e.stopPropagation();
    set(k[e.key]);
  }
  const text = $derived(value <= min + step ? `${value}, Einsteiger` : value >= max - step ? `${value}, stark` : `${value}`);
</script>

<div class="elo">
  <div class="big" aria-hidden="true">{#key value}<span>{value}</span>{/key}</div>
  <div
    class="rail"
    bind:this={track}
    role="slider"
    tabindex="0"
    aria-label={label}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={value}
    aria-valuetext={text}
    {onkeydown}
    onpointerdown={(e) => {
      dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      fromPointer(e);
    }}
    onpointermove={(e) => dragging && fromPointer(e)}
    onpointerup={() => (dragging = false)}
    onpointercancel={() => (dragging = false)}
  >
    <span class="line"></span>
    <span class="fill" style:width="{pct}%"></span>
    {#each stops as s, i}
      <span class="dot" class:on={s <= value} style:left="{(i / (stops.length - 1)) * 100}%"></span>
    {/each}
    <span class="knob" class:drag={dragging} style:left="{pct}%"></span>
  </div>
  <div class="ends"><span>Einsteiger</span><span>Stark</span></div>
</div>

<style>
  .elo {
    width: min(100%, 30rem);
  }
  .big {
    font: 700 clamp(2.5rem, 4vw, 3.25rem) / 1 var(--font-head);
    font-variant-numeric: tabular-nums;
    margin-bottom: 1rem;
    height: 3.25rem;
    overflow: hidden;
  }
  .big span {
    display: inline-block;
    animation: elo-in 0.35s var(--spring);
  }
  @keyframes elo-in {
    from {
      transform: translateY(0.6rem) scale(0.9);
      opacity: 0;
    }
  }
  .rail {
    position: relative;
    height: 2.25rem;
    margin: 0 0.75rem;
    cursor: pointer;
    touch-action: none;
    border-radius: var(--r-sm);
  }
  .rail:focus-visible {
    outline: 3px solid var(--plan);
    outline-offset: 0.375rem;
  }
  .line,
  .fill {
    position: absolute;
    top: 50%;
    height: 0.25rem;
    margin-top: -0.125rem;
    border-radius: var(--r-pill);
    left: 0;
  }
  .line {
    right: 0;
    background: var(--line);
  }
  .fill {
    background: var(--acc);
    transition: width 0.25s var(--spring);
  }
  .dot {
    position: absolute;
    top: 50%;
    width: 0.5rem;
    height: 0.5rem;
    margin: -0.25rem 0 0 -0.25rem;
    border-radius: 50%;
    background: var(--bg);
    box-shadow: var(--ring-line-in2);
  }
  .dot.on {
    background: var(--acc);
    box-shadow: none;
  }
  .knob {
    position: absolute;
    top: 50%;
    width: 1.5rem;
    height: 1.5rem;
    margin: -0.75rem 0 0 -0.75rem;
    border-radius: 50%;
    background: var(--bg);
    border: 2px solid var(--acc);
    box-shadow: var(--shadow-sm);
    transition:
      left 0.25s var(--spring),
      scale 0.2s var(--spring);
  }
  .knob.drag {
    scale: 1.15;
  }
  .ends {
    display: flex;
    justify-content: space-between;
    margin-top: 0.25rem;
    color: var(--mute);
    font-size: var(--fs-md);
  }
  @media (prefers-reduced-motion: reduce) {
    .big span {
      animation: none;
    }
    .knob,
    .fill {
      transition: none;
    }
  }
</style>
