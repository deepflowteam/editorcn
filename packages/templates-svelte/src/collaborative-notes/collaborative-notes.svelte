<script lang="ts">
  import { createGuestUser } from "@editorcn/extensions-svelte/collaboration";
  import CollaborationRoom from "@editorcn/extensions-svelte/collaboration/room.svelte";

  import { cn } from "$lib/utils.js";

  import Loading from "./loading.svelte";
  import Notes from "./notes.svelte";
  import type { CollaborativeNotesProps } from "./types";

  import "@editorcn/block-editor-svelte/style.css";
  import "@editorcn/extensions-svelte/collaboration/style.css";
  import "@editorcn/extensions-svelte/toggle/style.css";

  let {
    class: className,
    initialContent,
    onShare,
    placeholder = "Type / for commands…",
    titlePlaceholder = "Untitled",
    user: userProp,
    ...room
  }: CollaborativeNotesProps = $props();

  const guest = createGuestUser();
  const user = $derived(userProp ?? guest);
</script>

<article
  class={cn(
    "border-border/60 bg-muted/50 flex flex-col rounded-xl border p-1",
    className
  )}
>
  <CollaborationRoom {...room} {user}>
    {#snippet fallback()}
      <Loading />
    {/snippet}
    <Notes {initialContent} {onShare} {placeholder} {titlePlaceholder} {user} />
  </CollaborationRoom>
</article>
