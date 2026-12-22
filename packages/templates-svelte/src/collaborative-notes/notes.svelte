<script lang="ts">
  import {
    BlockEditor,
    createEditor,
    getSlashCommandSuggestion,
    SlashCommand,
  } from "@editorcn/block-editor-svelte";
  import { useCollaboration } from "@editorcn/extensions-svelte/collaboration";
  import type { CollaborationUser } from "@editorcn/extensions-svelte/collaboration";
  import type { Content } from "@tiptap/core";
  import { Placeholder } from "@tiptap/extension-placeholder";
  import { Selection } from "@tiptap/pm/state";

  import Header from "./header.svelte";
  import Loading from "./loading.svelte";
  import { useNoteTitle } from "./note-title.svelte";
  import Title from "./title.svelte";
  import { NOTE_EXTENSIONS, SLASH_ITEMS } from "./utils";

  interface NotesProps {
    initialContent?: Content;
    onShare?: () => void;
    placeholder: string;
    titlePlaceholder: string;
    user: CollaborationUser;
  }

  let { initialContent, onShare, placeholder, titlePlaceholder, user }: NotesProps =
    $props();

  let titleInput = $state<HTMLTextAreaElement | null>(null);
  const title = useNoteTitle();
  const collaboration = useCollaboration(() => ({ initialContent, user }));

  // svelte-ignore state_referenced_locally
  const options = { placeholder };

  const editor = createEditor({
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
      collaboration,
      Placeholder.configure({ placeholder: options.placeholder }),
      SlashCommand.configure({
        suggestion: getSlashCommandSuggestion(SLASH_ITEMS),
      }),
    ],
  });
</script>

{#if title.loaded}
  <Header {onShare} title={title.value} {titlePlaceholder} />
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
      class="mx-auto flex w-full max-w-2xl flex-col gap-4 px-3 py-10 sm:px-10 sm:py-14"
    >
      <Title
        bind:ref={titleInput}
        onChange={(value) => (title.value = value)}
        onExit={() => editor.current?.commands.focus("start")}
        placeholder={titlePlaceholder}
        value={title.value}
      />
      <BlockEditor.Root class="min-h-64" editor={editor.current} />
    </div>
  </div>
{:else}
  <Loading />
{/if}
