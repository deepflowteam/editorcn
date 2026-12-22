<script lang="ts">
  import { useToolbar } from "../core/context";
  import NodeViewWrapper from "../core/node-view-wrapper.svelte";
  import Popover from "../ui/popover.svelte";
  import PopoverContent from "../ui/popover-content.svelte";
  import { cn } from "../ui/utils";
  import EmbedForm from "./form.svelte";
  import { dataAttributes, KINDS, resolveKind } from "./kinds";
  import type { EmbedAttributes } from "./types";

  let {
    attrs,
    selected,
    updateAttributes,
  }: {
    attrs: EmbedAttributes;
    selected: boolean;
    updateAttributes: (attributes: Partial<EmbedAttributes>) => void;
  } = $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  const kind = $derived(resolveKind(attrs.node));
  const Icon = $derived(KINDS[kind].Icon);
  const title = $derived(labels[KINDS[kind].placeholder]);
  let formOpen = $state(false);
</script>

<NodeViewWrapper
  class="ext-embed-placeholder ec-ext-embed-placeholder select-none"
  {...dataAttributes(attrs, kind)}
>
  <Popover align="start" bind:open={formOpen}>
    {#snippet trigger(props)}
      <button
        {...props}
        aria-label={title}
        class={cn(
          "ext-embed-trigger block w-full ec-ext-embed-trigger cursor-pointer text-left focus-visible:outline-none",
          selected &&
            "ext-embed-trigger--selected ec-ext-embed-trigger-selected"
        )}
        type="button"
      >
        <span
          class="ext-embed-trigger-panel flex ec-ext-embed-trigger-panel items-center"
        >
          <span
            class="ext-embed-tile grid shrink-0 ec-ext-embed-tile place-items-center"
          >
            <Icon />
          </span>
          <span
            class="ext-embed-trigger-text grid min-w-0 ec-ext-embed-trigger-text"
          >
            <span class="ext-embed-trigger-title ec-ext-embed-trigger-title">
              {title}
            </span>
            <span
              class="ext-embed-trigger-description ec-ext-embed-trigger-description"
            >
              {labels.embedPlaceholderHint}
            </span>
          </span>
        </span>
      </button>
    {/snippet}
    <PopoverContent class="ext-embed-popover ec-ext-embed-popover">
      <EmbedForm
        initialKind={kind}
        onKindChange={(next) => updateAttributes({ node: next })}
        onSubmit={(uri, next) => {
          formOpen = false;
          updateAttributes({ node: next, uri });
        }}
      />
    </PopoverContent>
  </Popover>
</NodeViewWrapper>
