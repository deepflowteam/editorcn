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
      "rte-bubble-btn flex h-8 min-w-8 gap-1 rounded-md border-none bg-transparent px-2 text-[0.8125rem] font-medium text-popover-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out,scale_100ms_ease-out] hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring/50 focus-visible:-outline-offset-2 active:scale-96 cursor-pointer items-center justify-center whitespace-nowrap",
      active && "rte-bubble-btn--active bg-muted text-foreground",
      className
    )
  );
</script>

<button bind:this={ref} type="button" class={cls} {...restProps}>
  {@render children?.()}
</button>
