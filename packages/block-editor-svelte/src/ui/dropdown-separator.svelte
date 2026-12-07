<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownSeparatorProps extends HTMLAttributes<HTMLDivElement> {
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
  }: DropdownSeparatorProps = $props();
</script>

<div bind:this={ref} class={cn("block-editor-bubble-dropdown-divider ec-block-editor-bubble-dropdown-divider", className)} {...restProps}>
  {@render children?.()}
</div>
