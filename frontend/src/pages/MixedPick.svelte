<script lang="ts">
  import { untrack } from 'svelte';
  import { api, toApiError, type ApiError, type OpeningOverview } from '../lib/api';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import { progress, save } from '../lib/progress.svelte';
  import { navigate, replaceHash } from '../lib/router.svelte';
  import OpeningPicker from '../components/OpeningPicker.svelte';

  // initial: Auswahl aus der Adresse (#/mixed/s/pirc,danish-gambit); ohne Angabe die gemerkte, sonst alle
  let { initial }: { initial?: string[] } = $props();

  let openings = $state<OpeningOverview[]>([]);
  let loading = $state(true);
  let failed = $state<ApiError | null>(null);
  let selected = $state<string[]>([]);
  let ready = $state(false);

  function load() {
    failed = null;
    loading = true;
    api
    .openings()
    .then((r) => {
      openings = r.openings;
      const known = new Set(r.openings.filter((o) => o.variation_count > 0).map((o) => o.id));
      const start = initial ?? (progress.settings.mixedSelection.length ? progress.settings.mixedSelection : [...known]);
      selected = start.filter((id) => known.has(id));
      ready = true;
    })
    .catch((e) => (failed = toApiError(e)))
    .finally(() => (loading = false));
  }
  load();

  // Auswahl merken und in die Adresse schreiben (ohne die Seite neu aufzubauen)
  $effect(() => {
    if (!ready) return;
    const ids = [...selected];
    untrack(() => {
      progress.settings.mixedSelection = ids;
      save();
      replaceHash('/mixed/s' + (ids.length ? '/' + ids.map(encodeURIComponent).join(',') : ''));
    });
  });
</script>

<nav class="crumbs"><a href="#/">Openings</a> › <span>Gemischt üben</span></nav>

<header class="page-head">
  <div class="row"><h1>Gemischt üben</h1></div>
  <p class="sub">Wähle die Openings, die durcheinander kommen. Du weißt nicht, welche Linie dran ist.</p>
</header>

{#if failed}
  <ErrorNotice text={failed.message} hint={failed.kind === 'offline' ? 'Starte ihn mit „uv run trainer“.' : ''} onretry={load} />
{:else if loading}
  <div class="skel" style:height="12rem" aria-hidden="true"></div>
{:else}
  <OpeningPicker
    {openings}
    bind:selected
    starts={[
      { label: 'Perfektionieren', primary: false, onstart: (ids) => navigate('/perfect/' + ids.map(encodeURIComponent).join(',')) },
      { label: 'Gemischt üben', onstart: (ids) => navigate('/mixed/go/' + ids.map(encodeURIComponent).join(',')) },
    ]}
  />
{/if}

<style>
  .crumbs {
    color: var(--mute);
    margin-bottom: 0.75rem;
    font-size: var(--fs-md);
  }
  .crumbs a {
    color: var(--acc);
  }
</style>
