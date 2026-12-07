<!--
  @component
  A horizontal rule between menu items, port of the React
  `DropdownMenuSeparator`. Props: every `<div>` attribute, `ref` (bindable).
-->
<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownMenuSeparatorProps extends HTMLAttributes<HTMLDivElement> {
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
  }: DropdownMenuSeparatorProps = $props();
</script>

<div
  bind:this={ref}
  class={cn("ext-dropdown-separator ec-ext-dropdown-separator", className)}
  {...restProps}
>
  {@render children?.()}
</div>
