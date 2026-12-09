<script lang="ts">
  import type { Editor } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";

  import { createEditor } from "../core/editor.svelte";
  import { RichTextEditor } from "../index";

  // A bubble menu with one custom item before the built-in buttons.
  const editor = createEditor({
    content: "<p>Hello world</p>",
    extensions: [StarterKit],
  });

  export const getEditor = (): Editor | null => editor.current;
</script>

<RichTextEditor.Root editor={editor.current}>
  <RichTextEditor.BubbleMenu editor={editor.current}>
    <button type="button" data-testid="custom-item">Custom</button>
  </RichTextEditor.BubbleMenu>
  <RichTextEditor.Content />
</RichTextEditor.Root>
