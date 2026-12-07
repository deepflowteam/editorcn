<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";

  import { cn } from "../ui/utils";

  let {
    ref = $bindable(null),
    value = $bindable(),
    class: className,
    ...restProps
  }: HTMLInputAttributes & { ref?: HTMLInputElement | null } = $props();
</script>

<input
  bind:this={ref}
  bind:value
  data-slot="input"
  class={cn(
    "ec-rte-input outline-none file:inline-flex disabled:pointer-events-none disabled:cursor-not-allowed",
    className
  )}
  {...restProps}
/>
