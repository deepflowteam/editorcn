<script lang="ts" module>
  import type { CollaborationUser } from "./user";

  export interface CollaboratorAvatarsProps {
    class?: string;
    max?: number;
    showSelf?: boolean;
  }

  const isFilled = (value: unknown): value is string =>
    typeof value === "string" && value.length > 0;

  const readUser = (presence: unknown): CollaborationUser | null => {
    const user = (presence as { user?: Record<string, unknown> } | null)?.user;
    if (!(user && isFilled(user.name) && isFilled(user.color))) {
      return null;
    }
    if (user.avatar !== undefined && typeof user.avatar !== "string") {
      return null;
    }
    return { avatar: user.avatar, color: user.color, name: user.name };
  };
</script>

<script lang="ts">
  import { cn } from "../ui/utils";
  import Avatar from "./avatar.svelte";
  import Overflow from "./overflow.svelte";
  import { usePresence } from "./presence.svelte";

  let { class: className, max = 4, showSelf = true }: CollaboratorAvatarsProps = $props();

  const presence = usePresence();

  const people = $derived.by(() => {
    const self = showSelf ? readUser(presence.self) : null;
    const others = presence.others.flatMap(({ connectionId, presence: other }) => {
      const user = readUser(other);
      return user ? [{ id: connectionId, label: user.name, user }] : [];
    });
    return self
      ? [{ id: -1, label: `${self.name} (you)`, user: self }, ...others]
      : others;
  });
  const visible = $derived(people.slice(0, max));
  const hidden = $derived(people.slice(max));
</script>

{#if people.length > 0}
  <ul
    aria-label="People in this document"
    class={cn(
      "ext-collaboration-avatars flex ec-ext-collaboration-avatars items-center",
      className
    )}
  >
    {#each visible as { id, label, user } (id)}
      <Avatar {label} {user} />
    {/each}
    {#if hidden.length > 0}
      <Overflow names={hidden.map(({ label }) => label)} />
    {/if}
  </ul>
{/if}
