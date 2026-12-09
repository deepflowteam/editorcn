<!--
  @component
  Toolbar button that opens the AI menu, port of the React `AiToolbar`.

  Props: `ToolbarComponentProps` (`class` on the button, `editor`, else the
  `ToolbarProvider`'s), plus `label` (tooltip and `aria-label`, default
  `labels.aiAsk`).
-->
<script lang="ts" module>
  import type { ToolbarComponentProps } from "../core/types";

  export interface AiToolbarProps extends ToolbarComponentProps {
    label?: string;
  }
</script>

<script lang="ts">
  import Sparkles from "@lucide/svelte/icons/sparkles";

  import { useToolbar, useToolbarEditor } from "../core/context";
  import { extensionPresent } from "../core/detection";
  import { useEditable, useEditorState } from "../core/editor-state.svelte";
  import Button from "../ui/button.svelte";

  let {
    class: className,
    editor: editorProp,
    label: labelProp,
  }: AiToolbarProps = $props();

  const toolbar = useToolbar();
  const label = $derived(labelProp ?? toolbar.labels.aiAsk);
  const editor = useToolbarEditor(() => editorProp);
  const editable = useEditable(() => editor.current);

  const unavailable = useEditorState(
    () => editor.current,
    (edit) =>
      edit.isDestroyed || !extensionPresent(edit, "ai") || !edit.can().aiOpen()
  );
  const disabled = $derived((unavailable.current ?? true) || !editable.current);

  const open = () => {
    const target = editor.current;
    if (target && !target.isDestroyed && !disabled) {
      target.commands.aiOpen();
    }
  };
</script>

<Button
  class={className}
  size="icon-sm"
  {disabled}
  tooltip={label}
  onclick={open}
>
  <Sparkles />
</Button>
