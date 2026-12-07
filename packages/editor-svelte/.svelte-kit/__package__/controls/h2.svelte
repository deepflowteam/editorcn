<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { h2 } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={h2} class={className} />
