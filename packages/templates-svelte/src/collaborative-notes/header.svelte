<script lang="ts">
  import { usePresence } from "@editorcn/extensions-svelte/collaboration";
  import CollaboratorAvatars from "@editorcn/extensions-svelte/collaboration/avatars.svelte";
  import FileTextIcon from "@lucide/svelte/icons/file-text";
  import LinkIcon from "@lucide/svelte/icons/link";

  import { Button } from "$lib/components/ui/button/index.js";
  import { cn } from "$lib/utils.js";

  let {
    onShare,
    title,
    titlePlaceholder,
  }: {
    onShare?: () => void;
    title: string;
    titlePlaceholder: string;
  } = $props();

  const presence = usePresence();
  const live = $derived(presence.status === "connected");
</script>

<header
  class="text-muted-foreground flex min-h-9 items-center justify-between gap-3 px-2.5 pb-1 text-xs"
>
  <div class="flex min-w-0 items-center gap-1.5">
    <FileTextIcon aria-hidden="true" class="size-3.5 shrink-0" />
    <span class="text-foreground truncate font-medium">
      {title.trim() || titlePlaceholder}
    </span>
  </div>
  <div class="flex shrink-0 items-center gap-3">
    <span class="flex shrink-0 items-center gap-1.5" role="status">
      <span
        aria-hidden="true"
        class={cn(
          "size-1.5 rounded-full",
          live ? "bg-emerald-500" : "animate-pulse bg-amber-500"
        )}
      ></span>
      {live ? "Live" : "Reconnecting…"}
    </span>
    <CollaboratorAvatars class="hidden sm:flex" />
    {#if onShare}
      <Button class="h-7 px-2" onclick={onShare} size="sm" variant="ghost">
        <LinkIcon />
        Share
      </Button>
    {/if}
  </div>
</header>
