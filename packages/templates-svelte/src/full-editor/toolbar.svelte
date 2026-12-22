<script lang="ts">
  import { RichTextEditor } from "@editorcn/editor-svelte";
  import AiToolbar from "@editorcn/extensions-svelte/ai/toolbar.svelte";
  import CalloutToolbar from "@editorcn/extensions-svelte/callout/toolbar.svelte";
  import EmbedToolbar from "@editorcn/extensions-svelte/embed/toolbar.svelte";
  import ImagePlaceholderToolbar from "@editorcn/extensions-svelte/image-placeholder/toolbar.svelte";
  import MarkdownToolbar from "@editorcn/extensions-svelte/markdown/toolbar.svelte";
  import MermaidToolbar from "@editorcn/extensions-svelte/mermaid/toolbar.svelte";
  import TableToolbar from "@editorcn/extensions-svelte/table/toolbar.svelte";
  import type { Editor } from "@tiptap/core";

  let {
    ai = false,
    editor,
    markdownFilename,
  }: {
    ai?: boolean;
    editor: Editor | null;
    markdownFilename: string;
  } = $props();
</script>

<RichTextEditor.Toolbar>
  <RichTextEditor.ControlsGroup>
    <RichTextEditor.Bold />
    <RichTextEditor.Italic />
    <RichTextEditor.Underline />
    <RichTextEditor.Strikethrough />
    <RichTextEditor.Code />
    <RichTextEditor.ClearFormatting />
  </RichTextEditor.ControlsGroup>
  <RichTextEditor.ControlsGroup>
    <RichTextEditor.H1 />
    <RichTextEditor.H2 />
    <RichTextEditor.H3 />
    <RichTextEditor.H4 />
    <RichTextEditor.H5 />
    <RichTextEditor.H6 />
  </RichTextEditor.ControlsGroup>
  <RichTextEditor.ControlsGroup>
    <RichTextEditor.BulletList />
    <RichTextEditor.OrderedList />
    <RichTextEditor.Blockquote />
    <RichTextEditor.Hr />
  </RichTextEditor.ControlsGroup>
  <RichTextEditor.ControlsGroup>
    <RichTextEditor.AlignLeft />
    <RichTextEditor.AlignCenter />
    <RichTextEditor.AlignRight />
    <RichTextEditor.AlignJustify />
  </RichTextEditor.ControlsGroup>
  <RichTextEditor.ControlsGroup>
    <RichTextEditor.Link />
    <RichTextEditor.Unlink />
  </RichTextEditor.ControlsGroup>
  <RichTextEditor.ControlsGroup>
    <RichTextEditor.Highlight />
    <RichTextEditor.Subscript />
    <RichTextEditor.Superscript />
    <RichTextEditor.CodeBlock />
  </RichTextEditor.ControlsGroup>
  <RichTextEditor.ControlsGroup>
    <RichTextEditor.YouTubeEmbed />
    <RichTextEditor.TwitterEmbed />
  </RichTextEditor.ControlsGroup>
  {#if ai}
    <RichTextEditor.ControlsGroup>
      <AiToolbar {editor} />
    </RichTextEditor.ControlsGroup>
  {/if}
  <RichTextEditor.ControlsGroup>
    <CalloutToolbar {editor} />
    <EmbedToolbar {editor} />
    <ImagePlaceholderToolbar {editor} />
    <TableToolbar {editor} />
    <MermaidToolbar {editor} />
    <MarkdownToolbar {editor} filename={markdownFilename} />
  </RichTextEditor.ControlsGroup>
  <RichTextEditor.ControlsGroup>
    <RichTextEditor.Undo />
    <RichTextEditor.Redo />
  </RichTextEditor.ControlsGroup>
</RichTextEditor.Toolbar>
