<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { blockquote } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={blockquote} class={className} />
