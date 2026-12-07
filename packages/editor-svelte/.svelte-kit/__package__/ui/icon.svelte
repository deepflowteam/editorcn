<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface IconProps extends HTMLAttributes<HTMLSpanElement> {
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
  }: IconProps = $props();
</script>

<span
  bind:this={ref}
  class={cn(
    "rte-bubble-btn-icon flex size-4 [&_svg]:size-full shrink-0 items-center justify-center",
    className
  )}
  {...restProps}
>
  {@render children?.()}
</span>
