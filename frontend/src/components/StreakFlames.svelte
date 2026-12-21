<script lang="ts">
  // Streak-Flammen oben rechts: rot = Tage in Folge geübt, blau (kleiner) = Linien in Folge fehlerfrei.
  import { untrack } from 'svelte';
  import { streak } from '../lib/streak.svelte';

  const s = $derived(streak.s);
  const daysLabel = $derived(`${s.days} ${s.days === 1 ? 'Tag' : 'Tage'} in Folge geübt (Rekord ${s.daysBest})`);
  const linesLabel = $derived(`${s.lines} ${s.lines === 1 ? 'Linie' : 'Linien'} in Folge fehlerfrei (Rekord ${s.linesBest})`);

  // Animation nur bei Änderungen, nicht beim ersten Zeichnen: Zähler als Schlüssel für {#key}
  let popDays = $state(0);
  let popLines = $state(0);
  let dropLines = $state(0);
  let prev = untrack(() => ({ days: s.days, lines: s.lines }));
  $effect(() => {
    const { days, lines } = s;
    if (days > prev.days) popDays++;
    if (lines > prev.lines) popLines++;
    else if (lines === 0 && prev.lines > 0) dropLines++;
    prev = { days, lines };
  });

  const FLAME =
    'M12 2.2c.5 3.3 2.7 5 4.5 7 1.6 1.8 2.8 3.8 2.8 6.3A7.3 7.3 0 0 1 12 22.8a7.3 7.3 0 0 1-7.3-7.3c0-2.7 1.4-4.8 3-6.3.3 1.9 1.2 3.2 2.5 3.7-.5-4 .6-7.8 1.8-10.7Z';
  const CORE = 'M12 13.2c1.7 1.6 2.8 3 2.8 4.8a2.8 2.8 0 0 1-5.6 0c0-1.8 1.1-3.2 2.8-4.8Z';
</script>

<div class="streak">
  <span class="item red" role="img" aria-label={daysLabel} title={daysLabel}>
    {#key popDays}
      <svg class="flame" class:flicker={popDays > 0} viewBox="0 0 24 24" aria-hidden="true">
        <path d={FLAME} /><path class="core" d={CORE} />
      </svg>
      <span class="n" class:pop={popDays > 0} aria-hidden="true">{s.days}</span>
    {/key}
  </span>
  <span class="item blue" class:off={s.lines === 0} role="img" aria-label={linesLabel} title={linesLabel}>
    {#key `${popLines}/${dropLines}`}
      <svg
        class="flame"
        class:flicker={popLines > 0 && s.lines > 0}
        class:shake={dropLines > 0 && s.lines === 0}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d={FLAME} /><path class="core" d={CORE} />
      </svg>
      <span class="n" class:pop={popLines > 0 && s.lines > 0} aria-hidden="true">{s.lines}</span>
    {/key}
  </span>
</div>

<style>
  .streak {
    display: flex;
    align-items: center;
    gap: var(--s-3);
    margin-right: var(--s-3h);
    user-select: none;
  }
  .item {
    display: inline-flex;
    align-items: center;
    gap: var(--s-1);
    cursor: default;
  }
  .flame {
    width: 1.375rem;
    height: 1.375rem;
    transform-origin: 50% 90%;
  }
  .flame path {
    fill: var(--c);
  }
  .flame .core {
    fill: color-mix(in srgb, var(--c) 35%, var(--flame-core));
  }
  .red {
    --c: var(--flame);
  }
  .blue {
    --c: var(--flame-blue);
  }
  .blue .flame {
    width: 1rem;
    height: 1rem;
  }
  .n {
    font-family: var(--font-head);
    font-weight: 700;
    font-size: var(--t-l);
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--ink);
    display: inline-block;
  }
  .blue .n {
    font-size: var(--t-s);
  }
  /* Serie 0: Flamme ruhig, nur Umriss */
  .off .flame path {
    fill: none;
    stroke: var(--mute);
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  .off .flame .core {
    display: none;
  }
  .off .n {
    color: var(--mute);
  }

  .pop {
    animation: pop var(--dur-4) var(--spring);
  }
  .flicker {
    animation: flicker var(--dur-4) var(--ease-out);
  }
  .shake {
    animation: shake var(--dur-4) var(--ease-out);
  }
  @keyframes pop {
    0% {
      transform: scale(0.6) translateY(0.25rem);
      opacity: 0.3;
    }
    100% {
      transform: none;
      opacity: 1;
    }
  }
  @keyframes flicker {
    0% {
      transform: scale(1);
    }
    25% {
      transform: scale(1.25, 1.35) rotate(-6deg);
    }
    50% {
      transform: scale(0.95, 1.1) rotate(5deg);
    }
    75% {
      transform: scale(1.06) rotate(-2deg);
    }
    100% {
      transform: none;
    }
  }
  @keyframes shake {
    20% {
      transform: translateX(-0.125rem) rotate(-8deg);
    }
    45% {
      transform: translateX(0.125rem) rotate(6deg);
    }
    70% {
      transform: translateX(-0.0625rem) rotate(-3deg);
    }
    100% {
      transform: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pop,
    .flicker,
    .shake {
      animation: none;
    }
  }
</style>
