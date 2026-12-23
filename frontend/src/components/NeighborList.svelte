<script lang="ts">
  // Linke Spalte der Trainingsseite: die Gruppe der Linie mit ihren Nachbar-Variationen zum Springen.
  import type { Opening } from '../lib/api';
  import { progress, variationPath } from '../lib/progress.svelte';
  import { variationTitle } from '../lib/variation-title';

  let { opening, current }: { opening: Opening; current: string } = $props();

  const me = $derived(opening.variations.find((v) => v.id === current));
  const group = $derived(opening.groups.find((g) => g.id === me?.group));
  const list = $derived(opening.variations.filter((v) => !v.draft && v.group === me?.group));
  const stars = (id: string) => progress.variations[`${opening.id}/${id}`]?.stars ?? 0;
</script>

{#if list.length > 1}
  <nav class="nb" aria-label="Weitere Linien dieser Gruppe">
    <h3>{group?.name || 'Weitere Linien'}</h3>
    <ul>
      {#each list as v (v.id)}
        {@const t = variationTitle(v, opening.name)}
        <li>
          <a href="#{variationPath(opening.id, v.id)}" class:on={v.id === current} aria-current={v.id === current ? 'page' : undefined}>
            <span class="t">
              {t.name}{#if t.moves}<small>{t.moves}</small>{/if}
            </span>
            <span class="s" aria-label="{stars(v.id)} von 3 Sternen">
              {#if stars(v.id)}{'★'.repeat(stars(v.id))}{/if}
            </span>
          </a>
        </li>
      {/each}
    </ul>
  </nav>
{/if}

<style>
  .nb {
    display: flex;
    flex-direction: column;
    min-height: 0;
    margin-top: var(--s-4);
    padding-top: var(--s-3);
    border-top: 1px solid var(--line);
  }
  h3 {
    margin: 0 0 var(--s-2);
    font-size: var(--t-s);
    font-weight: 600;
    color: var(--mute);
  }
  ul {
    list-style: none;
    margin: 0 calc(-1 * var(--s-2));
    padding: 0;
    display: grid;
    align-content: start;
    gap: var(--s-0);
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
  }
  a {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--s-2);
    padding: var(--s-1) var(--s-2);
    border-radius: var(--r-s);
    font-size: var(--t-s);
    line-height: 1.35;
    color: var(--ink);
    text-decoration: none;
  }
  a:hover {
    background: color-mix(in srgb, var(--ink) 7%, transparent);
  }
  a:focus-visible {
    outline: var(--focus-w) solid var(--focus);
  }
  a.on {
    font-weight: 600;
    background: var(--accbg);
  }
  small {
    display: block;
    font-size: var(--t-xs);
    font-weight: 400;
    color: var(--mute);
  }
  .s {
    flex: none;
    font-size: var(--t-xs);
    color: var(--warn);
    letter-spacing: -1px;
  }
</style>
