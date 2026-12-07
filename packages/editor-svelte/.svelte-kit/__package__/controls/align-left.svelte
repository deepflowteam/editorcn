<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { alignLeft } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={alignLeft} class={className} />
