<script lang="ts">
  import {
    BlockEditor,
    createEditor,
    getSlashCommandSuggestion,
    SlashCommand,
  } from "@editorcn/block-editor-svelte";
  import FileTextIcon from "@lucide/svelte/icons/file-text";
  import { Placeholder } from "@tiptap/extension-placeholder";
  import { Selection } from "@tiptap/pm/state";

  import { cn } from "$lib/utils.js";

  import Title from "./title.svelte";
  import type { NotePageProps } from "./types";
  import { countWords, NOTE_EXTENSIONS, SLASH_ITEMS } from "./utils";

  import "@editorcn/block-editor-svelte/style.css";
  import "@editorcn/extensions-svelte/toggle/style.css";

  let {
    class: className,
    initialContent,
    initialTitle = "",
    onChange,
    placeholder = "Type / for commands…",
    titlePlaceholder = "Untitled",
  }: NotePageProps = $props();

  let titleInput = $state<HTMLTextAreaElement | null>(null);
  // svelte-ignore state_referenced_locally
  let title = $state(initialTitle);
  let words = $state(0);

  // svelte-ignore state_referenced_locally
  const options = { content: initialContent ?? "", placeholder };

  const editor = createEditor({
    content: options.content,
    editorProps: {
      attributes: { "aria-label": "Page content" },
      handleKeyDown: (view, event) => {
        const { selection } = view.state;
        const atStart =
          selection.empty &&
          selection.from === Selection.atStart(view.state.doc).from;
        if (event.key === "ArrowUp" && atStart) {
          const input = titleInput;
          input?.focus();
          input?.setSelectionRange(input.value.length, input.value.length);
          return true;
        }
        return false;
      },
    },
    extensions: [
      ...NOTE_EXTENSIONS,
      Placeholder.configure({ placeholder: options.placeholder }),
      SlashCommand.configure({
        suggestion: getSlashCommandSuggestion(SLASH_ITEMS),
      }),
    ],
    onCreate: ({ editor: e }) => {
      words = countWords(e.getText());
    },
    onUpdate: ({ editor: e }) => {
      words = countWords(e.getText());
      onChange?.({ content: e.getJSON(), title });
    },
  });

  const changeTitle = (value: string) => {
    title = value;
    const e = editor.current;
    if (e && !e.isDestroyed) {
      onChange?.({ content: e.getJSON(), title: value });
    }
  };

  const enterBody = (start: number, end: number) => {
    const e = editor.current;
    if (!e || e.isDestroyed) {
      return;
    }
    const rest = title.slice(end).trim();
    const first = e.state.doc.firstChild;
    if (!rest && first?.type.name === "paragraph" && first.childCount === 0) {
      e.commands.focus("start");
      return;
    }
    if (rest) {
      changeTitle(title.slice(0, start).trimEnd());
    }
    e.chain()
      .insertContentAt(0, {
        content: rest ? [{ text: rest, type: "text" }] : undefined,
        type: "paragraph",
      })
      .focus(1)
      .run();
  };
</script>

<article
  class={cn(
    "border-border/60 bg-muted/50 flex flex-col rounded-xl border p-1",
    className
  )}
>
  <header
    class="text-muted-foreground flex min-h-9 items-center justify-between gap-3 px-2.5 pb-1 text-xs"
  >
    <div class="flex min-w-0 items-center gap-1.5">
      <FileTextIcon aria-hidden="true" class="size-3.5 shrink-0" />
      <span class="text-foreground truncate font-medium">
        {title.trim() || titlePlaceholder}
      </span>
    </div>
    <span class="shrink-0 tabular-nums">
      {words}
      {words === 1 ? "word" : "words"}
    </span>
  </header>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="border-border/60 bg-card dark:bg-background/60 min-h-0 flex-1 cursor-text overflow-y-auto rounded-lg border"
    onmousedown={(event) => {
      if (event.target === event.currentTarget) {
        event.preventDefault();
        editor.current?.commands.focus("end");
      }
    }}
  >
    <div
      class="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-4 px-3 py-10 sm:px-10 sm:py-14 [@media(hover:none)_and_(pointer:coarse)]:pb-0"
    >
      <Title
        bind:ref={titleInput}
        onChange={changeTitle}
        onEnter={enterBody}
        onExit={() => editor.current?.commands.focus("start")}
        placeholder={titlePlaceholder}
        value={title}
      />
      <BlockEditor.Root class="min-h-64 flex-1" editor={editor.current} />
    </div>
  </div>
</article>
