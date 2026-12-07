<script lang="ts">
  import { findRichTextEditorContext } from "../core/context";
  import type {
    RichTextEditorControlsGroupProps,
    RichTextEditorVariant,
  } from "../core/types";
  import { cn } from "../ui/utils";

  let { children, class: className }: RichTextEditorControlsGroupProps =
    $props();

  const context = findRichTextEditorContext();

  const variantClasses: Record<RichTextEditorVariant, string> = {
    compact: "ec-rte-controls-group-variant-compact",
    default: "ec-rte-controls-group-variant-default",
    subtle: "ec-rte-controls-group-variant-subtle",
  };
</script>

<div
  class={cn(
    "rte-controls-group flex items-center empty:hidden",
    context && variantClasses[context.variant],
    className
  )}
>
  {@render children?.()}
</div>
