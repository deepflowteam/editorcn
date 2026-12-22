<script lang="ts" module>
  import type { AiTransport } from "@editorcn/extensions-svelte/ai";
  import type { MentionItem } from "@editorcn/extensions-svelte/mention";
  import type { Content, JSONContent } from "@tiptap/core";

  export interface FullBlockEditorProps {
    aiTransport?: AiTransport;
    class?: string;
    content?: Content;
    markdownFilename?: string;
    onChange?: (content: JSONContent) => void;
    placeholder?: string;
    searchUsers?: (query: string) => MentionItem[] | Promise<MentionItem[]>;
  }
</script>

<script lang="ts">
  import {
    BlockEditor,
    createEditor,
    getSlashCommandSuggestion,
    SlashCommand,
  } from "@editorcn/block-editor-svelte";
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
  import { Toggle } from "@editorcn/extensions-svelte/toggle";
  import { Color } from "@tiptap/extension-color";
  import { Highlight } from "@tiptap/extension-highlight";
  import { Link } from "@tiptap/extension-link";
  import { Placeholder } from "@tiptap/extension-placeholder";
  import { TaskItem } from "@tiptap/extension-task-item";
  import { TaskList } from "@tiptap/extension-task-list";
  import { TextAlign } from "@tiptap/extension-text-align";
  import { TextStyle } from "@tiptap/extension-text-style";
  import { Underline } from "@tiptap/extension-underline";
  import { StarterKit } from "@tiptap/starter-kit";

  import { cn } from "$lib/utils.js";

  import { createSlashItems } from "./slash-items";

  import "@editorcn/block-editor-svelte/style.css";
  import "@editorcn/extensions-svelte/ai/style.css";
  import "@editorcn/extensions-svelte/callout/style.css";
  import "@editorcn/extensions-svelte/code-block/style.css";
  import "@editorcn/extensions-svelte/image-placeholder/style.css";
  import "@editorcn/extensions-svelte/mention/style.css";
  import "@editorcn/extensions-svelte/table/style.css";
  import "@editorcn/extensions-svelte/toggle/style.css";

  let {
    aiTransport,
    class: className,
    content,
    markdownFilename = "document.md",
    onChange,
    placeholder = "Type / for commands...",
    searchUsers = () => [],
  }: FullBlockEditorProps = $props();

  // Options are read once, when the editor is created.
  // svelte-ignore state_referenced_locally
  const options = {
    aiTransport,
    content,
    markdownFilename,
    placeholder,
    searchUsers,
  };

  const editor = createEditor({
    content: options.content,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
        link: false,
        underline: false,
      }),
      Placeholder.configure({ placeholder: options.placeholder }),
      Underline,
      TextStyle,
      Color.configure({ types: ["textStyle"] }),
      Highlight.configure({ multicolor: true }),
      TaskList,
      TaskItem.configure({ nested: true }),
      CodeBlock,
      Embed,
      Callout,
      Toggle,
      Mermaid,
      SlashCommand.configure({
        suggestion: getSlashCommandSuggestion(
          createSlashItems(options.markdownFilename, Boolean(options.aiTransport))
        ),
      }),
      ...(options.aiTransport
        ? [Ai.configure({ transport: options.aiTransport })]
        : []),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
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
      Link.configure({
        autolink: true,
        defaultProtocol: "https",
        openOnClick: true,
        protocols: ["http", "https"],
      }),
    ],
    onUpdate: ({ editor: current }) => onChange?.(current.getJSON()),
  });
</script>

{#snippet aiBubbleItems()}
  <AiBubbleButton class="h-7" editor={editor.current} />
{/snippet}

<div class={cn("relative", className)}>
  <BlockEditor.Root
    bubbleMenuItems={options.aiTransport ? aiBubbleItems : undefined}
    class="px-2"
    editor={editor.current}
  />
  <TableHoverOverlay editor={editor.current} />
  {#if options.aiTransport}
    <AiMenu editor={editor.current} />
  {/if}
</div>
