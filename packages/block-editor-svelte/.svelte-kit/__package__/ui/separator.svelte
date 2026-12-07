<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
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
  }: SeparatorProps = $props();
</script>

<div bind:this={ref} class={cn("block-editor-bubble-separator mx-0.5 h-5 w-px bg-border shrink-0", className)} {...restProps}>
  {@render children?.()}
</div>
