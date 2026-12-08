<!--
  @component
  The comment editor: avatar, compact editor, formatting controls and the
  submit button. Also exports the `userAvatar` snippet the thread uses.
-->
<script lang="ts" module>
  import type { JSONContent } from "@tiptap/core";

  import * as Avatar from "$lib/components/ui/avatar/index.js";

  import type { CommentAuthor } from "./types";
  import { initials } from "./utils";

  export interface ComposerProps {
    author: CommentAuthor;
    autoFocus?: boolean;
    class?: string;
    initialContent?: JSONContent;
    mentionable?: CommentAuthor[];
    onCancel?: () => void;
    onPost: (content: JSONContent) => Promise<void>;
    placeholder: string;
    submitLabel?: string;
  }

  // Snippets declared in the markup below.
  // oxlint-disable-next-line no-use-before-define
  export { userAvatar };
</script>

<script lang="ts">
  import {
    createEditor,
    RichTextEditor,
    useEditorState,
  } from "@editorcn/editor-svelte";
  import { isMentionActive } from "@editorcn/extensions-svelte/mention";
  import Bold from "@lucide/svelte/icons/bold";
  import Check from "@lucide/svelte/icons/check";
  import Code from "@lucide/svelte/icons/code";
  import Italic from "@lucide/svelte/icons/italic";
  import List from "@lucide/svelte/icons/list";
  import Strikethrough from "@lucide/svelte/icons/strikethrough";
  import Type from "@lucide/svelte/icons/type";
  import { Placeholder } from "@tiptap/extension-placeholder";

  import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import * as Kbd from "$lib/components/ui/kbd/index.js";
  import { cn } from "$lib/utils.js";

  import { ITEM, MENTION, setMentionable, STARTER_KIT } from "./utils";

  let {
    author,
    autoFocus = false,
    class: className,
    initialContent,
    mentionable = [],
    onCancel,
    onPost,
    placeholder,
    submitLabel = "Comment",
  }: ComposerProps = $props();

  const FORMATS = [
    { Icon: Bold, label: "Bold", mark: "bold", toggle: "toggleBold" },
    { Icon: Italic, label: "Italic", mark: "italic", toggle: "toggleItalic" },
    {
      Icon: Strikethrough,
      label: "Strikethrough",
      mark: "strike",
      toggle: "toggleStrike",
    },
    { Icon: Code, label: "Code", mark: "code", toggle: "toggleCode" },
    {
      Icon: List,
      label: "Bullet list",
      mark: "bulletList",
      toggle: "toggleBulletList",
    },
  ] as const;

  // Options are read once, when the editor is created.
  // svelte-ignore state_referenced_locally
  const options = {
    autofocus: autoFocus ? ("end" as const) : false,
    content: initialContent ?? "",
    placeholder,
  };

  // The key handler is set up with the editor, before `post` exists.
  const handlers: { post?: () => void } = {};

  const editor = createEditor({
    autofocus: options.autofocus,
    content: options.content,
    editorProps: {
      handleKeyDown: (view, event) => {
        if (isMentionActive(view.state)) {
          return false;
        }
        if (event.key === "Escape" && onCancel) {
          onCancel();
          return true;
        }
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          handlers.post?.();
          return true;
        }
        return false;
      },
    },
    extensions: [
      STARTER_KIT,
      MENTION,
      Placeholder.configure({ placeholder: options.placeholder }),
    ],
  });

  const isEmpty = useEditorState(
    () => editor.current,
    (e) => !e || e.isEmpty
  );

  let posting = false;

  const post = async () => {
    const e = editor.current;
    if (!e || e.isDestroyed || e.isEmpty || posting) {
      return;
    }
    posting = true;
    try {
      await onPost(e.getJSON());
    } catch {
      return;
    } finally {
      posting = false;
    }
    if (!e.isDestroyed) {
      e.commands.clearContent();
    }
  };
  handlers.post = post;

  $effect(() => {
    const e = editor.current;
    if (e) {
      setMentionable(e, mentionable);
    }
  });

  // Return focus to the editor after picking a format from the menu.
  let refocus = false;

  const mod = /Mac|iPhone|iPad/.test(globalThis.navigator?.userAgent ?? "")
    ? "⌘"
    : "Ctrl";
</script>

{#snippet userAvatar(person: CommentAuthor, small = false)}
  <Avatar.Root class={small ? "size-7" : "size-8"}>
    {#if person.avatar}
      <Avatar.Image alt={person.name} src={person.avatar} />
    {/if}
    <Avatar.Fallback class="text-xs font-medium">
      {initials(person.name)}
    </Avatar.Fallback>
  </Avatar.Root>
{/snippet}

{#snippet formatMenu()}
  <DropdownMenu.Root>
    <DropdownMenu.Trigger
      aria-label="Formatting"
      onfocus={() => {
        if (refocus) {
          refocus = false;
          editor.current?.commands.focus();
        }
      }}
      class={cn(
        buttonVariants({
          class: "text-muted-foreground sm:hidden",
          size: "icon-sm",
          variant: "ghost",
        })
      )}
    >
      <Type />
    </DropdownMenu.Trigger>
    <DropdownMenu.Content align="start" class="min-w-40 p-1">
      {#each FORMATS as { Icon, label, mark, toggle } (mark)}
        <DropdownMenu.Item
          class={ITEM}
          onSelect={() => {
            refocus = true;
            editor.current?.chain().focus()[toggle]().run();
          }}
        >
          <Icon />
          {label}
          {#if editor.current?.isActive(mark)}
            <Check class="ml-auto" />
          {/if}
        </DropdownMenu.Item>
      {/each}
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}

<div class={cn("flex gap-3", className)}>
  <div class="hidden sm:block">
    {@render userAvatar(author)}
  </div>
  <RichTextEditor.Root
    editor={editor.current}
    variant="compact"
    class="bg-background focus-within:border-ring focus-within:ring-ring/20 min-w-0 flex-1 rounded-xl! border shadow-xs transition-shadow focus-within:ring-3"
  >
    <RichTextEditor.Content
      class="[&_.ProseMirror]:min-h-16! [&_.ProseMirror]:px-3! [&_.ProseMirror]:py-2.5! [&_.ProseMirror]:text-base sm:[&_.ProseMirror]:text-sm"
    />
    <div class="flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 pb-1.5">
      {@render formatMenu()}
      <RichTextEditor.ControlsGroup class="max-sm:hidden!">
        <RichTextEditor.Bold />
        <RichTextEditor.Italic />
        <RichTextEditor.Strikethrough />
        <RichTextEditor.Code />
        <RichTextEditor.BulletList />
      </RichTextEditor.ControlsGroup>
      <div class="ml-auto flex items-center gap-2">
        <Kbd.Group class="text-muted-foreground hidden sm:inline-flex">
          <Kbd.Root>{mod}</Kbd.Root>
          <Kbd.Root>Enter</Kbd.Root>
        </Kbd.Group>
        {#if onCancel}
          <Button class="rounded-lg" onclick={onCancel} size="sm" variant="ghost">
            Cancel
          </Button>
        {/if}
        <Button
          class="rounded-lg"
          disabled={isEmpty.current}
          onclick={post}
          size="sm"
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  </RichTextEditor.Root>
</div>
