<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { superscript } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={superscript} class={className} />
