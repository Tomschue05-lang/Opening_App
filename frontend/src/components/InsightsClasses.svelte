<script lang="ts">
  // Zugklassen der eigenen Züge (L5/L4b): ein Balken mit Anteilen, darunter Klasse, Anzahl und Anteil. Farbe nie allein:
  // Name und Zahl stehen immer dabei.
  import { classShares, CLASS_LABEL, fmtShare, type ClassCounts } from '../lib/insights-analysis';

  let { counts, moves, games }: { counts: ClassCounts; moves: number; games: number } = $props();
  const shares = $derived(classShares(counts));
  const n = (v: number) => v.toLocaleString('de-DE');
</script>

<section class="cls" aria-labelledby="cls-h">
  <h3 id="cls-h">Meine Züge nach Klasse</h3>
  <p class="sub">{n(moves)} Züge in {n(games)} {games === 1 ? 'Partie' : 'Partien'}</p>
  <div class="bar" role="img" aria-label={shares.map((s) => `${CLASS_LABEL[s.key]} ${fmtShare(s.pct)}`).join(', ')}>
    {#each shares as s (s.key)}<i class="c-{s.key}" style:flex-grow={s.n}></i>{/each}
  </div>
  <ul>
    {#each shares as s (s.key)}
      <li>
        <span class="cdot c-{s.key}" aria-hidden="true"></span>
        <span class="nm">{CLASS_LABEL[s.key]}</span>
        <span class="v num">{n(s.n)}</span>
        <span class="p num">{fmtShare(s.pct)}</span>
      </li>
    {/each}
  </ul>
</section>

<style>
  .cls {
    display: flex;
    flex-direction: column;
    gap: var(--s-3);
    min-width: 0;
  }
  h3 {
    margin: 0;
    font-size: var(--t-m);
  }
  .sub {
    margin: calc(var(--s-2) * -1) 0 0;
    font-size: var(--t-s);
    color: var(--mute);
  }
  .bar {
    display: flex;
    height: 0.75rem;
    gap: 1px;
    border-radius: var(--r-xs);
    overflow: hidden;
    background: var(--line);
  }
  .bar i {
    flex-basis: 0;
    min-width: 2px;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
    gap: var(--s-2) var(--s-5);
  }
  li {
    display: grid;
    grid-template-columns: 0.625rem 1fr auto 3.75rem;
    align-items: baseline;
    gap: var(--s-2);
    font-size: var(--t-s);
  }
  .cdot {
    width: 0.625rem;
    height: 0.625rem;
    border-radius: var(--r-xs);
    align-self: center;
  }
  .v {
    font-weight: 600;
  }
  .p {
    text-align: right;
    color: var(--mute);
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  /* Farben nur aus app.css; Abstufungen per color-mix, damit hell und dunkel passen */
  .c-book {
    background: var(--mute);
  }
  .c-brilliant {
    background: var(--ice);
  }
  .c-critical {
    background: color-mix(in srgb, var(--ice) 55%, var(--acc));
  }
  .c-only_move {
    background: var(--acc);
  }
  .c-best {
    background: var(--good);
  }
  .c-excellent {
    background: color-mix(in srgb, var(--good) 60%, var(--bg));
  }
  .c-good {
    background: color-mix(in srgb, var(--good) 35%, var(--bg));
  }
  .c-inaccuracy {
    background: var(--warn);
  }
  .c-mistake {
    background: var(--flame);
  }
  .c-blunder {
    background: var(--bad);
  }
  .c-missed {
    background: color-mix(in srgb, var(--bad) 55%, var(--bg));
  }
</style>
