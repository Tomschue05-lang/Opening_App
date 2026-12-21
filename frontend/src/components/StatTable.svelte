<script lang="ts">
  // Kleine Auswertungstabelle (L13): caption, Spaltenköpfe mit scope, erste Zelle als Zeilenkopf. Zeilen mit wenigen
  // Partien sind gedämpft; Richtung steht immer als Zeichen und Vorzeichen im Text, Farbe verstärkt nur.
  export interface Cell {
    t: string;
    /** Kleiner Zusatz unter dem Wert, z. B. „wenige“ oder „n 9“ */
    sub?: string;
    tone?: 'up' | 'down' | 'flat' | 'none';
    mark?: string;
  }
  let {
    caption,
    cols,
    rows,
    num = true,
    quiet = false,
  }: { quiet?: boolean; caption: string; cols: string[]; rows: { cells: Cell[]; thin?: boolean }[]; num?: boolean } = $props();
</script>

<div class="wrap">
  <table>
    <caption class:sr-only={quiet}>{caption}</caption>
    <thead>
      <tr>
        {#each cols as c, i (i)}<th scope="col" class:n={num && i > 0}>{c}</th>{/each}
      </tr>
    </thead>
    <tbody>
      {#each rows as r, ri (ri)}
        <tr class:thin={r.thin}>
          {#each r.cells as c, i (i)}
            {#if i === 0}
              <th scope="row">
                <span>{c.t}</span>{#if c.sub}<small>{c.sub}</small>{/if}
              </th>
            {:else}
              <td class:n={num} class={c.tone}>
                {#if c.mark}<span class="mk" aria-hidden="true">{c.mark}</span>{/if}{c.t}{#if c.sub}<small>{c.sub}</small>{/if}
              </td>
            {/if}
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .wrap {
    min-width: 0;
    overflow-x: auto;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
    font-size: var(--t-s);
  }
  caption {
    text-align: left;
    font-size: var(--t-s);
    font-weight: 600;
    padding-bottom: var(--s-2);
  }
  thead th {
    font-size: var(--t-xs);
    font-weight: 600;
    color: var(--mute);
    text-align: left;
    padding: var(--s-2) var(--s-3);
    border-bottom: 1px solid var(--line);
    white-space: nowrap;
  }
  tbody th {
    text-align: left;
    font-weight: 600;
  }
  th,
  td {
    padding: var(--s-2) var(--s-3);
    border-bottom: 1px solid var(--line);
    vertical-align: baseline;
  }
  tbody th,
  td {
    height: 2.5rem;
  }
  .n {
    text-align: right;
    white-space: nowrap;
  }
  small {
    display: block;
    font-size: var(--t-xs);
    font-weight: 400;
    color: var(--mute);
  }
  tr.thin td,
  tr.thin th[scope='row'] span {
    color: var(--mute);
  }
  .mk {
    font-size: 0.7em;
    margin-inline-end: var(--s-1);
  }
  td.up {
    color: var(--good);
  }
  td.down {
    color: var(--bad);
  }
  tr.thin td.up,
  tr.thin td.down {
    color: var(--mute);
  }
</style>
