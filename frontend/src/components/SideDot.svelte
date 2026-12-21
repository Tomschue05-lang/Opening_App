<script lang="ts">
  // Ruhiger Farbindikator für Weiß/Schwarz: ein kleiner Stein, keine Pille und keine Textzeile.
  let { side }: { side: 'w' | 'b' } = $props();
  const name = $derived(side === 'w' ? 'Weiß' : 'Schwarz');
</script>

<span class="dot" class:w={side === 'w'} role="img" aria-label={name} title={name}></span>

<style>
  .dot {
    display: inline-block;
    flex: none;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    background: var(--pc-black);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--ink) 55%, transparent);
  }
  .dot.w {
    background: var(--pc-white);
  }
</style>
