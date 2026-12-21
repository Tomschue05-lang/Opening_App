<script lang="ts">
  // Aufklapp-Menü links neben dem Brett: Titel der Variation, darunter kompakt Kernidee, Pläne und Fortsetzung.
  // Ideen mit [%cal …]/[%csl …] zeigen ihre Pfeile auf dem Brett (beim Darüberfahren, Klick hält sie fest).
  import type { Snippet } from 'svelte';
  import type { Side, Summary } from '../lib/api';
  import { concise, parseNotes, type Shape } from '../lib/shapes';

  interface Props {
    title: string;
    intro?: string;
    summary?: Summary;
    side: Side;
    open: boolean;
    /** Pfeile der Ideen beziehen sich auf die Endstellung: erst nach der Linie zeigen. */
    arrows: boolean;
    onshow: (shapes: Shape[] | null) => void;
    /** Zeile(n) direkt unter dem Titel (Seite, Fortschrittspunkte) */
    sub?: Snippet;
    /** Plan-Quiz offen: Pläne und Fortsetzung verraten die Lösung und bleiben verborgen. */
    hidePlans?: boolean;
  }
  let { title, intro = '', summary, open = $bindable(), arrows, onshow, sub, hidePlans = false }: Props = $props();

  const sum = $derived(hidePlans ? undefined : summary);
  const core = $derived(concise(parseNotes(sum?.why || intro).text).lead);
  const mine = $derived((sum?.my_ideas ?? []).map(parseNotes));
  const theirs = $derived((sum?.opponent_ideas ?? []).map(parseNotes));
  const cont = $derived(concise(parseNotes(sum?.continuation ?? '').text).lead);

  let pinned = $state<string | null>(null);
  let hover = $state<string | null>(null);
  const all = $derived(
    new Map<string, Shape[]>([...mine.map((x, i) => [`m${i}`, x.shapes] as const), ...theirs.map((x, i) => [`o${i}`, x.shapes] as const)]),
  );
  $effect(() => {
    const key = hover ?? pinned;
    onshow(key && all.get(key)?.length ? all.get(key)! : null);
  });
  // Zuklappen räumt die Pfeile weg
  $effect(() => {
    if (!open || !arrows) {
      pinned = null;
      hover = null;
    }
  });
</script>

<div class="concept">
  <h2 class="head">
    <button class="plain toggle" aria-expanded={open} aria-controls="concept-body" onclick={() => (open = !open)}>
      <span class="chev" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M6 4l4 4-4 4" /></svg></span>
      <span class="t">{title}</span>
    </button>
  </h2>

  {@render sub?.()}

  {#if open}
    <div class="body" id="concept-body">
      {#if core}<p class="core">{core}</p>{/if}

      {#snippet ideas(list: { text: string; shapes: Shape[] }[], prefix: string, label: string, cls: string)}
        {#if list.length}
          <div class="grp {cls}">
            <span class="lbl">{label}</span>
            <ul>
              {#each list as idea, i (i)}
                {@const key = `${prefix}${i}`}
                <li>
                  {#if idea.shapes.length && arrows}
                    <button
                      class="plain idea"
                      class:on={pinned === key}
                      aria-pressed={pinned === key}
                      onmouseenter={() => (hover = key)}
                      onmouseleave={() => (hover = null)}
                      onfocus={() => (hover = key)}
                      onblur={() => (hover = null)}
                      onclick={() => (pinned = pinned === key ? null : key)}
                    >
                      <svg class="arr" viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h17M14 1.5 22 6l-8 4.5z" /></svg>
                      <span>{idea.text}</span>
                    </button>
                  {:else}
                    <span class="idea plain">
                      {#if arrows}<svg class="arr" viewBox="0 0 24 12" aria-hidden="true">
                          <path d="M1 6h17M14 1.5 22 6l-8 4.5z" />
                        </svg>{:else}<i class="dot" aria-hidden="true"></i>{/if}
                      <span>{idea.text}</span>
                    </span>
                  {/if}
                </li>
              {/each}
            </ul>
          </div>
        {/if}
      {/snippet}

      {@render ideas(mine, 'm', 'Deine Pläne', 'me')}
      {@render ideas(theirs, 'o', 'Gegner', 'op')}

      {#if cont}
        <div class="grp">
          <span class="lbl">So geht es weiter</span>
          <p class="cont">{cont}</p>
        </div>
      {/if}
      {#if !core && !mine.length && !theirs.length && !cont}
        <p class="core mute">Für diese Variation ist noch nichts gepflegt.</p>
      {/if}
    </div>
  {/if}
</div>

<style>
  .head {
    margin: 0;
    font-size: var(--t-xl);
    line-height: 1.2;
    text-wrap: balance;
  }
  .toggle {
    display: grid;
    grid-template-columns: 1.5rem minmax(0, 1fr);
    gap: var(--s-2);
    align-items: start;
    width: 100%;
    cursor: pointer;
    font: inherit;
    border-radius: var(--r-s);
  }
  .toggle:focus-visible {
    outline: var(--focus-w) solid var(--focus);
    outline-offset: 0.1875rem;
  }
  /* der Pfeil als eigenes Feld links neben dem Titel */
  .chev {
    display: grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    margin-top: 0;
    border-radius: var(--r-s);
  }
  .toggle:hover .chev {
    background: color-mix(in srgb, var(--ink) 8%, transparent);
  }
  .chev svg {
    width: 0.875rem;
    height: 0.875rem;
    fill: none;
    stroke: var(--acc);
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: transform var(--dur-1) var(--ease-out);
  }
  .toggle[aria-expanded='true'] .chev svg {
    transform: rotate(90deg);
  }
  /* Inhalt bündig mit dem Titeltext, nicht mit dem Pfeil */
  .body {
    margin: var(--s-3) 0 0;
    display: grid;
    gap: var(--s-3);
    font-size: var(--t-s);
    animation: drop var(--dur-2) var(--ease-out);
  }
  .core {
    margin: 0;
    font: 500 var(--t-m)/1.4 var(--font-head);
    text-wrap: pretty;
  }
  .mute {
    color: var(--mute);
    font-weight: 400;
  }
  .lbl {
    display: block;
    font-size: var(--t-s);
    font-weight: 600;
    color: var(--mute);
    margin-bottom: var(--s-1);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--s-0);
  }
  .idea {
    display: flex;
    align-items: center;
    gap: var(--s-2h);
    width: 100%;
    padding: var(--s-1h) var(--s-2h);
    margin-left: -0.625rem;
    width: calc(100% + 1.25rem);
    border-radius: var(--r-s);
    line-height: 1.35;
    text-wrap: pretty;
    cursor: pointer;
  }
  .idea.plain {
    cursor: default;
  }
  button.idea:hover,
  button.idea:focus-visible,
  button.idea.on {
    background: color-mix(in srgb, var(--ink) 7%, transparent);
  }
  button.idea:focus-visible {
    outline: var(--focus-w) solid var(--focus);
  }
  button.idea.on {
    box-shadow: var(--bar-acc);
  }
  /* Pfeil-Legende: kleiner Pfeil in der Farbe des Brettpfeils statt Bullet */
  .arr {
    flex: none;
    width: 1.5rem;
    height: 0.75rem;
    fill: currentColor;
    stroke: currentColor;
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .me .arr {
    color: var(--arrow-good);
  }
  .op .arr {
    color: var(--arrow-danger);
  }
  /* ruhiger Stichpunkt während der Linie, die Pfeile kommen erst am Ende */
  .dot {
    flex: none;
    width: 0.375rem;
    height: 0.375rem;
    margin: 0 0.5625rem;
    border-radius: 50%;
    background: currentColor;
  }
  .me .dot {
    color: var(--arrow-good);
  }
  .op .dot {
    color: var(--arrow-danger);
  }
  .cont {
    margin: 0;
  }
  @keyframes drop {
    from {
      opacity: 0;
      transform: translateY(-0.25rem);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .body {
      animation: none;
    }
    .chev svg {
      transition: none;
    }
  }
</style>
