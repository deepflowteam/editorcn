<!--
  @component
  Toolbar and node-view button, port of the React `Button`.

  Props: every `<button>` attribute and event handler, plus
  - `active` (default `false`): pressed look, `aria-pressed`, `data-state="on"`
    (otherwise `data-state="off"`; a `data-state` you pass wins).
  - `danger` (default `false`): destructive colors.
  - `size`: `"default" | "icon" | "icon-sm"` (default `"default"`).
  - `tooltip`: text of the shared tooltip shown on hover and keyboard focus;
    also the `aria-label` when none is given.
  - `tooltipSide`: `"bottom" | "top"` (default `"bottom"`).
  - `type` (default `"button"`), `ref` (bindable `HTMLButtonElement`),
    `children` snippet.

  Works as a `Popover` / `DropdownMenu` trigger: `<Button {...props}>` inside
  their `trigger` snippet (the anchor attachment passes through the spread).
-->
<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  import type { TooltipSide } from "./tooltip.svelte";

  export type ButtonSize = "default" | "icon" | "icon-sm";

  export interface ButtonProps extends HTMLButtonAttributes {
    active?: boolean;
    danger?: boolean;
    ref?: HTMLButtonElement | null;
    size?: ButtonSize;
    tooltip?: string;
    tooltipSide?: TooltipSide;
  }

  const sizeClasses: Record<ButtonSize, string> = {
    default: "ec-ext-btn-default",
    icon: "ext-btn--icon ec-ext-btn-icon",
    "icon-sm": "ext-btn--icon-sm ec-ext-btn-icon-sm",
  };
</script>

<script lang="ts">
  import { useTooltip } from "./tooltip.svelte";
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    active = false,
    danger = false,
    size = "default",
    tooltip,
    tooltipSide,
    type = "button",
    "aria-label": ariaLabel,
    children,
    ...restProps
  }: ButtonProps = $props();

  const attachTooltip = useTooltip(
    () => tooltip,
    () => tooltipSide
  );

  const cls = $derived(
    cn(
      "ext-btn inline-flex ec-ext-btn shrink-0 cursor-pointer items-center justify-center whitespace-nowrap outline-none disabled:pointer-events-none [&>svg]:shrink-0",
      sizeClasses[size],
      active && "ext-btn--active ec-ext-btn-active",
      danger && "ext-btn--danger ec-ext-btn-danger",
      className
    )
  );
</script>

<button
  bind:this={ref}
  {type}
  class={cls}
  data-state={active ? "on" : "off"}
  aria-label={ariaLabel ?? tooltip}
  aria-pressed={active}
  {@attach attachTooltip}
  {...restProps}
>
  {@render children?.()}
</button>
