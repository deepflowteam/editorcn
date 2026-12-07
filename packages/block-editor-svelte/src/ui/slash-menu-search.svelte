<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface SlashMenuSearchProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: SlashMenuSearchProps = $props();
</script>

<div bind:this={ref} class={cn("block-editor-slash-menu-search flex ec-block-editor-slash-menu-search shrink-0 items-center [&_svg]:shrink-0", className)} {...restProps}>
  {@render children?.()}
</div>
