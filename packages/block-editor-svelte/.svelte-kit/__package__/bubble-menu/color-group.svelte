<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    title,
    children,
    class: className,
  }: { title: string; children: Snippet; class: string } = $props();
</script>

<div class="block-editor-color-section flex flex-col gap-2">
  <span class="block-editor-color-label px-0.5 text-xs leading-none font-bold text-muted-foreground">{title}</span>
  <div class={className}>{@render children()}</div>
</div>
