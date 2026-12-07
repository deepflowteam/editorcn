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
      "block-editor-bubble-dropdown-item relative z-1 flex w-full gap-2 rounded-sm border-none bg-transparent px-2 py-1.5 text-left text-[0.8125rem] text-muted-foreground [transition:background-color_100ms_ease-out,color_100ms_ease-out,transform_100ms_ease-out] hover:text-foreground focus-visible:text-foreground active:[transform:scale(0.98)] cursor-pointer items-center",
      active &&
        "block-editor-bubble-dropdown-item--active bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary [&_.block-editor-bubble-dropdown-icon]:text-primary",
      danger &&
        "block-editor-bubble-dropdown-item--danger text-[color:var(--destructive,#ef4444)] hover:bg-[color-mix(in_srgb,var(--destructive,#ef4444)_10%,transparent)] hover:text-[color:var(--destructive,#ef4444)] focus-visible:hover:text-[color:var(--destructive,#ef4444)]",
      className
    )
  );
</script>

<button bind:this={ref} type="button" data-dropdown-item class={cls} {...restProps}>
  {@render children?.()}
</button>
