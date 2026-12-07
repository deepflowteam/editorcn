<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface SlashMenuItemProps extends HTMLButtonAttributes {
    selected?: boolean;
    ref?: HTMLButtonElement | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    selected = false,
    children,
    ...restProps
  }: SlashMenuItemProps = $props();

  const cls = $derived(
    cn(
      "block-editor-slash-menu-item flex ec-block-editor-slash-menu-item shrink-0 cursor-pointer items-center outline-none",
      selected &&
        "block-editor-slash-menu-item--selected ec-block-editor-slash-menu-item-selected",
      className
    )
  );
</script>

<button bind:this={ref} type="button" class={cls} {...restProps}>
  {@render children?.()}
</button>
