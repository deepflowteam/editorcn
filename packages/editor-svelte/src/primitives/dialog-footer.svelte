<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import type { HTMLAttributes } from "svelte/elements";

  import { cn } from "../ui/utils";
  import Button from "./button.svelte";

  let {
    class: className,
    showCloseButton = false,
    children,
    ...restProps
  }: HTMLAttributes<HTMLDivElement> & { showCloseButton?: boolean } = $props();
</script>

<div
  data-slot="dialog-footer"
  class={cn(
    "flex flex-col-reverse ec-rte-dialog-footer sm:flex-row sm:justify-end",
    className
  )}
  {...restProps}
>
  {@render children?.()}
  {#if showCloseButton}
    <DialogPrimitive.Close>
      {#snippet child({ props })}
        <Button {...props} variant="outline">Close</Button>
      {/snippet}
    </DialogPrimitive.Close>
  {/if}
</div>
