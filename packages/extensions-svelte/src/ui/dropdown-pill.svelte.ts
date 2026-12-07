/**
 * The hover pill of dropdown and popover menus, port of the React
 * `useDropdownPill`. A highlight that slides to the hovered or focused
 * `[data-dropdown-item]`.
 *
 * ```svelte
 * <script>
 *   const pill = useDropdownPill(() => onmouseleave, () => activeItem);
 * </script>
 * <div {...pill.handlers}>
 *   <DropdownPillIndicator rect={pill.rect} />
 *   …items…
 * </div>
 * ```
 *
 * - `getOnMouseLeave`: the menu's own `onmouseleave`, called after the pill
 *   moves back.
 * - `getActiveItem`: the item the pill rests on (keyboard selection).
 *   `undefined` means "no active item tracking": the pill stays where it is;
 *   `null` hides it. Whenever it changes the pill moves to it.
 * - `handlers`: `onfocusin`, `onmouseleave`, `onmouseover` for the menu
 *   element (React's `onFocus` bubbles, hence `focusin`).
 * - `rect`: the pill's box (reactive), `null` while hidden; render it with
 *   `DropdownPillIndicator`.
 * - `moveTo(item)`: move the pill to an item, or hide it with `null`.
 */
import { untrack } from "svelte";

export interface PillRect {
  height: number;
  left: number;
  top: number;
  width: number;
}

type MenuMouseEvent = MouseEvent & {
  currentTarget: EventTarget & HTMLDivElement;
};

export interface DropdownPillHandlers {
  onfocusin: (event: FocusEvent) => void;
  onmouseleave: (event: MenuMouseEvent) => void;
  onmouseover: (event: MouseEvent) => void;
}

export interface DropdownPill {
  readonly handlers: DropdownPillHandlers;
  moveTo: (item: HTMLElement | null) => void;
  readonly rect: PillRect | null;
}

const measure = (item: HTMLElement): PillRect => ({
  height: item.offsetHeight,
  left: item.offsetLeft,
  top: item.offsetTop,
  width: item.offsetWidth,
});

export const useDropdownPill = (
  getOnMouseLeave?: () => ((event: MenuMouseEvent) => void) | null | undefined,
  getActiveItem?: () => HTMLElement | null | undefined
): DropdownPill => {
  let rect = $state<PillRect | null>(null);

  const moveTo = (item: HTMLElement | null) => {
    rect = item ? measure(item) : null;
  };

  $effect(() => {
    const activeItem = getActiveItem?.();
    // undefined means "no active item tracking": leave the pill where it is.
    if (activeItem !== undefined) {
      untrack(() => {
        moveTo(activeItem);
      });
    }
  });

  const handleItemEnter = (target: EventTarget | null) => {
    const item = (target as HTMLElement | null)?.closest<HTMLElement>(
      "[data-dropdown-item]"
    );
    if (item) {
      moveTo(item);
    }
  };

  const handlers: DropdownPillHandlers = {
    onfocusin: (event) => {
      handleItemEnter(event.target);
    },
    onmouseleave: (event) => {
      moveTo(getActiveItem?.() ?? null);
      getOnMouseLeave?.()?.(event);
    },
    onmouseover: (event) => {
      handleItemEnter(event.target);
    },
  };

  return {
    handlers,
    moveTo,
    get rect() {
      return rect;
    },
  };
};
