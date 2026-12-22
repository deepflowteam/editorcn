<script lang="ts">
  import { useTooltip } from "../ui/tooltip.svelte";
  import { getInitials } from "./user";
  import type { CollaborationUser } from "./user";

  let { label, user }: { label: string; user: CollaborationUser } = $props();

  let failed = $state<string>();
  const tooltip = useTooltip(() => label);
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<li
  {@attach tooltip}
  aria-label={label}
  class="ext-collaboration-avatar flex ec-ext-collaboration-avatar items-center justify-center"
  style:background-color={user.color}
  style:border-color={user.color}
  tabindex="0"
>
  {#if user.avatar && failed !== user.avatar}
    <img
      alt=""
      class="size-full rounded-[inherit] object-cover"
      onerror={() => (failed = user.avatar)}
      src={user.avatar}
    />
  {:else}
    <span aria-hidden="true">{getInitials(user.name)}</span>
  {/if}
</li>
