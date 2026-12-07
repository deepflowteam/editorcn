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
    "block-editor-slash-menu-search-input ec-block-editor-slash-menu-search-input outline-none",
    className
  )}
  {...restProps}
/>
