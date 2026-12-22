<script lang="ts" module>
  import type { RichTextEditorVariant } from "@editorcn/editor-svelte";
  import type { AiTransport } from "@editorcn/extensions-svelte/ai";
  import type { MentionItem } from "@editorcn/extensions-svelte/mention";
  import type { Content, JSONContent } from "@tiptap/core";

  export interface FullEditorProps {
    aiTransport?: AiTransport;
    class?: string;
    content?: Content;
    markdownFilename?: string;
    onChange?: (content: JSONContent) => void;
    placeholder?: string;
    searchUsers?: (query: string) => MentionItem[] | Promise<MentionItem[]>;
    variant?: RichTextEditorVariant;
  }
</script>

<script lang="ts">
  import {
    createEditor,
    Link,
    RichTextEditor,
    TwitterEmbed,
    YouTubeEmbed,
  } from "@editorcn/editor-svelte";
  import { Ai } from "@editorcn/extensions-svelte/ai";
  import AiBubbleButton from "@editorcn/extensions-svelte/ai/bubble-button.svelte";
  import AiMenu from "@editorcn/extensions-svelte/ai/menu.svelte";
  import { Callout } from "@editorcn/extensions-svelte/callout";
  import { CodeBlock } from "@editorcn/extensions-svelte/code-block";
  import { Embed } from "@editorcn/extensions-svelte/embed";
  import {
    ImagePlaceholder,
    ResizableImage,
  } from "@editorcn/extensions-svelte/image-placeholder";
  import { Markdown } from "@editorcn/extensions-svelte/markdown";
  import { Mention } from "@editorcn/extensions-svelte/mention";
  import { Mermaid } from "@editorcn/extensions-svelte/mermaid";
  import { PasteCleanup } from "@editorcn/extensions-svelte/paste-cleanup";
  import { Table } from "@editorcn/extensions-svelte/table";
  import TableHoverOverlay from "@editorcn/extensions-svelte/table/table-hover-overlay.svelte";
  import { CharacterCount } from "@tiptap/extension-character-count";
  import { Color } from "@tiptap/extension-color";
  import { Highlight } from "@tiptap/extension-highlight";
  import { Placeholder } from "@tiptap/extension-placeholder";
  import { Subscript } from "@tiptap/extension-subscript";
  import { Superscript } from "@tiptap/extension-superscript";
  import { TextAlign } from "@tiptap/extension-text-align";
  import { TextStyle } from "@tiptap/extension-text-style";
  import { Underline } from "@tiptap/extension-underline";
  import { StarterKit } from "@tiptap/starter-kit";

  import { cn } from "$lib/utils.js";

  import FullEditorToolbar from "./toolbar.svelte";

  import "@editorcn/editor-svelte/style.css";
  import "@editorcn/extensions-svelte/ai/style.css";
  import "@editorcn/extensions-svelte/callout/style.css";
  import "@editorcn/extensions-svelte/code-block/style.css";
  import "@editorcn/extensions-svelte/image-placeholder/style.css";
  import "@editorcn/extensions-svelte/mention/style.css";
  import "@editorcn/extensions-svelte/table/style.css";

  let {
    aiTransport,
    class: className,
    content,
    markdownFilename = "document.md",
    onChange,
    placeholder = "Start typing...",
    searchUsers = () => [],
    variant = "default",
  }: FullEditorProps = $props();

  // Options are read once, when the editor is created.
  // svelte-ignore state_referenced_locally
  const options = { aiTransport, content, placeholder, searchUsers };

  const editor = createEditor({
    content: options.content,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        link: false,
        underline: false,
      }),
      Link,
      Underline,
      TextStyle,
      Color.configure({ types: ["textStyle"] }),
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      TwitterEmbed,
      YouTubeEmbed,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: options.placeholder }),
      CharacterCount,
      CodeBlock,
      Embed,
      Callout,
      Mermaid,
      Table.configure({ resizable: true }),
      ResizableImage,
      ImagePlaceholder,
      Markdown.configure({ pasteMarkdown: true }),
      PasteCleanup,
      Mention.configure({
        debounce: 0,
        heading: "People",
        items: options.searchUsers,
      }),
      ...(options.aiTransport
        ? [Ai.configure({ transport: options.aiTransport })]
        : []),
    ],
    onUpdate: ({ editor: current }) => onChange?.(current.getJSON()),
  });
</script>

<div class={cn("relative", className)}>
  <RichTextEditor.Root editor={editor.current} {variant}>
    <FullEditorToolbar
      ai={Boolean(options.aiTransport)}
      editor={editor.current}
      {markdownFilename}
    />
    <RichTextEditor.BubbleMenu editor={editor.current}>
      {#if options.aiTransport}
        <AiBubbleButton editor={editor.current} />
      {/if}
    </RichTextEditor.BubbleMenu>
    <RichTextEditor.Content class="px-2" />
    <RichTextEditor.Footer showWordCount />
  </RichTextEditor.Root>
  <TableHoverOverlay editor={editor.current} />
  {#if options.aiTransport}
    <AiMenu editor={editor.current} />
  {/if}
</div>
