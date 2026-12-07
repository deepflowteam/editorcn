<!--
  @component
  A tab button (`role="tab"`, `aria-selected`), port of the React
  `TabsTrigger`. Clicking it selects `value`, then calls your `onclick`.
  Must be inside `Tabs`.

  Props: `value` (required), every `<button>` attribute and event handler,
  `ref` (bindable), `children` snippet.
-->
<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface TabsTriggerProps extends Omit<HTMLButtonAttributes, "value"> {
    ref?: HTMLButtonElement | null;
    value: string;
  }
</script>

<script lang="ts">
  import { useTabs } from "./tabs-context";
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    onclick,
    value,
    children,
    ...restProps
  }: TabsTriggerProps = $props();

  const tabs = useTabs();
  const isActive = $derived(tabs.value === value);

  const handleClick = (
    event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }
  ) => {
    tabs.setValue(value);
    onclick?.(event);
  };
</script>

<button
  bind:this={ref}
  aria-selected={isActive}
  class={cn(
    "ext-tabs-trigger inline-flex cursor-pointer items-center ec-ext-tabs-trigger whitespace-nowrap hover:outline-none focus-visible:outline-none [&>svg]:shrink-0",
    isActive && "ext-tabs-trigger--active ec-ext-tabs-trigger-active",
    className
  )}
  role="tab"
  type="button"
  onclick={handleClick}
  {...restProps}
>
  {@render children?.()}
</button>
