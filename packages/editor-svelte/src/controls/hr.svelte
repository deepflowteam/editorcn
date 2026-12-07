<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { hr } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={hr} class={className} />
