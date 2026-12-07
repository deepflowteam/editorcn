<!--
  @component
  Toolbar button with a menu to import, export or copy the document as
  markdown, port of the React `MarkdownToolbar`. Disabled until the editor
  has the `Markdown` extension.

  Props: `ToolbarComponentProps` (`class`, `editor`; falls back to the
  `ToolbarProvider` editor), plus `filename` for the export (default
  `document.md`).
-->
<script lang="ts" module>
  import type { ToolbarComponentProps } from "../core/types";

  export interface MarkdownToolbarProps extends ToolbarComponentProps {
    filename?: string;
  }
</script>

<script lang="ts">
  import Copy from "@lucide/svelte/icons/copy";
  import FileDown from "@lucide/svelte/icons/file-down";
  import FileText from "@lucide/svelte/icons/file-text";
  import FileUp from "@lucide/svelte/icons/file-up";
  import type { Editor } from "@tiptap/core";

  import { useToolbar, useToolbarEditor } from "../core/context";
  import { useEditorState } from "../core/editor-state.svelte";
  import Button from "../ui/button.svelte";
  import DropdownMenuItem from "../ui/dropdown-item.svelte";
  import PopoverContent from "../ui/popover-content.svelte";
  import Popover from "../ui/popover.svelte";
  import { copyMarkdown, downloadMarkdown, importMarkdownFile } from "./files";

  let {
    class: className,
    editor: editorProp,
    filename,
  }: MarkdownToolbarProps = $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  const editor = useToolbarEditor(() => editorProp);
  let open = $state(false);

  const disabledState = useEditorState(
    () => editor.current,
    (edit) => edit.isDestroyed || !edit.markdown
  );
  const disabled = $derived(disabledState.current ?? true);

  const run = (action: (target: Editor) => unknown) => {
    open = false;
    const target = editor.current;
    if (target && !disabled) {
      action(target);
    }
  };
</script>

<Popover bind:open side="bottom" align="start" sideOffset={6}>
  {#snippet trigger(props)}
    <Button
      aria-label={labels.markdown}
      class={className}
      size="icon-sm"
      {disabled}
      tooltip={labels.markdown}
      {...props}
    >
      <FileText />
    </Button>
  {/snippet}
  <PopoverContent role="menu" style="min-width: 11rem; padding: 4px;">
    <DropdownMenuItem onclick={() => run(importMarkdownFile)}>
      <FileUp />
      {labels.importMarkdown}
    </DropdownMenuItem>
    <DropdownMenuItem
      onclick={() => run((target) => downloadMarkdown(target, filename))}
    >
      <FileDown />
      {labels.exportMarkdown}
    </DropdownMenuItem>
    <DropdownMenuItem onclick={() => run(copyMarkdown)}>
      <Copy />
      {labels.copyMarkdown}
    </DropdownMenuItem>
  </PopoverContent>
</Popover>
