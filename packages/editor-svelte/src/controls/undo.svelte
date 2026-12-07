<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { undo } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={undo} class={className} />
