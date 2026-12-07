<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { h6 } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={h6} class={className} />
