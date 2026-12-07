<script lang="ts" module>
  import Code from "@lucide/svelte/icons/code";
  import Columns2 from "@lucide/svelte/icons/columns-2";
  import Eye from "@lucide/svelte/icons/eye";

  import type { IconComponent } from "../core/icon";
  import type { ExtensionLabelKey } from "../core/labels";

  type Layout = "code" | "split" | "preview";

  const PLACEHOLDER = `graph TD
  A[Start] --> B{Is it working?}
  B -->|Yes| C[Ship it]
  B -->|No| D[Debug]
  D --> B`;

  const LAYOUTS: {
    icon: IconComponent;
    label: ExtensionLabelKey;
    value: Layout;
  }[] = [
    { icon: Code, label: "layoutCode", value: "code" },
    { icon: Columns2, label: "layoutSplit", value: "split" },
    { icon: Eye, label: "layoutPreview", value: "preview" },
  ];

  const IS_MAC =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad/.test(navigator.userAgent);

  const ICON_BUTTON_CLASS = "ec-ext-mermaid-icon-btn";

  const KBD_CLASS = "ec-ext-mermaid-kbd";

  // Like React's `autoFocus`.
  const autoFocus = (element: HTMLElement) => {
    element.focus();
  };
</script>

<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import Copy from "@lucide/svelte/icons/copy";
  import Workflow from "@lucide/svelte/icons/workflow";
  import { untrack } from "svelte";

  import { useToolbar } from "../core/context";
  import { useEditable } from "../core/editor-state.svelte";
  import type { SvelteNodeViewProps } from "../core/node-view.svelte";
  import NodeViewWrapper from "../core/node-view-wrapper.svelte";
  import Button from "../ui/button.svelte";
  import { cn } from "../ui/utils";
  import MermaidCard from "./card.svelte";
  import MermaidPreview from "./preview.svelte";
  import { useCopy } from "./use-copy.svelte";

  let {
    deleteNode,
    editor,
    node,
    selected,
    updateAttributes,
  }: SvelteNodeViewProps = $props();

  const editable = useEditable(() => editor);
  const value = $derived((node.attrs.value as string | null) ?? "");
  let editing = $state(untrack(() => editable.current && !value));
  let draft = $state(untrack(() => value));
  let layout = $state<Layout>("split");
  const clipboard = useCopy(() => draft);
  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);

  const isEditing = $derived(editing && editable.current);
  const lines = $derived(draft ? draft.split("\n").length : 0);
  const dirty = $derived(draft !== value);

  const startEditing = () => {
    draft = value;
    editing = true;
  };

  const apply = () => {
    updateAttributes({ value: draft.trim() ? draft : null });
    editing = false;
  };

  const cancel = () => {
    if (value) {
      draft = value;
      editing = false;
    } else {
      deleteNode();
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      apply();
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancel();
    }
  };

  const showCode = $derived(layout !== "preview");
  const showPreview = $derived(layout !== "code");
</script>

{#if !isEditing}
  <NodeViewWrapper class="ext-mermaid ec-ext-mermaid" data-type="mermaid">
    <MermaidCard
      editable={editable.current}
      {selected}
      {value}
      onDelete={deleteNode}
      onEdit={startEditing}
    />
  </NodeViewWrapper>
{:else}
  <NodeViewWrapper class="ext-mermaid ec-ext-mermaid" data-type="mermaid">
    <div
      class="ext-mermaid-frame ec-ext-mermaid-frame select-none"
      contenteditable="false"
    >
      <div
        class="ext-mermaid-header flex items-center justify-between ec-ext-mermaid-header"
      >
        <div class="flex ec-ext-mermaid-title items-center">
          <Workflow class="ec-ext-mermaid-title-icon shrink-0" />
          <span class="hidden ec-ext-mermaid-title-text @xs/mermaid:inline"
            >{labels.diagram}</span
          >
          <span class="hidden ec-ext-mermaid-title-meta @sm/mermaid:inline"
            >{lines} {lines === 1 ? labels.diagramLine : labels.diagramLines}</span
          >
        </div>
        <div class="flex items-center ec-ext-mermaid-group">
          <fieldset
            class="ext-mermaid-layout ec-ext-mermaid-layout flex items-center"
            aria-label={labels.diagramLayout}
          >
            {#each LAYOUTS as option (option.value)}
              <Button
                class={cn(
                  "ec-ext-mermaid-layout-option",
                  layout === option.value &&
                    "ec-ext-mermaid-layout-option-active"
                )}
                active={layout === option.value}
                tooltip={labels[option.label]}
                onclick={() => {
                  layout = option.value;
                }}
              >
                <option.icon />
                <span class="hidden @lg/mermaid:inline">
                  {labels[option.label]}
                </span>
              </Button>
            {/each}
          </fieldset>
          <Button
            size="icon-sm"
            class={cn(ICON_BUTTON_CLASS, "ec-ext-mermaid-dialog-icon-btn")}
            aria-label={labels.copySource}
            tooltip={clipboard.copied ? labels.copied : labels.copySource}
            disabled={!draft}
            onclick={clipboard.copy}
          >
            {#if clipboard.copied}
              <Check />
            {:else}
              <Copy />
            {/if}
          </Button>
        </div>
      </div>
      <div
        class={cn(
          "ext-mermaid-panel grid overflow-hidden ec-ext-mermaid-panel",
          showCode && showPreview && "ec-ext-mermaid-panel-split"
        )}
      >
        {#if showCode}
          <textarea
            aria-label={labels.diagramSource}
            {@attach autoFocus}
            class={cn(
              "ext-mermaid-source block ec-ext-mermaid-source resize-none overflow-x-auto whitespace-pre outline-none select-text",
              showPreview && "ec-ext-mermaid-source-split"
            )}
            placeholder={PLACEHOLDER}
            spellcheck={false}
            autocapitalize="off"
            autocorrect="off"
            wrap="off"
            bind:value={draft}
            onkeydown={onKeyDown}
          ></textarea>
        {/if}
        {#if showPreview}
          <MermaidPreview
            value={draft}
            class="ec-ext-mermaid-dialog-preview justify-center"
          />
        {/if}
      </div>
      <div
        class="ext-mermaid-footer flex items-center justify-between ec-ext-mermaid-footer"
      >
        <div
          class="hidden items-center ec-ext-mermaid-shortcuts @md/mermaid:flex [@media(hover:none)_and_(pointer:coarse)]:hidden"
        >
          <span class="flex items-center ec-ext-mermaid-group">
            <kbd class={KBD_CLASS}>{IS_MAC ? "⌘" : "Ctrl"}</kbd>
            <kbd class={KBD_CLASS}>Enter</kbd>
            <span>{labels.toApply}</span>
          </span>
          <span class="flex items-center ec-ext-mermaid-group">
            <kbd class={KBD_CLASS}>Esc</kbd>
            <span>{labels.toCancel}</span>
          </span>
        </div>
        <div class="ec-ext-mermaid-dialog-actions flex items-center">
          <Button class="ec-ext-mermaid-cancel" onclick={cancel}>
            {labels.cancel}
          </Button>
          <Button
            class="ec-ext-mermaid-save"
            disabled={!dirty && Boolean(value)}
            onclick={apply}
          >
            {labels.apply}
          </Button>
        </div>
      </div>
    </div>
  </NodeViewWrapper>
{/if}
