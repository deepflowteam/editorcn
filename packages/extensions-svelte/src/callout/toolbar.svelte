<!--
  @component
  Toolbar button for callouts, port of the React `CalloutToolbar`: opens the
  callout type menu to wrap the selection in a callout, change the current
  callout's type, or remove it.

  Props (`ToolbarComponentProps`): `class` (on the button), `editor` (else the
  `ToolbarProvider`'s).
-->
<script lang="ts">
  import MessageSquareWarning from "@lucide/svelte/icons/message-square-warning";

  import { useToolbar, useToolbarEditor } from "../core/context";
  import { extensionPresent } from "../core/detection";
  import { useEditable, useEditorState } from "../core/editor-state.svelte";
  import type { ToolbarComponentProps } from "../core/types";
  import Button from "../ui/button.svelte";
  import Popover from "../ui/popover.svelte";
  import CalloutMenu from "./menu.svelte";
  import { toCalloutVariant } from "./utils";
  import type { CalloutVariant } from "./utils";

  let { class: className, editor: editorProp }: ToolbarComponentProps =
    $props();

  const toolbar = useToolbar();
  const editor = useToolbarEditor(() => editorProp);
  let open = $state(false);
  const editable = useEditable(() => editor.current);

  const selected = useEditorState(
    () => editor.current,
    (edit) => {
      const active = !edit.isDestroyed && edit.isActive("callout");
      return {
        disabled:
          !extensionPresent(edit, "callout") ||
          !(active || edit.can().setCallout()),
        variant: active
          ? toCalloutVariant(edit.getAttributes("callout").variant)
          : null,
      };
    }
  );
  const current = $derived(
    selected.current ?? { disabled: true, variant: null }
  );
  const disabled = $derived(current.disabled || !editable.current);

  $effect.pre(() => {
    if (open && disabled) {
      open = false;
    }
  });

  const select = (variant: CalloutVariant) => {
    open = false;
    const target = editor.current;
    if (!target || disabled || !target.isEditable) {
      return;
    }
    const chain = target.chain().focus();
    if (current.variant) {
      chain.updateCallout({ variant }).run();
    } else {
      chain.setCallout({ variant }).run();
    }
  };

  const remove = () => {
    open = false;
    const target = editor.current;
    if (target?.isEditable) {
      target.chain().focus().unsetCallout().run();
    }
  };
</script>

<Popover bind:open side="bottom" align="start" sideOffset={6}>
  {#snippet trigger(props)}
    <Button
      aria-label={toolbar.labels.callout}
      active={Boolean(current.variant)}
      class={className}
      size="icon-sm"
      {disabled}
      tooltip={toolbar.labels.callout}
      {...props}
    >
      <MessageSquareWarning />
    </Button>
  {/snippet}
  <CalloutMenu
    value={current.variant}
    onSelect={select}
    onRemove={current.variant ? remove : undefined}
  />
</Popover>
