<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { highlight } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={highlight} class={className} />
