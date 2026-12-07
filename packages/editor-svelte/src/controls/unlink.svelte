<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { unlink } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={unlink} class={className} />
