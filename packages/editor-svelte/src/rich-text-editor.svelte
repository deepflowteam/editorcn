<script lang="ts">
  import { setRichTextEditorContext } from "./core/context";
  import { DEFAULT_LABELS } from "./core/labels";
  import type { RichTextEditorProps } from "./core/types";
  import { DEFAULT_ICONS } from "./icons/icons";
  import { createTooltipTether } from "./primitives/tooltip";
  import TooltipHost from "./primitives/tooltip-host.svelte";
  import { cn } from "./ui/utils";

  let {
    editor,
    children,
    class: className,
    labels,
    icons,
    variant = "default",
    preset = "document",
    editable = true,
  }: RichTextEditorProps = $props();

  const mergedLabels = $derived({ ...DEFAULT_LABELS, ...labels });
  const mergedIcons = $derived({ ...DEFAULT_ICONS, ...icons });
  const tooltip = createTooltipTether();

  setRichTextEditorContext({
    get editable() {
      return editable;
    },
    get editor() {
      return editor;
    },
    get icons() {
      return mergedIcons;
    },
    get labels() {
      return mergedLabels;
    },
    get preset() {
      return preset;
    },
    tooltip,
    get variant() {
      return variant;
    },
  });

  $effect(() => {
    if (editor && !editor.isDestroyed && editor.isEditable !== editable) {
      editor.setEditable(editable);
    }
  });
</script>

<div
  class={cn(
    "rte-root relative ec-rte-root [&_.rte-editor-icon]:shrink-0",
    variant === "default" && "ec-rte-root-variant-default",
    variant !== "default" && `rte-root--${variant}`,
    variant === "compact" && "ec-rte-root-variant-compact",
    className
  )}
  data-variant={variant}
>
  <TooltipHost tether={tooltip} side="bottom">
    {@render children?.()}
  </TooltipHost>
</div>
