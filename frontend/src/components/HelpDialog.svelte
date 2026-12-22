<script lang="ts">
  // Hilfe-Fenster mit allen Kürzeln. Natives <dialog>: Fokus wandert hinein,
  // Escape schließt, der Fokus kehrt zum Auslöser zurück (macht der Browser).
  let { open = $bindable(false) }: { open: boolean } = $props();
  import { buildExport, exportFileName, parseImport } from '../lib/backup';
  import { progress, replaceProgress } from '../lib/progress.svelte';
  let dlg: HTMLDialogElement;
  let fileInput: HTMLInputElement;
  let msg = $state('');

  function exportProgress() {
    const url = URL.createObjectURL(new Blob([buildExport(progress)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: exportFileName() });
    a.click();
    URL.revokeObjectURL(url);
    msg = 'Exportiert.';
  }

  async function importProgress(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const res = parseImport(await file.text());
    if (!res.ok) {
      msg = res.error;
      return;
    }
    if (!confirm('Das ersetzt deinen jetzigen Fortschritt. Fortfahren?')) return;
    replaceProgress(res.store);
    msg = 'Importiert.';
  }

  $effect(() => {
    if (open && !dlg.open) dlg.showModal();
    else if (!open && dlg.open) dlg.close();
  });

  const groups: { title: string; rows: { keys: string[][]; text: string }[] }[] = [
    {
      title: 'Im Baum',
      rows: [
        { keys: [['↑'], ['↓']], text: 'Karte oder Variation wählen' },
        { keys: [['→'], ['Enter']], text: 'Zug spielen, öffnen' },
        { keys: [['←'], ['Esc']], text: 'Einen Schritt zurück' },
        { keys: [['1'], ['9']], text: 'Karte direkt öffnen (1 bis 9)' },
      ],
    },
    {
      title: 'Züge durchgehen',
      rows: [
        { keys: [['←'], ['→']], text: 'Zug zurück, Zug vor' },
        { keys: [['↑'], ['Pos1']], text: 'Zum Anfang' },
        { keys: [['↓'], ['Ende']], text: 'Zur aktuellen Stellung' },
      ],
    },
    {
      title: 'Im Training',
      rows: [
        { keys: [['H']], text: 'Tipp' },
        { keys: [['Z']], text: 'Zug zeigen' },
        { keys: [['A']], text: 'Erst ansehen' },
        { keys: [['R']], text: 'Neu starten, Nochmal' },
        { keys: [['N']], text: 'Nächste Variation, nächstes Puzzle' },
        { keys: [['F']], text: 'Brett drehen' },
        { keys: [['M']], text: 'Ton an oder aus' },
        { keys: [['E']], text: 'Bewertung an oder aus' },
      ],
    },
    {
      title: 'Auf dem Brett zeichnen',
      rows: [
        { keys: [['Rechtsklick ziehen']], text: 'Pfeil, orange' },
        { keys: [['Shift'], ['Strg'], ['Alt']], text: 'dazu gehalten: grün, rot, blau' },
        { keys: [['Rechtsklick aufs Feld']], text: 'Feld markieren, nochmal entfernt' },
        { keys: [['Linksklick']], text: 'Gezeichnetes löschen' },
      ],
    },
    {
      title: 'Sonstiges',
      rows: [
        { keys: [['Strg', 'K']], text: 'Suche (auf den Übersichtsseiten)' },
        { keys: [['?']], text: 'Diese Hilfe' },
        { keys: [['Esc']], text: 'Schließen' },
      ],
    },
  ];
</script>

<dialog bind:this={dlg} aria-labelledby="help-title" onclose={() => (open = false)} onclick={(e) => e.target === dlg && dlg.close()}>
  <div class="in">
    <header>
      <h2 id="help-title">Kürzel</h2>
      <button class="ib round x" aria-label="Schließen" onclick={() => dlg.close()}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg>
      </button>
    </header>
    {#each groups as g (g.title)}
      <section>
        <h3>{g.title}</h3>
        <dl>
          {#each g.rows as r (r.text)}
            <div>
              <dt>
                {#each r.keys as combo, i (i)}
                  {#if i > 0}<span class="or">/</span>{/if}
                  {#each combo as k, j (j)}{#if j > 0}<span class="or">+</span>{/if}<kbd>{k}</kbd>{/each}
                {/each}
              </dt>
              <dd>{r.text}</dd>
            </div>
          {/each}
        </dl>
      </section>
    {/each}
    <section class="backup">
      <h3>Dein Fortschritt</h3>
      <div class="acts">
        <button onclick={exportProgress}>Exportieren</button>
        <button onclick={() => fileInput.click()}>Importieren</button>
        <input bind:this={fileInput} type="file" accept="application/json,.json" hidden onchange={importProgress} />
      </div>
      <p class="note" role="status">{msg || 'Wird zusätzlich im Projektordner gesichert (data/progress.json).'}</p>
    </section>
    <p class="note legal"><a href="#/lizenzen" onclick={() => dlg.close()}>Lizenzen und Quellcode</a></p>
  </div>
</dialog>

<style>
  dialog {
    width: min(26rem, calc(100vw - 2rem));
    max-height: calc(100dvh - 2rem);
    padding: 0;
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--bg);
    color: var(--ink);
    box-shadow: var(--e-3);
  }
  dialog[open] {
    animation: pop var(--dur-2) var(--spring);
  }
  dialog::backdrop {
    background: color-mix(in srgb, var(--ink) 35%, transparent);
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(0.5rem) scale(0.97);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog[open] {
      animation: none;
    }
  }
  .in {
    padding: var(--s-4) 1.25rem 1.25rem;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--s-2);
  }
  h2 {
    margin: 0;
  }
  section {
    margin-top: 0.875rem;
  }
  h3 {
    margin: 0 0 var(--s-1);
    color: var(--mute);
  }
  dl {
    margin: 0;
  }
  dl > div {
    display: grid;
    grid-template-columns: 11rem 1fr;
    align-items: center;
    gap: var(--s-3);
    padding: 0.375rem 0;
    border-top: 1px solid var(--line);
  }
  dt {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-1);
  }
  dd {
    margin: 0;
    font-size: var(--t-s);
  }
  kbd {
    font: inherit;
    font-size: var(--t-xs);
    font-weight: 600;
    padding: 0.0625rem 0.4375rem;
    border: 1px solid var(--line);
    border-bottom-width: 0.125rem;
    border-radius: var(--r-s);
    background: var(--panel);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
    padding-top: var(--s-2);
    border-top: 1px solid var(--line);
  }
  .note {
    margin: var(--s-2) 0 0;
    color: var(--mute);
    font-size: var(--t-xs);
  }
  .legal {
    margin-top: var(--s-3);
  }
  .legal a {
    color: var(--acc);
  }
  .or {
    color: var(--mute);
    font-size: var(--t-xs);
  }
  @media (max-width: 599px) {
    dl > div {
      grid-template-columns: 1fr;
      gap: var(--s-1);
    }
  }
</style>
