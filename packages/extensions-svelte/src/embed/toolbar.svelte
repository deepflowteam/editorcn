<!--
  @component
  Toolbar button that inserts an embed placeholder, port of the React
  `EmbedToolbar`.

  Props (`ToolbarComponentProps`): `class` (on the button), `editor` (else the
  `ToolbarProvider`'s), plus `label` (default `"Embed"`): the button's tooltip
  and `aria-label`.
-->
<script lang="ts" module>
  import type { ToolbarComponentProps } from "../core/types";

  export interface EmbedToolbarProps extends ToolbarComponentProps {
    label?: string;
  }
</script>

<script lang="ts">
  import SquarePlay from "@lucide/svelte/icons/square-play";

  import { useToolbarEditor } from "../core/context";
  import { extensionPresent } from "../core/detection";
  import { useEditable, useEditorState } from "../core/editor-state.svelte";
  import Button from "../ui/button.svelte";

  let {
    class: className,
    editor: editorProp,
    label = "Embed",
  }: EmbedToolbarProps = $props();

  const editor = useToolbarEditor(() => editorProp);
  const editable = useEditable(() => editor.current);

  const unavailable = useEditorState(
    () => editor.current,
    (edit) =>
      edit.isDestroyed ||
      !extensionPresent(edit, "embed") ||
      !edit.can().setEmbed("youtube")
  );
  const disabled = $derived((unavailable.current ?? true) || !editable.current);
</script>

<Button
  aria-label={label}
  class={className}
  size="icon-sm"
  {disabled}
  tooltip={label}
  onclick={() => {
    const target = editor.current;
    if (target && !target.isDestroyed && !disabled) {
      target.chain().focus().setEmbed("youtube").run();
    }
  }}
>
  <SquarePlay />
</Button>
