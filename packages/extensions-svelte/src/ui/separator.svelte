<!--
  @component
  A toolbar or menu divider, port of the React `Separator`. Props:
  `orientation` (`"horizontal" | "vertical"`, default `"horizontal"`; vertical
  is a short centered rule), every `<div>` attribute, `ref` (bindable).
-->
<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
    orientation?: "horizontal" | "vertical";
    ref?: HTMLDivElement | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    orientation = "horizontal",
    children,
    ...restProps
  }: SeparatorProps = $props();
</script>

<div
  bind:this={ref}
  class={cn(
    `ext-separator ext-separator--${orientation} shrink-0 ec-ext-separator`,
    orientation === "horizontal"
      ? "ec-ext-separator-horizontal"
      : "ec-ext-separator-vertical self-center",
    className
  )}
  {...restProps}
>
  {@render children?.()}
</div>
