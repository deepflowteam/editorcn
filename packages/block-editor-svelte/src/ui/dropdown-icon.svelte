<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownIconProps extends HTMLAttributes<HTMLSpanElement> {
    ref?: HTMLSpanElement | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: DropdownIconProps = $props();
</script>

<span
  bind:this={ref}
  class={cn(
    "block-editor-bubble-dropdown-icon flex ec-block-editor-bubble-dropdown-icon shrink-0 items-center justify-center",
    className
  )}
  {...restProps}
>
  {@render children?.()}
</span>
