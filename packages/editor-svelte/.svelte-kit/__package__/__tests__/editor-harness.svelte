<script lang="ts">
  import type { Editor, Extensions } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";

  import { createEditor } from "../core/editor.svelte";
  import type { RichTextEditorLabels } from "../core/labels";
  import type { RichTextEditorVariant } from "../core/types";
  import type { RichTextEditorIcons } from "../icons/icon-types";
  import { RichTextEditor } from "../index";

  // Renders a full editor (root, toolbar, content, footer) the way an app
  // would, and exposes the Tiptap editor to the test through `getEditor`.
  let {
    content = "<p>Hello world</p>",
    extensions = [],
    editable = true,
    labels,
    icons,
    variant = "default",
    showWordCount = false,
  }: {
    content?: string;
    extensions?: Extensions;
    editable?: boolean;
    labels?: Partial<RichTextEditorLabels>;
    icons?: Partial<RichTextEditorIcons>;
    variant?: RichTextEditorVariant;
    showWordCount?: boolean;
  } = $props();

  // Options are read once, when the editor is created.
  // svelte-ignore state_referenced_locally
  const editor = createEditor({ content, extensions: [StarterKit, ...extensions] });

  export const getEditor = (): Editor | null => editor.current;
</script>

<RichTextEditor.Root editor={editor.current} {editable} {labels} {icons} {variant}>
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
      <RichTextEditor.Strikethrough />
      <RichTextEditor.Code />
      <RichTextEditor.Link />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.H1 />
      <RichTextEditor.H2 />
      <RichTextEditor.BulletList />
      <RichTextEditor.Blockquote />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Undo />
      <RichTextEditor.Redo />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>
  <RichTextEditor.Content />
  <RichTextEditor.Footer {showWordCount} />
</RichTextEditor.Root>
