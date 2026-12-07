<!--
  @component
  A menu item button (`role="menuitem"`, `data-dropdown-item` so the hover
  pill finds it), port of the React `DropdownMenuItem`.

  Props: every `<button>` attribute and event handler (`role`, `aria-checked`,
  `aria-selected`, `id`, … override the defaults), plus `danger` (default
  `false`), `type` (default `"button"`), `ref` (bindable), `children` snippet.
-->
<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface DropdownMenuItemProps extends HTMLButtonAttributes {
    danger?: boolean;
    ref?: HTMLButtonElement | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    danger = false,
    type = "button",
    children,
    ...restProps
  }: DropdownMenuItemProps = $props();
</script>

<button
  bind:this={ref}
  {type}
  role="menuitem"
  data-dropdown-item
  class={cn(
    "ext-dropdown-item relative z-1 flex ec-ext-dropdown-item cursor-pointer items-center hover:outline-none focus-visible:outline-none disabled:pointer-events-none [&>svg]:shrink-0",
    danger && "ext-dropdown-item--danger ec-ext-dropdown-item-danger",
    className
  )}
  {...restProps}
>
  {@render children?.()}
</button>
