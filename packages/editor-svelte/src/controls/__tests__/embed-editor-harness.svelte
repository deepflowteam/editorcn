<script lang="ts">
  import type { Editor } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";

  import { createEditor } from "../../core/editor.svelte";
  import { RichTextEditor, TwitterEmbed, YouTubeEmbed } from "../../index";

  // An editor with both embeds and their toolbar controls.
  let { content = "<p>Hello</p>", editable = true }: { content?: string; editable?: boolean } =
    $props();

  // svelte-ignore state_referenced_locally
  const editor = createEditor({
    content,
    extensions: [StarterKit, YouTubeEmbed, TwitterEmbed],
  });

  export const getEditor = (): Editor | null => editor.current;
</script>

<RichTextEditor.Root editor={editor.current} {editable}>
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.YouTubeEmbed />
      <RichTextEditor.TwitterEmbed />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>
  <RichTextEditor.Content />
</RichTextEditor.Root>
