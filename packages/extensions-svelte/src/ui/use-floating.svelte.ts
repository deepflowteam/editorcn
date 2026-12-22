/**
 * Floating positioning for popovers and dropdown menus, the runes port of
 * the React `useFloating` hook.
 *
 * ```ts
 * const floating = useFloating(() => ({ align, side, sideOffset, onOpenChange }));
 * ```
 * ```svelte
 * <button {@attach floating.reference}>…</button>
 * {#if open}
 *   <div {@attach floating.floating} data-ext-floating style="position: fixed; z-index: 60;">…</div>
 * {/if}
 * ```
 *
 * - `reference`: attachment for the trigger element (the anchor).
 * - `floating`: attachment for the floating element. While it is mounted the
 *   element is moved to `document.body` (a portal), placed next to the
 *   reference every animation frame (flipping to the opposite side when it
 *   does not fit, clamped 8px inside the viewport, with `--ext-slide-x/y` and
 *   `data-side` set for the pop-in animation), and Escape or a pointerdown
 *   outside both elements calls `onOpenChange(false)`. It also closes when the
 *   reference leaves the DOM. Mount it only while open (`{#if open}`), like
 *   the React hook renders its portal only while `open`.
 * - `side`: the side actually used after flipping (reactive), or `null` while
 *   nothing is floating.
 *
 * Options are read through a getter, so they stay reactive and the latest
 * values are used on every frame.
 */
import { untrack } from "svelte";
import type { Attachment } from "svelte/attachments";

export type FloatingSide = "bottom" | "top" | "left" | "right";
export type FloatingAlign = "start" | "center" | "end";

export interface UseFloatingOptions {
  align?: FloatingAlign;
  onOpenChange?: (open: boolean) => void;
  side?: FloatingSide;
  sideOffset?: number;
}

export interface Floating {
  /** Attachment for the floating element; portals and positions it. */
  readonly floating: Attachment<HTMLElement>;
  /** Attachment for the trigger (reference) element. */
  readonly reference: Attachment<HTMLElement>;
  /** The resolved side after flipping, `null` while nothing floats. */
  readonly side: FloatingSide | null;
}

const VIEWPORT_MARGIN = 8;

const SLIDE: Record<FloatingSide, [string, string]> = {
  bottom: ["0", "-0.5rem"],
  left: ["0.5rem", "0"],
  right: ["-0.5rem", "0"],
  top: ["0", "0.5rem"],
};

const OPPOSITE: Record<FloatingSide, FloatingSide> = {
  bottom: "top",
  left: "right",
  right: "left",
  top: "bottom",
};

const fit = (value: number, size: number, limit: number): number =>
  Math.max(VIEWPORT_MARGIN, Math.min(value, limit - size - VIEWPORT_MARGIN));

const alignOn = (
  align: FloatingAlign,
  start: number,
  length: number,
  size: number
): number => {
  if (align === "start") {
    return start;
  }
  if (align === "end") {
    return start + length - size;
  }
  return start + length / 2 - size / 2;
};

const resolveSide = (
  side: FloatingSide,
  rect: DOMRect,
  width: number,
  height: number,
  offset: number
): FloatingSide => {
  const room = {
    bottom: window.innerHeight - rect.bottom - offset - VIEWPORT_MARGIN,
    left: rect.left - offset - VIEWPORT_MARGIN,
    right: window.innerWidth - rect.right - offset - VIEWPORT_MARGIN,
    top: rect.top - offset - VIEWPORT_MARGIN,
  };
  const need = side === "bottom" || side === "top" ? height : width;
  const flipped = OPPOSITE[side];
  return room[side] < need && room[flipped] > room[side] ? flipped : side;
};

/**
 * Moves the element to `document.body` while it is mounted and removes it on
 * cleanup, like `createPortal(…, document.body)`.
 */
export const portal: Attachment<HTMLElement> = (node) => {
  document.body.append(node);
  return () => {
    node.remove();
  };
};

export const useFloating = (
  getOptions: () => UseFloatingOptions = () => ({})
): Floating => {
  let trigger: HTMLElement | null = null;
  let resolvedSide = $state<FloatingSide | null>(null);

  const close = () => {
    getOptions().onOpenChange?.(false);
  };

  const applyPosition = (content: HTMLElement) => {
    const { align = "center", side = "bottom", sideOffset = 4 } = getOptions();
    if (!trigger) {
      return;
    }
    if (!trigger.isConnected) {
      close();
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const width = content.offsetWidth;
    const height = content.offsetHeight;
    const resolved = resolveSide(side, rect, width, height, sideOffset);

    let left: number;
    let top: number;
    if (resolved === "bottom" || resolved === "top") {
      top =
        resolved === "bottom"
          ? rect.bottom + sideOffset
          : rect.top - sideOffset - height;
      left = alignOn(align, rect.left, rect.width, width);
    } else {
      left =
        resolved === "right"
          ? rect.right + sideOffset
          : rect.left - sideOffset - width;
      top = alignOn(align, rect.top, rect.height, height);
    }

    const [slideX, slideY] = SLIDE[resolved];
    content.style.left = `${fit(left, width, window.innerWidth)}px`;
    content.style.top = `${fit(top, height, window.innerHeight)}px`;
    content.style.setProperty("--ext-slide-x", slideX);
    content.style.setProperty("--ext-slide-y", slideY);
    content.dataset.side = resolved;
    if (resolvedSide !== resolved) {
      resolvedSide = resolved;
    }
  };

  const reference: Attachment<HTMLElement> = (node) => {
    trigger = node;
    return () => {
      if (trigger === node) {
        trigger = null;
      }
    };
  };

  const floating: Attachment<HTMLElement> = (node) => {
    document.body.append(node);
    // Untracked: the attachment must not re-run (and re-portal) when an
    // option changes; the frame loop below picks up new options anyway.
    untrack(() => {
      applyPosition(node);
    });
    let frame = 0;
    const follow = () => {
      applyPosition(node);
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && (trigger?.contains(target) || node.contains(target))) {
        return;
      }
      close();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        trigger?.focus();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown, true);
      resolvedSide = null;
      node.remove();
    };
  };

  return {
    floating,
    reference,
    get side() {
      return resolvedSide;
    },
  };
};
