<script lang="ts">
  import { Tooltip } from "bits-ui";
  import type { Snippet } from "svelte";

  import { cn } from "../ui/utils";
  import type { TooltipTether } from "./tooltip";

  // One tooltip shared by every trigger tethered to it, like Base UI's
  // `createHandle` in the React editor.
  let {
    tether,
    children,
    class: className,
    side = "top",
    sideOffset = 4,
    align = "center",
    alignOffset = 0,
    delay = 0,
  }: {
    tether: TooltipTether;
    children?: Snippet;
    class?: string;
    side?: "top" | "right" | "bottom" | "left";
    sideOffset?: number;
    align?: "start" | "center" | "end";
    alignOffset?: number;
    delay?: number;
  } = $props();
</script>

<Tooltip.Provider delayDuration={delay}>
  {@render children?.()}
  <Tooltip.Root {tether}>
    {#snippet children({ payload })}
      <Tooltip.Portal>
        <Tooltip.Content
          {side}
          {sideOffset}
          {align}
          {alignOffset}
          data-slot="tooltip-content"
          class={cn(
            "z-50 inline-flex ec-rte-tooltip-content origin-(--bits-tooltip-content-transform-origin) items-center **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50",
            className
          )}
        >
          {payload}
          <Tooltip.Arrow
            class="z-50 ec-rte-tooltip-arrow data-[side=bottom]:top-1 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=top]:-bottom-2.5"
          />
        </Tooltip.Content>
      </Tooltip.Portal>
    {/snippet}
  </Tooltip.Root>
</Tooltip.Provider>
