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

<div bind:this={ref} class={cn("block-editor-slash-menu z-100 flex w-64 max-w-[calc(100vw-1rem)] animate-block-editor-slide-in rounded-xl border border-border/60 bg-popover text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] motion-reduce:animate-none origin-[var(--origin,0_0)] flex-col overflow-hidden", className)} {...restProps}>
  {@render children?.()}
</div>
