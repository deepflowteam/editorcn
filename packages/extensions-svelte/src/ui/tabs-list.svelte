<!--
  @component
  The row of `TabsTrigger`s (`role="tablist"`), port of the React `TabsList`.
  Props: every `<div>` attribute, `ref` (bindable), `children` snippet.
-->
<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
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
  }: TabsListProps = $props();
</script>

<div
  bind:this={ref}
  role="tablist"
  class={cn("ext-tabs-list flex ec-ext-tabs-list", className)}
  {...restProps}
>
  {@render children?.()}
</div>
