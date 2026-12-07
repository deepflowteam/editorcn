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
    "block-editor-color-swatch inline-flex size-6 rounded-[999px] border border-transparent p-0 [transition:transform_120ms_cubic-bezier(0.34,1.56,0.64,1),all_100ms_ease-out] hover:[transform:scale(1.1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid active:[transform:scale(0.96)] cursor-pointer items-center justify-center",
    variant === "text"
      ? "block-editor-color-swatch--text border-(--swatch-color) bg-transparent text-(--swatch-color)"
      : "block-editor-color-swatch--highlight border-transparent bg-(--swatch-color) text-(--swatch-check)",
    active && "block-editor-color-swatch--active",
    active && variant === "text" && "border-(--swatch-color) bg-(--swatch-color) text-(--swatch-check)",
    active && variant === "highlight" && "shadow-[0_0_0_2px_color-mix(in_srgb,var(--swatch-color)_55%,var(--popover-foreground))]"
  )}
  style:--swatch-check={checkColor}
  style:--swatch-color={color}
  onmousedown={(e) => e.preventDefault()}
  onclick={() => onSelect(color)}
>
  {#if variant === "text" && !active}
    <span class="block-editor-color-glyph text-[0.625rem] leading-none font-bold" aria-hidden="true">A</span>
  {/if}
  {#if active}
    <span
      class="block-editor-color-check flex size-3 text-(--swatch-check) [&_svg]:size-full items-center justify-center"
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
