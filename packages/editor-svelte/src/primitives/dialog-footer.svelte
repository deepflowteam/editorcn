<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import type { HTMLAttributes } from "svelte/elements";

  import { findRichTextEditorContext } from "../core/context";
  import { cn } from "../ui/utils";
  import Button from "./button.svelte";

  let {
    class: className,
    showCloseButton = false,
    closeLabel,
    children,
    ...restProps
  }: HTMLAttributes<HTMLDivElement> & {
    showCloseButton?: boolean;
    /** Text of the close button; defaults to the editor's `dialogCloseLabel`. */
    closeLabel?: string;
  } = $props();

  const context = findRichTextEditorContext();
  const closeText = $derived(
    closeLabel ?? context?.labels?.dialogCloseLabel ?? "Close"
  );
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
        <Button {...props} variant="outline">{closeText}</Button>
      {/snippet}
    </DialogPrimitive.Close>
  {/if}
</div>
