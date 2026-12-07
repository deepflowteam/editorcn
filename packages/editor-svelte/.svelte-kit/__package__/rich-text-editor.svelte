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
    "rte-root relative rounded-xl border border-(--rte-hairline) bg-background [--rte-float-shadow:0_8px_30px_-12px_rgb(0_0_0/0.15)] [--rte-hairline:color-mix(in_srgb,var(--border)_60%,transparent)] [--rte-strip:color-mix(in_srgb,var(--muted)_50%,var(--background))] [transition:border-color_150ms_ease-out] [&_.rte-editor-icon]:size-4 [&_.rte-editor-icon]:shrink-0",
    variant === "default" && "bg-(--rte-strip) p-1",
    variant !== "default" && `rte-root--${variant}`,
    variant === "compact" && "rounded-lg data-[variant=compact]:[&_.rte-editor-icon]:size-3.5",
    className
  )}
  data-variant={variant}
>
  <TooltipHost tether={tooltip} side="bottom">
    {@render children?.()}
  </TooltipHost>
</div>
