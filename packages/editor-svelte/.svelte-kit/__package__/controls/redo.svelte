<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { redo } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={redo} class={className} />
