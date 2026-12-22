<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";

  import { findRichTextEditorContext } from "../core/context";
  import { cn } from "../ui/utils";
  import Button from "./button.svelte";
  import DialogOverlay from "./dialog-overlay.svelte";

  let {
    ref = $bindable(null),
    class: className,
    children,
    showCloseButton = true,
    closeLabel,
    ...restProps
  }: DialogPrimitive.ContentProps & {
    showCloseButton?: boolean;
    /** Screen reader text of the close button; defaults to the editor's `dialogCloseLabel`. */
    closeLabel?: string;
  } = $props();

  const context = findRichTextEditorContext();
  const closeText = $derived(
    closeLabel ?? context?.labels?.dialogCloseLabel ?? "Close"
  );
</script>

<DialogPrimitive.Portal>
  <DialogOverlay />
  <DialogPrimitive.Content
    bind:ref
    data-slot="dialog-content"
    class={cn(
      "fixed top-1/2 left-1/2 z-50 grid ec-rte-dialog-content outline-none",
      className
    )}
    {...restProps}
  >
    {@render children?.()}
    {#if showCloseButton}
      <DialogPrimitive.Close data-slot="dialog-close">
        {#snippet child({ props })}
          <Button {...props} variant="ghost" class="absolute top-2 right-2" size="icon-sm">
            X
            <span class="sr-only">{closeText}</span>
          </Button>
        {/snippet}
      </DialogPrimitive.Close>
    {/if}
  </DialogPrimitive.Content>
</DialogPrimitive.Portal>
