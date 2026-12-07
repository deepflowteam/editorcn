<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { code } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={code} class={className} />
