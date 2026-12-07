<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { alignJustify } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={alignJustify} class={className} />
