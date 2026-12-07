<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface OverlayProps extends HTMLAttributes<HTMLDivElement> {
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
  }: OverlayProps = $props();
</script>

<div
  bind:this={ref}
  role="presentation"
  class={cn("block-editor-bubble-overlay fixed inset-0 z-999", className)}
  {...restProps}
>
  {@render children?.()}
</div>
