<script lang="ts">
  import { useTooltip } from "../ui/tooltip.svelte";

  let { names }: { names: string[] } = $props();

  const label = $derived(names.join(", "));
  const tooltip = useTooltip(() => label);
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<li
  {@attach tooltip}
  aria-label={`${names.length} more: ${label}`}
  class="ext-collaboration-avatar ext-collaboration-overflow flex ec-ext-collaboration-avatar ec-ext-collaboration-overflow items-center justify-center"
  tabindex="0"
>
  +{names.length}
</li>
