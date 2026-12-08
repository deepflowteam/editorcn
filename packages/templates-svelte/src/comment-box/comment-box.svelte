<script lang="ts">
  import { cn } from "$lib/utils.js";

  import Composer from "./composer.svelte";
  import CommentThread from "./thread.svelte";
  import type { CommentBoxProps, CommentItem, ThreadActions } from "./types";
  import { collectAuthors, createId, mapThread, toggleReaction } from "./utils";

  import "@editorcn/editor-svelte/style.css";
  import "@editorcn/extensions-svelte/mention/style.css";
  import "@editorcn/static-renderer-svelte/style.css";

  let {
    class: className,
    currentUser = { id: "you", name: "You" },
    initialComments = [],
    onDelete,
    onPost,
    onReact,
    placeholder = "Add a comment…",
    title = "Comments",
    users,
  }: CommentBoxProps = $props();

  // svelte-ignore state_referenced_locally
  let comments = $state.raw<CommentItem[]>(initialComments);
  const total = $derived(
    comments.reduce((sum, c) => sum + 1 + (c.replies?.length ?? 0), 0)
  );

  const mentionable = $derived(
    (users ?? collectAuthors(comments)).filter(
      (user) => user.id !== currentUser.id
    )
  );

  // The id each optimistic comment ends up with once onPost resolves.
  const saves = new Map<string, Promise<string>>();

  const savedIdFor = (id: string) => saves.get(id) ?? id;

  const afterSave = async (id: string, run: (savedId: string) => void) => {
    let savedId: string;
    try {
      savedId = await savedIdFor(id);
    } catch {
      return;
    }
    run(savedId);
  };

  const removeLocal = (id: string) => {
    comments = mapThread(comments, (c) => (c.id === id ? null : c));
  };

  const actions: ThreadActions = {
    get currentUser() {
      return currentUser;
    },
    get mentionable() {
      return mentionable;
    },
    post: async (content, parentId) => {
      const id = createId();
      const comment: CommentItem = {
        author: currentUser,
        content,
        createdAt: new Date().toISOString(),
        id,
      };
      comments = parentId
        ? comments.map((c) =>
            c.id === parentId
              ? { ...c, replies: [...(c.replies ?? []), comment] }
              : c
          )
        : [...comments, comment];
      const save = (async () => {
        const savedParentId = parentId ? await savedIdFor(parentId) : undefined;
        const result = await onPost?.(content, savedParentId);
        return typeof result === "string" ? result : id;
      })();
      saves.set(id, save);
      try {
        await save;
      } catch (error) {
        removeLocal(id);
        throw error;
      }
    },
    react: (id, emoji) => {
      afterSave(id, (savedId) => onReact?.(savedId, emoji));
      comments = mapThread(comments, (c) =>
        c.id === id
          ? { ...c, reactions: toggleReaction(c.reactions ?? [], emoji) }
          : c
      );
    },
    remove: (id) => {
      afterSave(id, (savedId) => onDelete?.(savedId));
      removeLocal(id);
    },
  };
</script>

<section
  class={cn(
    "bg-background flex flex-col overflow-hidden rounded-2xl border",
    className
  )}
>
  <header class="flex shrink-0 items-center gap-2 border-b px-4 py-3">
    <h3 class="text-sm font-semibold">{title}</h3>
    <span
      class="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs tabular-nums"
    >
      {total}
    </span>
  </header>
  {#if comments.length > 0}
    <ul class="flex min-h-0 flex-1 flex-col overflow-y-auto py-1">
      {#each comments as comment (comment.id)}
        <CommentThread {actions} {comment} />
      {/each}
    </ul>
  {:else}
    <p class="text-muted-foreground px-4 py-8 text-center text-sm">
      No comments yet. Start the conversation.
    </p>
  {/if}
  <Composer
    author={currentUser}
    class="shrink-0 border-t px-4 py-4"
    {mentionable}
    onPost={(content) => actions.post(content)}
    {placeholder}
  />
</section>
