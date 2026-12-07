<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { h4 } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={h4} class={className} />
