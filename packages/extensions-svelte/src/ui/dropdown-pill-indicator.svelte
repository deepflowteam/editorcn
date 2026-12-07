<!--
  @component
  The pill element of `useDropdownPill`: an absolutely positioned highlight
  behind the menu items (`aria-hidden`). Pass `rect` from the helper; it is
  hidden (and its inline box removed) while `rect` is `null`. Render it as the
  first child of the menu element, which must be `position: relative`.
-->
<script lang="ts" module>
  import type { PillRect } from "./dropdown-pill.svelte";

  export interface DropdownPillIndicatorProps {
    rect: PillRect | null;
  }
</script>

<script lang="ts">
  import { cn } from "./utils";

  let { rect }: DropdownPillIndicatorProps = $props();
</script>

<div
  aria-hidden="true"
  class={cn(
    "ext-dropdown-pill pointer-events-none absolute top-0 left-0 z-0 ec-ext-dropdown-pill",
    rect && "ext-dropdown-pill--visible ec-ext-dropdown-pill-visible"
  )}
  style:height={rect ? `${rect.height}px` : undefined}
  style:left={rect ? `${rect.left}px` : undefined}
  style:top={rect ? `${rect.top}px` : undefined}
  style:width={rect ? `${rect.width}px` : undefined}
></div>
