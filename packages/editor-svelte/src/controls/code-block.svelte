<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { codeBlock } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={codeBlock} class={className} />
