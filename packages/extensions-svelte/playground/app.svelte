<script lang="ts">
  import { Color } from "@tiptap/extension-color";
  import { Highlight } from "@tiptap/extension-highlight";
  import { Link } from "@tiptap/extension-link";
  import { TaskItem, TaskList } from "@tiptap/extension-list";
  import { Placeholder } from "@tiptap/extension-placeholder";
  import { TextAlign } from "@tiptap/extension-text-align";
  import { TextStyle } from "@tiptap/extension-text-style";
  import { StarterKit } from "@tiptap/starter-kit";

  import {
    BlockEditor,
    createEditor,
    defaultSlashCommandItems,
    getSlashCommandSuggestion,
    SlashCommand,
  } from "../../block-editor-svelte/src/index";
  import {
    Ai,
    AiBubbleButton,
    AiMenu,
    aiSlashCommandItem,
    AiToolbar,
    Callout,
    calloutSlashCommandItem,
    CalloutToolbar,
    CodeBlock,
    Embed,
    embedSlashCommandItem,
    Emoji,
    EmojiToolbar,
    getMarkdownSlashCommandItems,
    ImagePlaceholder,
    imagePlaceholderSlashCommandItem,
    ImagePlaceholderToolbar,
    Markdown,
    MarkdownToolbar,
    Mention,
    Mermaid,
    mermaidSlashCommandItem,
    MermaidToolbar,
    PasteCleanup,
    ResizableImage,
    Table,
    TableHoverOverlay,
    tableSlashCommandItem,
    TableToolbar,
    Toggle,
    toggleSlashCommandItem,
  } from "../src/index";
  import ToolbarProvider from "../src/core/toolbar-provider.svelte";
  import EmbedToolbar from "../src/embed/toolbar.svelte";
  import { aiDemoTransport } from "./ai-demo-transport";

  let dark = $state(false);

  $effect(() => {
    document.documentElement.classList.toggle("dark", dark);
  });

  const people = [
    { id: "ada", label: "Ada Lovelace" },
    { id: "grace", label: "Grace Hopper" },
    { id: "linus", label: "Linus Torvalds" },
    { id: "margaret", label: "Margaret Hamilton" },
  ];

  const searchUsers = (query: string) =>
    people.filter((person) =>
      person.label.toLowerCase().includes(query.toLowerCase())
    );

  const editor = createEditor({
    content: `
      <h1>Extensions on Svelte</h1>
      <p>Type <code>/</code> for blocks, <code>:</code> for emoji or <code>@</code> to mention someone.</p>
      <p>Our editor lets you write, edit and format documents quickly. Select this sentence and click Ask AI, or press Mod+J.</p>
      <div data-type="callout" data-variant="tip"><p>Callouts hold any block content.</p></div>
      <details data-type="details" open><summary>A toggle</summary><div data-type="detailsContent"><p>Hidden until you open it.</p></div></details>
      <pre><code class="language-ts">const greet = (name: string) => \`Hello, \${name}!\`;</code></pre>
      <table><tbody>
        <tr><th><p>Name</p></th><th><p>Role</p></th></tr>
        <tr><td><p>Ada</p></td><td><p>Programmer</p></td></tr>
      </tbody></table>
      <p></p>
    `,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
        link: false,
      }),
      Placeholder.configure({ placeholder: "Type / for commands..." }),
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
      Emoji,
      Ai.configure({ transport: aiDemoTransport }),
      SlashCommand.configure({
        suggestion: getSlashCommandSuggestion([
          aiSlashCommandItem,
          ...defaultSlashCommandItems,
          imagePlaceholderSlashCommandItem,
          tableSlashCommandItem,
          calloutSlashCommandItem,
          embedSlashCommandItem,
          toggleSlashCommandItem,
          mermaidSlashCommandItem,
          ...getMarkdownSlashCommandItems("document.md"),
        ]),
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table.configure({ resizable: true }),
      ResizableImage,
      ImagePlaceholder,
      Markdown.configure({ pasteMarkdown: true }),
      PasteCleanup,
      Mention.configure({ debounce: 0, heading: "People", items: searchUsers }),
      Link.configure({ autolink: true, defaultProtocol: "https" }),
    ],
  });
</script>

<main class="mx-auto flex max-w-3xl flex-col gap-4 p-8">
  <header class="flex items-center gap-3 text-sm">
    <h1 class="mr-auto text-lg font-semibold">editorcn · Svelte extensions</h1>
    <label class="flex items-center gap-1">
      <input type="checkbox" bind:checked={dark} /> Dark
    </label>
  </header>

  <ToolbarProvider editor={editor.current}>
    <div class="flex flex-wrap items-center gap-1 rounded-lg border border-border p-1">
      <AiToolbar />
      <CalloutToolbar />
      <EmbedToolbar />
      <TableToolbar />
      <ImagePlaceholderToolbar />
      <MermaidToolbar />
      <EmojiToolbar />
      <MarkdownToolbar />
    </div>

    <div class="relative">
      <BlockEditor.Root editor={editor.current} class="px-2">
        {#snippet bubbleMenuItems()}
          <AiBubbleButton editor={editor.current} class="h-7" />
        {/snippet}
      </BlockEditor.Root>
      <TableHoverOverlay editor={editor.current} />
      <AiMenu editor={editor.current} />
    </div>
  </ToolbarProvider>
</main>
