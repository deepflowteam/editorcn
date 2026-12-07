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
      "block-editor-bubble-btn flex ec-block-editor-bubble-btn cursor-pointer items-center whitespace-nowrap",
      active && "block-editor-bubble-btn--active ec-block-editor-bubble-btn-active",
      className
    )
  );
</script>

<button bind:this={ref} type="button" class={cls} {...restProps}>
  {@render children?.()}
</button>
