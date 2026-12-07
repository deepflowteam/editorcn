<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface SlashMenuListProps extends HTMLAttributes<HTMLDivElement> {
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
  }: SlashMenuListProps = $props();
</script>

<div bind:this={ref} class={cn("block-editor-slash-menu-list flex ec-block-editor-slash-menu-list scroll-py-1 flex-col overflow-y-auto overscroll-contain", className)} {...restProps}>
  {@render children?.()}
</div>
