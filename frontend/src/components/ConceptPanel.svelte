<script lang="ts">
  // Aufklapp-Menü links neben dem Brett: Titel der Variation, darunter kompakt Kernidee, Pläne und Fortsetzung.
  // Ideen mit [%cal …]/[%csl …] zeigen ihre Pfeile auf dem Brett (beim Darüberfahren, Klick hält sie fest).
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
  }
  let { title, intro = '', summary, side, open = $bindable(), arrows, onshow }: Props = $props();

  const core = $derived(concise(parseNotes(summary?.why || intro).text).lead);
  const mine = $derived((summary?.my_ideas ?? []).map(parseNotes));
  const theirs = $derived((summary?.opponent_ideas ?? []).map(parseNotes));
  const cont = $derived(concise(parseNotes(summary?.continuation ?? '').text).lead);
  const me = $derived(side === 'w' ? 'Weiß' : 'Schwarz');
  const opp = $derived(side === 'w' ? 'Schwarz' : 'Weiß');

  let pinned = $state<string | null>(null);
  let hover = $state<string | null>(null);
  const all = $derived(new Map<string, Shape[]>([...mine.map((x, i) => [`m${i}`, x.shapes] as const), ...theirs.map((x, i) => [`o${i}`, x.shapes] as const)]));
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
    <button class="toggle" aria-expanded={open} aria-controls="concept-body" onclick={() => (open = !open)}>
      <span class="chev" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M6 4l4 4-4 4" /></svg></span>
      <span class="t">{title}</span>
    </button>
  </h2>

  {#if open}
    <div class="body" id="concept-body">
      {#if core}<p class="core">{core}</p>{/if}
      {#if !arrows && [...mine, ...theirs].some((x) => x.shapes.length)}
        <p class="note">Nach der Linie zeigen die Pläne ihre Pfeile auf dem Brett.</p>
      {/if}

      {#snippet ideas(list: { text: string; shapes: Shape[] }[], prefix: string, label: string, cls: string)}
        {#if list.length}
          <div class="grp {cls}">
            <span class="lbl">{label}</span>
            <ul>
              {#each list as idea, i}
                {@const key = `${prefix}${i}`}
                <li>
                  {#if idea.shapes.length && arrows}
                    <button
                      class="idea"
                      class:on={pinned === key}
                      aria-pressed={pinned === key}
                      onmouseenter={() => (hover = key)}
                      onmouseleave={() => (hover = null)}
                      onfocus={() => (hover = key)}
                      onblur={() => (hover = null)}
                      onclick={() => (pinned = pinned === key ? null : key)}
                    >
                      <span>{idea.text}</span>
                      <svg class="arr" viewBox="0 0 16 16" aria-label="zeigt Pfeile auf dem Brett"><path d="M2 8h10M8 4l4 4-4 4" /></svg>
                    </button>
                  {:else}
                    <span class="idea plain">{idea.text}</span>
                  {/if}
                </li>
              {/each}
            </ul>
          </div>
        {/if}
      {/snippet}

      {@render ideas(mine, 'm', `Deine Pläne (${me})`, 'me')}
      {@render ideas(theirs, 'o', `Gegner (${opp})`, 'op')}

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
    font-size: clamp(1.25rem, 1.5vw, 1.625rem);
    line-height: 1.2;
  }
  .toggle {
    all: unset;
    box-sizing: border-box;
    display: grid;
    grid-template-columns: 1.75rem minmax(0, 1fr);
    gap: 0.625rem;
    align-items: start;
    width: 100%;
    cursor: pointer;
    font: inherit;
    border-radius: 0.5rem;
  }
  .toggle:focus-visible {
    outline: 3px solid var(--plan);
    outline-offset: 3px;
  }
  /* der Pfeil als eigenes Feld links neben dem Titel */
  .chev {
    display: grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    margin-top: 0.0625rem;
    border-radius: 0.5rem;
    background: var(--panel);
    border: 1px solid var(--line);
  }
  .toggle:hover .chev {
    border-color: var(--acc);
  }
  .chev svg {
    width: 0.875rem;
    height: 0.875rem;
    fill: none;
    stroke: var(--acc);
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: transform 0.18s ease;
  }
  .toggle[aria-expanded='true'] .chev svg {
    transform: rotate(90deg);
  }
  /* Inhalt bündig mit dem Titeltext, nicht mit dem Pfeil */
  .body {
    margin: 0.75rem 0 0 2.375rem;
    display: grid;
    gap: 0.875rem;
    font-size: 0.9375rem;
    animation: drop 0.18s ease-out;
  }
  .core {
    margin: 0;
    font-weight: 500;
  }
  .mute {
    color: var(--mute);
    font-weight: 400;
  }
  .note {
    margin: -0.375rem 0 0;
    font-size: 0.8125rem;
    color: var(--mute);
  }
  .lbl {
    display: block;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--mute);
    margin-bottom: 0.25rem;
  }
  .me .lbl {
    color: var(--plan);
  }
  .op .lbl {
    color: var(--threat);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.125rem;
  }
  .idea {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
    width: 100%;
    padding: 0.25rem 0.5rem;
    margin-left: -0.5rem;
    border-radius: 0.375rem;
    line-height: 1.4;
    cursor: pointer;
  }
  .idea.plain {
    cursor: default;
  }
  button.idea:hover,
  button.idea:focus-visible,
  button.idea.on {
    background: var(--panel);
  }
  button.idea:focus-visible {
    outline: 2px solid var(--plan);
  }
  button.idea.on {
    box-shadow: inset 3px 0 0 var(--acc);
  }
  .arr {
    flex: none;
    width: 0.875rem;
    height: 0.875rem;
    fill: none;
    stroke: var(--mute);
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .me .arr {
    stroke: var(--plan);
  }
  .op .arr {
    stroke: var(--threat);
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
