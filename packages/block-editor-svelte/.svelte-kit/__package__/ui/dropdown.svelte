<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownProps extends HTMLAttributes<HTMLDivElement> {
    align?: "default" | "align" | "language";
    ref?: HTMLDivElement | null;
  }

  const alignClass: Record<string, string> = {
    align: "block-editor-bubble-dropdown--align min-w-[130px]",
    default: "",
    language:
      "block-editor-bubble-dropdown--language max-h-80 min-w-40 [scrollbar-width:thin] overflow-y-auto",
  };
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    align = "default",
    children,
    onmouseleave,
    ...restProps
  }: DropdownProps = $props();

  let pill = $state<{
    height: number;
    left: number;
    top: number;
    width: number;
  } | null>(null);

  const handleItemEnter = (target: EventTarget | null) => {
    const item = (target as HTMLElement).closest<HTMLElement>("[data-dropdown-item]");
    if (!item) {
      return;
    }
    pill = {
      height: item.offsetHeight,
      left: item.offsetLeft,
      top: item.offsetTop,
      width: item.offsetWidth,
    };
  };

  const handleMouseOver = (event: MouseEvent) => {
    handleItemEnter(event.target);
  };

  // React's `onFocus` listens to `focusin`, which bubbles from the items.
  const handleFocus = (event: FocusEvent) => {
    handleItemEnter(event.target);
  };

  const handleMouseLeave = (
    event: MouseEvent & { currentTarget: EventTarget & HTMLDivElement }
  ) => {
    pill = null;
    onmouseleave?.(event);
  };

  const cls = $derived(
    cn(
      "block-editor-bubble-dropdown absolute top-full left-0 z-1000 mt-1 min-w-[150px] animate-block-editor-bubble-pop-in rounded-lg border border-border bg-popover p-1 shadow-[0_8px_24px_rgba(0,0,0,0.15)] origin-top-left",
      alignClass[align],
      className
    )
  );
</script>

<div
  bind:this={ref}
  class={cls}
  onfocusin={handleFocus}
  onmouseleave={handleMouseLeave}
  onmouseover={handleMouseOver}
  {...restProps}
>
  <div
    aria-hidden="true"
    class={cn(
      "block-editor-bubble-dropdown-pill pointer-events-none absolute top-0 left-0 z-0 rounded-sm bg-[color-mix(in_srgb,var(--primary)_6%,transparent)] opacity-0 [transition:top_220ms_cubic-bezier(0.22,1,0.36,1),left_220ms_cubic-bezier(0.22,1,0.36,1),width_220ms_cubic-bezier(0.22,1,0.36,1),height_220ms_cubic-bezier(0.22,1,0.36,1),opacity_150ms_ease-out]",
      pill &&
        "block-editor-bubble-dropdown-pill--visible opacity-100"
    )}
    style={pill
      ? `height: ${pill.height}px; left: ${pill.left}px; top: ${pill.top}px; width: ${pill.width}px;`
      : undefined}
  ></div>
  {@render children?.()}
</div>
