<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface SlashMenuSearchProps extends HTMLAttributes<HTMLDivElement> {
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
  }: SlashMenuSearchProps = $props();
</script>

<div bind:this={ref} class={cn("block-editor-slash-menu-search flex h-10 gap-2 border-b border-border/60 bg-popover px-3 text-muted-foreground [&_svg]:size-4 shrink-0 items-center [&_svg]:shrink-0", className)} {...restProps}>
  {@render children?.()}
</div>
