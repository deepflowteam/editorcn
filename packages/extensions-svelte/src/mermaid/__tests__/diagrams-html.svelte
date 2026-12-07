<script lang="ts">
  import MermaidDiagrams from "../diagrams.svelte";

  let { markup }: { markup: string } = $props();
</script>

<MermaidDiagrams>{@html markup}</MermaidDiagrams>
