<!--
  @component
  Module-only file (the default export renders nothing): the shared tooltip
  used by `Button`'s `tooltip` prop, port of the React `useTooltip`. It lives
  in a `.svelte` file because its classes are preset slots.

  `useTooltip(getText, getSide?)` must be called during component init and
  returns an attachment for the trigger element:

  ```svelte
  <script>
    const tooltip = useTooltip(() => label, () => "top");
  </script>
  <button {@attach tooltip}>…</button>
  ```

  One tooltip element (`#ext-tooltip`, `role="tooltip"`) is shared by every
  trigger and appended to `document.body` while shown. It opens on mouse
  `pointerenter` and on keyboard focus (`:focus-visible`), closes 80ms after
  `pointerleave` (unless the pointer moves onto the tooltip), on `blur`,
  `pointerdown` and Escape, and when the trigger leaves the DOM. It follows
  the trigger every frame, flips between `"bottom"` (default) and `"top"`
  when there is no room, and sets `aria-describedby` on the trigger while
  shown. `data-state="open" | "closed"` drives the in/out animations;
  `data-instant` skips the position transition when it first appears. If the
  text changes while shown the label updates; if it becomes empty the tooltip
  hides. With no text the attachment does nothing.
-->
<script lang="ts" module>
  import type { Attachment } from "svelte/attachments";

  export type TooltipSide = "bottom" | "top";

  interface TooltipState {
    arrow: HTMLSpanElement;
    frame: number;
    hideTimer: ReturnType<typeof setTimeout> | null;
    label: HTMLSpanElement;
    removeTimer: ReturnType<typeof setTimeout> | null;
    root: HTMLDivElement;
    side: TooltipSide;
    trigger: HTMLElement | null;
  }

  const TOOLTIP_ID = "ext-tooltip";
  const SIDE_OFFSET = 4;
  const VIEWPORT_MARGIN = 8;
  const ARROW_INSET = 10;
  const CLOSE_DELAY = 80;
  const EXIT_DURATION = 150;

  const ROOT_CLASS =
    "ext-tooltip fixed top-0 left-0 z-70 inline-flex ec-ext-tooltip items-center";

  const ARROW_CLASS =
    "ext-tooltip-arrow pointer-events-none absolute ec-ext-tooltip-arrow";

  let state: TooltipState | null = null;

  const describedBy = (trigger: HTMLElement, add: boolean) => {
    const ids = (trigger.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter((id) => id && id !== TOOLTIP_ID);
    if (add) {
      ids.push(TOOLTIP_ID);
    }
    if (ids.length > 0) {
      trigger.setAttribute("aria-describedby", ids.join(" "));
    } else {
      trigger.removeAttribute("aria-describedby");
    }
  };

  const clearTimers = (current: TooltipState) => {
    if (current.hideTimer) {
      clearTimeout(current.hideTimer);
      current.hideTimer = null;
    }
    if (current.removeTimer) {
      clearTimeout(current.removeTimer);
      current.removeTimer = null;
    }
  };

  const place = (current: TooltipState) => {
    const { arrow, root, trigger } = current;
    if (!trigger) {
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const width = root.offsetWidth;
    const height = root.offsetHeight;
    const below = rect.bottom + SIDE_OFFSET;
    const above = rect.top - SIDE_OFFSET - height;
    const fitsBelow = below + height <= window.innerHeight - VIEWPORT_MARGIN;
    const fitsAbove = above >= VIEWPORT_MARGIN;
    const side: TooltipSide =
      (current.side === "bottom" && (fitsBelow || !fitsAbove)) ||
      (current.side === "top" && !fitsAbove && fitsBelow)
        ? "bottom"
        : "top";
    const center = rect.left + rect.width / 2;
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(center - width / 2, window.innerWidth - width - VIEWPORT_MARGIN)
    );
    root.style.left = `${left}px`;
    root.style.top = `${side === "bottom" ? below : above}px`;
    root.style.transformOrigin = `${center - left}px ${side === "bottom" ? "0" : "100%"}`;
    root.style.setProperty(
      "--ext-slide-y",
      side === "bottom" ? "-0.5rem" : "0.5rem"
    );
    root.dataset.side = side;
    arrow.style.left = `${Math.max(ARROW_INSET, Math.min(center - left, width - ARROW_INSET))}px`;
    arrow.style.top = side === "bottom" ? "-3px" : "";
    arrow.style.bottom = side === "top" ? "-3px" : "";
  };

  const hideTooltip = () => {
    const current = state;
    if (!current?.trigger) {
      return;
    }
    clearTimers(current);
    cancelAnimationFrame(current.frame);
    describedBy(current.trigger, false);
    current.trigger = null;
    current.root.dataset.state = "closed";
    current.removeTimer = setTimeout(() => {
      current.removeTimer = null;
      current.root.remove();
    }, EXIT_DURATION);
  };

  const scheduleHide = () => {
    const current = state;
    if (!current?.trigger) {
      return;
    }
    if (current.hideTimer) {
      clearTimeout(current.hideTimer);
    }
    current.hideTimer = setTimeout(hideTooltip, CLOSE_DELAY);
  };

  const handleEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape" && state?.trigger) {
      hideTooltip();
    }
  };

  const ensureState = (): TooltipState => {
    if (state?.root.isConnected) {
      return state;
    }
    if (!state) {
      document.addEventListener("keydown", handleEscape, true);
    }
    const root = document.createElement("div");
    root.id = TOOLTIP_ID;
    root.setAttribute("role", "tooltip");
    root.dataset.extFloating = "";
    root.className = ROOT_CLASS;
    const label = document.createElement("span");
    const arrow = document.createElement("span");
    arrow.className = ARROW_CLASS;
    arrow.setAttribute("aria-hidden", "true");
    root.append(label, arrow);
    root.addEventListener("pointerenter", () => {
      if (state?.hideTimer) {
        clearTimeout(state.hideTimer);
        state.hideTimer = null;
      }
    });
    root.addEventListener("pointerleave", () => {
      scheduleHide();
    });
    state = {
      arrow,
      frame: 0,
      hideTimer: null,
      label,
      removeTimer: null,
      root,
      side: "bottom",
      trigger: null,
    };
    return state;
  };

  const follow = (current: TooltipState) => {
    cancelAnimationFrame(current.frame);
    const step = () => {
      if (!current.trigger) {
        return;
      }
      if (!current.trigger.isConnected) {
        hideTooltip();
        return;
      }
      place(current);
      current.frame = requestAnimationFrame(step);
    };
    current.frame = requestAnimationFrame(step);
  };

  const showTooltip = (
    trigger: HTMLElement,
    text: string,
    side: TooltipSide
  ) => {
    const current = ensureState();
    clearTimers(current);
    const reuse =
      current.trigger !== null &&
      current.root.isConnected &&
      current.root.dataset.state === "open";
    if (current.trigger && current.trigger !== trigger) {
      describedBy(current.trigger, false);
    }
    current.trigger = trigger;
    current.side = side;
    current.label.textContent = text;
    describedBy(trigger, true);
    if (!current.root.isConnected) {
      document.body.append(current.root);
    }
    if (reuse) {
      delete current.root.dataset.instant;
    } else {
      current.root.dataset.instant = "";
      current.root.dataset.state = "closed";
      place(current);
      current.root.getBoundingClientRect();
      current.root.dataset.state = "open";
    }
    place(current);
    follow(current);
  };

  const isFocusVisible = (element: HTMLElement) => {
    try {
      return element.matches(":focus-visible");
    } catch {
      // Environments without `:focus-visible` support (old engines, DOM
      // shims): treat every focus as visible.
      return true;
    }
  };

  /**
   * Attachment that shows the shared tooltip for its element. Call during
   * component init; `getText` and `getSide` are read when the tooltip opens,
   * so they stay reactive.
   */
  export const useTooltip = (
    getText: () => string | undefined,
    getSide: () => TooltipSide | undefined = () => "bottom"
  ): Attachment<HTMLElement> => {
    let trigger: HTMLElement | null = null;

    $effect(() => {
      const text = getText();
      if (!trigger || state?.trigger !== trigger) {
        return;
      }
      if (text) {
        state.label.textContent = text;
      } else {
        hideTooltip();
      }
    });

    const show = (element: HTMLElement) => {
      const text = getText();
      if (!text) {
        return;
      }
      trigger = element;
      showTooltip(element, text, getSide() ?? "bottom");
    };

    return (node) => {
      const handleBlur = () => {
        if (getText() && state?.trigger === node) {
          hideTooltip();
        }
      };
      const handleFocus = () => {
        if (isFocusVisible(node)) {
          show(node);
        }
      };
      const handlePointerDown = () => {
        if (getText()) {
          hideTooltip();
        }
      };
      const handlePointerEnter = (event: PointerEvent) => {
        if (event.pointerType === "mouse") {
          show(node);
        }
      };
      const handlePointerLeave = () => {
        if (getText()) {
          scheduleHide();
        }
      };
      node.addEventListener("blur", handleBlur);
      node.addEventListener("focus", handleFocus);
      node.addEventListener("pointerdown", handlePointerDown);
      node.addEventListener("pointerenter", handlePointerEnter);
      node.addEventListener("pointerleave", handlePointerLeave);
      return () => {
        node.removeEventListener("blur", handleBlur);
        node.removeEventListener("focus", handleFocus);
        node.removeEventListener("pointerdown", handlePointerDown);
        node.removeEventListener("pointerenter", handlePointerEnter);
        node.removeEventListener("pointerleave", handlePointerLeave);
        if (trigger === node && state?.trigger === node) {
          hideTooltip();
        }
        if (trigger === node) {
          trigger = null;
        }
      };
    };
  };
</script>
