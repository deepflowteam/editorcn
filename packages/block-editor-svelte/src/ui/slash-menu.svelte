<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface SlashMenuProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: SlashMenuProps = $props();
</script>

<div bind:this={ref} class={cn("block-editor-slash-menu z-100 flex ec-block-editor-slash-menu origin-[var(--origin,0_0)] flex-col overflow-hidden", className)} {...restProps}>
  {@render children?.()}
</div>
