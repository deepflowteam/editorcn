<!--
  @component
  The panel of a `Popover`, port of the React `PopoverContent`: padding,
  surface, the pop-in animation and the hover pill that follows any
  `DropdownMenuItem` inside (so a popover can hold a menu).

  Props: every `<div>` attribute and event handler (`role`, `aria-label`,
  `style`, …), `ref` (bindable `HTMLDivElement`), `children` snippet.
-->
<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface PopoverContentProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
  }
</script>

<script lang="ts">
  import DropdownPillIndicator from "./dropdown-pill-indicator.svelte";
  import { useDropdownPill } from "./dropdown-pill.svelte";
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    children,
    onfocusin,
    onmouseleave,
    onmouseover,
    ...restProps
  }: PopoverContentProps = $props();

  const pill = useDropdownPill(() => onmouseleave);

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
  class={cn(
    "ext-popover-content relative ec-ext-popover-content outline-hidden",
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
