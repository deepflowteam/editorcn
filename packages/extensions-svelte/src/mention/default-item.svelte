<!--
  @component
  The default mention row: avatar (or initial), label and description. Port
  of `DefaultItem` in the React `mention-list.tsx`.
-->
<script lang="ts" module>
  import type { MentionItem } from "./index";

  const AVATAR_CLASS =
    "ext-mention-avatar inline-flex ec-ext-mention-avatar shrink-0 items-center justify-center object-cover";
</script>

<script lang="ts">
  let { avatar, description, label }: MentionItem = $props();

  let failed = $state(false);
</script>

{#if avatar && !failed}
  <img alt="" class={AVATAR_CLASS} onerror={() => (failed = true)} src={avatar} />
{:else}
  <span aria-hidden="true" class={AVATAR_CLASS}>
    {label.charAt(0).toUpperCase()}
  </span>
{/if}
<span class="ext-mention-text flex ec-ext-mention-text flex-col">
  <span class="ext-mention-label truncate ec-ext-mention-label">
    {label}
  </span>
  {#if description}
    <span
      class="ext-mention-description truncate ec-ext-mention-description"
    >
      {description}
    </span>
  {/if}
</span>
