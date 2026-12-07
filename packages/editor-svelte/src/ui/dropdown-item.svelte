<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface DropdownItemProps extends HTMLButtonAttributes {
    active?: boolean;
    ref?: HTMLButtonElement | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    active = false,
    children,
    ...restProps
  }: DropdownItemProps = $props();

  const cls = $derived(
    cn(
      "rte-bubble-dropdown-item relative z-1 flex ec-rte-bubble-dropdown-item cursor-pointer items-center justify-start outline-none",
      active && "rte-bubble-dropdown-item--active ec-rte-bubble-dropdown-item-active",
      className
    )
  );
</script>

<button bind:this={ref} type="button" data-dropdown-item class={cls} {...restProps}>
  {@render children?.()}
</button>
