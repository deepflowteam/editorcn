<!--
  @component
  The panel of one tab (`role="tabpanel"`), port of the React `TabsContent`.
  Rendered only while its `value` is selected. Must be inside `Tabs`.

  Props: `value` (required), every `<div>` attribute, `ref` (bindable),
  `children` snippet.
-->
<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
    value: string;
  }
</script>

<script lang="ts">
  import { useTabs } from "./tabs-context";
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    value,
    children,
    ...restProps
  }: TabsContentProps = $props();

  const tabs = useTabs();
</script>

{#if tabs.value === value}
  <div
    bind:this={ref}
    role="tabpanel"
    class={cn("ext-tabs-content ec-ext-tabs-content", className)}
    {...restProps}
  >
    {@render children?.()}
  </div>
{/if}
