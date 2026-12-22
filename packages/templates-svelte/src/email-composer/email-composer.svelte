<script lang="ts">
  import { createEditor, Link, RichTextEditor } from "@editorcn/editor-svelte";
  import SendIcon from "@lucide/svelte/icons/send";
  import Trash2Icon from "@lucide/svelte/icons/trash-2";
  import { Placeholder } from "@tiptap/extension-placeholder";

  import { Button } from "$lib/components/ui/button/index.js";
  import { cn } from "$lib/utils.js";

  import Toolbar from "./toolbar.svelte";
  import type { EmailComposerProps } from "./types";
  import { FIELD, LABEL, ROW, STARTER_KIT } from "./utils";

  import "@editorcn/editor-svelte/style.css";

  let {
    class: className,
    initialContent,
    initialSubject = "",
    initialTo = "",
    onDiscard,
    onSend,
    placeholder = "Write your message…",
    title = "New message",
  }: EmailComposerProps = $props();

  const id = $props.id();
  let form = $state<HTMLFormElement | null>(null);
  // svelte-ignore state_referenced_locally
  let to = $state(initialTo);
  // svelte-ignore state_referenced_locally
  let subject = $state(initialSubject);
  let sending = $state(false);
  let error = $state(false);
  let isEmpty = $state(true);

  // Options are read once, when the editor is created.
  // svelte-ignore state_referenced_locally
  const options = { content: initialContent ?? "", placeholder };

  const editor = createEditor({
    content: options.content,
    editorProps: {
      handleKeyDown: (_, event) => {
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          form?.requestSubmit();
          return true;
        }
        return false;
      },
    },
    extensions: [
      STARTER_KIT,
      Link,
      Placeholder.configure({ placeholder: options.placeholder }),
    ],
    onCreate: ({ editor: { isEmpty: empty } }) => {
      isEmpty = empty;
    },
    onUpdate: ({ editor: { isEmpty: empty } }) => {
      isEmpty = empty;
    },
  });

  const canSend = $derived(to.trim() !== "" && !isEmpty && !sending);

  const reset = () => {
    to = initialTo;
    subject = initialSubject;
    error = false;
    const e = editor.current;
    if (e && !e.isDestroyed) {
      e.commands.setContent(initialContent ?? "");
      ({ isEmpty } = e);
    }
  };

  const send = async (event: SubmitEvent) => {
    event.preventDefault();
    const e = editor.current;
    if (!e || e.isDestroyed || !canSend) {
      return;
    }
    sending = true;
    error = false;
    try {
      await onSend?.({
        // ProseMirror keeps attrs in null-prototype objects. structuredClone
        // makes them plain, so the message can be sent anywhere.
        content: structuredClone(e.getJSON()),
        subject: subject.trim(),
        to: to.trim(),
      });
    } catch {
      error = true;
      return;
    } finally {
      sending = false;
    }
    reset();
  };

  const discard = () => {
    reset();
    onDiscard?.();
  };
</script>

<form
  bind:this={form}
  aria-labelledby={`${id}-title`}
  class={cn(
    "border-border/60 bg-muted/50 flex flex-col overflow-hidden rounded-xl border p-1",
    className
  )}
  onsubmit={send}
>
  <header
    class="flex min-h-9 shrink-0 items-center justify-between gap-2 px-2.5 pb-1"
  >
    <h3 class="text-sm font-semibold" id={`${id}-title`}>
      {title}
    </h3>
    {#if error}
      <p
        class="rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-700 dark:text-rose-400"
        role="alert"
      >
        Couldn’t send. Try again.
      </p>
    {/if}
  </header>
  <RichTextEditor.Root
    class="flex min-h-0 flex-1 flex-col rounded-none! border-0! bg-transparent!"
    editable={!sending}
    editor={editor.current}
    variant="compact"
  >
    <div
      class="border-border/60 bg-card dark:bg-background/60 flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border"
    >
      <div class={ROW}>
        <label class={LABEL} for={`${id}-to`}>To</label>
        <input
          autocomplete="email"
          bind:value={to}
          class={FIELD}
          disabled={sending}
          id={`${id}-to`}
          inputmode="email"
          multiple
          name="to"
          placeholder="name@example.com"
          type="email"
        />
      </div>
      <div class={ROW}>
        <label class={LABEL} for={`${id}-subject`}>Subject</label>
        <input
          bind:value={subject}
          class={FIELD}
          disabled={sending}
          id={`${id}-subject`}
          name="subject"
          type="text"
        />
      </div>
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="min-h-0 flex-1 cursor-text overflow-y-auto"
        onmousedown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            editor.current?.commands.focus("end");
          }
        }}
      >
        <RichTextEditor.Content
          class="[&_.ProseMirror]:min-h-48! [&_.ProseMirror]:px-4! [&_.ProseMirror]:py-3! [&_.ProseMirror]:text-base [&_.ProseMirror]:leading-relaxed sm:[&_.ProseMirror]:text-sm"
        />
      </div>
    </div>
    <!-- The footer is the container (not the form) so the composer keeps its
         own width inside shrink-to-fit parents like dialogs and popovers. -->
    <footer class="@container flex shrink-0 items-center gap-2 px-0.5 pt-1">
      <Toolbar />
      <div class="ml-auto flex items-center gap-1.5">
        <Button
          aria-label="Discard"
          class="text-muted-foreground hover:text-foreground rounded-md"
          disabled={sending}
          onclick={discard}
          size="icon-sm"
          title="Discard"
          type="button"
          variant="ghost"
        >
          <Trash2Icon />
        </Button>
        <Button
          aria-keyshortcuts="Control+Enter Meta+Enter"
          class="rounded-lg"
          disabled={!canSend}
          size="sm"
          type="submit"
        >
          <SendIcon />
          <span class="sr-only @[22rem]:not-sr-only">
            {sending ? "Sending…" : "Send"}
          </span>
        </Button>
      </div>
    </footer>
  </RichTextEditor.Root>
</form>
