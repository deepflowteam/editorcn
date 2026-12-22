<script lang="ts" module>
  import { KINDS } from "./kinds";
  import type { EmbedKind } from "./types";

  const KIND_ITEMS = (Object.keys(KINDS) as EmbedKind[]).map((value) => ({
    Icon: KINDS[value].Icon,
    label: KINDS[value].label,
    value,
  }));
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import type { Attachment } from "svelte/attachments";

  import { useToolbar } from "../core/context";
  import Button from "../ui/button.svelte";
  import Input from "../ui/input.svelte";
  import { detectEmbedKind, getYouTubeId, parseEmbedUrl } from "./utils";

  let {
    initialKind,
    initialUrl = "",
    onKindChange,
    onSubmit,
  }: {
    initialKind: EmbedKind;
    initialUrl?: string;
    onKindChange?: (kind: EmbedKind) => void;
    onSubmit: (uri: string, kind: EmbedKind) => void;
  } = $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  let kind = $state(untrack(() => initialKind));
  let url = $state(untrack(() => initialUrl));
  let error = $state<string | null>(null);

  // Svelte's `autofocus` leaves the focus alone when something other than the
  // body has it, and here the popover's trigger does.
  const focusOnMount: Attachment<HTMLInputElement> = (input) => {
    untrack(() => {
      input.focus();
    });
  };

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const uri = parseEmbedUrl(url);
    if (!uri) {
      error = labels.invalidEmbedUrl;
      return;
    }
    const resolved = detectEmbedKind(uri) ?? kind;
    if (resolved === "youtube" && !getYouTubeId(uri)) {
      error = labels.invalidYouTubeUrl;
      return;
    }
    onSubmit(uri, resolved);
  };
</script>

<form class="ext-embed-form grid ec-ext-embed-form" onsubmit={handleSubmit}>
  <div class="ext-embed-kinds grid grid-cols-4 ec-ext-embed-kinds">
    {#each KIND_ITEMS as { Icon, label, value } (value)}
      <Button
        active={value === kind}
        class="ext-embed-kind min-w-0 ec-ext-embed-kind"
        onclick={() => {
          kind = value;
          onKindChange?.(value);
          error = null;
        }}
      >
        <Icon />
        {labels[label]}
      </Button>
    {/each}
  </div>
  <Input
    {@attach focusOnMount}
    bind:value={url}
    aria-invalid={error ? true : undefined}
    class="ext-embed-input ec-ext-embed-input"
    oninput={() => {
      error = null;
    }}
    placeholder={labels.embedUrlPlaceholder}
    type="url"
  />
  {#if error}
    <p class="ext-embed-error ec-ext-embed-error">{error}</p>
  {/if}
  <Button class="ext-embed-submit ec-ext-embed-submit" type="submit">
    {labels.embed}
  </Button>
  <p class="ext-embed-hint ec-ext-embed-hint">{labels.embedHint}</p>
</form>
