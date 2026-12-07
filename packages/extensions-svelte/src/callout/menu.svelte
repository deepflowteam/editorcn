<!--
  @component
  The callout type menu, port of the React `CalloutMenu`: one radio item per
  variant (the current one checked and focused on open), then "use default
  icon" and "remove" when their handlers are given. ArrowUp/ArrowDown move the
  focus; choosing an item or Escape returns the focus to whatever had it when
  the menu opened.
-->
<script lang="ts" module>
  import Check from "@lucide/svelte/icons/check";
  import Info from "@lucide/svelte/icons/info";
  import Lightbulb from "@lucide/svelte/icons/lightbulb";
  import OctagonAlert from "@lucide/svelte/icons/octagon-alert";
  import SmilePlus from "@lucide/svelte/icons/smile-plus";
  import StickyNote from "@lucide/svelte/icons/sticky-note";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";

  import type { IconComponent } from "../core/icon";
  import type { ExtensionLabelKey } from "../core/labels";
  import type { CalloutVariant } from "./utils";

  export const CALLOUT_ICONS: Record<CalloutVariant, IconComponent> = {
    danger: OctagonAlert,
    info: Info,
    note: StickyNote,
    tip: Lightbulb,
    warning: TriangleAlert,
  };

  const VARIANT_LABELS: [CalloutVariant, ExtensionLabelKey][] = [
    ["info", "calloutInfo"],
    ["tip", "calloutTip"],
    ["warning", "calloutWarning"],
    ["danger", "calloutDanger"],
    ["note", "calloutNote"],
  ];

  export interface CalloutMenuProps {
    onRemove?: () => void;
    onResetEmoji?: () => void;
    onSelect: (variant: CalloutVariant) => void;
    value?: CalloutVariant | null;
  }
</script>

<script lang="ts">
  import { useToolbar } from "../core/context";
  import DropdownMenuContent from "../ui/dropdown-content.svelte";
  import DropdownMenuItem from "../ui/dropdown-item.svelte";
  import DropdownMenuSeparator from "../ui/dropdown-separator.svelte";

  let { onRemove, onResetEmoji, onSelect, value }: CalloutMenuProps = $props();

  const toolbar = useToolbar();
  let list = $state<HTMLDivElement | null>(null);

  const items = () => [
    ...(list?.querySelectorAll<HTMLElement>(":scope > [data-dropdown-item]") ??
      []),
  ];

  // Read while the menu is created, before an item takes the focus.
  const returnTo =
    typeof document !== "undefined" &&
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  let restoreFocus = false;

  $effect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        restoreFocus = true;
      }
    };
    // Window capture runs before the dropdown's document listener closes us.
    window.addEventListener("keydown", onEscape, true);
    return () => {
      window.removeEventListener("keydown", onEscape, true);
      // Svelte tears effects down while the menu may still be in the page;
      // check once it is gone, as React's unmount cleanup does.
      queueMicrotask(() => {
        const lost =
          !document.activeElement || document.activeElement === document.body;
        if (restoreFocus && lost && returnTo?.isConnected) {
          returnTo.focus();
        }
      });
    };
  });

  const choose = (action: () => void) => () => {
    restoreFocus = true;
    action();
  };

  $effect(() => {
    const current = value;
    if (!list) {
      return;
    }
    // The dropdown renders this menu once it is in the body, so focusing
    // here sticks, as in React's effect.
    const all = items();
    const index = Math.max(
      0,
      VARIANT_LABELS.findIndex(([variant]) => variant === current)
    );
    all[index]?.focus();
  });

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }
    event.preventDefault();
    const all = items();
    const current = all.indexOf(document.activeElement as HTMLElement);
    const delta = event.key === "ArrowDown" ? 1 : -1;
    all[(current + delta + all.length) % all.length]?.focus();
  };
</script>

<DropdownMenuContent
  bind:ref={list}
  aria-label={toolbar.labels.callout}
  onkeydown={onKeyDown}
  style="min-width: 10rem;"
>
  {#each VARIANT_LABELS as [variant, label] (variant)}
    {@const Icon = CALLOUT_ICONS[variant]}
    <DropdownMenuItem
      role="menuitemradio"
      aria-checked={variant === value}
      class="ext-callout-menu-item ec-ext-callout-menu-item"
      data-variant={variant}
      onclick={choose(() => onSelect(variant))}
    >
      <Icon />
      <span>{toolbar.labels[label]}</span>
      {#if variant === value}
        <Check class="ext-callout-check ec-ext-callout-check" />
      {/if}
    </DropdownMenuItem>
  {/each}
  {#if onResetEmoji || onRemove}
    <DropdownMenuSeparator />
  {/if}
  {#if onResetEmoji}
    <DropdownMenuItem onclick={choose(onResetEmoji)}>
      <SmilePlus />
      <span>{toolbar.labels.resetCalloutIcon}</span>
    </DropdownMenuItem>
  {/if}
  {#if onRemove}
    <DropdownMenuItem danger onclick={onRemove}>
      <Trash2 />
      <span>{toolbar.labels.removeCallout}</span>
    </DropdownMenuItem>
  {/if}
</DropdownMenuContent>
