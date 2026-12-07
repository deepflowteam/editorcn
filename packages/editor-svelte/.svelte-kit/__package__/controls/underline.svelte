<script lang="ts">
  import CommandControl from "./command-control.svelte";
  import { underline } from "./controls";

  let { class: className }: { class?: string } = $props();
</script>

<CommandControl config={underline} class={className} />
