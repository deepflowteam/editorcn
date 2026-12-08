<script lang="ts">
  import {
    createEditor,
    Link,
    RichTextEditor,
    useEditorState,
  } from "@editorcn/editor-svelte";
  import { CodeBlock } from "@editorcn/extensions-svelte/code-block";
  import {
    ImagePlaceholder,
    ResizableImage,
  } from "@editorcn/extensions-svelte/image-placeholder";
  import { Markdown } from "@editorcn/extensions-svelte/markdown";
  import { PasteCleanup } from "@editorcn/extensions-svelte/paste-cleanup";
  import { Table } from "@editorcn/extensions-svelte/table";
  import TableHoverOverlay from "@editorcn/extensions-svelte/table/table-hover-overlay.svelte";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import FileText from "@lucide/svelte/icons/file-text";
  import { Color } from "@tiptap/extension-color";
  import { FontFamily } from "@tiptap/extension-font-family";
  import { Highlight } from "@tiptap/extension-highlight";
  import { Placeholder } from "@tiptap/extension-placeholder";
  import { Subscript } from "@tiptap/extension-subscript";
  import { Superscript } from "@tiptap/extension-superscript";
  import { TaskItem } from "@tiptap/extension-task-item";
  import { TaskList } from "@tiptap/extension-task-list";
  import { TextAlign } from "@tiptap/extension-text-align";
  import { TextStyle } from "@tiptap/extension-text-style";
  import { StarterKit } from "@tiptap/starter-kit";

  import { Button } from "$lib/components/ui/button/index.js";
  import { cn } from "$lib/utils.js";

  import {
    CANVAS,
    SAMPLE_COLLABORATORS,
    SAMPLE_CONTENT,
    SCROLLBAR,
  } from "./constants";
  import { collaborators as collaboratorAvatars, moreMenu } from "./header.svelte";
  import ShortcutsPopover from "./shortcuts.svelte";
  import Toolbar from "./toolbar.svelte";
  import type { SimpleDocumentEditorProps } from "./types";
  import { readState } from "./utils";

  import "@editorcn/editor-svelte/style.css";
  import "@editorcn/extensions-svelte/code-block/style.css";
  import "@editorcn/extensions-svelte/image-placeholder/style.css";
  import "@editorcn/extensions-svelte/table/style.css";

  let {
    class: className,
    collaborators = SAMPLE_COLLABORATORS,
    initialContent = SAMPLE_CONTENT,
    initialTitle = "Onboarding redesign",
    onChange,
    onShare,
    onTitleChange,
    path = ["Product", "Specs"],
  }: SimpleDocumentEditorProps = $props();

  // svelte-ignore state_referenced_locally
  let title = $state(initialTitle);

  // Options are read once, when the editor is created.
  // svelte-ignore state_referenced_locally
  const content = initialContent;

  const editor = createEditor({
    content,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
        link: false,
      }),
      Link,
      TextStyle,
      Color,
      FontFamily,
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      CodeBlock,
      Table.configure({ resizable: true }),
      ResizableImage,
      ImagePlaceholder,
      Markdown.configure({ pasteMarkdown: true }),
      PasteCleanup,
      TaskList.configure({ HTMLAttributes: { class: "rte-task-list" } }),
      TaskItem.configure({ nested: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    onUpdate: ({ editor: updated }) => onChange?.(updated.getJSON()),
  });

  const editorState = useEditorState(
    () => editor.current,
    (e) => (e ? readState(e) : null)
  );
  const snapshot = $derived(editorState.current);
  const words = $derived(snapshot?.words ?? 0);
</script>

<div
  class={cn(
    "relative overflow-hidden bg-background text-foreground flex max-h-[41rem] flex-col rounded-xl border shadow-sm",
    className
  )}
>
  <header class="flex h-12 shrink-0 items-center gap-2 border-b px-3">
    <FileText class="text-muted-foreground size-4 shrink-0" />
    <nav
      aria-label="Breadcrumb"
      class="text-muted-foreground flex min-w-0 items-center gap-1 text-sm"
    >
      {#each path as segment (segment)}
        <span class="hidden items-center gap-1 sm:flex">
          {segment}
          <ChevronRight class="size-3.5 opacity-50" />
        </span>
      {/each}
      <span class="text-foreground truncate font-medium">
        {title || "Untitled"}
      </span>
    </nav>
    <div class="ml-auto flex items-center gap-2">
      <div class="hidden sm:block">
        {@render collaboratorAvatars(collaborators)}
      </div>
      {#if onShare}
        <Button class="h-7 rounded-md px-3 text-xs" onclick={onShare} size="sm">
          Share
        </Button>
      {/if}
      {@render moreMenu(editor.current, title)}
    </div>
  </header>

  <RichTextEditor.Root
    editor={editor.current}
    variant="subtle"
    class={cn(
      "min-h-0 flex-1 overflow-y-auto rounded-none! border-0! shadow-none!",
      CANVAS,
      SCROLLBAR
    )}
  >
    <Toolbar editor={editor.current} state={snapshot} />
    <article
      class="bg-background px-4 py-5 sm:mx-auto sm:mt-4 sm:mb-6 sm:max-w-3xl sm:rounded-lg sm:border sm:px-14 sm:py-12 sm:shadow-xs"
    >
      <input
        aria-label="Document title"
        class="placeholder:text-muted-foreground/60 mb-3 w-full sm:mb-4 bg-transparent text-2xl font-bold tracking-tight outline-none sm:text-3xl"
        oninput={(event) => {
          title = event.currentTarget.value;
          onTitleChange?.(event.currentTarget.value);
        }}
        placeholder="Untitled"
        value={title}
      />
      <RichTextEditor.Content
        class="[&_.ProseMirror]:min-h-64! [&_.ProseMirror]:p-0! [&_mark]:rounded-sm [&_mark]:px-0.5 [&_mark]:text-inherit [&_mark:not([style])]:bg-yellow-400/40"
      />
    </article>
  </RichTextEditor.Root>
  <TableHoverOverlay editor={editor.current} />

  <footer
    class="text-muted-foreground relative flex h-9 shrink-0 items-center gap-3 border-t px-3 text-xs tabular-nums"
  >
    <div
      aria-hidden="true"
      class="from-background via-background/80 pointer-events-none absolute inset-x-0 bottom-full h-6 bg-linear-to-t to-transparent blur-xs sm:hidden"
    ></div>
    <span>{words.toLocaleString()} words</span>
    <span>{(snapshot?.characters ?? 0).toLocaleString()} characters</span>
    <span class="hidden sm:inline">
      {Math.max(1, Math.ceil(words / 200))} min read
    </span>
    <div class="ml-auto">
      <ShortcutsPopover />
    </div>
  </footer>
</div>
