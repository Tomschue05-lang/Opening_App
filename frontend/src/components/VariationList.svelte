<script lang="ts">
  // Variationen eines Openings, links neben dem Brett: Der Name steht groß, die Züge klein darunter. Rechts am Zeichen für
  // den Lernstand dockt der Ast vom Brett an. Überfahren zeigt die Stellung, ein Klick startet.
  import type { Opening, Variation } from '../lib/api';
  import { de } from '../lib/chess';
  import { matches } from '../lib/motion';
  import { progress, starsOf, variationPath } from '../lib/progress.svelte';
  import { STATUS_LABEL, variationStatus } from '../lib/variation-status';
  import { variationTitle } from '../lib/variation-title';
  import SearchBar from './SearchBar.svelte';

  let {
    opening,
    variations,
    active,
    next,
    onactive,
    onleave,
    onscroll,
    onremove,
  }: {
    opening: Opening;
    /** Variationen, die zu den gespielten Zügen passen */
    variations: Variation[];
    active: string;
    /** Vorschlag, womit es weitergeht */
    next: string;
    onactive: (v: Variation) => void;
    onleave: () => void;
    onscroll: () => void;
    onremove: (v: Variation) => void;
  } = $props();

  /** Ab so vielen Zeilen lohnt sich ein eigenes Suchfeld */
  const MANY = 12;
  let query = $state('');

  const rows = $derived(
    variations.map((v) => ({
      v,
      t: variationTitle(v, opening.name),
      status: variationStatus(progress.variations[`${opening.id}/${v.id}`]),
      stars: starsOf(opening.id, v.id),
    })),
  );
  const groups = $derived.by(() => {
    const known = new Set(opening.groups.map((g) => g.id));
    const list = [...opening.groups, { id: '', name: 'Weitere', description: '' }].map((g) => ({
      ...g,
      rows: rows.filter(
        ({ v, t }) =>
          (g.id ? v.group === g.id : !known.has(v.group)) &&
          matches(query, t.name, v.title, v.intro, g.name, v.moves.map((m) => `${de(m.san)} ${m.san}`).join(' ')),
      ),
    }));
    return list.filter((g) => g.rows.length);
  });
</script>

{#if opening.variations.length > MANY}
  <div class="find"><SearchBar bind:value={query} placeholder="Variation suchen …" label="Variationen suchen" hotkey={false} /></div>
{/if}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="scroll" data-scroll {onscroll} onpointerleave={onleave}>
  {#each groups as g (g.id)}
    {#if groups.length > 1 || g.id}<h2 title={g.description || undefined}>{g.name}</h2>{/if}
    <ul>
      {#each g.rows as { v, t, status, stars } (v.id)}
        <!-- pointermove statt pointerenter: Rutscht die Liste unter den stehenden Zeiger, startet keine Vorschau -->
        <li
          class="row"
          class:active={v.id === active}
          class:gold={status === 'perfect'}
          data-row={v.id}
          onpointermove={(e) => e.pointerType === 'mouse' && v.id !== active && onactive(v)}
        >
          <a href="#{variationPath(opening.id, v.id)}" onfocus={() => onactive(v)}>
            <span class="text">
              <span class="name">{t.name}</span>
              {#if t.moves}<span class="moves">{t.moves}</span>{/if}
            </span>
            {#if v.id === next}<span class="next">Als Nächstes</span>{/if}
            {#if t.trap}<span class="note">Falle</span>{/if}
            {#if v.draft}<span class="note">Entwurf</span>{/if}
            {#if v.side !== opening.side}<span class="note">mit {v.side === 'w' ? 'Weiß' : 'Schwarz'}</span>{/if}
            {#if stars}<span class="stars" aria-label="{stars} von 3 Sternen">{'★'.repeat(stars)}<i>{'★'.repeat(3 - stars)}</i></span>{/if}
          </a>
          <span class="ways">
            {#if status !== 'new'}
              <a class="btn ib sm" href="#/o/{opening.id}/v/{v.id}/ansehen" aria-label="{t.name} ansehen" title="Ansehen">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" /><circle cx="8" cy="8" r="2" />
                </svg>
              </a>
            {:else}
              <a class="btn ib sm" href="#/o/{opening.id}/v/{v.id}" aria-label="{t.name} gleich spielen" title="Gleich spielen">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5v9L12.5 8z" /></svg>
              </a>
            {/if}
            {#if v.custom}
              <button class="ib sm" onclick={() => onremove(v)} aria-label="{t.name} löschen" title="Löschen">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" /></svg>
              </button>
            {/if}
          </span>
          <svg class="state {status}" viewBox="0 0 16 16" role="img" aria-label={STATUS_LABEL[status]}>
            <title>{STATUS_LABEL[status]}</title>
            {#if status === 'perfect'}
              <path d="M8 1.2l2 4.3 4.7.6-3.4 3.2.9 4.7L8 11.7l-4.2 2.3.9-4.7L1.3 6.1 6 5.5z" />
            {:else}
              <circle cx="8" cy="8" r="5.5" />
              {#if status === 'practiced'}<circle class="core" cx="8" cy="8" r="2.75" />{/if}
            {/if}
          </svg>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="empty">Keine Variation passt zu „{query}“.</p>
  {/each}
</div>

<style>
  .find {
    flex: none;
    padding: 0 var(--s-6) var(--s-2) 0;
  }
  .scroll {
    min-height: 0;
    overflow: hidden auto;
    scrollbar-width: none;
    padding: var(--s-2) 0;
    mask-image: linear-gradient(transparent, #000 0.75rem, #000 calc(100% - 0.75rem), transparent);
  }
  h2 {
    margin: 0;
    padding: var(--s-4) var(--s-2) var(--s-1);
    font: 600 var(--t-xs) / 1.4 var(--font);
    letter-spacing: 0;
    color: var(--mute);
  }
  h2:first-child {
    padding-top: 0;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .row {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto 1rem;
    align-items: center;
    gap: var(--s-1);
    border-radius: var(--r-m);
    transition: background-color var(--dur-1) var(--ease-out);
  }
  .row.active {
    background: var(--panel);
  }
  /* Gemeistert: Goldfläche wie in der Listenansicht. Nur innere Schatten, die Liste schneidet seitlich ab. */
  .row.gold {
    padding-right: var(--s-1);
    background: var(--gold-surface);
    box-shadow:
      inset 0 0 0 1px var(--gold-line),
      inset 0 0.125rem 0 var(--gold-edge);
  }
  .row.gold.active {
    box-shadow: inset 0 0 0 0.125rem var(--gold);
  }
  .row.gold + .row.gold {
    margin-top: var(--s-1);
  }
  .row > a {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    min-height: 3rem;
    padding: var(--s-1h) var(--s-2);
    border-radius: var(--r-m);
    color: inherit;
    text-decoration: none;
  }
  .text {
    flex: 1;
  }
  .name {
    display: block;
    font: 620 1.0625rem / 1.3 var(--font);
    letter-spacing: -0.005em;
    overflow-wrap: anywhere;
  }
  .moves,
  .note {
    display: block;
    font-size: var(--t-xs);
    line-height: 1.4;
    color: var(--mute);
  }
  .note {
    flex: none;
  }
  .next {
    flex: none;
    font-size: var(--t-xs);
    font-weight: 600;
    color: var(--acc);
  }
  .stars {
    flex: none;
    font-size: var(--t-xs);
    letter-spacing: 0.06em;
    color: var(--gold-mark);
  }
  .stars i {
    font-style: normal;
    color: var(--line);
  }
  .ways {
    display: flex;
    opacity: 0;
    transition: opacity var(--dur-1) var(--ease-out);
  }
  .row:hover .ways,
  .row:focus-within .ways {
    opacity: 1;
  }
  .ways svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    color: var(--mute);
  }
  .state {
    width: 1rem;
    height: 1rem;
    fill: var(--bg);
    stroke: var(--branch);
    stroke-width: 2;
  }
  .state.practiced {
    stroke: var(--acc);
  }
  .state .core {
    fill: var(--acc);
    stroke: none;
  }
  .state.perfect {
    fill: var(--gold-mark);
    stroke: var(--gold-mark);
    stroke-width: 0.8;
    stroke-linejoin: round;
  }
  .row.active .state:not(.perfect) {
    stroke: var(--acc);
  }
  .gold :is(.moves, .note, .stars, .next),
  .gold .ways svg {
    color: var(--gold-ink);
  }
  .gold .stars i {
    color: color-mix(in srgb, var(--gold-ink) 30%, transparent);
  }
  .gold .ways :is(a, button):hover {
    background: color-mix(in srgb, var(--gold-ink) 14%, transparent);
  }
  .empty {
    padding: var(--s-5) var(--s-2);
    color: var(--mute);
  }
  @media (hover: none) {
    .ways {
      opacity: 1;
    }
  }
  @media (max-width: 1023px) {
    .find {
      padding-right: 0;
    }
    .scroll {
      overflow: visible;
      mask-image: none;
    }
    .row {
      border-radius: 0;
      box-shadow: 0 1px 0 var(--line);
    }
  }
</style>
