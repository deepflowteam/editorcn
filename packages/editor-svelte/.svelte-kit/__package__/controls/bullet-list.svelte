<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { bulletList } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={bulletList} class={className} />
