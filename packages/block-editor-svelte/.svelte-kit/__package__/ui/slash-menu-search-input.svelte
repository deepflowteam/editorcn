<script lang="ts" module>
  import type { HTMLInputAttributes } from "svelte/elements";

  export interface SlashMenuSearchInputProps extends HTMLInputAttributes {
    ref?: HTMLInputElement | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    value = $bindable(""),
    class: className,
    ...restProps
  }: SlashMenuSearchInputProps = $props();
</script>

<input
  bind:this={ref}
  bind:value
  type="text"
  class={cn(
    "block-editor-slash-menu-search-input h-full w-full min-w-0 border-none bg-transparent text-sm [font-family:inherit] text-popover-foreground placeholder:text-muted-foreground outline-none",
    className
  )}
  {...restProps}
/>
