<!--
  @component
  The callout's icon, port of the React `CalloutIcon`: the custom emoji when
  set, otherwise the variant's icon.
-->
<script lang="ts">
  import { CALLOUT_ICONS } from "./menu.svelte";
  import type { CalloutVariant } from "./utils";

  let { emoji, variant }: { emoji?: string | null; variant: CalloutVariant } =
    $props();

  const Icon = $derived(CALLOUT_ICONS[variant]);
</script>

{#if emoji}
  <span class="ext-callout-emoji ec-ext-callout-emoji">{emoji}</span>
{:else}
  <Icon />
{/if}
