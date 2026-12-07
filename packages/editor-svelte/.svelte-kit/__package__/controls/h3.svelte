<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { h3 } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={h3} class={className} />
