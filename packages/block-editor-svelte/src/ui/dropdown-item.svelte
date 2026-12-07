<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface DropdownItemProps extends HTMLButtonAttributes {
    active?: boolean;
    danger?: boolean;
    ref?: HTMLButtonElement | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    active = false,
    danger = false,
    children,
    ...restProps
  }: DropdownItemProps = $props();

  const cls = $derived(
    cn(
      "block-editor-bubble-dropdown-item relative z-1 flex ec-block-editor-bubble-dropdown-item cursor-pointer items-center",
      active &&
        "block-editor-bubble-dropdown-item--active ec-block-editor-bubble-dropdown-item-active",
      danger &&
        "block-editor-bubble-dropdown-item--danger ec-block-editor-bubble-dropdown-item-danger",
      className
    )
  );
</script>

<button bind:this={ref} type="button" data-dropdown-item class={cls} {...restProps}>
  {@render children?.()}
</button>
