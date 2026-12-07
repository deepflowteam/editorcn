<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { bold } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={bold} class={className} />
