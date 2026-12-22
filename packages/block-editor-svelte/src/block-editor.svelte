<script lang="ts">
  import Content from "./content.svelte";
  import { setBlockEditorContext } from "./core/context";
  import { DEFAULT_BLOCK_EDITOR_LABELS } from "./core/labels";
  import type { BlockEditorProps } from "./core/types";
  import { DEFAULT_ICONS } from "./icons/icons";
  import { cn } from "./ui/utils";

  let {
    bubbleMenuItems,
    editor,
    children,
    class: className,
    labels,
    icons,
    preset = "block",
  }: BlockEditorProps = $props();

  const mergedLabels = $derived({ ...DEFAULT_BLOCK_EDITOR_LABELS, ...labels });
  const mergedIcons = $derived({ ...DEFAULT_ICONS, ...icons });

  setBlockEditorContext({
    get bubbleMenuItems() {
      return bubbleMenuItems;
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
  });
</script>

<div class={cn("block-editor relative flex flex-col ec-block-editor", className)}>
  {#if children}
    {@render children()}
  {:else}
    <Content />
  {/if}
</div>
