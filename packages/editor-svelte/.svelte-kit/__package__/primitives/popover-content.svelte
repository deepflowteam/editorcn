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
      "z-50 flex w-72 gap-2.5 rounded-lg bg-popover p-2.5 text-xs text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] ring-1 ring-border/60 duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 origin-(--bits-popover-content-transform-origin) flex-col outline-hidden",
      className
    )}
    {...restProps}
  />
</Popover.Portal>
