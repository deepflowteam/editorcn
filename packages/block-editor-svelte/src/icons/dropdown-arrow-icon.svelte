<script lang="ts">
  import ChevronDown from "@lucide/svelte/icons/chevron-down";

  let { class: className }: { class?: string } = $props();
</script>

<ChevronDown size={12} class={className} />
