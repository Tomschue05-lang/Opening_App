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
        { keys: [['N']], text: 'Nächste Variation' },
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
      <button class="x" aria-label="Schließen" onclick={() => dlg.close()}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg>
      </button>
    </header>
    {#each groups as g}
      <section>
        <h3>{g.title}</h3>
        <dl>
          {#each g.rows as r}
            <div>
              <dt>
                {#each r.keys as combo, i}
                  {#if i > 0}<span class="or">/</span>{/if}
                  {#each combo as k, j}{#if j > 0}<span class="or">+</span>{/if}<kbd>{k}</kbd>{/each}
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
  </div>
</dialog>

<style>
  dialog {
    width: min(26rem, calc(100vw - 2rem));
    max-height: calc(100dvh - 2rem);
    padding: 0;
    border: 1px solid var(--line);
    border-radius: var(--r-lg);
    background: var(--bg);
    color: var(--ink);
    box-shadow: var(--shadow-lg);
  }
  dialog[open] {
    animation: pop 0.25s var(--spring);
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
    padding: 1rem 1.25rem 1.25rem;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.5rem;
  }
  h2 {
    margin: 0;
  }
  .x {
    width: 2.25rem;
    min-height: 2.25rem;
    padding: 0;
    justify-content: center;
    border-color: transparent;
    background: none;
    box-shadow: none;
  }
  .x svg {
    width: 1.125rem;
    height: 1.125rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
  }
  section {
    margin-top: 0.875rem;
  }
  h3 {
    margin: 0 0 0.25rem;
    color: var(--mute);
  }
  dl {
    margin: 0;
  }
  dl > div {
    display: grid;
    grid-template-columns: 11rem 1fr;
    align-items: center;
    gap: 0.75rem;
    padding: 0.375rem 0;
    border-top: 1px solid var(--line);
  }
  dt {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
  }
  dd {
    margin: 0;
    font-size: var(--fs-md);
  }
  kbd {
    font: inherit;
    font-size: var(--fs-sm);
    font-weight: 600;
    padding: 0.0625rem 0.4375rem;
    border: 1px solid var(--line);
    border-bottom-width: 2px;
    border-radius: var(--r-sm);
    background: var(--panel);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding-top: 0.5rem;
    border-top: 1px solid var(--line);
  }
  .note {
    margin: 0.5rem 0 0;
    color: var(--mute);
    font-size: var(--fs-sm);
  }
  .or {
    color: var(--mute);
    font-size: var(--fs-sm);
  }
  @media (max-width: 480px) {
    dl > div {
      grid-template-columns: 1fr;
      gap: 0.25rem;
    }
  }
</style>
