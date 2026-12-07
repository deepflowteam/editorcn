<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface ButtonProps extends HTMLButtonAttributes {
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
  }: ButtonProps = $props();

  const cls = $derived(
    cn(
      "block-editor-bubble-btn flex h-7 gap-1 rounded-sm border-none bg-transparent px-1.5 text-[0.8125rem] text-popover-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out,transform_100ms_ease-out] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:[transform:scale(0.96)] [&>svg]:size-4 cursor-pointer items-center whitespace-nowrap",
      active && "block-editor-bubble-btn--active bg-accent text-primary",
      className
    )
  );
</script>

<button bind:this={ref} type="button" class={cls} {...restProps}>
  {@render children?.()}
</button>
