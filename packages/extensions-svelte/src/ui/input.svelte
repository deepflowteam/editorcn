<!--
  @component
  A text input, port of the React `Input`. Props: every `<input>` attribute
  and event handler, `value` (bindable: `bind:value`), `ref` (bindable
  `HTMLInputElement`).
-->
<script lang="ts" module>
  import type { HTMLInputAttributes } from "svelte/elements";

  export interface InputProps extends HTMLInputAttributes {
    ref?: HTMLInputElement | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    value = $bindable(),
    class: className,
    ...restProps
  }: InputProps = $props();
</script>

<input
  bind:this={ref}
  bind:value
  class={cn("ext-input ec-ext-input outline-none", className)}
  {...restProps}
/>
