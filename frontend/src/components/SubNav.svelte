<script lang="ts">
  // Unterleiste unter der Hauptleiste (Train, Tools): dieselbe PillTabs-Komponente, links bündig mit dem Seiteninhalt.
  import PillTabs from './PillTabs.svelte';

  let { label, value, options }: { label: string; value: string | undefined; options: { value: string; label: string; href: string }[] } =
    $props();
</script>

<div class="subnav"><PillTabs nav {label} {value} {options} /></div>

<style>
  .subnav {
    padding: 0 max(3vw, 1rem) var(--s-3);
    overflow-x: auto; /* zu schmal: scrollen, statt zu überlaufen */
    scrollbar-width: none;
  }
  .subnav::-webkit-scrollbar {
    display: none;
  }
</style>
