<script lang="ts" module>
  export interface ColorSwatchProps {
    color: string;
    label: string;
    variant: "text" | "highlight";
    active?: boolean;
    onSelect: (color: string) => void;
    ref?: HTMLButtonElement | null;
  }

  const getCheckColor = (hex: string): string => {
    const value = hex.replace("#", "");
    const r = Number.parseInt(value.slice(0, 2), 16) / 255;
    const g = Number.parseInt(value.slice(2, 4), 16) / 255;
    const b = Number.parseInt(value.slice(4, 6), 16) / 255;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance > 0.5 ? "#18181b" : "#ffffff";
  };
</script>

<script lang="ts">
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    color,
    label,
    variant,
    active = false,
    onSelect,
  }: ColorSwatchProps = $props();

  const checkColor = $derived(getCheckColor(color));
</script>

<button
  bind:this={ref}
  type="button"
  aria-pressed={active}
  aria-label={label}
  title={label}
  class={cn(
    "rte-bubble-color-swatch inline-flex ec-rte-bubble-color-swatch cursor-pointer items-center justify-center",
    variant === "text"
      ? "rte-bubble-color-swatch--text ec-rte-bubble-color-swatch-text"
      : "rte-bubble-color-swatch--highlight ec-rte-bubble-color-swatch-highlight",
    active && "rte-bubble-color-swatch--active",
    active && variant === "text" && "ec-rte-bubble-color-swatch-text-active",
    active && variant === "highlight" && "ec-rte-bubble-color-swatch-highlight-active"
  )}
  style:--swatch-check={checkColor}
  style:--swatch-color={color}
  onmousedown={(e) => e.preventDefault()}
  onclick={() => onSelect(color)}
>
  {#if variant === "text" && !active}
    <span class="rte-bubble-color-glyph ec-rte-bubble-color-glyph" aria-hidden="true">A</span>
  {/if}
  {#if active}
    <span
      class="rte-bubble-color-check flex ec-rte-bubble-color-check items-center justify-center"
      aria-hidden="true"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  {/if}
</button>
