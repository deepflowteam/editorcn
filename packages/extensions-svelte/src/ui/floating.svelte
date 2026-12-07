<!--
  @component
  Shared implementation of `Popover` and `DropdownMenu` (internal; use those).

  Renders `trigger` with the props it needs and, while `open`, the `children`
  in a fixed wrapper portalled to `document.body` (`data-ext-floating`,
  `z-index: 60`) and positioned by `useFloating`.

  - `open` is bindable: `bind:open` or `open` plus `onOpenChange` (controlled),
    or neither (uncontrolled; it starts closed). Every change, from the trigger,
    Escape or an outside pointerdown, sets `open` and calls `onOpenChange`.
  - `trigger` receives `FloatingTriggerProps` to spread on the trigger element
    or component (`<Button {...props}>`): `aria-expanded`, `aria-haspopup`,
    an `onclick` that toggles, and the anchor attachment (a symbol key). Spread
    them last, or merge them with `mergeProps` to keep your own `onclick`.
-->
<script lang="ts" module>
  import type { Snippet } from "svelte";
  import { createAttachmentKey } from "svelte/attachments";
  import type { Attachment } from "svelte/attachments";

  import type { FloatingAlign, FloatingSide } from "./use-floating.svelte";

  /** What the `trigger` snippet receives; spread it on the trigger element. */
  export interface FloatingTriggerProps {
    "aria-expanded": boolean;
    "aria-haspopup": "dialog" | "menu";
    onclick: (event: MouseEvent) => void;
    [key: symbol]: Attachment<HTMLElement>;
  }

  export interface FloatingProps {
    align?: FloatingAlign;
    children?: Snippet;
    /** Classes for the portalled wrapper. */
    class?: string;
    haspopup: "dialog" | "menu";
    onOpenChange?: (open: boolean) => void;
    open?: boolean;
    /** The portalled wrapper element, while open. */
    ref?: HTMLDivElement | null;
    side?: FloatingSide;
    sideOffset?: number;
    trigger: Snippet<[FloatingTriggerProps]>;
  }

  const anchorKey = createAttachmentKey();
</script>

<script lang="ts">
  import { useFloating } from "./use-floating.svelte";

  let {
    align = "center",
    children,
    class: className,
    haspopup,
    onOpenChange,
    open = $bindable(false),
    ref = $bindable(null),
    side = "bottom",
    sideOffset = 4,
    trigger,
  }: FloatingProps = $props();

  const setOpen = (next: boolean) => {
    open = next;
    onOpenChange?.(next);
  };

  const floating = useFloating(() => ({
    align,
    onOpenChange: setOpen,
    side,
    sideOffset,
  }));

  // Render the children only once the wrapper is in `document.body`, like a
  // React portal: their effects (focusing an item on open, for one) would
  // otherwise run before the move, which drops focus.
  let placed = $state(false);

  const place: Attachment<HTMLElement> = (node) => {
    const cleanup = floating.floating(node);
    placed = true;
    return () => {
      placed = false;
      cleanup?.();
    };
  };

  const triggerProps: FloatingTriggerProps = $derived({
    "aria-expanded": open,
    "aria-haspopup": haspopup,
    onclick: () => {
      setOpen(!open);
    },
    [anchorKey]: floating.reference,
  });
</script>

{@render trigger(triggerProps)}
{#if open}
  <div
    bind:this={ref}
    {@attach place}
    data-ext-floating
    class={className}
    style="position: fixed; z-index: 60;"
  >
    {#if placed}
      {@render children?.()}
    {/if}
  </div>
{/if}
