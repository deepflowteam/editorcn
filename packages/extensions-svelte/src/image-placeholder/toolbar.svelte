<!--
  @component
  Toolbar button that inserts an image placeholder, port of the React
  `ImagePlaceholderToolbar`.

  Props (`ToolbarComponentProps`): `class` (on the button), `editor` (else the
  `ToolbarProvider`'s).
-->
<script lang="ts">
  import ImageIcon from "@lucide/svelte/icons/image";

  import { useToolbar, useToolbarEditor } from "../core/context";
  import { useEditorState } from "../core/editor-state.svelte";
  import type { ToolbarComponentProps } from "../core/types";
  import Button from "../ui/button.svelte";

  let { class: className, editor: editorProp }: ToolbarComponentProps =
    $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  const editor = useToolbarEditor(() => editorProp);

  const unavailable = useEditorState(
    () => editor.current,
    (edit) =>
      edit.isDestroyed ||
      !edit.extensionManager.extensions.some(
        (e) => e.name === "imagePlaceholder"
      )
  );
  const disabled = $derived(unavailable.current ?? true);
</script>

<Button
  aria-label={labels.image}
  class={className}
  size="icon-sm"
  {disabled}
  tooltip={labels.image}
  onclick={() => {
    const target = editor.current;
    if (target && !target.isDestroyed && !disabled) {
      target.chain().focus().insertImagePlaceholder().run();
    }
  }}
>
  <ImageIcon />
</Button>
