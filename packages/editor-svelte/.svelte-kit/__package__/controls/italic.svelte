<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { italic } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={italic} class={className} />
