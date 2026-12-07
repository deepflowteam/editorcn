<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownProps extends HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "language" | "color";
    ref?: HTMLDivElement | null;
  }

  const variantClass: Record<string, string> = {
    color: "rte-bubble-dropdown--color min-w-auto p-2 [&_.rte-bubble-dropdown-divider]:mx-[-0.5rem] [&_.rte-bubble-dropdown-divider]:mt-2.5 [&_.rte-bubble-dropdown-divider]:mb-2",
    default: "",
    language:
      "rte-bubble-dropdown--language max-h-80 min-w-40 [scrollbar-width:thin] overflow-y-auto",
  };
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    variant = "default",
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
    const item = (target as HTMLElement).closest<HTMLElement>(
      "[data-dropdown-item]"
    );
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
      "rte-bubble-dropdown absolute top-full left-0 z-1000 mt-1.5 min-w-40 animate-rte-bubble-pop-in rounded-lg border border-[color-mix(in_srgb,var(--border)_60%,transparent)] bg-popover p-1 text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] origin-top-left",
      variantClass[variant],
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
      "rte-bubble-dropdown-pill pointer-events-none absolute top-0 left-0 z-0 rounded-sm bg-muted opacity-0 [transition:top_180ms_ease-out,left_180ms_ease-out,width_180ms_ease-out,height_180ms_ease-out,opacity_150ms_ease-out]",
      pill && "rte-bubble-dropdown-pill--visible opacity-100"
    )}
    style={pill
      ? `height: ${pill.height}px; left: ${pill.left}px; top: ${pill.top}px; width: ${pill.width}px;`
      : undefined}
  ></div>
  {@render children?.()}
</div>
