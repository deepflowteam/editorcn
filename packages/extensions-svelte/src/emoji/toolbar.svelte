<!--
  @component
  Toolbar button that opens the emoji picker and inserts the chosen emoji,
  port of the React `EmojiToolbar`.

  Props: `ToolbarComponentProps` (`class`, `editor`; falls back to the
  `ToolbarProvider` editor).
-->
<script lang="ts">
  import Smile from "@lucide/svelte/icons/smile";

  import { useToolbar, useToolbarEditor } from "../core/context";
  import { useEditorState } from "../core/editor-state.svelte";
  import type { ToolbarComponentProps } from "../core/types";
  import Button from "../ui/button.svelte";
  import PopoverContent from "../ui/popover-content.svelte";
  import Popover from "../ui/popover.svelte";
  import EmojiPicker from "./picker.svelte";

  let { class: className, editor: editorProp }: ToolbarComponentProps =
    $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  const editor = useToolbarEditor(() => editorProp);
  let open = $state(false);

  const disabledState = useEditorState(
    () => editor.current,
    (edit) => edit.isDestroyed || !edit.isEditable
  );
  const disabled = $derived(disabledState.current ?? true);

  const insert = (emoji: string) => {
    open = false;
    const target = editor.current;
    if (target && !target.isDestroyed && target.isEditable) {
      target.chain().focus().insertContent(emoji).run();
    }
  };
</script>

<Popover bind:open side="bottom" align="start" sideOffset={6}>
  {#snippet trigger(props)}
    <Button
      aria-label={labels.emoji}
      class={className}
      size="icon-sm"
      {disabled}
      tooltip={labels.emoji}
      {...props}
    >
      <Smile />
    </Button>
  {/snippet}
  <PopoverContent
    role="dialog"
    aria-label={labels.emoji}
    class="ec-ext-emoji-popover"
  >
    <EmojiPicker onSelect={insert} />
  </PopoverContent>
</Popover>
