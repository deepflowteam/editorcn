<script lang="ts">
  import { Popover } from "bits-ui";

  import { cn } from "../ui/utils";

  let {
    ref = $bindable(null),
    class: className,
    side = "bottom",
    sideOffset = 4,
    align = "center",
    alignOffset = 0,
    ...restProps
  }: Popover.ContentProps = $props();
</script>

<Popover.Portal>
  <Popover.Content
    bind:ref
    {side}
    {sideOffset}
    {align}
    {alignOffset}
    data-slot="popover-content"
    class={cn(
      "z-50 flex ec-rte-popover-content origin-(--bits-popover-content-transform-origin) flex-col outline-hidden",
      className
    )}
    {...restProps}
  />
</Popover.Portal>
