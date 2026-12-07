<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { strikethrough } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={strikethrough} class={className} />
