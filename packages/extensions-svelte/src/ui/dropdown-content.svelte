<!--
  @component
  The menu panel of a `DropdownMenu` (or a standalone list such as a
  suggestion popup), port of the React `DropdownMenuContent`: `role="menu"`
  (override with `role="listbox"`), the pop-in animation and the hover pill
  that follows the hovered or focused `DropdownMenuItem`.

  Props: every `<div>` attribute and event handler, plus
  - `activeItem`: the item the pill rests on (e.g. the keyboard selection of
    a listbox). Leave it `undefined` to let the pill follow only hover/focus;
    `null` hides it.
  - `ref` (bindable `HTMLDivElement`), `children` snippet.
-->
<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownMenuContentProps extends HTMLAttributes<HTMLDivElement> {
    activeItem?: HTMLElement | null;
    ref?: HTMLDivElement | null;
  }
</script>

<script lang="ts">
  import DropdownPillIndicator from "./dropdown-pill-indicator.svelte";
  import { useDropdownPill } from "./dropdown-pill.svelte";
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    activeItem,
    class: className,
    children,
    onfocusin,
    onmouseleave,
    onmouseover,
    ...restProps
  }: DropdownMenuContentProps = $props();

  const pill = useDropdownPill(
    () => onmouseleave,
    () => activeItem
  );

  const handleFocusIn = (
    event: FocusEvent & { currentTarget: EventTarget & HTMLDivElement }
  ) => {
    pill.handlers.onfocusin(event);
    onfocusin?.(event);
  };

  const handleMouseOver = (
    event: MouseEvent & { currentTarget: EventTarget & HTMLDivElement }
  ) => {
    pill.handlers.onmouseover(event);
    onmouseover?.(event);
  };
</script>

<div
  bind:this={ref}
  role="menu"
  class={cn(
    "ext-dropdown-content relative ec-ext-dropdown-content outline-hidden",
    className
  )}
  onfocusin={handleFocusIn}
  onmouseleave={pill.handlers.onmouseleave}
  onmouseover={handleMouseOver}
  {...restProps}
>
  <DropdownPillIndicator rect={pill.rect} />
  {@render children?.()}
</div>
