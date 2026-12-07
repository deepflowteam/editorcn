<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { h1 } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={h1} class={className} />
