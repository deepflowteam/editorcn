<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { orderedList } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={orderedList} class={className} />
