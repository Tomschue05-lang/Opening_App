<script lang="ts">
  // Suche im Baum: Openings und alle ihre Variationen. Treffer erscheinen darunter, Enter oder Klick führt hin.
  import type { OpeningOverview } from '../lib/api';
  import { fold, matches } from '../lib/motion';
  import { variationPath } from '../lib/progress.svelte';
  import { shortName } from '../lib/repertoire-tree';
  import { variationTitle } from '../lib/variation-title';
  import SearchBar from './SearchBar.svelte';
  import SideDot from './SideDot.svelte';

  let { openings }: { openings: OpeningOverview[] } = $props();

  let query = $state('');
  let index = $state(0);
  let open = $state(false);

  interface Hit {
    key: string;
    href: string;
    name: string;
    moves?: string;
    note: string;
    side: 'w' | 'b';
  }
  /** So viele Treffer passen ohne Scrollen */
  const MAX = 8;
  const sideName = (s: string) => (s === 'w' ? 'Weiß' : 'Schwarz');
  const lines = $derived(openings.flatMap((o) => o.titles.map((v) => ({ o, v, t: variationTitle(v, o.name) }))));
  const openingHit = (o: OpeningOverview, note = ''): Hit => ({
    key: o.id,
    href: `#/o/${o.id}`,
    name: o.name,
    note: note || `${o.variation_count} Variationen`,
    side: o.side,
  });
  // Name vor Beschreibung: Wer „caro“ tippt, meint das Opening und nicht jede Erwähnung
  const hits = $derived.by((): Hit[] => {
    if (!query.trim()) return [];
    const starts = (o: OpeningOverview) => Number(fold(o.name).startsWith(fold(query.trim())));
    const named = openings
      .filter((o) => matches(query, o.name))
      .sort((a, b) => starts(b) - starts(a) || b.variation_count - a.variation_count);
    const found = lines.filter(({ o, v, t }) => !named.includes(o) && matches(query, t.name, v.title, o.name));
    const about = openings.filter(
      (o) => !named.includes(o) && matches(query, o.description, sideName(o.side), ...o.groups.map((g) => g.name)),
    );
    return [
      ...named.slice(0, 4).map((o) => openingHit(o)),
      ...found.slice(0, 5).map(({ o, v, t }) => ({
        key: `${o.id}/${v.id}`,
        href: `#${variationPath(o.id, v.id)}`,
        name: t.name,
        moves: t.moves,
        note: shortName(o.name),
        side: o.side,
      })),
      ...about.map((o) => openingHit(o, o.groups.find((g) => matches(query, g.name))?.name)),
    ].slice(0, MAX);
  });
  $effect(() => {
    void query;
    index = 0;
    open = !!query.trim();
  });

  function go(hit: Hit | undefined) {
    if (!hit) return;
    query = '';
    (document.activeElement as HTMLElement | null)?.blur();
    location.hash = hit.href;
  }
  function onkeydown(e: KeyboardEvent) {
    if (!open) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (hits.length) index = (index + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
    } else if (e.key === 'Enter') go(hits[index]);
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
  function onfocusout(e: FocusEvent) {
    if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) open = false;
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="tsearch" {onkeydown} {onfocusout} onfocusin={() => (open = !!query.trim())}>
  <SearchBar bind:value={query} placeholder="Suchen …" label="Openings und Variationen suchen" />
  {#if open}
    <div class="hits" role="listbox" aria-label="Treffer">
      {#each hits as h, i (h.key)}
        <a
          class="hit"
          class:on={i === index}
          role="option"
          aria-selected={i === index}
          href={h.href}
          tabindex="-1"
          onpointermove={() => (index = i)}
          onclick={() => (query = '')}
        >
          <SideDot side={h.side} />
          <span class="name">
            {h.name}{#if h.moves}<small>{h.moves}</small>{/if}
          </span>
          <span class="note num">{h.note}</span>
        </a>
      {:else}
        <p>Nichts gefunden zu „{query}“</p>
      {/each}
    </div>
  {/if}
</div>

<style>
  .tsearch {
    position: relative;
    width: 15rem;
  }
  .hits {
    position: absolute;
    right: 0;
    top: calc(100% + var(--s-2));
    z-index: 30;
    width: 30rem;
    max-width: calc(100vw - 2rem);
    padding: var(--s-1);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--bg);
    box-shadow: var(--e-2);
    animation: enter var(--dur-2) var(--ease-out);
  }
  .hit {
    display: grid;
    grid-template-columns: 0.75rem minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--s-3);
    min-height: 2.75rem;
    padding: var(--s-1h) var(--s-3);
    border-radius: var(--r-s);
    color: inherit;
    line-height: 1.35;
    text-decoration: none;
  }
  .hit.on {
    background: var(--panel);
  }
  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
  }
  small {
    display: block;
    font-size: var(--t-xs);
    font-weight: 400;
    color: var(--mute);
  }
  .note {
    max-width: 14rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--t-xs);
    color: var(--mute);
  }
  p {
    margin: 0;
    padding: var(--s-3);
    color: var(--mute);
  }
  @media (max-width: 1023px) {
    .tsearch {
      flex: 1 1 100%;
      width: 100%;
    }
    .tsearch :global(.search) {
      width: 100%;
    }
    .hits {
      width: 100%;
    }
  }
</style>
