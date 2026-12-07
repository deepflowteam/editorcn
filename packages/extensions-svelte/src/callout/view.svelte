<!--
  @component
  The callout node view, port of the React `CalloutView`: an icon button that
  opens the callout type menu (a static icon when the editor is read-only) and
  the editable content.
-->
<script lang="ts">
  import { useToolbar } from "../core/context";
  import { useEditable } from "../core/editor-state.svelte";
  import NodeViewContent from "../core/node-view-content.svelte";
  import type { SvelteNodeViewProps } from "../core/node-view.svelte";
  import NodeViewWrapper from "../core/node-view-wrapper.svelte";
  import Button from "../ui/button.svelte";
  import DropdownMenu from "../ui/dropdown-menu.svelte";
  import CalloutIcon from "./callout-icon.svelte";
  import CalloutMenu from "./menu.svelte";
  import { toCalloutVariant, unwrapCallout } from "./utils";
  import type { CalloutVariant } from "./utils";

  let { editor, getPos, node, updateAttributes }: SvelteNodeViewProps =
    $props();

  const toolbar = useToolbar();
  const variant = $derived(toCalloutVariant(node.attrs.variant));
  const emoji = $derived((node.attrs.emoji as string | null) || null);
  const editable = useEditable(() => editor);
  let open = $state(false);

  $effect.pre(() => {
    if (open && !editable.current) {
      open = false;
    }
  });

  const select = (next: CalloutVariant) => {
    open = false;
    if (editor.isEditable) {
      updateAttributes({ variant: next });
    }
  };

  const resetEmoji = () => {
    open = false;
    if (editor.isEditable) {
      updateAttributes({ emoji: null });
    }
  };

  const remove = () => {
    open = false;
    const pos = getPos();
    if (!editor.isEditable || typeof pos !== "number") {
      return;
    }
    editor
      .chain()
      .focus()
      .command(({ tr }) => unwrapCallout(tr, pos, node))
      .run();
  };
</script>

<NodeViewWrapper class="ext-callout" data-type="callout" data-variant={variant}>
  <div class="ext-callout-icon" contenteditable="false">
    {#if editable.current}
      <DropdownMenu bind:open>
        {#snippet trigger(props)}
          <Button
            class="ext-callout-trigger ec-ext-callout-trigger"
            size="icon-sm"
            tooltip={toolbar.labels.calloutType}
            {...props}
          >
            <CalloutIcon {emoji} {variant} />
          </Button>
        {/snippet}
        <CalloutMenu
          value={variant}
          onSelect={select}
          onResetEmoji={emoji ? resetEmoji : undefined}
          onRemove={remove}
        />
      </DropdownMenu>
    {:else}
      <span
        class="ext-callout-trigger inline-flex ec-ext-callout-trigger-static items-center justify-center"
        aria-hidden="true"
      >
        <CalloutIcon {emoji} {variant} />
      </span>
    {/if}
  </div>
  <NodeViewContent class="ext-callout-content" />
</NodeViewWrapper>
