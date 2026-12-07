<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { alignCenter } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={alignCenter} class={className} />
