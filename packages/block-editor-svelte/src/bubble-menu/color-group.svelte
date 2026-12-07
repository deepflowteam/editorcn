<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    title,
    children,
    class: className,
  }: { title: string; children: Snippet; class: string } = $props();
</script>

<div class="block-editor-color-section flex flex-col ec-block-editor-color-section">
  <span class="block-editor-color-label ec-block-editor-color-label">{title}</span>
  <div class={className}>{@render children()}</div>
</div>
