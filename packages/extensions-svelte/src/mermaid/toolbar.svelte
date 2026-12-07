<!--
  @component
  Toolbar button that inserts a Mermaid diagram, port of the React
  `MermaidToolbar`.

  Props (`MermaidToolbarProps`): `class` (on the button), `editor` (else the
  `ToolbarProvider`'s), `label` (tooltip; defaults to the `diagram` label).
-->
<script lang="ts" module>
  import type { ToolbarComponentProps } from "../core/types";

  export interface MermaidToolbarProps extends ToolbarComponentProps {
    label?: string;
  }
</script>

<script lang="ts">
  import Workflow from "@lucide/svelte/icons/workflow";

  import { useToolbar, useToolbarEditor } from "../core/context";
  import { extensionPresent } from "../core/detection";
  import { useEditable, useEditorState } from "../core/editor-state.svelte";
  import Button from "../ui/button.svelte";

  let {
    class: className,
    editor: editorProp,
    label: labelProp,
  }: MermaidToolbarProps = $props();

  const toolbar = useToolbar();
  const label = $derived(labelProp ?? toolbar.labels.diagram);
  const editor = useToolbarEditor(() => editorProp);
  const editable = useEditable(() => editor.current);

  const unavailable = useEditorState(
    () => editor.current,
    (edit) =>
      edit.isDestroyed ||
      !extensionPresent(edit, "mermaid") ||
      !edit.can().setMermaid()
  );
  const disabled = $derived((unavailable.current ?? true) || !editable.current);
</script>

<Button
  class={className}
  size="icon-sm"
  {disabled}
  tooltip={label}
  onclick={() => {
    const target = editor.current;
    if (target && !target.isDestroyed && !disabled) {
      target.chain().focus().setMermaid().run();
    }
  }}
>
  <Workflow />
</Button>
