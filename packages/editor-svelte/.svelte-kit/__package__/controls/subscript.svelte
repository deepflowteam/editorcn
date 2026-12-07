<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { subscript } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={subscript} class={className} />
