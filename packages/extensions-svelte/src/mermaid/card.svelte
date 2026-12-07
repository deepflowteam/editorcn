<!--
  @component
  The diagram as shown outside editing, with hover actions (copy source, and
  while editable: edit, delete). `MermaidCard` inside the React `view.tsx`.
-->
<script lang="ts" module>
  export interface MermaidCardProps {
    editable: boolean;
    onDelete: () => void;
    onEdit: () => void;
    selected: boolean;
    value: string;
  }

  const ICON_BUTTON_CLASS = "ec-ext-mermaid-icon-btn";
</script>

<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import Copy from "@lucide/svelte/icons/copy";
  import Pencil from "@lucide/svelte/icons/pencil";
  import Trash from "@lucide/svelte/icons/trash";

  import { useToolbar } from "../core/context";
  import Button from "../ui/button.svelte";
  import { cn } from "../ui/utils";
  import MermaidPreview from "./preview.svelte";
  import { useCopy } from "./use-copy.svelte";

  let { editable, onDelete, onEdit, selected, value }: MermaidCardProps =
    $props();

  const clipboard = useCopy(() => value);
  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions (same double-click handler as the React card) -->
<div
  class={cn(
    "ext-mermaid-box group/mermaid ec-ext-mermaid-box relative select-none",
    selected && "ec-ext-mermaid-box-selected"
  )}
  contenteditable="false"
  ondblclick={editable ? onEdit : undefined}
>
  <div
    class="ext-mermaid-actions absolute top-2 right-2 z-10 flex items-center ec-ext-mermaid-actions"
  >
    <Button
      size="icon-sm"
      class={ICON_BUTTON_CLASS}
      aria-label={labels.copySource}
      tooltip={clipboard.copied ? labels.copied : labels.copySource}
      disabled={!value}
      onclick={clipboard.copy}
    >
      {#if clipboard.copied}
        <Check />
      {:else}
        <Copy />
      {/if}
    </Button>
    {#if editable}
      <Button
        size="icon-sm"
        class={ICON_BUTTON_CLASS}
        tooltip={labels.editDiagram}
        onclick={onEdit}
      >
        <Pencil />
      </Button>
      <div class="ec-ext-mermaid-toolbar-separator"></div>
      <Button
        size="icon-sm"
        class={cn(ICON_BUTTON_CLASS, "ec-ext-mermaid-delete")}
        tooltip={labels.deleteDiagram}
        onclick={onDelete}
      >
        <Trash />
      </Button>
    {/if}
  </div>
  <MermaidPreview {value} class="ec-ext-mermaid-card-preview" />
</div>
