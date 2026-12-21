<script lang="ts">
  import type { OpeningOverview } from '../lib/api';

  export interface Start {
    label: string;
    onstart: (ids: string[]) => void;
    primary?: boolean;
    /** Zusätzlich sperren (z. B. wenn etwas fehlt) */
    disabled?: boolean;
  }

  let {
    openings,
    selected = $bindable([]),
    starts,
    pane = false,
  }: { openings: OpeningOverview[]; selected: string[]; starts: Start[]; pane?: boolean } = $props();

  const usable = $derived(openings.filter((o) => o.variation_count > 0));
  const chosen = $derived(new Set(selected));
  const ids = $derived(new Set(openings.map((o) => o.id)));

  // Je Seite: Openings als gleichartige Zeilen; Unter-Openings stehen direkt unter ihrem Haupt-Opening, ohne Einrückung
  const sections = $derived(
    (['w', 'b'] as const).map((side) => {
      const own = openings.filter((o) => o.side === side || (o.parent && !ids.has(o.parent) && o.side === side));
      const roots = own.filter((o) => !o.parent || !own.some((p) => p.id === o.parent));
      return {
        side,
        name: side === 'w' ? 'Weiß' : 'Schwarz',
        rows: roots.flatMap((r) => [
          { o: r },
          ...own.filter((c) => c.parent === r.id).map((c) => ({ o: c })),
        ]),
      };
    }),
  );

  const count = $derived(usable.filter((o) => chosen.has(o.id)).length);
  const vars = $derived(usable.filter((o) => chosen.has(o.id)).reduce((n, o) => n + o.variation_count, 0));

  function set(list: OpeningOverview[]) {
    selected = list.filter((o) => o.variation_count > 0).map((o) => o.id);
  }
  function toggle(id: string, on: boolean) {
    selected = on ? [...selected.filter((x) => x !== id), id] : selected.filter((x) => x !== id);
  }
  function sectionState(side: 'w' | 'b') {
    const l = usable.filter((o) => o.side === side);
    const n = l.filter((o) => chosen.has(o.id)).length;
    return { all: l.length > 0 && n === l.length, some: n > 0 && n < l.length, none: l.length === 0 };
  }
  function toggleSide(side: 'w' | 'b', on: boolean) {
    const rest = selected.filter((id) => usable.find((o) => o.id === id)?.side !== side);
    selected = on ? [...rest, ...usable.filter((o) => o.side === side).map((o) => o.id)] : rest;
  }
  const quick = [
    { label: 'Alle', run: () => set(openings), active: () => count === usable.length && usable.length > 0 },
    { label: 'Keine', run: () => (selected = []), active: () => count === 0 },
    { label: 'Nur Weiß', run: () => set(openings.filter((o) => o.side === 'w')), active: () => count > 0 && usable.every((o) => chosen.has(o.id) === (o.side === 'w')) },
    { label: 'Nur Schwarz', run: () => set(openings.filter((o) => o.side === 'b')), active: () => count > 0 && usable.every((o) => chosen.has(o.id) === (o.side === 'b')) },
  ];
  const go = (s: Start) => s.onstart(usable.filter((o) => chosen.has(o.id)).map((o) => o.id));
</script>

<div class="pick" class:pane>
<div class="quick" role="group" aria-label="Schnellwahl">
  {#each quick as q}
    <button type="button" class="q" class:on={q.active()} aria-pressed={q.active()} onclick={q.run}>{q.label}</button>
  {/each}
</div>

<div class="cols">
  {#each sections as sec}
    {@const st = sectionState(sec.side)}
    {#if sec.rows.length}
      <section class="sec" aria-labelledby="sec-{sec.side}">
        <label class="head">
          <input
            type="checkbox"
            checked={st.all}
            indeterminate={st.some}
            disabled={st.none}
            onchange={(e) => toggleSide(sec.side, e.currentTarget.checked)}
          />
          <h2 id="sec-{sec.side}">{sec.name}</h2>
        </label>
        <ul>
          {#each sec.rows as { o } (o.id)}
            <li>
              <label class="row" class:off={!o.variation_count}>
                <input
                  type="checkbox"
                  checked={chosen.has(o.id)}
                  disabled={!o.variation_count}
                  onchange={(e) => toggle(o.id, e.currentTarget.checked)}
                />
                <span class="name">{o.name}</span>
                <span class="n">{o.variation_count} {o.variation_count === 1 ? 'Variation' : 'Variationen'}</span>
              </label>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  {/each}
</div>

{#if starts.length}
<div class="bar-start" role="region" aria-label="Auswahl starten">
  <p class="count" aria-live="polite">
    <strong>{count} {count === 1 ? 'Opening' : 'Openings'}</strong> · {vars} {vars === 1 ? 'Variation' : 'Variationen'}
  </p>
  <div class="starts">
    {#each starts as s}
      <button type="button" class:pri={s.primary ?? true} disabled={count === 0 || s.disabled} onclick={() => go(s)}>
        {s.label}
      </button>
    {/each}
  </div>
</div>
{/if}
</div>

<style>
  .pick.pane {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    min-width: 0;
  }
  .pane .quick {
    flex-shrink: 0;
    margin-bottom: var(--s-3);
  }
  .pane .cols {
    flex: 1;
    min-height: 0;
    max-width: none;
    overflow-y: auto;
    overscroll-behavior: contain;
    gap: var(--s-4) var(--s-5);
    padding-right: var(--s-2);
    align-content: start;
    scrollbar-width: thin;
    scrollbar-color: color-mix(in srgb, var(--ink) 25%, transparent) transparent;
  }
  .pane .cols .sec {
    min-width: 0;
  }
  .pane ul {
    margin-top: var(--s-2);
    gap: var(--s-2);
  }
  .pane .row {
    min-height: var(--ctl-m);
    padding: var(--s-1) var(--s-4);
    font-size: var(--t-base);
    gap: var(--s-3);
  }
  .pane .head {
    padding: 0 calc(var(--s-4) + 1px);
  }
  .pane .sec h2 {
    font-size: var(--t-l);
  }
  .pane .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  @media (max-width: 1023px) {
    .pane .cols {
      overflow: visible;
    }
  }
  .quick {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
    margin-bottom: var(--s-6);
  }
  .q.on {
    border-color: var(--acc);
    color: var(--acc);
    background: var(--accbg);
  }
  .cols {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
    gap: var(--s-6) clamp(var(--s-5), 3vw, 2.5rem);
    max-width: 64rem;
    align-items: start;
  }
  .sec h2 {
    margin: 0;
    font-size: var(--t-xl);
  }
  ul {
    list-style: none;
    margin: 0.875rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }
  .head,
  .row {
    display: flex;
    align-items: center;
    gap: var(--s-4);
    cursor: pointer;
  }
  .row {
    min-height: 3.25rem;
    padding: var(--s-2) 1.25rem;
    font-size: var(--t-l);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
    transition:
      border-color var(--dur-1) var(--ease-out),
      background-color var(--dur-1) var(--ease-out);
  }
  .row:hover {
    border-color: color-mix(in srgb, var(--ink) 22%, var(--line));
  }
  .row:has(input:checked) {
    border-color: color-mix(in srgb, var(--acc) 55%, var(--line));
  }
  .row:has(input:focus-visible) {
    outline: var(--focus-w) solid var(--focus);
    outline-offset: 0.125rem;
  }
  .row.off {
    opacity: 0.5;
    cursor: default;
  }
  /* Kopf-Checkbox steht genau über den Checkboxen der Zeilen */
  .head {
    padding: 0 calc(1.25rem + 1px);
  }
  input[type='checkbox'] {
    width: 1.25rem;
    height: 1.25rem;
    margin: 0;
    flex: none;
    accent-color: var(--acc);
    cursor: inherit;
  }
  .name {
    flex: 1;
    font-weight: 600;
    min-width: 0;
  }
  .n {
    color: var(--mute);
    font-size: var(--t-base);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .bar-start {
    position: sticky;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--s-3) var(--s-5);
    margin-top: var(--s-6);
    padding: var(--s-4) 0;
    background: var(--bg);
    border-top: 1px solid var(--line);
  }
  .count {
    margin: 0;
    color: var(--mute);
  }
  .count strong {
    color: var(--ink);
  }
  .starts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
  }
</style>
