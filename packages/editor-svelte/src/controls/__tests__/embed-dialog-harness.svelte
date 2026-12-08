<script lang="ts">
  import type { RichTextEditorContextValue } from "../../core/context";
  import { setRichTextEditorContext } from "../../core/context";
  import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
  } from "../../primitives/dialog";
  import { createTooltipTether } from "../../primitives/tooltip";
  import TooltipHost from "../../primitives/tooltip-host.svelte";
  import Control from "../control.svelte";

  // A control that opens a dialog, like the embed controls. `inToolbar` adds
  // the toolbar's tooltip, as `InToolbar` does in the React test.
  let {
    title,
    inToolbar = false,
    onOpenChange,
  }: {
    title?: string;
    inToolbar?: boolean;
    onOpenChange?: (open: boolean) => void;
  } = $props();

  const tooltip = createTooltipTether();
  // svelte-ignore state_referenced_locally
  if (inToolbar) {
    setRichTextEditorContext({ tooltip } as RichTextEditorContextValue);
  }
</script>

{#snippet dialog()}
  <Dialog {onOpenChange}>
    <DialogTrigger>
      {#snippet child({ props })}
        <Control {...props} aria-label="Embed" {title}>icon</Control>
      {/snippet}
    </DialogTrigger>
    <DialogContent>
      <DialogTitle>Embed YouTube video</DialogTitle>
      <DialogDescription>Paste a URL.</DialogDescription>
    </DialogContent>
  </Dialog>
{/snippet}

{#if inToolbar}
  <TooltipHost tether={tooltip} side="bottom">
    {@render dialog()}
  </TooltipHost>
{:else}
  {@render dialog()}
{/if}
