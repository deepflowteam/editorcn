<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { alignRight } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={alignRight} class={className} />
