<script lang="ts">
  import { StaticRenderer } from "@editorcn/static-renderer-svelte";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import Copy from "@lucide/svelte/icons/copy";
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  import SmilePlus from "@lucide/svelte/icons/smile-plus";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { generateText } from "@tiptap/core";
  import type { Snippet } from "svelte";

  import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import * as Popover from "$lib/components/ui/popover/index.js";
  import { cn } from "$lib/utils.js";

  import Composer, { userAvatar } from "./composer.svelte";
  import type {
    CommentItem,
    CommentReaction,
    CommentReply,
    ThreadActions,
  } from "./types";
  import { EMOJIS, EXTENSIONS, ITEM, mention, timeAgo } from "./utils";

  let {
    actions,
    comment,
  }: {
    actions: ThreadActions;
    comment: CommentItem;
  } = $props();

  let open = $state(false);
  let target = $state.raw<CommentReply | null>(null);
  const replies = $derived(comment.replies ?? []);
  const showReplies = $derived(open && replies.length > 0);

  const closeReply = () => {
    target = null;
  };
</script>

{#snippet emojiPicker(onPick: (emoji: string) => void)}
  <Popover.Root>
    <Popover.Trigger
      aria-label="Add reaction"
      class={cn(
        buttonVariants({
          class: "text-muted-foreground size-7 rounded-full border",
          size: "icon-sm",
          variant: "ghost",
        })
      )}
    >
      <SmilePlus class="size-3.5" />
    </Popover.Trigger>
    <Popover.Content align="start" class="flex w-auto gap-0.5 rounded-full p-1">
      {#each EMOJIS as emoji (emoji)}
        <!-- Closes the picker, like setOpen(false) in React. -->
        <Popover.Close
          aria-label={`React with ${emoji}`}
          class="hover:bg-accent flex size-8 items-center justify-center rounded-full text-base transition-transform active:scale-96"
          onclick={() => onPick(emoji)}
          type="button"
        >
          {emoji}
        </Popover.Close>
      {/each}
    </Popover.Content>
  </Popover.Root>
{/snippet}

{#snippet commentMenu(
  canDelete: boolean,
  onCopy: () => void,
  onDelete: () => void
)}
  <DropdownMenu.Root>
    <DropdownMenu.Trigger
      aria-label="Comment options"
      class={cn(
        buttonVariants({
          class:
            "text-muted-foreground size-7 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100 [@media(hover:none)]:opacity-100",
          size: "icon-sm",
          variant: "ghost",
        })
      )}
    >
      <Ellipsis class="size-4" />
    </DropdownMenu.Trigger>
    <DropdownMenu.Content align="end" class="min-w-36 p-1">
      <DropdownMenu.Item class={ITEM} onSelect={onCopy}>
        <Copy />
        Copy text
      </DropdownMenu.Item>
      {#if canDelete}
        <DropdownMenu.Item class={ITEM} onSelect={onDelete} variant="destructive">
          <Trash2 />
          Delete
        </DropdownMenu.Item>
      {/if}
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}

{#snippet reactionList(
  onReact: (emoji: string) => void,
  reactions: CommentReaction[]
)}
  {#each reactions as reaction (reaction.emoji)}
    <button
      aria-pressed={reaction.reacted ?? false}
      class={cn(
        "flex h-7 items-center gap-1 rounded-full border px-2 text-xs tabular-nums transition-colors active:scale-96",
        reaction.reacted
          ? "border-primary/30 bg-primary/10 text-foreground"
          : "hover:bg-accent text-muted-foreground"
      )}
      onclick={() => onReact(reaction.emoji)}
      type="button"
    >
      <span class="text-sm">{reaction.emoji}</span>
      {reaction.count}
    </button>
  {/each}
  {@render emojiPicker(onReact)}
{/snippet}

{#snippet commentBody(
  item: CommentReply,
  onReply: () => void,
  small: boolean,
  stem: boolean,
  children: Snippet
)}
  <div class="group flex gap-3">
    <div class="flex flex-col items-center">
      {@render userAvatar(item.author, small)}
      {#if stem}
        <div class="bg-border mt-1 w-0.5 flex-1 rounded-full"></div>
      {/if}
    </div>
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2">
        <span class="truncate text-sm font-medium">
          {item.author.name}
        </span>
        <time
          class="text-muted-foreground shrink-0 text-xs"
          datetime={item.createdAt}
          title={new Date(item.createdAt).toLocaleString()}
        >
          {timeAgo(item.createdAt)}
        </time>
        <div class="ml-auto">
          {@render commentMenu(
            item.author.id === actions.currentUser.id,
            () =>
              navigator.clipboard.writeText(
                generateText(item.content, EXTENSIONS)
              ),
            () => actions.remove(item.id)
          )}
        </div>
      </div>
      <StaticRenderer
        class="text-foreground/90 -mt-1 text-sm [&_code]:text-[0.85em]"
        content={item.content}
        extensions={EXTENSIONS}
      />
      <div class="mt-1.5 flex flex-wrap items-center gap-1">
        {@render reactionList(
          (emoji) => actions.react(item.id, emoji),
          item.reactions ?? []
        )}
        <Button
          class="text-muted-foreground h-7 rounded-full px-2.5 text-xs font-medium"
          onclick={onReply}
          size="sm"
          variant="ghost"
        >
          Reply
        </Button>
      </div>
      {@render children()}
    </div>
  </div>
{/snippet}

{#snippet replyToggle(count: number, onToggle: () => void, isOpen: boolean)}
  <Button
    aria-expanded={isOpen}
    class="text-primary -ml-2.5 h-8 w-fit gap-1.5 rounded-full px-2.5 text-[13px] font-medium"
    onclick={onToggle}
    size="sm"
    variant="ghost"
  >
    {isOpen ? "Hide replies" : `${count} ${count === 1 ? "reply" : "replies"}`}
    <ChevronDown class={cn("transition-transform", isOpen && "rotate-180")} />
  </Button>
{/snippet}

{#snippet replyBox(to: CommentReply)}
  {#if target?.id === to.id}
    <Composer
      author={actions.currentUser}
      autoFocus
      class="mt-2"
      initialContent={to.id === comment.id ? undefined : mention(to.author)}
      mentionable={actions.mentionable}
      onCancel={closeReply}
      onPost={async (content) => {
        open = true;
        await actions.post(content, comment.id);
        closeReply();
      }}
      placeholder={`Reply to ${to.author.name}…`}
      submitLabel="Reply"
    />
  {/if}
{/snippet}

{#snippet commentReplyBox()}
  {@render replyBox(comment)}
{/snippet}

<li class="animate-in fade-in px-4 py-3 duration-200">
  {@render commentBody(
    comment,
    () => {
      target = comment;
    },
    false,
    showReplies,
    commentReplyBox
  )}
  <div class="pl-11">
    {#if showReplies}
      <ul class="flex flex-col">
        {#each replies as reply, index (reply.id)}
          {#snippet replyReplyBox()}
            {@render replyBox(reply)}
          {/snippet}
          <li class="animate-in fade-in relative pt-3 duration-200">
            <span
              aria-hidden="true"
              class="border-border absolute top-0 -left-[29px] h-[26px] w-[25px] rounded-bl-xl border-b-2 border-l-2"
            ></span>
            {#if index < replies.length - 1}
              <span
                aria-hidden="true"
                class="bg-border absolute top-0 bottom-0 -left-[29px] w-0.5"
              ></span>
            {/if}
            {@render commentBody(
              reply,
              () => {
                target = reply;
              },
              true,
              false,
              replyReplyBox
            )}
          </li>
        {/each}
      </ul>
    {/if}
    {#if replies.length > 0}
      {@render replyToggle(replies.length, () => (open = !open), open)}
    {/if}
  </div>
</li>
