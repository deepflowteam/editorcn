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
      "block-editor-slash-menu-item flex h-8 w-full gap-2.5 rounded-md border-none bg-transparent px-2 text-left text-sm text-popover-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out] focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none shrink-0 cursor-pointer items-center outline-none",
      selected &&
        "block-editor-slash-menu-item--selected bg-accent text-accent-foreground [&_.block-editor-slash-menu-item-icon]:text-foreground",
      className
    )
  );
</script>

<button bind:this={ref} type="button" class={cls} {...restProps}>
  {@render children?.()}
</button>
