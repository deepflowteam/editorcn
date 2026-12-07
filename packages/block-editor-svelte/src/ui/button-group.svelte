<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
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
  }: ButtonGroupProps = $props();
</script>

<div bind:this={ref} class={cn("block-editor-bubble-group flex items-center ec-block-editor-bubble-group", className)} {...restProps}>
  {@render children?.()}
</div>
