<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { h5 } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={h5} class={className} />
