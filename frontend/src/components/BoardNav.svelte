<script lang="ts">
  // Leiste unter der Zugliste: ⏮ ‹ › ⏭ | Brett drehen, Ton, Hilfe. Gemeinsam für Training, Analyse und „Gegen Maia“.
  // Die Tastaturkürzel selbst behandelt die Seite; `keys` zeigt sie nur in Tooltip und aria-keyshortcuts an.
  import { progress, save } from '../lib/progress.svelte';
  import { play } from '../lib/sound';

  let {
    label,
    cur = 0,
    len = 0,
    go,
    hot = false,
    onflip,
    sound = false,
    onhelp,
    keys = false,
  }: {
    label: string;
    /** Gezeigter Halbzug und Anzahl der Halbzüge (nur mit `go`) */
    cur?: number;
    len?: number;
    /** Ohne `go` entfallen die Pfeile (z. B. „Gegen Maia“) */
    go?: (ply: number) => void;
    /** „Zug vor“ hervorheben: Rückblick läuft, vorn geht es weiter */
    hot?: boolean;
    onflip?: () => void;
    /** Ton an/aus (Einstellung wird gespeichert) */
    sound?: boolean;
    onhelp?: (e: MouseEvent & { currentTarget: HTMLButtonElement }) => void;
    /** Tastaturkürzel im Tooltip nennen (Trainingsseite) */
    keys?: boolean;
  } = $props();

  const NAV = {
    first: 'M4.5 4v8M11.5 4 7.5 8l4 4',
    prev: 'M10 4 6 8l4 4',
    next: 'M6 4l4 4-4 4',
    last: 'M11.5 4v8M4.5 4l4 4-4 4',
    flip: 'M5 3v10M2.75 10.75 5 13l2.25-2.25M11 13V3M8.75 5.25 11 3l2.25 2.25',
    soundOn: 'M2.5 6.25h2.25L8 3.5v9L4.75 9.75H2.5zM10.75 5.75a3.25 3.25 0 0 1 0 4.5M12.5 4a5.75 5.75 0 0 1 0 8',
    soundOff: 'M2.5 6.25h2.25L8 3.5v9L4.75 9.75H2.5zM10.5 6.25l3.5 3.5M14 6.25l-3.5 3.5',
    help: 'M6.1 6.2a2 2 0 1 1 2.9 1.8c-.7.4-1 .8-1 1.6M8 12v.1',
  };
  const k = (text: string, key: string) => (keys ? `${text} (${key})` : text);
  const soundLabel = $derived(progress.settings.sound ? 'Ton aus' : 'Ton an');

  function toggleSound() {
    progress.settings.sound = !progress.settings.sound;
    save();
    if (progress.settings.sound) play('move');
  }
</script>

<div class="navbar" role="toolbar" aria-label={label}>
  {#if go}
    <button class="ib" aria-label="Zum Anfang" title={k('Zum Anfang', '↑')} disabled={cur === 0} onclick={() => go(0)}>
      <svg viewBox="0 0 16 16"><path d={NAV.first} /></svg>
    </button>
    <button class="ib" aria-label="Zug zurück" title={k('Zug zurück', '←')} disabled={cur === 0} onclick={() => go(cur - 1)}>
      <svg viewBox="0 0 16 16"><path d={NAV.prev} /></svg>
    </button>
    <button class="ib" class:hot aria-label="Zug vor" title={k('Zug vor', '→')} disabled={cur === len} onclick={() => go(cur + 1)}>
      <svg viewBox="0 0 16 16"><path d={NAV.next} /></svg>
    </button>
    <button
      class="ib"
      aria-label="Zum Ende"
      title={keys ? 'Zur aktuellen Stellung (↓)' : 'Zum Ende'}
      disabled={cur === len}
      onclick={() => go(len)}
    >
      <svg viewBox="0 0 16 16"><path d={NAV.last} /></svg>
    </button>
    {#if onflip || sound || onhelp}<span class="sep" aria-hidden="true"></span>{/if}
  {/if}
  {#if onflip}
    <button class="ib" aria-label="Brett drehen" title={k('Brett drehen', 'F')} aria-keyshortcuts={keys ? 'F' : undefined} onclick={onflip}>
      <svg viewBox="0 0 16 16"><path d={NAV.flip} /></svg>
    </button>
  {/if}
  {#if sound}
    <button
      class="ib"
      aria-label={soundLabel}
      title={k(soundLabel, 'M')}
      aria-keyshortcuts={keys ? 'M' : undefined}
      aria-pressed={progress.settings.sound}
      onclick={toggleSound}
    >
      <svg viewBox="0 0 16 16"><path d={progress.settings.sound ? NAV.soundOn : NAV.soundOff} /></svg>
    </button>
  {/if}
  {#if onhelp}
    <button class="ib" aria-label="Hilfe und Kürzel" title="Hilfe und Kürzel (?)" aria-haspopup="dialog" onclick={onhelp}>
      <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.25" /><path d={NAV.help} /></svg>
    </button>
  {/if}
</div>

<style>
  .navbar {
    display: flex;
    gap: var(--s-1);
    padding: var(--s-2);
  }
  /* Icon-Buttons aus der Basis (.ib), hier auf die Breite der Leiste verteilt */
  .navbar .ib {
    flex: 1;
    width: auto;
  }
  .navbar .ib.hot,
  .navbar .ib.hot:hover:not(:disabled) {
    background: var(--ink);
    color: var(--bg);
  }
  .sep {
    width: 1px;
    margin: var(--s-1h) var(--s-0);
    background: var(--line);
  }
</style>
