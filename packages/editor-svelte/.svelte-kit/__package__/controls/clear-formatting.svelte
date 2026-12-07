<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { clearFormatting } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={clearFormatting} class={className} />
