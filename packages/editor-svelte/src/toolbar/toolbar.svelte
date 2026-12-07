<script lang="ts">
  import { getRichTextEditorContext } from "../core/context";
  import type { RichTextEditorToolbarProps } from "../core/types";
  import { cn } from "../ui/utils";

  let {
    children,
    class: className,
    sticky = false,
    stickyOffset = 0,
  }: RichTextEditorToolbarProps = $props();

  const context = getRichTextEditorContext();
  let toolbar = $state<HTMLDivElement | null>(null);

  // Groups draw their separator before themselves, so when the toolbar wraps,
  // the first group on each new row would start with a stray separator. CSS
  // can't tell which flex item starts a line, so mark those groups here. The
  // marker only makes the separator invisible (it keeps its width), so marking
  // never changes the layout it was computed from and can't oscillate.
  const GROUPS = ":scope > .rte-controls-group";

  $effect(() => {
    const element = toolbar;
    if (!element || typeof ResizeObserver === "undefined") {
      return;
    }
    const mark = () => {
      let previous: DOMRect | null = null;
      for (const group of element.querySelectorAll<HTMLElement>(GROUPS)) {
        if (group.getClientRects().length === 0) {
          continue;
        }
        const rect = group.getBoundingClientRect();
        const startsLine = previous !== null && rect.top >= previous.bottom - 1;
        group.toggleAttribute("data-line-start", startsLine);
        previous = rect;
      }
    };
    // Watch the toolbar and every group, so controls appearing or resizing
    // inside a group re-mark rows even when the toolbar's size stays the same.
    const resize = new ResizeObserver(mark);
    const observeAll = () => {
      resize.disconnect();
      resize.observe(element);
      for (const group of element.querySelectorAll<HTMLElement>(GROUPS)) {
        resize.observe(group);
      }
    };
    // Only child list changes: the marker attribute never re-triggers this.
    const mutation = new MutationObserver(() => {
      observeAll();
      mark();
    });
    mutation.observe(element, { childList: true });
    observeAll();
    mark();
    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
  });

  const top = $derived(
    typeof stickyOffset === "number" ? `${stickyOffset}px` : stickyOffset
  );
</script>

{#if context.editable}
  <div
    bind:this={toolbar}
    class={cn(
      "rte-toolbar ec-rte-toolbar top-[var(--rte-sticky-offset,0px)] z-1 flex flex-wrap items-center justify-center",
      "[@media(max-width:640px)]:justify-start [@media(max-width:640px)]:flex-nowrap [@media(max-width:640px)]:overflow-x-auto ec-rte-toolbar-mobile [@media(max-width:640px)]:[&::-webkit-scrollbar]:hidden",
      context.variant !== "default" && `rte-toolbar--${context.variant}`,
      context.variant === "default" && "ec-rte-toolbar-variant-default",
      context.variant === "subtle" && "ec-rte-toolbar-variant-subtle",
      context.variant === "compact" && "ec-rte-toolbar-variant-compact",
      sticky && "ec-rte-toolbar-sticky sticky",
      sticky && context.variant === "default" && "ec-rte-toolbar-sticky-default",
      className
    )}
    data-sticky={sticky ? "" : undefined}
    style:top={sticky ? top : undefined}
  >
    {@render children?.()}
  </div>
{/if}
